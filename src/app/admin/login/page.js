'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Mail, Lock, Loader2, ArrowRight, AlertCircle, Info } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || '/admin';
  const noticeParam = searchParams.get('notice');
  const errorParam = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(
    errorParam === 'unauthorized'
      ? 'Access denied. You do not have permissions for that area.'
      : errorParam === 'account_deactivated'
      ? 'Your account has been deactivated. Please contact the owner.'
      : ''
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || 'Authentication failed. Please verify credentials.');
      } else {
        router.push(nextUrl);
        router.refresh();
      }
    } catch {
      setErrorMessage('Network error occurred. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-[#121212] border border-neutral-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Subtle Luxury Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-[#C5A880]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="text-center mb-8 relative z-10">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#C5A880] to-[#8C6D42] text-neutral-950 font-bold flex items-center justify-center mx-auto mb-3 shadow-lg shadow-[#C5A880]/20">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="font-serif text-2xl font-bold tracking-wide text-neutral-100">
          Sleek<span className="text-[#C5A880]">Space</span> CRM
        </h1>
        <p className="text-xs text-neutral-400 mt-1 uppercase tracking-widest">
          Internal Operations Portal
        </p>
      </div>

      {noticeParam === 'setup_required' && (
        <div className="mb-6 p-3.5 rounded-xl bg-amber-950/30 border border-amber-800/50 flex items-start gap-3 text-amber-200 text-xs">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <div>
            <p className="font-semibold">Setup Notice</p>
            <p className="text-amber-300/80 mt-0.5">
              Supabase credentials have not been configured yet. Add them to your environment to access live team and database records.
            </p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 p-3.5 rounded-xl bg-rose-950/30 border border-rose-800/50 flex items-start gap-3 text-rose-200 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
        <div>
          <label className="block text-xs font-medium text-neutral-300 mb-1.5 uppercase tracking-wider">
            Work Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@sleekspace.in"
              className="w-full bg-[#181818] border border-neutral-700/80 focus:border-[#C5A880] rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none transition-colors"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-neutral-300 uppercase tracking-wider">
              Password
            </label>
            <Link
              href="/admin/reset-password"
              className="text-xs text-[#C5A880] hover:text-[#d8bf9c] transition-colors"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-[#181818] border border-neutral-700/80 focus:border-[#C5A880] rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 py-3 px-4 rounded-xl font-medium text-sm text-neutral-950 bg-gradient-to-r from-[#C5A880] to-[#b39366] hover:from-[#d2b894] hover:to-[#c5a880] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#C5A880]/15 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Authenticating...</span>
            </>
          ) : (
            <>
              <span>Sign In to CRM</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-neutral-800 text-center">
        <p className="text-[11px] text-neutral-400">
          Invitation-only access. Public registrations are strictly disabled.
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#080808]">
      <Suspense
        fallback={
          <div className="text-center text-neutral-400 flex items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#C5A880]" />
            <span>Loading portal...</span>
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
