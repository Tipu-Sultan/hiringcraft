'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import { Users, Search, UserX, UserCheck, Shield, Loader, ChevronRight } from 'lucide-react';
import { timeAgo } from '@/utils/helpers';
import toast from 'react-hot-toast';

function AdminUsersContent() {
  const { authFetch } = useAuth();
  const searchParams = useSearchParams();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState(searchParams.get('role') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [blockReason, setBlockReason] = useState('');
  const [pagination, setPagination] = useState({});

  useEffect(() => { fetchUsers(); }, [search, roleFilter, statusFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '20' });
      if (search) params.set('search', search);
      if (roleFilter) params.set('role', roleFilter);
      if (statusFilter) params.set('status', statusFilter);
      const res = await authFetch(`/api/admin/users?${params}`);
      const data = await res.json();
      setUsers(data.users || []);
      setPagination(data.pagination || {});
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (userId, action, reason = '') => {
    setActionLoading(true);
    try {
      const res = await authFetch('/api/admin/users', {
        method: 'PUT',
        body: JSON.stringify({ userId, action, reason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUsers(prev => prev.map(u => u._id === userId ? data.user : u));
      setSelectedUser(null);
      setBlockReason('');
      toast.success(`User ${action}ed successfully`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const roleColors = { normal: '#00e5a0', employer: '#6c63ff', admin: '#f44336' };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold mb-1">User Management</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{pagination.total || 0} total users</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-xl border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <Search size={15} style={{ color: 'var(--text-muted)' }} />
            <input className="flex-1 bg-transparent text-sm outline-none" placeholder="Search users..." value={search}
              onChange={e => setSearch(e.target.value)} style={{ color: 'var(--text-primary)' }} />
          </div>
          <div className="flex gap-2">
            {[{ value: '', label: 'All Roles' }, { value: 'normal', label: 'Job Seekers' }, { value: 'employer', label: 'Employers' }, { value: 'admin', label: 'Admins' }].map(({ value, label }) => (
              <button key={value} onClick={() => setRoleFilter(value)}
                className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${roleFilter === value ? 'text-white' : 'hover:bg-white/5'}`}
                style={{ background: roleFilter === value ? 'linear-gradient(135deg, #6c63ff, #e040fb)' : 'var(--bg-card)', border: `1px solid ${roleFilter === value ? 'transparent' : 'var(--border)'}`, color: roleFilter === value ? 'white' : 'var(--text-secondary)' }}>
                {label}
              </button>
            ))}
            <button onClick={() => setStatusFilter(statusFilter === 'blocked' ? '' : 'blocked')}
              className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${statusFilter === 'blocked' ? 'text-white' : ''}`}
              style={{ background: statusFilter === 'blocked' ? '#f44336' : 'var(--bg-card)', border: `1px solid ${statusFilter === 'blocked' ? '#f44336' : 'var(--border)'}`, color: statusFilter === 'blocked' ? 'white' : 'var(--text-secondary)' }}>
              🚫 Blocked
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Loader size={28} className="animate-spin" style={{ color: '#6c63ff' }} /></div>
        ) : users.length === 0 ? (
          <div className="text-center py-20">
            <Users size={40} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
            <h3 className="text-lg font-bold mb-2">No users found</h3>
          </div>
        ) : (
          <div className="space-y-2">
            {users.map(u => (
              <div key={u._id} className="card hover:border-violet-500/30 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center font-bold text-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
                    {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover" /> : u.name?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm">{u.name}</p>
                      <span className="text-xs px-2 py-0.5 rounded-full capitalize font-medium"
                        style={{ background: `${roleColors[u.role]}20`, color: roleColors[u.role] }}>
                        {u.role}
                      </span>
                      {u.isBlocked && <span className="badge-blocked badge text-xs">🚫 Blocked</span>}
                      {!u.isVerified && <span className="badge bg-yellow-500/15 text-yellow-400 text-xs">Unverified</span>}
                      {u.reportCount > 0 && <span className="badge bg-orange-500/15 text-orange-400 text-xs">⚠️ {u.reportCount} reports</span>}
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{u.email} • Joined {timeAgo(u.createdAt)}</p>
                    {u.companyName && <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>🏢 {u.companyName}</p>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                  {u.role !== 'admin' && (
                    <>
                      {u.isBlocked ? (
                        <button
                          onClick={() => handleAction(u._id, 'unblock')}
                          disabled={actionLoading}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-green-400 hover:bg-green-500/10 transition-colors border border-green-500/30"
                        >
                          <UserCheck size={13} />
                          Unblock
                        </button>
                      ) : (
                        <button
                          onClick={() => setSelectedUser(u)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:bg-red-500/10 transition-colors border border-red-500/30"
                        >
                          <UserX size={13} />
                          Block
                        </button>
                      )}
                    </>
                  )}

                  {!u.isVerified && (
                    <button
                      onClick={() => handleAction(u._id, 'verify')}
                      disabled={actionLoading}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-400 hover:bg-blue-500/10 transition-colors border border-blue-500/30"
                    >
                      <Shield size={13} />
                      Verify
                    </button>
                  )}

                </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Block Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70" onClick={() => { setSelectedUser(null); setBlockReason(''); }} />
          <div className="relative w-full max-w-md card animate-slide-up">
            <h3 className="text-lg font-bold mb-1">Block User</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
              Block <strong>{selectedUser.name}</strong>? They will be unable to log in.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1.5">Reason for blocking</label>
              <textarea className="input-field resize-none" rows={3} placeholder="Explain why this user is being blocked..."
                value={blockReason} onChange={e => setBlockReason(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setSelectedUser(null); setBlockReason(''); }} className="btn-secondary flex-1 py-2.5">Cancel</button>
              <button onClick={() => handleAction(selectedUser._id, 'block', blockReason)} disabled={actionLoading || !blockReason}
                className="flex-1 py-2.5 rounded-xl font-semibold text-white bg-red-500 hover:bg-red-600 disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
                {actionLoading ? <Loader size={14} className="animate-spin" /> : <><UserX size={14} />Block User</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default function AdminUsersPage() {
  return <Suspense><AdminUsersContent /></Suspense>;
}
