'use client';

import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, CheckCircle2, XCircle, Clock, RefreshCw } from 'lucide-react';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/analytics');
      if (res.ok) {
        const json = await res.json();
        setData(json.metrics);
      }
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch('/api/admin/analytics');
        if (res.ok) {
          const json = await res.json();
          if (!ignore) setData(json.metrics);
        }
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  const total = data?.totalLeads || 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-wide text-neutral-100">
            Pipeline Analytics
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Conversion funnel, demand distribution by project category, and response velocity.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#C5A880]' : ''}`} />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {/* Funnel Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#121212] border border-neutral-800">
          <p className="text-xs text-neutral-400">Total Pipeline Value</p>
          <p className="text-3xl font-bold font-serif text-neutral-100 mt-2">{total}</p>
          <p className="text-[10px] text-neutral-500 mt-1">Gross inquiries registered</p>
        </div>
        <div className="p-5 rounded-2xl bg-[#121212] border border-neutral-800">
          <p className="text-xs text-neutral-400">In Active Pipeline</p>
          <p className="text-3xl font-bold font-serif text-sky-400 mt-2">
            {(data?.newLeads || 0) + (data?.contactedLeads || 0) + (data?.followUpLeads || 0)}
          </p>
          <p className="text-[10px] text-sky-400/70 mt-1">Under review or follow-up</p>
        </div>
        <div className="p-5 rounded-2xl bg-[#121212] border border-neutral-800">
          <p className="text-xs text-neutral-400">Converted Customers</p>
          <p className="text-3xl font-bold font-serif text-emerald-400 mt-2">
            {data?.convertedLeads || 0}
          </p>
          <p className="text-[10px] text-emerald-400/70 mt-1">Confirmed interior orders</p>
        </div>
        <div className="p-5 rounded-2xl bg-[#121212] border border-neutral-800">
          <p className="text-xs text-neutral-400">Conversion Rate</p>
          <p className="text-3xl font-bold font-serif text-[#C5A880] mt-2">
            {data?.conversionRate || '0%'}
          </p>
          <p className="text-[10px] text-[#C5A880]/70 mt-1">Won vs. Total enquiries</p>
        </div>
      </div>

      {/* Project Category Distribution */}
      <div className="p-6 rounded-2xl bg-[#121212] border border-neutral-800 space-y-5">
        <h2 className="text-base font-bold font-serif text-neutral-100">
          Customer Requirement Demand Breakdown
        </h2>

        {data?.projectTypeBreakdown && Object.keys(data.projectTypeBreakdown).length > 0 ? (
          <div className="space-y-3">
            {Object.entries(data.projectTypeBreakdown).map(([category, count]) => {
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={category} className="space-y-1 text-xs">
                  <div className="flex justify-between text-neutral-300">
                    <span className="font-medium">{category}</span>
                    <span className="text-[#C5A880] font-semibold">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-neutral-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#C5A880] to-[#8C6D42] rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-neutral-500 py-6 text-center">
            {loading ? 'Aggregating category metrics...' : 'No data recorded yet.'}
          </p>
        )}
      </div>
    </div>
  );
}
