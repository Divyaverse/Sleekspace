import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email address is required.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: 'Supabase configuration missing.' },
        { status: 503 }
      );
    }

    const origin = request.nextUrl.origin;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${origin}/admin/reset-password`,
    });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Password reset link has been dispatched to your email address.',
    });
  } catch (err) {
    console.error('[AUTH ERROR] Password reset request failed:', err);
    return NextResponse.json(
      { success: false, error: 'Unable to process password reset.' },
      { status: 500 }
    );
  }
}
