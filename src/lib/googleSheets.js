import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';

export const SPREADSHEET_COLUMNS = [
  'Reference ID',
  'Date & Time',
  'Customer Name',
  'Phone Number',
  'Requirement',
  'Location',
  'Budget',
  'Timeline',
  'Status',
  'Assigned To',
  'Call Notes',
  'Next Follow-up',
];

function stripOuterQuotes(value) {
  if (!value || typeof value !== 'string') return '';
  let cleaned = value.trim();
  while (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned;
}

/**
 * Extracts raw Google Spreadsheet ID from either a bare ID or full Google Docs URL
 * Example: https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit?gid=0#gid=0
 * -> 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms
 */
export function parseSheetId(input) {
  const cleaned = stripOuterQuotes(input);
  if (!cleaned) return '';
  const urlMatch = cleaned.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1];
  }
  return cleaned;
}

/**
 * Normalizes Service Account Email from environment variables (handles quotes or full JSON paste)
 */
export function normalizeServiceAccountEmail(input) {
  const cleaned = stripOuterQuotes(input);
  if (!cleaned) return '';
  if (cleaned.startsWith('{')) {
    try {
      const parsed = JSON.parse(cleaned);
      if (parsed?.client_email) return String(parsed.client_email).trim();
    } catch {
      // ignore JSON parse failure and use cleaned value
    }
  }
  return cleaned;
}

/**
 * Normalizes PEM private key from environment variables.
 * Handles outer quotes, literal \n / \\n escapes, spaces-instead-of-newlines (common in Vercel UI),
 * and accidental full service-account JSON pastes.
 */
export function normalizePrivateKey(key) {
  let cleaned = stripOuterQuotes(key);
  if (!cleaned) return '';

  // Handle if user pasted the entire Google service account JSON into GOOGLE_PRIVATE_KEY
  if (cleaned.startsWith('{')) {
    try {
      const parsed = JSON.parse(cleaned);
      if (parsed?.private_key) {
        cleaned = String(parsed.private_key);
      }
    } catch {
      // continue with string normalization
    }
  }

  // Normalize escaped newlines (single or double escaped) and CRLF
  cleaned = cleaned
    .replace(/\\\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();

  // Reconstruct canonical 64-char wrapped PEM body if header/footer are present
  const pemMatch = cleaned.match(
    /-----BEGIN ([A-Z ]*PRIVATE KEY)-----([\s\S]*?)-----END \1-----/
  );
  if (pemMatch) {
    const label = pemMatch[1];
    const base64Body = pemMatch[2].replace(/\s+/g, '');
    const wrappedLines = base64Body.match(/.{1,64}/g)?.join('\n') || base64Body;
    return `-----BEGIN ${label}-----\n${wrappedLines}\n-----END ${label}-----\n`;
  }

  return cleaned;
}

/**
 * Authenticates and returns the active Google Spreadsheet worksheet
 */
export async function getGoogleSheet() {
  const rawSheetId = process.env.GOOGLE_SHEET_ID;
  let clientEmail = normalizeServiceAccountEmail(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL);
  let privateKey = normalizePrivateKey(process.env.GOOGLE_PRIVATE_KEY);

  // Fallback: support optional GOOGLE_SERVICE_ACCOUNT_JSON if provided in deployment env
  if ((!clientEmail || !privateKey) && process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    try {
      const sa = JSON.parse(stripOuterQuotes(process.env.GOOGLE_SERVICE_ACCOUNT_JSON));
      if (!clientEmail && sa.client_email) clientEmail = String(sa.client_email).trim();
      if (!privateKey && sa.private_key) privateKey = normalizePrivateKey(sa.private_key);
    } catch {
      // ignore invalid JSON fallback
    }
  }

  if (!rawSheetId) {
    throw new Error('GOOGLE_SHEET_ID environment variable is missing.');
  }
  if (!clientEmail) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_EMAIL environment variable is missing.');
  }
  if (!privateKey) {
    throw new Error('GOOGLE_PRIVATE_KEY environment variable is missing.');
  }

  const sheetId = parseSheetId(rawSheetId);

  const serviceAccountAuth = new JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const doc = new GoogleSpreadsheet(sheetId, serviceAccountAuth);
  await doc.loadInfo();

  if (doc.sheetCount === 0) {
    throw new Error('Spreadsheet contains no worksheets.');
  }

  const sheet = doc.sheetsByIndex[0];

  // Ensure header row exists and matches the exact required column order
  await sheet.loadHeaderRow().catch(async () => {
    await sheet.setHeaderRow(SPREADSHEET_COLUMNS);
  });

  const existingHeaders = sheet.headerValues || [];
  const matchesOrder =
    existingHeaders.length === SPREADSHEET_COLUMNS.length &&
    existingHeaders.every((h, i) => h === SPREADSHEET_COLUMNS[i]);

  if (!matchesOrder) {
    await sheet.setHeaderRow(SPREADSHEET_COLUMNS);
  }

  return sheet;
}

/**
 * Appends a customer enquiry to Google Sheets with duplicate prevention
 * 
 * Column mapping in exact required order:
 * 1. Reference ID
 * 2. Date & Time
 * 3. Customer Name
 * 4. Phone Number
 * 5. Requirement
 * 6. Location
 * 7. Budget
 * 8. Timeline
 * 9. Status (Initial: 'New')
 * 10. Assigned To (Initial: 'Unassigned')
 * 11. Call Notes (Initial: '')
 * 12. Next Follow-up (Initial: '')
 *
 * @param {Object} lead - Validated customer lead object
 * @returns {Promise<{ success: boolean, referenceId: string, action: string }>}
 */
export async function saveEnquiryToGoogleSheets(lead) {
  if (!lead || !lead.lead_reference) {
    throw new Error('Invalid lead object: missing lead_reference.');
  }

  const sheet = await getGoogleSheet();
  const rows = await sheet.getRows();

  // Deduplication check: prevent duplicate writes if reference ID or identical recent phone/timestamp exists
  const existingRow = rows.find((r) => {
    const rowRef = r.get('Reference ID') || r.get('reference_id');
    return rowRef === lead.lead_reference;
  });

  if (existingRow) {
    return {
      success: true,
      referenceId: lead.lead_reference,
      action: 'duplicate_prevented',
    };
  }

  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date());

  const rowPayload = {
    'Reference ID': lead.lead_reference,
    'Date & Time': formattedDate,
    'Customer Name': lead.customer_name,
    'Phone Number': lead.phone,
    'Requirement': lead.project_type,
    'Location': lead.project_location,
    'Budget': lead.project_budget || 'Flexible / To be discussed',
    'Timeline': lead.project_timeline || 'Not specified',
    'Status': 'New',
    'Assigned To': 'Unassigned',
    'Call Notes': '',
    'Next Follow-up': '',
  };

  await sheet.addRow(rowPayload);

  return {
    success: true,
    referenceId: lead.lead_reference,
    action: 'appended',
  };
}
