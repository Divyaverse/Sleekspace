'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Send,
  Loader2,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Building2,
  Calendar,
  Sparkles,
  ArrowRight,
  Phone,
  IndianRupee,
  MapPin
} from 'lucide-react';
import Turnstile, { isLiveTurnstileConfigured } from './Turnstile';
import { VALID_TIMELINES, VALID_BUDGETS } from '@/lib/leadValidation';

const PROJECT_REQUIREMENTS = [
  'Modular Kitchen',
  'Wardrobe',
  'TV Cabinet / Unit',
  'Door',
  'Bed',
  'Partition & Louvers',
  'Wall Ceiling & Paneling',
  'Temple / Mandir',
  'Malia (Loft Storage)',
  'Dressing Table',
  'Table / Sideboard',
  'Office Furniture',
  'Full Home UPVC Interior',
  'Others (Custom Project)',
];

export default function ContactModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    projectRequirement: '',
    customRequirement: '',
    projectLocation: '',
    projectBudget: '',
    projectTimeline: '',
    turnstileToken: '',
    website_url: '', // Honeypot
  });

  const [validationError, setValidationError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedLead, setSubmittedLead] = useState(null); // When set, displays Success Screen

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationError('');
  };

  const turnstileEnabled = isLiveTurnstileConfigured();

  const handleTurnstileVerify = useCallback((token) => {
    setFormData((prev) => ({ ...prev, turnstileToken: token }));
    setValidationError('');
  }, []);

  const handleTurnstileExpire = useCallback(() => {
    setFormData((prev) => ({ ...prev, turnstileToken: '' }));
  }, []);

  const handleTurnstileError = useCallback(() => {
    setValidationError('Security challenge failed to load. Please refresh.');
  }, []);

  const handleModalClose = () => {
    onClose();
    // Reset state after closing animation
    setTimeout(() => {
      setSubmittedLead(null);
      setValidationError('');
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        projectRequirement: '',
        customRequirement: '',
        projectLocation: '',
        projectBudget: '',
        projectTimeline: '',
        turnstileToken: '',
        website_url: '',
      });
    }, 300);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side quick check
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      setValidationError('Please enter your full name (minimum 2 characters).');
      return;
    }

    const phoneDigits = formData.phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      setValidationError('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    if (!formData.projectLocation.trim()) {
      setValidationError('Please enter your project location (e.g., Dombivali, Thane, Kalyan).');
      return;
    }

    if (!formData.projectRequirement) {
      setValidationError('Please select a project requirement.');
      return;
    }

    if (formData.projectRequirement === 'Others (Custom Project)' && !formData.customRequirement.trim()) {
      setValidationError('Please specify your custom project requirement.');
      return;
    }

    if (turnstileEnabled && !formData.turnstileToken) {
      setValidationError('Please complete the security verification challenge below.');
      return;
    }

    setIsSubmitting(true);
    setValidationError('');

    const payload = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: phoneDigits,
      projectRequirement: formData.projectRequirement,
      customRequirement:
        formData.projectRequirement === 'Others (Custom Project)'
          ? formData.customRequirement.trim()
          : '',
      projectLocation: formData.projectLocation.trim(),
      projectBudget: formData.projectBudget || 'Flexible / To be discussed',
      projectTimeline: formData.projectTimeline || 'Not specified',
      turnstileToken: formData.turnstileToken || 'turnstile-unconfigured',
      website_url: formData.website_url, // Honeypot
    };

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to submit enquiry. Please try again.');
      }

      // Success: Save lead details for the confirmation screen
      setIsSubmitting(false);
      setSubmittedLead({
        leadId: result.leadId || 'SLK-' + Date.now().toString(36).toUpperCase(),
        ...payload,
      });

    } catch (err) {
      console.error('Lead submission error:', err);
      setIsSubmitting(false);
      setValidationError(err.message || 'An error occurred while saving your enquiry. Please retry.');
      // Do NOT automatically redirect or show false success!
    }
  };

  // Build pre-filled WhatsApp link for the optional manual continuation button
  const getWhatsAppLink = (lead) => {
    if (!lead) return 'https://wa.me/919076434343';

    const requirementText =
      lead.projectRequirement === 'Others (Custom Project)' && lead.customRequirement
        ? lead.customRequirement
        : lead.projectRequirement;

    const prefilledText =
      `*New Enquiry - SleekSpace UPVC*\n` +
      `*Ref ID:* #${lead.leadId}\n` +
      `*Name:* ${lead.fullName}\n` +
      `*Phone:* +91 ${lead.phone}\n` +
      (lead.email ? `*Email:* ${lead.email}\n` : '') +
      `*Location:* ${lead.projectLocation}\n` +
      `*Requirement:* ${requirementText}\n` +
      `*Budget:* ${lead.projectBudget || 'Flexible'}\n` +
      `*Timeline:* ${lead.projectTimeline || 'Not specified'}\n\n` +
      `Hello SleekSpace team, I have submitted my enquiry and would like to discuss design options and estimates!`;

    return `https://wa.me/919076434343?text=${encodeURIComponent(prefilledText)}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleModalClose}
            className="fixed inset-0 bg-[#0a1714]/85 backdrop-blur-md cursor-pointer"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 260 }}
            className="relative w-full max-w-xl bg-[#121212] border border-[#262626] rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-8 overflow-hidden z-10 max-h-[90dvh] flex flex-col"
          >
            {/* Design Highlights */}
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-forest-500 via-oak-400 to-forest-700 pointer-events-none" />
            <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-forest-700/10 blur-3xl pointer-events-none" />

            {/* Modal Header */}
            <div className="flex justify-between items-start mb-4 pb-2.5 border-b border-neutral-800/60 shrink-0 gap-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-oak-400 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-oak-400" />
                  SleekSpace Bespoke UPVC
                </span>
                <h3 className="font-serif text-xl sm:text-2xl text-white mt-0.5">
                  {submittedLead ? 'Enquiry Confirmed' : 'Request Free Estimate'}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleModalClose}
                className="w-10 h-10 -mr-1 -mt-1 rounded-full bg-neutral-900 border border-neutral-700 hover:border-neutral-500 flex items-center justify-center text-neutral-300 hover:text-white transition-colors cursor-pointer shrink-0 active:scale-95"
                aria-label="Close modal"
              >
                <X className="w-4 h-4 pointer-events-none" />
              </button>
            </div>

            {/* Scrollable Body Content */}
            <div className="overflow-y-auto dark-scrollbar pr-1.5 -mr-1 space-y-4">
              
              {/* === STATE A: SUCCESS CONFIRMATION SCREEN === */}
              {submittedLead ? (
                <div className="py-2 space-y-5">
                  {/* Status Banner */}
                  <div className="text-center py-4 bg-forest-950/40 border border-forest-500/30 rounded-2xl p-4">
                    <div className="w-14 h-14 mx-auto rounded-full bg-forest-900/80 border border-forest-400/50 flex items-center justify-center text-forest-300 mb-3 shadow-lg">
                      <CheckCircle2 className="w-8 h-8 text-forest-400" />
                    </div>
                    <h4 className="text-lg font-serif text-white font-normal">
                      Thank You, <span className="font-semibold text-oak-300">{submittedLead.fullName}</span>!
                    </h4>
                    <p className="text-xs text-neutral-300 mt-1 max-w-md mx-auto font-light leading-relaxed">
                      Your estimate enquiry has been recorded in our system. Our team at Katai Naka, Dombivali will review your specs and contact you within 24 hours.
                    </p>
                    <div className="inline-block mt-3 px-3 py-1 bg-neutral-900/90 border border-neutral-800 rounded-full text-[11px] font-mono text-neutral-400">
                      Ref ID: <span className="text-oak-400 font-bold">{submittedLead.leadId}</span>
                    </div>
                  </div>

                  {/* Summary Details Card */}
                  <div className="bg-[#181818] border border-neutral-800 rounded-2xl p-4 text-xs space-y-2.5">
                    <div className="flex justify-between items-center pb-2 border-b border-neutral-800/80 text-neutral-400">
                      <span>Requirement:</span>
                      <span className="text-white font-medium text-right">
                        {submittedLead.projectRequirement}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-neutral-800/80 text-neutral-400">
                      <span>Location:</span>
                      <span className="text-white font-medium text-right">
                        {submittedLead.projectLocation}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-neutral-800/80 text-neutral-400">
                      <span>Phone:</span>
                      <span className="text-white font-mono text-right">
                        +91 {submittedLead.phone}
                      </span>
                    </div>
                    {submittedLead.projectBudget && submittedLead.projectBudget !== 'Flexible / To be discussed' && (
                      <div className="flex justify-between items-center pb-2 border-b border-neutral-800/80 text-neutral-400">
                        <span>Budget Range:</span>
                        <span className="text-oak-300 font-medium text-right">
                          {submittedLead.projectBudget}
                        </span>
                      </div>
                    )}
                    {submittedLead.projectTimeline && submittedLead.projectTimeline !== 'Not specified' && (
                      <div className="flex justify-between items-center text-neutral-400">
                        <span>Timeline:</span>
                        <span className="text-white font-medium text-right">
                          {submittedLead.projectTimeline}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* OPTIONAL WHATSAPP HAND-OFF BUTTON (NOT AUTOMATIC) */}
                  <div className="pt-1 space-y-3">
                    <a
                      href={getWhatsAppLink(submittedLead)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cursor-pointer w-full bg-[#25D366] hover:bg-[#20ba59] text-white py-3.5 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2 group text-center"
                    >
                      <MessageCircle className="w-4.5 h-4.5 group-hover:scale-110 transition-transform" />
                      <span>Continue on WhatsApp (Optional)</span>
                    </a>
                    
                    <p className="text-[11px] text-neutral-500 text-center font-light leading-relaxed">
                      Optional: Open WhatsApp to instantly send photos, floor plans, or chat directly with our Dombivali design team.
                    </p>

                    <button
                      type="button"
                      onClick={handleModalClose}
                      className="cursor-pointer w-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 text-neutral-300 py-2.5 rounded-xl text-xs font-medium transition-colors"
                    >
                      Done / Close Window
                    </button>
                  </div>
                </div>
              ) : (

                /* === STATE B: ESTIMATE FORM === */
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  
                  {/* Validation Error banner */}
                  {validationError && (
                    <div className="bg-red-950/40 border border-red-500/30 rounded-xl p-3.5 space-y-2.5">
                      <div className="flex items-start gap-2.5">
                        <span className="text-red-400 text-xs font-semibold leading-tight uppercase font-mono mt-0.5 animate-pulse shrink-0">
                          Error:
                        </span>
                        <p className="text-red-300 text-xs font-light leading-relaxed">
                          {validationError}
                        </p>
                      </div>
                      {validationError.toLowerCase().includes('whatsapp') && (
                        <a
                          href={getWhatsAppLink({
                            ...formData,
                            phone: formData.phone.replace(/\D/g, ''),
                            leadId: 'DIRECT',
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white py-2.5 px-4 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-sm"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" />
                          <span>Send Enquiry on WhatsApp Now</span>
                        </a>
                      )}
                    </div>
                  )}

                  {/* Hidden honeypot field */}
                  <input
                    type="text"
                    name="website_url"
                    value={formData.website_url}
                    onChange={handleChange}
                    style={{ display: 'none' }}
                    tabIndex={-1}
                    autoComplete="off"
                  />

                  {/* Field: Full Name */}
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1"
                    >
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="e.g., Jane Doe"
                      className="w-full bg-[#1c1c1c] border border-[#2b2b2b] focus:border-oak-500 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none transition-colors"
                      required
                    />
                  </div>

                  {/* Row: Phone & Location (2 columns on sm+) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Phone Number */}
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1"
                      >
                        10-Digit Mobile <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 text-xs font-mono font-medium">
                          +91
                        </span>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="9076434343"
                          maxLength={10}
                          className="w-full bg-[#1c1c1c] border border-[#2b2b2b] focus:border-oak-500 rounded-xl pl-12 pr-3 py-2.5 text-base sm:text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none transition-colors font-mono"
                          required
                        />
                      </div>
                    </div>

                    {/* Project Location */}
                    <div>
                      <label
                        htmlFor="projectLocation"
                        className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1"
                      >
                        Project Location <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <MapPin className="w-3.5 h-3.5 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          id="projectLocation"
                          name="projectLocation"
                          value={formData.projectLocation}
                          onChange={handleChange}
                          placeholder="e.g., Dombivali East, Thane"
                          className="w-full bg-[#1c1c1c] border border-[#2b2b2b] focus:border-oak-500 rounded-xl pl-9 pr-3 py-2.5 text-base sm:text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none transition-colors"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row: Email & Project Requirement (2 columns on sm+) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Email (Optional) */}
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1"
                      >
                        Email Address <span className="text-neutral-500 font-normal">(Optional)</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="jane@example.com"
                        className="w-full bg-[#1c1c1c] border border-[#2b2b2b] focus:border-oak-500 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none transition-colors"
                      />
                    </div>

                    {/* Project Requirement */}
                    <div>
                      <label
                        htmlFor="projectRequirement"
                        className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1"
                      >
                        Requirement <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="projectRequirement"
                        name="projectRequirement"
                        value={formData.projectRequirement}
                        onChange={handleChange}
                        className="w-full bg-[#1c1c1c] border border-[#2b2b2b] focus:border-oak-500 rounded-xl px-3 py-2.5 text-base sm:text-sm text-neutral-300 focus:text-neutral-100 focus:outline-none transition-colors cursor-pointer"
                        required
                      >
                        <option value="" disabled>-- Select Requirement --</option>
                        {PROJECT_REQUIREMENTS.map((req) => (
                          <option key={req} value={req}>
                            {req}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Conditional: Custom Requirement Textarea */}
                  {formData.projectRequirement === 'Others (Custom Project)' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <label
                        htmlFor="customRequirement"
                        className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1"
                      >
                        Specify Details <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        id="customRequirement"
                        name="customRequirement"
                        value={formData.customRequirement}
                        onChange={handleChange}
                        rows="2"
                        placeholder="Mention dimensions, rooms, finishes or custom needs..."
                        className="w-full bg-[#1c1c1c] border border-[#2b2b2b] focus:border-oak-500 rounded-xl px-3 py-2 text-base sm:text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none transition-colors resize-none"
                      />
                    </motion.div>
                  )}

                  {/* Row: Budget & Timeline Qualification (2 columns on sm+) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Budget Range */}
                    <div>
                      <label
                        htmlFor="projectBudget"
                        className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1"
                      >
                        Estimated Budget <span className="text-neutral-500 font-normal">(Optional)</span>
                      </label>
                      <select
                        id="projectBudget"
                        name="projectBudget"
                        value={formData.projectBudget}
                        onChange={handleChange}
                        className="w-full bg-[#1c1c1c] border border-[#2b2b2b] focus:border-oak-500 rounded-xl px-3 py-2.5 text-base sm:text-xs text-neutral-300 focus:text-neutral-100 focus:outline-none transition-colors cursor-pointer"
                      >
                        <option value="">Flexible / Not decided</option>
                        {VALID_BUDGETS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Timeline */}
                    <div>
                      <label
                        htmlFor="projectTimeline"
                        className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1"
                      >
                        Project Timeline <span className="text-neutral-500 font-normal">(Optional)</span>
                      </label>
                      <select
                        id="projectTimeline"
                        name="projectTimeline"
                        value={formData.projectTimeline}
                        onChange={handleChange}
                        className="w-full bg-[#1c1c1c] border border-[#2b2b2b] focus:border-oak-500 rounded-xl px-3 py-2.5 text-base sm:text-xs text-neutral-300 focus:text-neutral-100 focus:outline-none transition-colors cursor-pointer"
                      >
                        <option value="">Select Timeline</option>
                        {VALID_TIMELINES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Cloudflare Turnstile Bot Protection Widget */}
                  <Turnstile
                    onVerify={handleTurnstileVerify}
                    onExpire={handleTurnstileExpire}
                    onError={handleTurnstileError}
                  />

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="cursor-pointer w-full bg-forest-700 hover:bg-forest-600 text-white py-3.5 rounded-xl text-xs font-semibold uppercase tracking-widest shadow-md transition-all duration-300 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying & Saving...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 text-oak-300 group-hover:scale-110 transition-transform" />
                        <span>Submit Estimate Request</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-2 text-[10px] text-neutral-500 font-light pt-1">
                    <ShieldCheck className="w-3 h-3 text-forest-500 shrink-0" />
                    <span>
                      {turnstileEnabled
                        ? 'Protected by Cloudflare Turnstile. Your data is strictly confidential.'
                        : 'Encrypted & spam-protected submission. Your data is strictly confidential.'}
                    </span>
                  </div>

                </form>
              )}

            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
