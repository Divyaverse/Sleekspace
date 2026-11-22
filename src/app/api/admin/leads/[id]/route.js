import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET(request, { params }) {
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

    if (!profile || !profile.is_active) {
      return NextResponse.json({ success: false, error: 'Access denied.' }, { status: 403 });
    }

    const supabaseAdmin = createAdminClient();
    const { data: lead, error: leadError } = await supabaseAdmin
      .from('leads')
      .select('*, profiles:assigned_to(id, full_name, email)')
      .eq('id', id)
      .single();

    if (leadError || !lead) {
      return NextResponse.json({ success: false, error: 'Lead not found.' }, { status: 404 });
    }

    // Role check: Employee can only view their own assigned leads
    if (profile.role === 'employee' && lead.assigned_to !== user.id) {
      return NextResponse.json({ success: false, error: 'Access denied to this lead.' }, { status: 403 });
    }

    // Fetch follow ups for this lead
    const { data: followUps } = await supabaseAdmin
      .from('follow_ups')
      .select('*, profiles:assigned_to(full_name, email)')
      .eq('lead_id', id)
      .order('follow_up_date', { ascending: false });

    // Fetch activity logs for this lead
    const { data: activityLogs } = await supabaseAdmin
      .from('activity_logs')
      .select('*, profiles:user_id(full_name, email, role)')
      .eq('lead_id', id)
      .order('created_at', { ascending: false });

    return NextResponse.json({
      success: true,
      lead,
      followUps: followUps || [],
      activityLogs: activityLogs || [],
    });
  } catch (err) {
    console.error('[LEAD DETAIL ERROR]:', err);
    return NextResponse.json({ success: false, error: 'Failed to retrieve lead details.' }, { status: 500 });
  }
}
