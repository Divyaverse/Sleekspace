'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CalendarCheck, Clock, CheckCircle2, PhoneCall, MessageCircle, AlertCircle, RefreshCw } from 'lucide-react';

export default function FollowUpsPage() {
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFollowUps = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/follow-ups');
      if (res.ok) {
        const data = await res.json();
        setFollowUps(data.followUps || []);
      }
    } catch (err) {
      console.error('Failed to load follow-ups:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch('/api/admin/follow-ups');
        if (res.ok) {
          const data = await res.json();
          if (!ignore) setFollowUps(data.followUps || []);
        }
      } catch (err) {
        console.error('Failed to load follow-ups:', err);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-wide text-neutral-100">
            Follow-up Planner
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Scheduled appointments, site visit follow-ups, and quotation negotiations.
          </p>
        </div>

        <button
          onClick={fetchFollowUps}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#C5A880]' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="rounded-2xl bg-[#121212] border border-neutral-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="text-[10px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800 bg-neutral-900/60">
              <tr>
                <th className="py-3 px-4">Follow-up Date</th>
                <th className="py-3 px-4">Customer & Ref</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Status / Outcome</th>
                <th className="py-3 px-4">Notes</th>
                <th className="py-3 px-4">Assigned Agent</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {followUps.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-neutral-500">
                    {loading ? 'Loading scheduled follow-ups...' : 'No upcoming follow-ups scheduled.'}
                  </td>
                </tr>
              ) : (
                followUps.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-medium text-neutral-100 whitespace-nowrap">
                      {new Date(item.follow_up_date).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-neutral-100">
                        {item.leads?.customer_name || 'Customer'}
                      </p>
                      <p className="text-[10px] text-[#C5A880] font-mono">
                        {item.leads?.lead_reference || 'REF'}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span>{item.leads?.phone}</span>
                        {item.leads?.phone && (
                          <a
                            href={`tel:${item.leads.phone}`}
                            className="p-1 rounded bg-neutral-800 text-sky-400 hover:bg-neutral-700"
                          >
                            <PhoneCall className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-neutral-200">
                      {item.leads?.project_type || 'UPVC Project'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-950 text-sky-300 border border-sky-800/50">
                        {item.outcome || 'Pending'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs truncate text-neutral-300">
                      {item.notes}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-400">
                      {item.profiles?.full_name || 'Agent'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {item.lead_id && (
                        <Link
                          href={`/admin/leads/${item.lead_id}`}
                          className="text-xs text-[#C5A880] hover:text-[#d3ba96] font-medium"
                        >
                          View Lead
                        </Link>
                      )}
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
