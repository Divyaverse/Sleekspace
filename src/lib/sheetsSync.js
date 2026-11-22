import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import { createAdminClient } from './supabase/admin.js';

/**
 * Normalizes PEM private key formatting from environment variables
 */
function normalizePrivateKey(key) {
  if (!key) return '';
  let cleaned = key.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1);
  }
  return cleaned.replace(/\\n/g, '\n');
}

/**
 * Initializes and returns an authenticated Google Spreadsheet document instance
 */
async function getGoogleSheet() {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!sheetId || !clientEmail || !rawKey) {
    throw new Error('Google Sheets credentials are not configured in environment.');
  }

  const privateKey = normalizePrivateKey(rawKey);
  const serviceAccountAuth = new JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const doc = new GoogleSpreadsheet(sheetId, serviceAccountAuth);
  await doc.loadInfo();
  return doc.sheetsByIndex[0];
}

/**
 * Synchronizes a Supabase lead to Google Sheets with Idempotency.
 * 
 * Rules:
 * 1. Supabase is the primary source of truth.
 * 2. Never throws an uncaught error that would fail customer submission.
 * 3. Never deletes or rolls back a Supabase lead if sync fails.
 * 4. Prevents duplicate rows on retry by checking for existing lead_reference.
 *
 * @param {Object} lead - Full lead object from Supabase leads table
 * @param {Object} [supabaseAdminClient] - Optional service-role client instance
 * @returns {Promise<{ success: boolean, error?: string, action: 'appended' | 'updated' | 'skipped' }>}
 */
export async function syncLeadToGoogleSheets(lead, supabaseAdminClient) {
  if (!lead || !lead.id) {
    return { success: false, error: 'Invalid lead provided for synchronization.' };
  }

  const supabase = supabaseAdminClient || createAdminClient();

  try {
    const sheet = await getGoogleSheet();
    const rows = await sheet.getRows();

    // Idempotency check: Look for existing row with matching Reference ID or Supabase ID
    const refKey = lead.lead_reference || lead.id;
    const existingRow = rows.find((r) => {
      const rowRef = r.get('Reference ID') || r.get('reference_id') || r.get('ID');
      const rowSupabaseId = r.get('Supabase ID') || r.get('supabase_id');
      return rowRef === refKey || rowSupabaseId === lead.id;
    });

    const now = new Date();
    const formattedDate = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(lead.created_at ? new Date(lead.created_at) : now);

    let actionTaken = 'appended';

    if (existingRow) {
      // Idempotency: Update existing row rather than appending a duplicate
      existingRow.set('Status', lead.status || 'New');
      existingRow.set('Phone', lead.phone);
      existingRow.set('Email', lead.email || 'N/A');
      existingRow.set('Project Type', lead.project_type);
      existingRow.set('Budget', lead.project_budget || 'Flexible');
      existingRow.set('Location', lead.project_location);
      existingRow.set('Timeline', lead.project_timeline || 'Not specified');
      await existingRow.save();
      actionTaken = 'updated';
    } else {
      // Append new row
      await sheet.addRow({
        Timestamp: formattedDate,
        'Reference ID': lead.lead_reference || lead.id.slice(0, 8),
        'Customer Name': lead.customer_name,
        Phone: lead.phone,
        Email: lead.email || 'N/A',
        'Project Type': lead.project_type,
        Budget: lead.project_budget || 'Flexible / To be discussed',
        Location: lead.project_location,
        Timeline: lead.project_timeline || 'Not specified',
        Status: lead.status || 'New',
        'Supabase ID': lead.id,
      });
      actionTaken = 'appended';
    }

    // Update synchronization status in Supabase
    if (supabase) {
      await supabase
        .from('leads')
        .update({
          sheets_sync_status: 'synced',
          sheets_synced_at: new Date().toISOString(),
          sheets_sync_error: null,
        })
        .eq('id', lead.id);

      // Audit log entry
      await supabase.from('activity_logs').insert({
        lead_id: lead.id,
        action: 'sheets_synced',
        details: { action: actionTaken, reference: lead.lead_reference },
      });
    }

    return { success: true, action: actionTaken };
  } catch (error) {
    const errorMsg = error?.message || 'Unknown error occurred while contacting Google Sheets.';
    console.error(`[SheetsSync Error] Lead ${lead.lead_reference || lead.id}:`, errorMsg);

    // Record failure in Supabase without rolling back the lead
    if (supabase) {
      try {
        await supabase
          .from('leads')
          .update({
            sheets_sync_status: 'failed',
            sheets_sync_error: errorMsg,
          })
          .eq('id', lead.id);

        await supabase.from('activity_logs').insert({
          lead_id: lead.id,
          action: 'sheets_sync_failed',
          details: { error: errorMsg },
        });
      } catch (logErr) {
        console.error('[SheetsSync Error] Could not log sync failure in Supabase:', logErr);
      }
    }

    return { success: false, error: errorMsg };
  }
}

/**
 * Retries synchronization for a specific lead by ID
 */
export async function retrySheetsSync(leadId) {
  const supabase = createAdminClient();
  if (!supabase) {
    return { success: false, error: 'Supabase admin client unavailable.' };
  }

  const { data: lead, error } = await supabase
    .from('leads')
    .select('*')
    .eq('id', leadId)
    .single();

  if (error || !lead) {
    return { success: false, error: `Lead not found: ${error?.message || ''}` };
  }

  return await syncLeadToGoogleSheets(lead, supabase);
}
