import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

// GET /api/admin/analytics - Aggregate analytics for leads
export async function GET() {
  try {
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
    const { data: leads, error } = await supabaseAdmin
      .from('leads')
      .select('id, status, project_type, project_budget, project_location, sheets_sync_status, created_at');

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const allLeads = leads || [];
    const totalLeads = allLeads.length;

    // Status counts
    const statusCounts = {
      New: 0,
      Contacted: 0,
      'Follow-up': 0,
      Converted: 0,
      Lost: 0,
    };

    // Sync counts
    const syncCounts = {
      synced: 0,
      pending: 0,
      failed: 0,
    };

    // Project types breakdown
    const projectTypeCounts = {};

    allLeads.forEach((l) => {
      if (statusCounts[l.status] !== undefined) statusCounts[l.status]++;
      if (syncCounts[l.sheets_sync_status] !== undefined) syncCounts[l.sheets_sync_status]++;
      projectTypeCounts[l.project_type] = (projectTypeCounts[l.project_type] || 0) + 1;
    });

    const conversionRate = totalLeads > 0 ? ((statusCounts.Converted / totalLeads) * 100).toFixed(1) : '0.0';

    return NextResponse.json({
      success: true,
      metrics: {
        totalLeads,
        newLeads: statusCounts.New,
        contactedLeads: statusCounts.Contacted,
        followUpLeads: statusCounts['Follow-up'],
        convertedLeads: statusCounts.Converted,
        lostLeads: statusCounts.Lost,
        conversionRate: `${conversionRate}%`,
        sheetsSync: syncCounts,
        projectTypeBreakdown: projectTypeCounts,
      },
    });
  } catch (err) {
    console.error('[ANALYTICS API ERROR]:', err);
    return NextResponse.json({ success: false, error: 'Failed to aggregate analytics.' }, { status: 500 });
  }
}
