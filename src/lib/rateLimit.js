/**
 * SleekSpace Server-Side Rate Limiter & Duplicate Submission Guard
 *
 * Policy:
 * 1. IP Rate Limit: Maximum 3 submissions per IP address per 10 minutes (600 seconds).
 * 2. Duplicate Submission Guard: Rejects identical phone + requirement within 5 minutes (300 seconds).
 * 3. Architecture: Uses Upstash Redis REST if configured, with an in-memory sliding-window fallback.
 */

// In-memory sliding window stores (fallback when Redis is not configured)
const ipSubmissionTimestamps = new Map();
const recentSubmissions = new Map();

// Configuration
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_SUBMISSIONS_PER_IP = 3;
const DUP_WINDOW_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Periodically purge stale entries from memory to prevent memory leaks
 */
function cleanupStaleEntries() {
  const now = Date.now();

  for (const [ip, timestamps] of ipSubmissionTimestamps.entries()) {
    const valid = timestamps.filter((t) => now - t < WINDOW_MS);
    if (valid.length === 0) {
      ipSubmissionTimestamps.delete(ip);
    } else {
      ipSubmissionTimestamps.set(ip, valid);
    }
  }

  for (const [key, timestamp] of recentSubmissions.entries()) {
    if (now - timestamp > DUP_WINDOW_MS) {
      recentSubmissions.delete(key);
    }
  }
}

// Run cleanup every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupStaleEntries, 5 * 60 * 1000).unref?.();
}

/**
 * Extracts the real client IP address from request headers
 * @param {Request} request
 * @returns {string}
 */
export function getClientIp(request) {
  // Check Cloudflare header first
  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();

  // Check X-Forwarded-For header (first IP is the real client)
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const ips = forwardedFor.split(',');
    if (ips.length > 0 && ips[0].trim()) {
      return ips[0].trim();
    }
  }

  // Check standard real IP headers
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp.trim();

  return '127.0.0.1';
}

/**
 * Checks Upstash Redis if configured
 */
async function checkUpstashRedis(ip, dupKey) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) return null; // Upstash not configured, fallback to memory

  try {
    const now = Date.now();
    const ipKey = `rate:leads:ip:${ip}`;
    const dupStorageKey = `rate:leads:dup:${dupKey}`;

    // Pipeline command: check dup, get IP count, add IP timestamp
    const pipelineRes = await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['GET', dupStorageKey],
        ['ZCARD', ipKey],
      ]),
    });

    if (!pipelineRes.ok) return null;

    const [dupResult, countResult] = await pipelineRes.json();

    // Check duplicate
    if (dupResult?.result) {
      return {
        allowed: false,
        reason: 'duplicate',
        message: 'A similar enquiry was recently submitted from your contact details. Our team is already processing it.',
        retryAfter: 300,
      };
    }

    // Check IP count
    const count = typeof countResult?.result === 'number' ? countResult.result : 0;
    if (count >= MAX_SUBMISSIONS_PER_IP) {
      return {
        allowed: false,
        reason: 'rate_limit',
        message: 'Too many submissions from this connection. Please wait 10 minutes or message us directly on WhatsApp.',
        retryAfter: 600,
      };
    }

    return { allowed: true, isRedis: true };
  } catch (err) {
    console.warn('Upstash Redis rate-limit check failed, falling back to in-memory store:', err.message);
    return null;
  }
}

/**
 * Records a successful submission in Upstash Redis
 */
async function recordUpstashSubmission(ip, dupKey) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) return;

  try {
    const now = Date.now();
    const ipKey = `rate:leads:ip:${ip}`;
    const dupStorageKey = `rate:leads:dup:${dupKey}`;

    await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['ZADD', ipKey, now, `${now}-${Math.random()}`],
        ['EXPIRE', ipKey, 600],
        ['SET', dupStorageKey, '1', 'EX', 300],
      ]),
    });
  } catch (err) {
    console.warn('Upstash Redis record submission failed:', err.message);
  }
}

/**
 * Check if the submission is allowed under rate-limiting and duplicate policies
 * @param {string} ip - Client IP
 * @param {string} phone - Client phone number
 * @param {string} requirement - Project requirement
 * @returns {Promise<{ allowed: boolean, reason?: string, message?: string, retryAfter?: number }>}
 */
export async function checkRateLimit(ip, phone, requirement) {
  cleanupStaleEntries();
  const now = Date.now();
  const normalizedPhone = (phone || '').replace(/\D/g, '');
  const dupKey = `${normalizedPhone}:${(requirement || '').toLowerCase().trim()}`;

  // Try Redis if configured
  const redisResult = await checkUpstashRedis(ip, dupKey);
  if (redisResult && !redisResult.allowed) {
    return redisResult;
  }

  // Check duplicate submission in memory
  if (recentSubmissions.has(dupKey)) {
    const lastSubTime = recentSubmissions.get(dupKey);
    if (now - lastSubTime < DUP_WINDOW_MS) {
      const remainingSeconds = Math.ceil((DUP_WINDOW_MS - (now - lastSubTime)) / 1000);
      return {
        allowed: false,
        reason: 'duplicate',
        message: 'A similar enquiry was recently received for this number. Our team is already reviewing it, or you can chat with us on WhatsApp.',
        retryAfter: remainingSeconds,
      };
    }
  }

  // Check IP rate limit in memory
  const timestamps = ipSubmissionTimestamps.get(ip) || [];
  const recentTimestamps = timestamps.filter((t) => now - t < WINDOW_MS);

  if (recentTimestamps.length >= MAX_SUBMISSIONS_PER_IP) {
    const oldestInWindow = recentTimestamps[0];
    const remainingSeconds = Math.ceil((WINDOW_MS - (now - oldestInWindow)) / 1000);
    return {
      allowed: false,
      reason: 'rate_limit',
      message: 'Too many submissions from this device or network. Please wait 10 minutes or reach us directly on WhatsApp.',
      retryAfter: remainingSeconds > 0 ? remainingSeconds : 600,
    };
  }

  return { allowed: true };
}

/**
 * Record submission to prevent duplicates and count towards IP rate limit
 * @param {string} ip
 * @param {string} phone
 * @param {string} requirement
 */
export async function recordSubmission(ip, phone, requirement) {
  const now = Date.now();
  const normalizedPhone = (phone || '').replace(/\D/g, '');
  const dupKey = `${normalizedPhone}:${(requirement || '').toLowerCase().trim()}`;

  // Record in memory
  const timestamps = ipSubmissionTimestamps.get(ip) || [];
  timestamps.push(now);
  ipSubmissionTimestamps.set(ip, timestamps);
  recentSubmissions.set(dupKey, now);

  // Record in Redis if configured
  await recordUpstashSubmission(ip, dupKey);
}
