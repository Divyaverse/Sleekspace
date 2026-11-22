'use client';

import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Mail,
  User,
  Shield,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

export default function TeamManagementPage() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Invite modal state
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState('employee');
  const [inviting, setInviting] = useState(false);

  const fetchTeam = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const res = await fetch('/api/admin/team');
      const data = await res.json();
      if (res.ok && data.success) {
        setTeam(data.team || []);
      } else {
        setErrorMessage(data.error || 'Access denied or failed to load team.');
      }
    } catch {
      setErrorMessage('Failed to connect to team management endpoint.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch('/api/admin/team');
        const data = await res.json();
        if (!ignore) {
          if (res.ok && data.success) {
            setTeam(data.team || []);
          } else {
            setErrorMessage(data.error || 'Access denied or failed to load team.');
          }
        }
      } catch {
        if (!ignore) setErrorMessage('Failed to connect to team management endpoint.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const res = await fetch('/api/admin/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail,
          fullName: inviteName,
          role: inviteRole,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMessage(data.message);
        setInviteModalOpen(false);
        setInviteEmail('');
        setInviteName('');
        fetchTeam();
      } else {
        setErrorMessage(data.error || 'Invitation failed.');
      }
    } catch {
      setErrorMessage('Network error during invitation.');
    } finally {
      setInviting(false);
    }
  };

  const handleToggleActive = async (userId, currentActive) => {
    try {
      const res = await fetch('/api/admin/team', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, isActive: !currentActive }),
      });
      if (res.ok) {
        setTeam((prev) =>
          prev.map((m) => (m.id === userId ? { ...m, is_active: !currentActive } : m))
        );
      }
    } catch (err) {
      console.error('Toggle active error:', err);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await fetch('/api/admin/team', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: newRole }),
      });
      if (res.ok) {
        setTeam((prev) =>
          prev.map((m) => (m.id === userId ? { ...m, role: newRole } : m))
        );
      }
    } catch (err) {
      console.error('Role update error:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-wide text-neutral-100">
              Team & Staff Management
            </h1>
            <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-[#C5A880]/20 text-[#C5A880] border border-[#C5A880]/30">
              Owner Control
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Invite team members, assign administrative roles, and activate or deactivate employee access.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchTeam}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#C5A880]' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setInviteModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium bg-[#C5A880] text-neutral-950 hover:bg-[#d5ba94] transition-all shadow-md shadow-[#C5A880]/15"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Invite Team Member</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-800/50 flex items-start gap-3 text-rose-200 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-800/50 flex items-start gap-3 text-emerald-200 text-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Team Roster Table */}
      <div className="rounded-2xl bg-[#121212] border border-neutral-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="text-[10px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800 bg-neutral-900/60">
              <tr>
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Email Address</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4">Added On</th>
                <th className="py-3 px-4 text-right">Owner Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {team.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-neutral-500">
                    {loading ? 'Retrieving team members...' : 'No team members registered yet.'}
                  </td>
                </tr>
              ) : (
                team.map((member) => (
                  <tr key={member.id} className="hover:bg-neutral-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-neutral-100">
                      {member.full_name}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-400 font-mono text-[11px]">
                      {member.email}
                    </td>
                    <td className="py-3.5 px-4">
                      {member.role === 'owner' ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C5A880]/20 text-[#C5A880] border border-[#C5A880]/40 uppercase">
                          Owner
                        </span>
                      ) : (
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member.id, e.target.value)}
                          className="bg-neutral-900 border border-neutral-700/80 rounded-lg px-2 py-1 text-[11px] text-neutral-200 capitalize focus:outline-none focus:border-[#C5A880]"
                        >
                          <option value="admin">Admin</option>
                          <option value="employee">Employee</option>
                        </select>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                          member.is_active
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
                            : 'bg-rose-950 text-rose-400 border border-rose-800/50'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            member.is_active ? 'bg-emerald-400' : 'bg-rose-400'
                          }`}
                        />
                        <span>{member.is_active ? 'Active' : 'Deactivated'}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-neutral-500 text-[10px]">
                      {new Date(member.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {member.role !== 'owner' && (
                        <button
                          onClick={() => handleToggleActive(member.id, member.is_active)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-medium border transition-colors ${
                            member.is_active
                              ? 'text-rose-400 border-rose-900/40 hover:bg-rose-950/30'
                              : 'text-emerald-400 border-emerald-900/40 hover:bg-emerald-950/30'
                          }`}
                        >
                          {member.is_active ? 'Deactivate' : 'Reactivate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Member Modal */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#121212] border border-neutral-800 rounded-2xl p-6 shadow-2xl space-y-5">
            <h2 className="text-lg font-bold font-serif text-neutral-100 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#C5A880]" />
              <span>Invite New Team Member</span>
            </h2>
            <p className="text-xs text-neutral-400">
              Dispatches an invitation link through Supabase Auth. The user can set their password and log in.
            </p>

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-xs text-neutral-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="e.g. Rahul Verma"
                  className="w-full bg-[#181818] border border-neutral-700/80 rounded-xl px-3 py-2 text-xs text-neutral-100 focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-300 mb-1">Work Email</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="rahul@sleekspace.in"
                  className="w-full bg-[#181818] border border-neutral-700/80 rounded-xl px-3 py-2 text-xs text-neutral-100 focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-300 mb-1">Role Permission</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full bg-[#181818] border border-neutral-700/80 rounded-xl px-3 py-2 text-xs text-neutral-100 focus:outline-none focus:border-[#C5A880]"
                >
                  <option value="employee">Employee (Assigned leads only)</option>
                  <option value="admin">Admin (All leads, assignments, analytics)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-xs text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inviting}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-[#C5A880] text-neutral-950 hover:bg-[#d5ba94] transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  {inviting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Send Invitation</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
