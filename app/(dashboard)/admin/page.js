'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Users, Briefcase, Shield, AlertTriangle, TrendingUp, UserX, CheckCircle, Loader, ArrowRight } from 'lucide-react';
import { timeAgo } from '@/utils/helpers';

export default function AdminDashboardPage() {
  const { user, authFetch } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin') fetchStats();
  }, [user]);

  const fetchStats = async () => {
    try {
      const res = await authFetch('/api/admin/stats');
      const data = await res.json();
      if (res.ok) setStats(data);
    } finally {
      setLoading(false);
    }
  };

  if (user && user.role !== 'admin') {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full py-20">
          <div className="text-center">
            <Shield size={48} className="mx-auto mb-4 text-red-400" />
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Admin access only</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const statCards = stats ? [
    { label: 'Total Users', value: stats.stats.totalUsers, icon: Users, color: '#6c63ff', link: '/admin/users' },
    { label: 'Employers', value: stats.stats.totalEmployers, icon: Briefcase, color: '#e040fb', link: '/admin/users?role=employer' },
    { label: 'Active Jobs', value: stats.stats.activeJobs, icon: CheckCircle, color: '#00e5a0', link: '/admin/jobs' },
    { label: 'Reported Jobs', value: stats.stats.reportedJobs, icon: AlertTriangle, color: '#ffc107', link: '/admin/jobs?reported=true' },
    { label: 'Blocked Users', value: stats.stats.blockedUsers, icon: UserX, color: '#f44336', link: '/admin/users?status=blocked' },
    { label: 'Blocked Jobs', value: stats.stats.blockedJobs, icon: Shield, color: '#ff6b35', link: '/admin/jobs?status=blocked' },
  ] : [];

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(244,67,54,0.15)' }}>
            <Shield size={20} className="text-red-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">Admin Panel</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Platform overview & management</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader size={28} className="animate-spin" style={{ color: '#6c63ff' }} /></div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              {statCards.map(({ label, value, icon: Icon, color, link }) => (
                <Link key={label} href={link}>
                  <div className="card-hover group p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
                        <Icon size={20} style={{ color }} />
                      </div>
                      <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                    <div className="text-2xl font-extrabold mb-0.5">{value}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</div>
                  </div>
                </Link>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Users */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold">Recent Users</h2>
                  <Link href="/admin/users" className="text-xs font-medium" style={{ color: '#6c63ff' }}>View all →</Link>
                </div>
                <div className="space-y-3">
                  {stats?.recentUsers?.map(u => (
                    <div key={u._id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
                        {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover rounded-full" /> : u.name?.[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{u.name}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{u.email} • {u.role}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {u.isBlocked && <span className="badge-blocked badge text-xs">Blocked</span>}
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{timeAgo(u.createdAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Jobs */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold">Recent Jobs</h2>
                  <Link href="/admin/jobs" className="text-xs font-medium" style={{ color: '#6c63ff' }}>View all →</Link>
                </div>
                <div className="space-y-3">
                  {stats?.recentJobs?.map(job => (
                    <div key={job._id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: 'rgba(108,99,255,0.15)' }}>
                        <Briefcase size={14} style={{ color: '#6c63ff' }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{job.title}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{job.employer?.name} • {timeAgo(job.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        {job.isBlocked && <span className="badge-blocked badge text-xs">Blocked</span>}
                        {job.reportCount > 0 && <span className="badge bg-orange-500/15 text-orange-400 text-xs">⚠️{job.reportCount}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card mt-6">
              <h2 className="font-bold mb-4">Quick Admin Actions</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { href: '/admin/users', icon: Users, label: 'Manage Users', color: '#6c63ff' },
                  { href: '/admin/jobs', icon: Briefcase, label: 'Manage Jobs', color: '#e040fb' },
                  { href: '/admin/jobs?reported=true', icon: AlertTriangle, label: 'Reported Jobs', color: '#ffc107' },
                  { href: '/admin/users?status=blocked', icon: UserX, label: 'Blocked Users', color: '#f44336' },
                ].map(({ href, icon: Icon, label, color }) => (
                  <Link key={href} href={href}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors text-center border"
                    style={{ borderColor: 'var(--border)' }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
                      <Icon size={20} style={{ color }} />
                    </div>
                    <span className="text-xs font-medium">{label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
