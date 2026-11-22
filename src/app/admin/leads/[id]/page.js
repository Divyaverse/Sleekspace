'use client';

import { useState, useEffect, use, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  PhoneCall,
  MessageCircle,
  Mail,
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  RotateCcw,
  UserCheck,
  Send,
  Loader2,
  FileText,
  History,
} from 'lucide-react';

export default function LeadDetailPage({ params }) {
  const unwrappedParams = use(params);
  const leadId = unwrappedParams.id;
  const router = useRouter();

  const [lead, setLead] = useState(null);
  const [followUps, setFollowUps] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState(null);

  // New follow-up form state
  const [newFollowUpDate, setNewFollowUpDate] = useState('');
  const [newFollowUpNotes, setNewFollowUpNotes] = useState('');
  const [newFollowUpOutcome, setNewFollowUpOutcome] = useState('Pending');
  const [submittingFollowUp, setSubmittingFollowUp] = useState(false);

  const refreshLeadDetails = async () => {
    try {
      const res = await fetch(`/api/admin/leads/${leadId}`);
      if (res.ok) {
        const data = await res.json();
        setLead(data.lead);
        setFollowUps(data.followUps || []);
        setActivityLogs(data.activityLogs || []);
      }
    } catch (err) {
      console.error('Failed to refresh lead details:', err);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function loadData() {
      try {
        const [leadRes, teamRes] = await Promise.all([
          fetch(`/api/admin/leads/${leadId}`),
          fetch('/api/admin/team'),
        ]);

        if (leadRes.ok) {
          const leadData = await leadRes.json();
          if (!ignore) {
            setLead(leadData.lead);
            setFollowUps(leadData.followUps || []);
            setActivityLogs(leadData.activityLogs || []);
          }
        }

        if (teamRes.ok) {
          const teamData = await teamRes.json();
          if (!ignore && teamData.team) {
            setTeamMembers(teamData.team);
          }
        }
      } catch (err) {
        console.error('Failed to load lead details:', err);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadData();
    return () => {
      ignore = true;
    };
  }, [leadId]);

  // Handle status update
  const handleStatusChange = async (newStatus) => {
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, status: newStatus }),
      });
      if (res.ok) {
        setLead((prev) => ({ ...prev, status: newStatus }));
        refreshLeadDetails();
      }
    } catch (err) {
      console.error('Status update failed:', err);
    }
  };

  // Handle employee assignment
  const handleAssignChange = async (assignedTo) => {
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, assignedTo: assignedTo || null }),
      });
      if (res.ok) {
        const member = teamMembers.find((m) => m.id === assignedTo);
        setLead((prev) => ({
          ...prev,
          assigned_to: assignedTo,
          profiles: member ? { full_name: member.full_name, email: member.email } : null,
        }));
        refreshLeadDetails();
      }
    } catch (err) {
      console.error('Assignment failed:', err);
    }
  };

  // Handle manual Google Sheets retry
  const handleRetrySync = async () => {
    setSyncing(true);
    setSyncNotice(null);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}/sync`, { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setSyncNotice({ type: 'success', text: data.message });
        setLead((prev) => ({
          ...prev,
          sheets_sync_status: 'synced',
          sheets_synced_at: new Date().toISOString(),
          sheets_sync_error: null,
        }));
      } else {
        setSyncNotice({ type: 'error', text: data.error || 'Retry failed.' });
      }
    } catch {
      setSyncNotice({ type: 'error', text: 'Network error contacting sync endpoint.' });
    } finally {
      setSyncing(false);
    }
  };

  // Handle adding follow-up note
  const handleAddFollowUp = async (e) => {
    e.preventDefault();
    if (!newFollowUpNotes || !newFollowUpDate) return;
    setSubmittingFollowUp(true);

    try {
      const res = await fetch('/api/admin/follow-ups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId,
          followUpDate: newFollowUpDate,
          notes: newFollowUpNotes,
          outcome: newFollowUpOutcome,
          updateLeadStatus: lead.status === 'New' ? 'Follow-up' : undefined,
        }),
      });

      if (res.ok) {
        setNewFollowUpNotes('');
        setNewFollowUpDate('');
        refreshLeadDetails();
      }
    } catch (err) {
      console.error('Follow-up submission failed:', err);
    } finally {
      setSubmittingFollowUp(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-400 flex items-center justify-center gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-[#C5A880]" />
        <span>Loading lead profile...</span>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="py-20 text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto" />
        <h2 className="text-lg font-bold text-neutral-100">Enquiry Not Found</h2>
        <Link href="/admin/leads" className="text-xs text-[#C5A880] underline">
          Return to Enquiries List
        </Link>
      </div>
    );
  }

  const cleanPhone = lead.phone.replace(/[^0-9]/g, '');

  return (
    <div className="space-y-6">
      {/* Top Bar Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-[#C5A880] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Enquiries</span>
        </Link>

        <div className="flex items-center gap-3">
          <span className="text-xs text-neutral-400">Pipeline Status:</span>
          <select
            value={lead.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="text-xs font-semibold rounded-lg px-3 py-1.5 bg-neutral-900 border border-neutral-700 text-neutral-100 focus:outline-none focus:border-[#C5A880]"
          >
            {['New', 'Contacted', 'Follow-up', 'Converted', 'Lost'].map((st) => (
              <option key={st} value={st} className="bg-neutral-900">
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Customer & Project Dossier */}
        <div className="lg:col-span-2 space-y-6">
          {/* Hero Lead Card */}
          <div className="p-6 rounded-2xl bg-[#121212] border border-neutral-800 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="font-mono text-xs uppercase px-2 py-0.5 rounded bg-[#C5A880]/15 text-[#C5A880] border border-[#C5A880]/30">
                  {lead.lead_reference || lead.id.slice(0, 8)}
                </span>
                <h1 className="text-2xl font-bold font-serif text-neutral-100 mt-2">
                  {lead.customer_name}
                </h1>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Registered on{' '}
                  {new Date(lead.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${lead.phone}`}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-neutral-800 hover:bg-neutral-700 text-sky-400 transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Now</span>
                </a>
                <a
                  href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    `Hello ${lead.customer_name}, greetings from SleekSpace! We received your estimate request for ${lead.project_type} in ${lead.project_location} (Ref #${lead.lead_reference}). When is a convenient time to discuss your floor plan?`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-emerald-950 hover:bg-emerald-900 border border-emerald-800/60 text-emerald-300 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-neutral-900/60 border border-neutral-800/80">
              <div>
                <span className="text-[10px] uppercase text-neutral-500 font-semibold tracking-wider">
                  Phone
                </span>
                <p className="text-xs font-semibold text-neutral-100 mt-0.5">{lead.phone}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase text-neutral-500 font-semibold tracking-wider">
                  Email
                </span>
                <p className="text-xs font-semibold text-neutral-100 mt-0.5 truncate">
                  {lead.email || 'N/A'}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase text-neutral-500 font-semibold tracking-wider">
                  Location
                </span>
                <p className="text-xs font-semibold text-neutral-100 mt-0.5">
                  {lead.project_location}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase text-neutral-500 font-semibold tracking-wider">
                  Timeline
                </span>
                <p className="text-xs font-semibold text-[#C5A880] mt-0.5">
                  {lead.project_timeline}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-neutral-900/40 border border-neutral-800">
                <span className="text-[10px] uppercase text-neutral-500 font-semibold tracking-wider">
                  Project Requirement
                </span>
                <p className="text-sm font-semibold text-neutral-100 mt-1">{lead.project_type}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-neutral-900/40 border border-neutral-800">
                <span className="text-[10px] uppercase text-neutral-500 font-semibold tracking-wider">
                  Estimated Budget
                </span>
                <p className="text-sm font-semibold text-neutral-100 mt-1">{lead.project_budget}</p>
              </div>
            </div>
          </div>

          {/* Follow-ups Timeline & Form */}
          <div className="p-6 rounded-2xl bg-[#121212] border border-neutral-800 space-y-6">
            <h2 className="text-base font-bold font-serif text-neutral-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#C5A880]" />
              <span>Customer Follow-up Log</span>
            </h2>

            {/* Add Follow-up Form */}
            <form
              onSubmit={handleAddFollowUp}
              className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-3"
            >
              <h3 className="text-xs font-semibold text-neutral-200 uppercase tracking-wider">
                Log New Customer Touchpoint / Note
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-neutral-400 mb-1">
                    Follow-up Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={newFollowUpDate}
                    onChange={(e) => setNewFollowUpDate(e.target.value)}
                    className="w-full bg-[#161616] border border-neutral-700/80 rounded-lg px-2.5 py-1.5 text-xs text-neutral-100 focus:outline-none focus:border-[#C5A880]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-neutral-400 mb-1">
                    Outcome / Sentiment
                  </label>
                  <select
                    value={newFollowUpOutcome}
                    onChange={(e) => setNewFollowUpOutcome(e.target.value)}
                    className="w-full bg-[#161616] border border-neutral-700/80 rounded-lg px-2.5 py-1.5 text-xs text-neutral-100 focus:outline-none focus:border-[#C5A880]"
                  >
                    <option value="Pending">Pending / Scheduled</option>
                    <option value="Interested">Customer Highly Interested</option>
                    <option value="Site Visit Requested">Site Visit / Showroom Requested</option>
                    <option value="Quotation Sent">Quotation Sent</option>
                    <option value="Budget Negotiation">Budget Negotiation</option>
                    <option value="Postponed">Postponed</option>
                    <option value="Not Interested">Not Interested / Closed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-neutral-400 mb-1">Detailed Notes</label>
                <textarea
                  rows="2"
                  required
                  placeholder="Notes from phone call, design discussion, measurements..."
                  value={newFollowUpNotes}
                  onChange={(e) => setNewFollowUpNotes(e.target.value)}
                  className="w-full bg-[#161616] border border-neutral-700/80 rounded-lg p-2 text-xs text-neutral-100 focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingFollowUp}
                className="py-2 px-4 rounded-lg bg-[#C5A880] text-neutral-950 font-medium text-xs hover:bg-[#d8c19f] transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                {submittingFollowUp ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Record Follow-up Note</span>
              </button>
            </form>

            {/* Follow-up History */}
            <div className="space-y-3">
              {followUps.length === 0 ? (
                <p className="text-xs text-neutral-500 italic py-2">
                  No follow-up notes logged yet.
                </p>
              ) : (
                followUps.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-neutral-900/40 border border-neutral-800/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-neutral-200">
                        {item.outcome || 'Note'}
                      </span>
                      <span className="text-[10px] text-neutral-500">
                        {new Date(item.follow_up_date).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">{item.notes}</p>
                    {item.profiles?.full_name && (
                      <p className="text-[10px] text-neutral-500">
                        Logged by: {item.profiles.full_name}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Google Sheets Health & Assignment */}
        <div className="space-y-6">
          {/* Google Sheets Sync Card */}
          <div className="p-5 rounded-2xl bg-[#121212] border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs uppercase font-semibold text-neutral-400 tracking-wider flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Google Sheets Sync</span>
              </h2>
              <span
                className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                  lead.sheets_sync_status === 'synced'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/60'
                    : lead.sheets_sync_status === 'failed'
                    ? 'bg-rose-950 text-rose-400 border border-rose-800/60'
                    : 'bg-amber-950 text-amber-400 border border-amber-800/60'
                }`}
              >
                {lead.sheets_sync_status}
              </span>
            </div>

            <p className="text-xs text-neutral-400">
              {lead.sheets_sync_status === 'synced' ? (
                <>
                  Synced to master spreadsheet on{' '}
                  <span className="text-neutral-200">
                    {new Date(lead.sheets_synced_at || lead.created_at).toLocaleTimeString()}
                  </span>
                  .
                </>
              ) : lead.sheets_sync_status === 'failed' ? (
                <span className="text-rose-400">
                  Sync error: {lead.sheets_sync_error || 'Network error communicating with Google Sheets.'}
                </span>
              ) : (
                'Sync is queued and pending execution.'
              )}
            </p>

            {syncNotice && (
              <div
                className={`p-2.5 rounded-lg text-xs ${
                  syncNotice.type === 'success'
                    ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/50'
                    : 'bg-rose-950/40 text-rose-300 border border-rose-800/50'
                }`}
              >
                {syncNotice.text}
              </div>
            )}

            <button
              onClick={handleRetrySync}
              disabled={syncing}
              className="w-full py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700/80 text-xs font-medium text-neutral-200 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin text-[#C5A880]' : ''}`} />
              <span>{syncing ? 'Retrying Synchronization...' : 'Retry Google Sheets Sync'}</span>
            </button>
          </div>

          {/* Assignment Card */}
          <div className="p-5 rounded-2xl bg-[#121212] border border-neutral-800 space-y-3">
            <h2 className="text-xs uppercase font-semibold text-neutral-400 tracking-wider flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#C5A880]" />
              <span>Assigned Representative</span>
            </h2>

            <select
              value={lead.assigned_to || ''}
              onChange={(e) => handleAssignChange(e.target.value)}
              className="w-full bg-[#181818] border border-neutral-700/80 rounded-xl p-2.5 text-xs text-neutral-100 focus:outline-none focus:border-[#C5A880]"
            >
              <option value="">Unassigned</option>
              {teamMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.full_name} ({m.role})
                </option>
              ))}
            </select>
          </div>

          {/* Activity Logs Timeline */}
          <div className="p-5 rounded-2xl bg-[#121212] border border-neutral-800 space-y-3">
            <h2 className="text-xs uppercase font-semibold text-neutral-400 tracking-wider flex items-center gap-2">
              <History className="w-4 h-4 text-neutral-400" />
              <span>Audit Trail</span>
            </h2>

            <div className="space-y-2 text-xs">
              {activityLogs.length === 0 ? (
                <p className="text-neutral-500 italic">No activity recorded yet.</p>
              ) : (
                activityLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-lg bg-neutral-900/40 border border-neutral-800/60"
                  >
                    <div className="flex items-center justify-between text-[10px] text-neutral-500">
                      <span className="font-semibold text-neutral-300 capitalize">
                        {log.action.replace(/_/g, ' ')}
                      </span>
                      <span>
                        {new Date(log.created_at).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
