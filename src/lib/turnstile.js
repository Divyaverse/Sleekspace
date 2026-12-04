/**
 * Cloudflare Turnstile Server-Side Token Verification
 * Documentation: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */

const TURNSTILE_VERIFY_ENDPOINT = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const CLOUDFLARE_TEST_SECRET = '1x0000000000000000000000000000000AA';
const CLOUDFLARE_TEST_SITEKEY = '1x00000000000000000000AA';

export function isTurnstileServerConfigured() {
  const secretKey = (process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY || '').trim();
  const siteKey = (process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY || '').trim();
  return Boolean(
    secretKey &&
      secretKey !== CLOUDFLARE_TEST_SECRET &&
      siteKey &&
      siteKey !== CLOUDFLARE_TEST_SITEKEY
  );
}

/**
 * Verifies a Cloudflare Turnstile token
 * @param {string} token - The response token from the Turnstile client widget
 * @param {string} remoteIp - The client's IP address
 * @returns {Promise<{ success: boolean, error?: string, hostname?: string, skipped?: boolean }>}
 */
export async function verifyTurnstileToken(token, remoteIp) {
  if (!isTurnstileServerConfigured()) {
    return {
      success: true,
      skipped: true,
    };
  }

  if (!token || typeof token !== 'string' || token.trim() === 'turnstile-unconfigured') {
    return {
      success: false,
      error: 'Turnstile verification token is missing.',
    };
  }

  const secretKey = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY.trim();

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secretKey);
    formData.append('response', token.trim());
    if (remoteIp) {
      formData.append('remoteip', remoteIp);
    }

    const response = await fetch(TURNSTILE_VERIFY_ENDPOINT, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    if (!response.ok) {
      console.error(`Turnstile HTTP error: ${response.status} ${response.statusText}`);
      return {
        success: false,
        error: `Cloudflare challenge service responded with HTTP ${response.status}.`,
      };
    }

    const result = await response.json();

    if (result.success) {
      return {
        success: true,
        hostname: result.hostname,
      };
    }

    console.warn('Turnstile verification failed:', result['error-codes']);
    return {
      success: false,
      error: 'Security challenge verification failed. Please try again.',
      errorCodes: result['error-codes'],
    };
  } catch (error) {
    console.error('Turnstile verification network error:', error);
    return {
      success: false,
      error: 'Unable to connect to security challenge service.',
    };
  }
}
