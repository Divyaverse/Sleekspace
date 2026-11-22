'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  BarChart3,
  ShieldCheck,
  Settings,
  LogOut,
  Menu,
  X,
  PhoneCall,
  Sparkles,
  ChevronRight,
  UserCheck,
} from 'lucide-react';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Exclude shell on login and password reset pages
  const isAuthPage =
    pathname === '/admin/login' || pathname === '/admin/reset-password';

  useEffect(() => {
    if (isAuthPage) return;

    let ignore = false;
    async function checkUser() {
      try {
        const res = await fetch('/api/admin/leads?limit=1');
        if (res.ok) {
          const data = await res.json();
          if (!ignore && data.role) {
            setCurrentUser({ role: data.role });
          }
        }
      } catch (err) {
        console.error('Failed to load user state:', err);
      }
    }

    checkUser();
    return () => {
      ignore = true;
    };
  }, [pathname, isAuthPage]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  if (isAuthPage) {
    return <div className="min-h-screen bg-[#080808] text-neutral-100">{children}</div>;
  }

  const navLinks = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Customer Enquiries', href: '/admin/leads', icon: Users },
    { name: 'Follow-ups', href: '/admin/follow-ups', icon: CalendarCheck },
    { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    ...(currentUser?.role === 'owner'
      ? [{ name: 'Team Management', href: '/admin/team', icon: ShieldCheck, badge: 'Owner' }]
      : []),
    { name: 'System Settings', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-neutral-100 flex flex-col md:flex-row font-sans">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between px-5 py-4 bg-[#121212] border-b border-neutral-800">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#C5A880]" />
          <span className="font-serif font-bold text-lg tracking-wide text-neutral-100">
            Sleek<span className="text-[#C5A880]">Space</span> CRM
          </span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-neutral-400 hover:text-white rounded-lg bg-neutral-900 border border-neutral-800"
          aria-label="Toggle Navigation"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`${
          mobileMenuOpen ? 'flex' : 'hidden'
        } md:flex flex-col w-full md:w-64 bg-[#0d0d0d] border-r border-neutral-800/80 p-5 shrink-0 z-40`}
      >
        {/* Brand */}
        <div className="hidden md:flex items-center justify-between pb-6 mb-4 border-b border-neutral-800">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#C5A880] to-[#8C6D42] flex items-center justify-center text-neutral-950 font-bold shadow-lg shadow-[#C5A880]/10">
              S
            </div>
            <div>
              <span className="font-serif font-bold text-lg tracking-wider text-neutral-100">
                Sleek<span className="text-[#C5A880]">Space</span>
              </span>
              <p className="text-[10px] tracking-widest uppercase text-neutral-400 font-medium">
                Private CRM
              </p>
            </div>
          </Link>
        </div>

        {/* User Role Tag */}
        <div className="mb-6 p-3 rounded-xl bg-neutral-900/80 border border-neutral-800/60 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#C5A880]/10 border border-[#C5A880]/30 flex items-center justify-center text-[#C5A880]">
            <UserCheck className="w-4 h-4" />
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-neutral-200 capitalize">
              Role: {currentUser?.role || 'Portal User'}
            </p>
            <p className="text-[10px] text-emerald-400 flex items-center gap-1 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Active Session
            </p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 space-y-1.5">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#C5A880]/15 text-[#C5A880] border border-[#C5A880]/30 shadow-sm'
                    : 'text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#C5A880]' : 'text-neutral-400'}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-[#C5A880]/20 text-[#C5A880] border border-[#C5A880]/30">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Public Website Shortcut & Logout */}
        <div className="pt-4 mt-4 border-t border-neutral-800 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900 transition-colors"
          >
            <span>Public Website</span>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-rose-400/90 hover:text-rose-300 hover:bg-rose-950/20 border border-transparent hover:border-rose-900/30 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto min-h-screen bg-[#080808] p-4 md:p-8">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
