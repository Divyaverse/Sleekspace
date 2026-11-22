'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Search,
  Filter,
  PhoneCall,
  MessageCircle,
  Eye,
  RefreshCw,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  UserPlus,
} from 'lucide-react';

const STATUS_OPTIONS = ['all', 'New', 'Contacted', 'Follow-up', 'Converted', 'Lost'];

const PROJECT_TYPES = [
  'all',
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
];

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [userRole, setUserRole] = useState('employee');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [projectType, setProjectType] = useState('all');
  const [syncStatus, setSyncStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    let ignore = false;
    async function loadTeam() {
      try {
        const res = await fetch('/api/admin/team');
        if (res.ok) {
          const data = await res.json();
          if (!ignore && data.team) setTeamMembers(data.team);
        }
      } catch {
        // Ignored if employee
      }
    }
    loadTeam();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;
    async function loadLeads() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: '20',
        });
        if (search) params.set('search', search);
        if (status !== 'all') params.set('status', status);
        if (projectType !== 'all') params.set('project_type', projectType);
        if (syncStatus !== 'all') params.set('sync_status', syncStatus);

        const res = await fetch(`/api/admin/leads?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          if (!ignore) {
            setLeads(data.leads || []);
            setTotalPages(data.totalPages || 1);
            setTotalCount(data.total || 0);
            if (data.role) setUserRole(data.role);
          }
        }
      } catch (err) {
        console.error('Failed to load leads:', err);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadLeads();
    return () => {
      ignore = true;
    };
  }, [page, search, status, projectType, syncStatus]);

  // Handle in-place status update
  const handleStatusChange = async (leadId, newStatus) => {
    setUpdatingId(leadId);
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, status: newStatus }),
      });

      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l))
        );
      }
    } catch (err) {
      console.error('Status update failed:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  // Handle in-place employee assignment
  const handleAssignChange = async (leadId, newAssignee) => {
    setUpdatingId(leadId);
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, assignedTo: newAssignee || null }),
      });

      if (res.ok) {
        const assigneeProfile = teamMembers.find((m) => m.id === newAssignee);
        setLeads((prev) =>
          prev.map((l) =>
            l.id === leadId
              ? {
                  ...l,
                  assigned_to: newAssignee,
                  profiles: assigneeProfile
                    ? { full_name: assigneeProfile.full_name, email: assigneeProfile.email }
                    : null,
                }
              : l
          )
        );
      }
    } catch (err) {
      console.error('Assignment failed:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-wide text-neutral-100">
            Customer Enquiries
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Total qualified enquiries: <span className="text-[#C5A880] font-semibold">{totalCount}</span>
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchLeads();
          }}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#C5A880]' : ''}`} />
          <span>Refresh List</span>
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="p-4 rounded-2xl bg-[#121212] border border-neutral-800 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search */}
          <div className="md:col-span-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, phone, ref..."
              className="w-full bg-[#181818] border border-neutral-700/80 focus:border-[#C5A880] rounded-xl pl-9 pr-3 py-2 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#181818] border border-neutral-700/80 focus:border-[#C5A880] rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none capitalize"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st} className="bg-neutral-900">
                  Status: {st === 'all' ? 'All Statuses' : st}
                </option>
              ))}
            </select>
          </div>

          {/* Project Type Filter */}
          <div>
            <select
              value={projectType}
              onChange={(e) => {
                setProjectType(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#181818] border border-neutral-700/80 focus:border-[#C5A880] rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none"
            >
              {PROJECT_TYPES.map((pt) => (
                <option key={pt} value={pt} className="bg-neutral-900">
                  Project: {pt === 'all' ? 'All Types' : pt}
                </option>
              ))}
            </select>
          </div>

          {/* Sheets Sync Filter */}
          <div>
            <select
              value={syncStatus}
              onChange={(e) => {
                setSyncStatus(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#181818] border border-neutral-700/80 focus:border-[#C5A880] rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none"
            >
              <option value="all" className="bg-neutral-900">Sync: All Statuses</option>
              <option value="synced" className="bg-neutral-900">Sync: Synced to Sheets</option>
              <option value="pending" className="bg-neutral-900">Sync: Pending</option>
              <option value="failed" className="bg-neutral-900">Sync: Failed / Action Req</option>
            </select>
          </div>
        </div>
      </div>

      {/* Leads Table */}
      <div className="rounded-2xl bg-[#121212] border border-neutral-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="text-[10px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800 bg-neutral-900/60">
              <tr>
                <th className="py-3 px-4">Ref ID</th>
                <th className="py-3 px-4">Customer Details</th>
                <th className="py-3 px-4">Phone & Quick Connect</th>
                <th className="py-3 px-4">Project & Budget</th>
                <th className="py-3 px-4">Location & Timeline</th>
                <th className="py-3 px-4">Pipeline Status</th>
                {['owner', 'admin'].includes(userRole) && (
                  <th className="py-3 px-4">Assigned To</th>
                )}
                <th className="py-3 px-4">Sheets Sync</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-neutral-500">
                    {loading ? 'Fetching enquiries...' : 'No customer enquiries match your filters.'}
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-neutral-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-medium text-[#C5A880]">
                      {lead.lead_reference || lead.id.slice(0, 8)}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-neutral-100">{lead.customer_name}</p>
                      {lead.email ? (
                        <p className="text-[10px] text-neutral-400">{lead.email}</p>
                      ) : (
                        <p className="text-[10px] text-neutral-500 italic">No email provided</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-neutral-200">{lead.phone}</span>
                        <a
                          href={`tel:${lead.phone}`}
                          title="Call Customer Directly"
                          className="p-1 rounded bg-neutral-800 text-sky-400 hover:bg-neutral-700 transition-colors"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                            `Hello ${lead.customer_name}, greetings from SleekSpace! We received your estimate request for ${lead.project_type} in ${lead.project_location} (Ref #${lead.lead_reference}).`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open WhatsApp Chat"
                          className="p-1 rounded bg-emerald-950/80 text-emerald-400 hover:bg-emerald-900 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-neutral-100">{lead.project_type}</p>
                      <p className="text-[10px] text-neutral-400">{lead.project_budget}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-neutral-200">{lead.project_location}</p>
                      <p className="text-[10px] text-[#C5A880]/90">{lead.project_timeline}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={lead.status}
                        disabled={updatingId === lead.id}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                        className={`text-[11px] font-semibold rounded-lg px-2 py-1 border focus:outline-none transition-colors ${
                          lead.status === 'New'
                            ? 'bg-[#C5A880]/15 text-[#C5A880] border-[#C5A880]/30'
                            : lead.status === 'Converted'
                            ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
                            : lead.status === 'Lost'
                            ? 'bg-rose-950/60 text-rose-300 border-rose-800/60'
                            : 'bg-sky-950/60 text-sky-300 border-sky-800/60'
                        }`}
                      >
                        {['New', 'Contacted', 'Follow-up', 'Converted', 'Lost'].map((st) => (
                          <option key={st} value={st} className="bg-neutral-900 text-white">
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    {['owner', 'admin'].includes(userRole) && (
                      <td className="py-3.5 px-4">
                        <select
                          value={lead.assigned_to || ''}
                          disabled={updatingId === lead.id}
                          onChange={(e) => handleAssignChange(lead.id, e.target.value)}
                          className="text-[11px] bg-neutral-900 border border-neutral-700/80 rounded-lg px-2 py-1 text-neutral-200 focus:outline-none focus:border-[#C5A880]"
                        >
                          <option value="">Unassigned</option>
                          {teamMembers.map((member) => (
                            <option key={member.id} value={member.id}>
                              {member.full_name} ({member.role})
                            </option>
                          ))}
                        </select>
                      </td>
                    )}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-medium uppercase tracking-wider ${
                          lead.sheets_sync_status === 'synced'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
                            : lead.sheets_sync_status === 'failed'
                            ? 'bg-rose-950 text-rose-400 border border-rose-800/50'
                            : 'bg-amber-950 text-amber-400 border border-amber-800/50'
                        }`}
                      >
                        <FileSpreadsheet className="w-2.5 h-2.5" />
                        <span>{lead.sheets_sync_status}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/admin/leads/${lead.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[#C5A880] hover:text-white bg-[#C5A880]/10 hover:bg-[#C5A880]/20 border border-[#C5A880]/30 transition-all"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="p-4 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
            <span>
              Page {page} of {totalPages} ({totalCount} total)
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 disabled:opacity-30 hover:bg-neutral-800 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 disabled:opacity-30 hover:bg-neutral-800 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
