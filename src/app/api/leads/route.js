import { NextResponse } from 'next/server';
import { leadSchema } from '@/lib/leadValidation';
import { checkRateLimit, recordSubmission, getClientIp } from '@/lib/rateLimit';
import { verifyTurnstileToken } from '@/lib/turnstile';
import { saveEnquiryToGoogleSheets } from '@/lib/googleSheets';

export async function POST(request) {
  try {
    const ip = getClientIp(request);

    // 1. Parse JSON payload safely
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Malformed JSON payload received.' },
        { status: 400 }
      );
    }

    // 2. Honeypot silent drop (anti-bot trap)
    if (body.website_url) {
      console.warn('[SECURITY] Spam bot caught by honeypot. Silent drop.');
      return NextResponse.json({
        success: true,
        message: 'Enquiry recorded successfully.',
      });
    }

    // 3. Validate input schema with Zod
    const validationResult = leadSchema.safeParse(body);
    if (!validationResult.success) {
      const firstErrorMessage =
        validationResult.error.errors[0]?.message || 'Invalid form input.';

      return NextResponse.json(
        {
          success: false,
          error: firstErrorMessage,
          details: validationResult.error.format(),
        },
        { status: 400 }
      );
    }

    const {
      fullName,
      email,
      phone,
      projectRequirement,
      customRequirement,
      projectLocation,
      projectBudget,
      projectTimeline,
      turnstileToken,
    } = validationResult.data;

    // 4. Rate limiting & duplicate submission check
    const rateLimitCheck = await checkRateLimit(ip, phone, projectRequirement);
    if (!rateLimitCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: rateLimitCheck.message,
          reason: rateLimitCheck.reason,
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimitCheck.retryAfter || 600),
          },
        }
      );
    }

    // 5. Verify Cloudflare Turnstile token
    const turnstileCheck = await verifyTurnstileToken(turnstileToken, ip);
    if (!turnstileCheck.success) {
      return NextResponse.json(
        {
          success: false,
          error: turnstileCheck.error || 'Bot verification failed. Please try again.',
        },
        { status: 403 }
      );
    }

    // 6. Generate unique human-readable Reference ID (e.g. SLK-8492)
    const referenceNumber = Math.floor(1000 + Math.random() * 9000);
    const leadReference = `SLK-${referenceNumber}`;
    const resolvedProjectType =
      projectRequirement === 'Others (Custom Project)' && customRequirement
        ? customRequirement
        : projectRequirement;

    const leadRecord = {
      lead_reference: leadReference,
      customer_name: fullName,
      email: email || null,
      phone: `+91${phone}`,
      project_type: resolvedProjectType,
      project_budget: projectBudget || 'Flexible / To be discussed',
      project_location: projectLocation,
      project_timeline: projectTimeline || 'Not specified',
      status: 'New',
    };

    // 7. Save enquiry to Google Sheets (Primary Spreadsheet Persistence)
    // Strictly NO false success: If credentials missing or save fails, return error immediately
    try {
      const sheetResult = await saveEnquiryToGoogleSheets(leadRecord);
      console.log(`[GOOGLE SHEETS] Enquiry saved successfully (${sheetResult.action}) with Ref: ${leadReference}`);
    } catch (sheetError) {
      const rawMsg = sheetError?.message || 'Unknown error';
      let errorCode = 'SHEETS_WRITE_ERROR';
      if (rawMsg.includes('environment variable is missing')) {
        errorCode = 'SHEETS_ENV_MISSING';
      } else if (rawMsg.includes('DECODER') || rawMsg.includes('PEM') || rawMsg.includes('invalid_grant')) {
        errorCode = 'SHEETS_AUTH_ERROR';
      } else if (rawMsg.includes('403') || rawMsg.includes('permission')) {
        errorCode = 'SHEETS_PERMISSION_ERROR';
      }
      console.error(`[GOOGLE SHEETS ERROR:${errorCode}] Failed to save enquiry to Google Sheets:`, rawMsg);
      return NextResponse.json(
        {
          success: false,
          errorCode,
          error: 'Unable to record your enquiry in our master sheet at this time. Please retry or contact us directly via WhatsApp.',
        },
        { status: 500 }
      );
    }

    // 8. Record submission in rate-limiter
    await recordSubmission(ip, phone, projectRequirement);

    // 9. Return verified success response
    return NextResponse.json({
      success: true,
      leadId: leadReference,
      data: {
        lead_reference: leadReference,
        customer_name: leadRecord.customer_name,
        phone: leadRecord.phone,
        project_type: leadRecord.project_type,
        project_budget: leadRecord.project_budget,
        project_location: leadRecord.project_location,
        project_timeline: leadRecord.project_timeline,
        status: 'New',
        created_at: new Date().toISOString(),
      },
      message: 'Enquiry received and saved successfully.',
    });
  } catch (error) {
    console.error('[API] Unexpected error in POST /api/leads:', error.message);
    return NextResponse.json(
      {
        success: false,
        error: 'Unable to process your enquiry at this moment. Please try again or connect via WhatsApp.',
      },
      { status: 500 }
    );
  }
}
