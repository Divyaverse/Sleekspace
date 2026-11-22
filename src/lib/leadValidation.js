import { z } from 'zod';

export const VALID_TIMELINES = [
  'Immediately',
  'Within 1 month',
  '1–3 months',
  '3–6 months',
  'Just exploring',
];

export const VALID_BUDGETS = [
  'Under ₹50,000',
  '₹50,000 – ₹1 Lakh',
  '₹1 Lakh – ₹3 Lakhs',
  '₹3 Lakhs – ₹5 Lakhs',
  '₹5 Lakhs+',
  'Flexible / To be discussed',
];

/**
 * Strips HTML tags and potential script injection markup
 */
export function sanitizeText(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/<[^>]*>?/gm, '') // Strip HTML tags
    .replace(/javascript:/gi, '') // Strip script schemes
    .trim();
}

/**
 * Extended Zod Schema for SleekSpace Lead Qualification
 */
export const leadSchema = z.object({
  fullName: z
    .string({ required_error: 'Full Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(70, 'Name cannot exceed 70 characters')
    .regex(
      /^[a-zA-Z\u0900-\u097F\s.'-]+$/,
      'Name can only contain alphabetic letters, spaces, dots, and hyphens'
    ),

  phone: z
    .string({ required_error: 'Phone number is required' })
    .trim()
    .transform((val) => val.replace(/\D/g, ''))
    .refine((val) => /^[6-9]\d{9}$/.test(val), {
      message: 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9',
    }),

  email: z
    .string()
    .trim()
    .email('Invalid email address format')
    .or(z.literal(''))
    .optional()
    .transform((val) => (val === '' ? undefined : val)),

  projectRequirement: z
    .string({ required_error: 'Please select a Project Requirement' })
    .trim()
    .min(1, 'Please select a Project Requirement'),

  customRequirement: z
    .string()
    .trim()
    .max(500, 'Custom description cannot exceed 500 characters')
    .optional()
    .transform((val) => (val ? sanitizeText(val) : '')),

  projectLocation: z
    .string({ required_error: 'Project Location is required' })
    .trim()
    .min(2, 'Location must be at least 2 characters (e.g., Dombivali, Thane)')
    .max(100, 'Location cannot exceed 100 characters')
    .transform((val) => sanitizeText(val)),

  projectBudget: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? sanitizeText(val) : 'Flexible / To be discussed')),

  projectTimeline: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? sanitizeText(val) : 'Not specified')),

  turnstileToken: z
    .string({ required_error: 'Security verification is required' })
    .trim()
    .min(1, 'Security verification token is required'),

  website_url: z.string().optional(), // Honeypot field
});
