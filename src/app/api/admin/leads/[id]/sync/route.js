import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { retrySheetsSync } from '@/lib/sheetsSync';

// POST /api/admin/leads/[id]/sync - Manually retry Google Sheets sync
export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    if (!supabase) return NextResponse.json({ success: false, error: 'Database unavailable.' }, { status: 503 });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 401 });

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', user.id)
      .single();

    if (!profile || !profile.is_active || !['owner', 'admin'].includes(profile.role)) {
      return NextResponse.json({ success: false, error: 'Only Owners and Admins can trigger sync retries.' }, { status: 403 });
    }

    const result = await retrySheetsSync(id);

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: `Google Sheets sync successful (${result.action}).`,
      });
    } else {
      return NextResponse.json({
        success: false,
        error: result.error || 'Google Sheets sync failed.',
      }, { status: 400 });
    }
  } catch (err) {
    console.error('[SYNC RETRY API ERROR]:', err);
    return NextResponse.json({ success: false, error: 'Internal server error during sync retry.' }, { status: 500 });
  }
}
