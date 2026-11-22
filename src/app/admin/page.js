'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  Sparkles,
  PhoneCall,
  MessageCircle,
  Clock,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  Search,
  AlertTriangle,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState({
    totalLeads: 0,
    newLeads: 0,
    contactedLeads: 0,
    followUpLeads: 0,
    convertedLeads: 0,
    lostLeads: 0,
    conversionRate: '0%',
    sheetsSync: { synced: 0, pending: 0, failed: 0 },
  });

  const [recentLeads, setRecentLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, leadsRes] = await Promise.all([
        fetch('/api/admin/analytics'),
        fetch('/api/admin/leads?limit=8'),
      ]);

      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        if (analyticsData.metrics) {
          setMetrics(analyticsData.metrics);
        }
      }

      if (leadsRes.ok) {
        const leadsData = await leadsRes.json();
        if (leadsData.leads) {
          setRecentLeads(leadsData.leads);
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const [analyticsRes, leadsRes] = await Promise.all([
          fetch('/api/admin/analytics'),
          fetch('/api/admin/leads?limit=8'),
        ]);

        if (analyticsRes.ok) {
          const analyticsData = await analyticsRes.json();
          if (!ignore && analyticsData.metrics) {
            setMetrics(analyticsData.metrics);
          }
        }

        if (leadsRes.ok) {
          const leadsData = await leadsRes.json();
          if (!ignore && leadsData.leads) {
            setRecentLeads(leadsData.leads);
          }
        }
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  const kpis = [
    {
      title: 'Total Enquiries',
      value: metrics.totalLeads,
      icon: Users,
      color: 'text-neutral-100',
      border: 'border-neutral-800',
      badge: 'All Time',
    },
    {
      title: 'New Enquiries',
      value: metrics.newLeads,
      icon: Sparkles,
      color: 'text-[#C5A880]',
      border: 'border-[#C5A880]/30',
      badge: 'Action Needed',
    },
    {
      title: 'In Follow-up',
      value: metrics.followUpLeads + metrics.contactedLeads,
      icon: Clock,
      color: 'text-sky-400',
      border: 'border-sky-800/30',
      badge: 'Active',
    },
    {
      title: 'Converted (Won)',
      value: metrics.convertedLeads,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      border: 'border-emerald-800/30',
      badge: metrics.conversionRate,
    },
    {
      title: 'Lost Leads',
      value: metrics.lostLeads,
      icon: XCircle,
      color: 'text-rose-400',
      border: 'border-rose-800/30',
      badge: 'Archived',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800/80">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-wide text-neutral-100">
            Operations Overview
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Real-time enquiry pipeline, customer follow-ups, and spreadsheet sync health.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#C5A880]' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            href="/admin/leads"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium bg-[#C5A880] text-neutral-950 hover:bg-[#d4b993] transition-all shadow-md shadow-[#C5A880]/10"
          >
            <span>View All Enquiries</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 md:gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.title}
              className={`p-4 md:p-5 rounded-2xl bg-[#121212] border ${kpi.border} flex flex-col justify-between shadow-sm hover:border-neutral-700 transition-all`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] md:text-xs text-neutral-400 font-medium">
                  {kpi.title}
                </span>
                <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-neutral-800/70 text-neutral-300">
                  {kpi.badge}
                </span>
              </div>
              <div className="flex items-baseline justify-between mt-1">
                <span className={`text-2xl md:text-3xl font-bold font-serif ${kpi.color}`}>
                  {kpi.value}
                </span>
                <Icon className={`w-5 h-5 ${kpi.color} opacity-80`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Sheets Sync Health Banner */}
      <div className="p-4 rounded-2xl bg-[#121212] border border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/40 border border-emerald-800/50 flex items-center justify-center text-emerald-400">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-neutral-100 flex items-center gap-2">
              <span>Google Sheets Dual Sync Status</span>
              {metrics.sheetsSync?.failed > 0 ? (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800/60 font-medium flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> {metrics.sheetsSync.failed} Failed
                </span>
              ) : (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/60 font-medium">
                  Operational
                </span>
              )}
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Supabase primary PostgreSQL $\longleftrightarrow$ Google Sheets secondary copy.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs">
          <div className="text-center md:text-right">
            <p className="text-neutral-500 text-[10px] uppercase tracking-wider">Synced Rows</p>
            <p className="text-emerald-400 font-semibold text-sm">
              {metrics.sheetsSync?.synced || 0}
            </p>
          </div>
          <div className="text-center md:text-right">
            <p className="text-neutral-500 text-[10px] uppercase tracking-wider">Pending</p>
            <p className="text-amber-400 font-semibold text-sm">
              {metrics.sheetsSync?.pending || 0}
            </p>
          </div>
          <div className="text-center md:text-right">
            <p className="text-neutral-500 text-[10px] uppercase tracking-wider">Sync Failures</p>
            <p className="text-rose-400 font-semibold text-sm">
              {metrics.sheetsSync?.failed || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Enquiries Section */}
      <div className="p-5 md:p-6 rounded-2xl bg-[#121212] border border-neutral-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-neutral-100 font-serif">
              Recent Customer Enquiries
            </h2>
            <p className="text-xs text-neutral-400">
              Latest incoming leads qualified via bot protection and location checks.
            </p>
          </div>
          <Link
            href="/admin/leads"
            className="text-xs text-[#C5A880] hover:text-[#dfcaa8] flex items-center gap-1 font-medium"
          >
            <span>Open Enquiries Manager</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="text-[10px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800 bg-neutral-900/50">
              <tr>
                <th className="py-3 px-3">Lead Ref</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Phone & Quick Action</th>
                <th className="py-3 px-3">Project Type</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Sheets Sync</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {recentLeads.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-neutral-500">
                    {loading ? 'Loading enquiries...' : 'No customer enquiries recorded yet.'}
                  </td>
                </tr>
              ) : (
                recentLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-neutral-900/40 transition-colors">
                    <td className="py-3 px-3 font-mono font-medium text-[#C5A880]">
                      {lead.lead_reference || lead.id.slice(0, 8)}
                    </td>
                    <td className="py-3 px-3 font-medium text-neutral-100">
                      {lead.customer_name}
                      {lead.email && (
                        <p className="text-[10px] text-neutral-500 font-normal">{lead.email}</p>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span>{lead.phone}</span>
                        <a
                          href={`tel:${lead.phone}`}
                          title="Click to Call"
                          className="p-1 rounded bg-neutral-800 text-sky-400 hover:bg-neutral-700 transition-colors"
                        >
                          <PhoneCall className="w-3 h-3" />
                        </a>
                        <a
                          href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                            `Hi ${lead.customer_name}, thank you for contacting SleekSpace regarding your ${lead.project_type} project (#${lead.lead_reference}).`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Click to WhatsApp"
                          className="p-1 rounded bg-emerald-950/80 text-emerald-400 hover:bg-emerald-900 transition-colors"
                        >
                          <MessageCircle className="w-3 h-3" />
                        </a>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-neutral-200">{lead.project_type}</td>
                    <td className="py-3 px-3 text-neutral-400">{lead.project_location}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                          lead.status === 'New'
                            ? 'bg-[#C5A880]/20 text-[#C5A880] border border-[#C5A880]/30'
                            : lead.status === 'Converted'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
                            : lead.status === 'Lost'
                            ? 'bg-rose-950 text-rose-400 border border-rose-800/50'
                            : 'bg-sky-950 text-sky-400 border border-sky-800/50'
                        }`}
                      >
                        {lead.status}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-medium ${
                          lead.sheets_sync_status === 'synced'
                            ? 'bg-emerald-950/70 text-emerald-400'
                            : lead.sheets_sync_status === 'failed'
                            ? 'bg-rose-950/70 text-rose-400'
                            : 'bg-amber-950/70 text-amber-400'
                        }`}
                      >
                        {lead.sheets_sync_status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Link
                        href={`/admin/leads/${lead.id}`}
                        className="text-xs text-[#C5A880] hover:text-[#d3ba96] font-medium"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
