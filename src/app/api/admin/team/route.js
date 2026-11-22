import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Verifies that the requesting user is an active Owner.
 */
async function verifyOwnerAccess() {
  const supabase = await createClient();
  if (!supabase) return { authorized: false, error: 'Database client unavailable.' };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { authorized: false, error: 'Unauthorized. Please log in.' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role, is_active')
    .eq('id', user.id)
    .single();

  if (!profile || !profile.is_active || profile.role !== 'owner') {
    return { authorized: false, error: 'Forbidden: Owner privileges required.' };
  }

  return { authorized: true, user, profile };
}

// GET /api/admin/team - List all team members
export async function GET() {
  try {
    const authCheck = await verifyOwnerAccess();
    if (!authCheck.authorized) {
      return NextResponse.json({ success: false, error: authCheck.error }, { status: 403 });
    }

    const supabaseAdmin = createAdminClient();
    const { data: profiles, error } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, email, role, is_active, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, team: profiles });
  } catch (err) {
    console.error('[TEAM API] Failed to fetch team:', err);
    return NextResponse.json({ success: false, error: 'Failed to retrieve team.' }, { status: 500 });
  }
}

// POST /api/admin/team - Invite a new team member
export async function POST(request) {
  try {
    const authCheck = await verifyOwnerAccess();
    if (!authCheck.authorized) {
      return NextResponse.json({ success: false, error: authCheck.error }, { status: 403 });
    }

    const { email, fullName, role } = await request.json();

    if (!email || !fullName || !role) {
      return NextResponse.json(
        { success: false, error: 'Email, Full Name, and Role are required.' },
        { status: 400 }
      );
    }

    if (!['admin', 'employee'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Role must be either "admin" or "employee".' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: 'Supabase admin client not configured.' },
        { status: 503 }
      );
    }

    // 1. Send invite email via Supabase Auth Admin API
    const { data: inviteData, error: inviteError } = await supabaseAdmin.auth.admin.inviteUserByEmail(
      email.trim().toLowerCase(),
      {
        data: {
          full_name: fullName.trim(),
          role: role,
        },
      }
    );

    if (inviteError) {
      return NextResponse.json(
        { success: false, error: inviteError.message },
        { status: 400 }
      );
    }

    // 2. Ensure profile record is inserted/updated with proper role
    if (inviteData?.user) {
      await supabaseAdmin.from('profiles').upsert({
        id: inviteData.user.id,
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        role: role,
        is_active: true,
      });

      // 3. Log owner action
      await supabaseAdmin.from('activity_logs').insert({
        user_id: authCheck.user.id,
        action: 'user_invited',
        details: { invited_email: email, role, full_name: fullName },
      });
    }

    return NextResponse.json({
      success: true,
      message: `Invitation email sent to ${email} as ${role.toUpperCase()}.`,
      user: inviteData.user,
    });
  } catch (err) {
    console.error('[TEAM API] Invite failed:', err);
    return NextResponse.json(
      { success: false, error: 'Internal server error while inviting user.' },
      { status: 500 }
    );
  }
}

// PATCH /api/admin/team - Update role or activate/deactivate an employee
export async function PATCH(request) {
  try {
    const authCheck = await verifyOwnerAccess();
    if (!authCheck.authorized) {
      return NextResponse.json({ success: false, error: authCheck.error }, { status: 403 });
    }

    const { userId, role, isActive } = await request.json();

    if (!userId) {
      return NextResponse.json({ success: false, error: 'User ID is required.' }, { status: 400 });
    }

    // Prevent owner from deactivating themselves or demoting themselves
    if (userId === authCheck.user.id) {
      return NextResponse.json(
        { success: false, error: 'The primary owner cannot be modified or deactivated.' },
        { status: 400 }
      );
    }

    const updates = {};
    if (typeof isActive === 'boolean') updates.is_active = isActive;
    if (role && ['owner', 'admin', 'employee'].includes(role)) updates.role = role;

    const supabaseAdmin = createAdminClient();
    const { data: updatedProfile, error: updateError } = await supabaseAdmin
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json({ success: false, error: updateError.message }, { status: 400 });
    }

    // Log update in activity logs
    await supabaseAdmin.from('activity_logs').insert({
      user_id: authCheck.user.id,
      action: 'team_member_updated',
      details: { target_user_id: userId, changes: updates },
    });

    return NextResponse.json({
      success: true,
      message: 'Team member updated successfully.',
      profile: updatedProfile,
    });
  } catch (err) {
    console.error('[TEAM API] Update failed:', err);
    return NextResponse.json({ success: false, error: 'Failed to update team member.' }, { status: 500 });
  }
}
