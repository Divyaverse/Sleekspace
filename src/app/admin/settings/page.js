'use client';

import { ShieldCheck, Database, FileSpreadsheet, Lock, Server } from 'lucide-react';

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-neutral-800">
        <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-wide text-neutral-100">
          System & Service Integrations
        </h1>
        <p className="text-xs text-neutral-400 mt-1">
          Infrastructure health, database connections, and credential security verification.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Supabase Status */}
        <div className="p-5 rounded-2xl bg-[#121212] border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-emerald-400" />
              <h2 className="text-sm font-semibold text-neutral-100">Supabase PostgreSQL</h2>
            </div>
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/60">
              Primary Source
            </span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Houses tables: <code className="text-[#C5A880]">leads</code>, <code className="text-[#C5A880]">profiles</code>, <code className="text-[#C5A880]">follow_ups</code>, and <code className="text-[#C5A880]">activity_logs</code> with Row Level Security (RLS).
          </p>
        </div>

        {/* Google Sheets Status */}
        <div className="p-5 rounded-2xl bg-[#121212] border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
              <h2 className="text-sm font-semibold text-neutral-100">Google Sheets Dual-Sync</h2>
            </div>
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-800/60">
              Secondary Copy
            </span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Idempotent synchronization with deduplication keying based on <code className="text-[#C5A880]">lead_reference</code>. Failures never drop Supabase leads.
          </p>
        </div>

        {/* Cloudflare Turnstile */}
        <div className="p-5 rounded-2xl bg-[#121212] border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#C5A880]" />
              <h2 className="text-sm font-semibold text-neutral-100">Cloudflare Turnstile</h2>
            </div>
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/60">
              Active Guard
            </span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Protects public estimate form submissions. Token verified server-side on <code className="text-[#C5A880]">POST /api/leads</code>.
          </p>
        </div>

        {/* Rate Limiting */}
        <div className="p-5 rounded-2xl bg-[#121212] border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-purple-400" />
              <h2 className="text-sm font-semibold text-neutral-100">Rate Limiter & Duplicate Guard</h2>
            </div>
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800/60">
              3 req / 10m
            </span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Sliding window rate-limiting per IP and 5-minute duplicate submission guard on identical customer telephone numbers.
          </p>
        </div>
      </div>
    </div>
  );
}
