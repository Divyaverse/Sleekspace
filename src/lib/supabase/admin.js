import { createClient } from '@supabase/supabase-js';

/**
 * Creates an administrative Supabase client using the SERVICE ROLE key.
 * Used exclusively on the server for:
 * - Public lead persistence without user session
 * - Owner team invitations
 * - Immutable activity logging
 * - Google Sheets sync tracking
 * 
 * NEVER expose this client or SUPABASE_SERVICE_ROLE_KEY to the browser.
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
