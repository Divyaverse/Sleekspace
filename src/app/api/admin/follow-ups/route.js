import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

// Helper to get requesting user and profile
async function getAuthContext() {
  const supabase = await createClient();
  if (!supabase) return { authorized: false, error: 'Database client not ready.' };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { authorized: false, error: 'Unauthorized.' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile || !profile.is_active) {
    return { authorized: false, error: 'User is inactive or profile does not exist.' };
  }

  return { authorized: true, user, profile };
}

// GET /api/admin/follow-ups - List follow ups
export async function GET(request) {
  try {
    const auth = await getAuthContext();
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const leadId = searchParams.get('lead_id');

    const supabaseAdmin = createAdminClient();
    let query = supabaseAdmin
      .from('follow_ups')
      .select('*, leads(id, lead_reference, customer_name, phone, status, project_type), profiles:assigned_to(full_name, email)')
      .order('follow_up_date', { ascending: true });

    if (leadId) {
      query = query.eq('lead_id', leadId);
    }

    // If employee, only show follow-ups assigned to them or their assigned leads
    if (auth.profile.role === 'employee') {
      query = query.or(`assigned_to.eq.${auth.user.id}`);
    }

    const { data: followUps, error } = await query;

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, followUps: followUps || [] });
  } catch (err) {
    console.error('[FOLLOW-UP API] Error in GET:', err);
    return NextResponse.json({ success: false, error: 'Failed to retrieve follow-ups.' }, { status: 500 });
  }
}

// POST /api/admin/follow-ups - Create a follow up note
export async function POST(request) {
  try {
    const auth = await getAuthContext();
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
    }

    const { leadId, followUpDate, notes, outcome, updateLeadStatus } = await request.json();

    if (!leadId || !notes || !followUpDate) {
      return NextResponse.json(
        { success: false, error: 'Lead ID, Follow-up date, and notes are required.' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();

    // Verify lead access
    const { data: lead, error: leadFetchError } = await supabaseAdmin
      .from('leads')
      .select('*')
      .eq('id', leadId)
      .single();

    if (leadFetchError || !lead) {
      return NextResponse.json({ success: false, error: 'Lead not found.' }, { status: 404 });
    }

    if (auth.profile.role === 'employee' && lead.assigned_to !== auth.user.id) {
      return NextResponse.json({ success: false, error: 'Access denied to this lead.' }, { status: 403 });
    }

    // Insert follow-up
    const { data: createdFollowUp, error: insertError } = await supabaseAdmin
      .from('follow_ups')
      .insert([
        {
          lead_id: leadId,
          assigned_to: auth.user.id,
          follow_up_date: new Date(followUpDate).toISOString(),
          notes: notes.trim(),
          outcome: outcome || 'Pending',
        },
      ])
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ success: false, error: insertError.message }, { status: 400 });
    }

    // Optional status transition (e.g. automatically move to Follow-up)
    if (updateLeadStatus && ['New', 'Contacted', 'Follow-up', 'Converted', 'Lost'].includes(updateLeadStatus)) {
      await supabaseAdmin
        .from('leads')
        .update({ status: updateLeadStatus })
        .eq('id', leadId);
    }

    // Log in activity logs
    await supabaseAdmin.from('activity_logs').insert([
      {
        user_id: auth.user.id,
        lead_id: leadId,
        action: 'follow_up_added',
        details: {
          notes: notes.slice(0, 100),
          outcome: outcome || 'Pending',
          updated_status: updateLeadStatus || null,
        },
      },
    ]);

    return NextResponse.json({
      success: true,
      message: 'Follow-up created successfully.',
      followUp: createdFollowUp,
    });
  } catch (err) {
    console.error('[FOLLOW-UP API] Error in POST:', err);
    return NextResponse.json({ success: false, error: 'Failed to create follow-up.' }, { status: 500 });
  }
}
