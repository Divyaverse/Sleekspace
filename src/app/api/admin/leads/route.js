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

  return { authorized: true, user, profile, supabase };
}

// GET /api/admin/leads - List leads with filters, search, and role isolation
export async function GET(request) {
  try {
    const auth = await getAuthContext();
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim();
    const status = searchParams.get('status');
    const projectType = searchParams.get('project_type');
    const syncStatus = searchParams.get('sync_status');
    const assignedTo = searchParams.get('assigned_to');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '25', 10);
    const offset = (page - 1) * limit;

    const supabaseAdmin = createAdminClient();
    if (!supabaseAdmin) {
      return NextResponse.json({ success: false, error: 'Supabase admin not configured.' }, { status: 503 });
    }

    let query = supabaseAdmin
      .from('leads')
      .select('*, profiles:assigned_to(id, full_name, email)', { count: 'exact' });

    // Role-based restrictions: Employee can ONLY see their assigned leads
    if (auth.profile.role === 'employee') {
      query = query.eq('assigned_to', auth.user.id);
    } else if (assignedTo) {
      query = query.eq('assigned_to', assignedTo);
    }

    // Filters
    if (status && status !== 'all') {
      query = query.eq('status', status);
    }
    if (projectType && projectType !== 'all') {
      query = query.eq('project_type', projectType);
    }
    if (syncStatus && syncStatus !== 'all') {
      query = query.eq('sheets_sync_status', syncStatus);
    }

    // Search query (name, phone, lead_reference, location)
    if (search) {
      query = query.or(
        `customer_name.ilike.%${search}%,phone.ilike.%${search}%,lead_reference.ilike.%${search}%,project_location.ilike.%${search}%`
      );
    }

    // Pagination & sorting
    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data: leads, count, error } = await query;

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      leads: leads || [],
      total: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit),
      role: auth.profile.role,
    });
  } catch (err) {
    console.error('[LEADS API] Error in GET:', err);
    return NextResponse.json({ success: false, error: 'Failed to fetch leads.' }, { status: 500 });
  }
}

// PATCH /api/admin/leads - Update lead status or assign to an employee
export async function PATCH(request) {
  try {
    const auth = await getAuthContext();
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
    }

    const { leadId, status, assignedTo } = await request.json();

    if (!leadId) {
      return NextResponse.json({ success: false, error: 'Lead ID is required.' }, { status: 400 });
    }

    const supabaseAdmin = createAdminClient();

    // Verify existing lead
    const { data: existingLead, error: leadFetchError } = await supabaseAdmin
      .from('leads')
      .select('*')
      .eq('id', leadId)
      .single();

    if (leadFetchError || !existingLead) {
      return NextResponse.json({ success: false, error: 'Lead not found.' }, { status: 404 });
    }

    // Employee restrictions: Can only update status of their own assigned leads
    if (auth.profile.role === 'employee') {
      if (existingLead.assigned_to !== auth.user.id) {
        return NextResponse.json(
          { success: false, error: 'Access denied. You can only update leads assigned to you.' },
          { status: 403 }
        );
      }
      if (assignedTo !== undefined && assignedTo !== auth.user.id) {
        return NextResponse.json(
          { success: false, error: 'Employees cannot reassign leads.' },
          { status: 403 }
        );
      }
    }

    const updates = {};
    const logDetails = {};

    if (status && ['New', 'Contacted', 'Follow-up', 'Converted', 'Lost'].includes(status)) {
      updates.status = status;
      logDetails.previous_status = existingLead.status;
      logDetails.new_status = status;
    }

    // Owner and Admin can assign leads
    if (assignedTo !== undefined && ['owner', 'admin'].includes(auth.profile.role)) {
      updates.assigned_to = assignedTo || null;
      logDetails.assigned_to = assignedTo;
    }

    const { data: updatedLead, error: updateError } = await supabaseAdmin
      .from('leads')
      .update(updates)
      .eq('id', leadId)
      .select('*, profiles:assigned_to(id, full_name, email)')
      .single();

    if (updateError) {
      return NextResponse.json({ success: false, error: updateError.message }, { status: 400 });
    }

    // Record activity log
    await supabaseAdmin.from('activity_logs').insert([
      {
        user_id: auth.user.id,
        lead_id: leadId,
        action: updates.assigned_to !== undefined ? 'lead_assigned' : 'status_updated',
        details: { ...logDetails, updated_by_role: auth.profile.role },
      },
    ]);

    return NextResponse.json({
      success: true,
      message: 'Lead updated successfully.',
      lead: updatedLead,
    });
  } catch (err) {
    console.error('[LEADS API] Error in PATCH:', err);
    return NextResponse.json({ success: false, error: 'Failed to update lead.' }, { status: 500 });
  }
}
