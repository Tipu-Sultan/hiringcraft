'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { FileText, Briefcase, MessageSquare, TrendingUp, ArrowRight, Clock, CheckCircle } from 'lucide-react';
import { APPLICATION_STATUSES, timeAgo } from '@/utils/helpers';

export default function DashboardPage() {
  const { user, authFetch } = useAuth();
  const [recentApps, setRecentApps] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, interview: 0, accepted: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const res = await authFetch('/api/applications?limit=5');
      const data = await res.json();
      const apps = data.applications || [];
      setRecentApps(apps);
      setStats({
        total: data.pagination?.total || apps.length,
        pending: apps.filter(a => a.status === 'pending' || a.status === 'reviewing').length,
        interview: apps.filter(a => a.status === 'interview' || a.status === 'shortlisted').length,
        accepted: apps.filter(a => a.status === 'accepted').length,
      });
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Applications', value: stats.total, icon: FileText, color: '#6c63ff', link: '/applications' },
    { label: 'Under Review', value: stats.pending, icon: Clock, color: '#ffc107', link: '/applications?status=pending' },
    { label: 'Interviews', value: stats.interview, icon: TrendingUp, color: '#e040fb', link: '/applications?status=interview' },
    { label: 'Accepted', value: stats.accepted, icon: CheckCircle, color: '#00e5a0', link: '/applications?status=accepted' },
  ];

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold mb-1">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Here's what's happening with your job search</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map(({ label, value, icon: Icon, color, link }) => (
            <Link key={label} href={link}>
              <div className="card-hover group p-5 cursor-pointer">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
                    <Icon size={20} style={{ color }} />
                  </div>
                  <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} className="group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="text-2xl font-extrabold mb-0.5">{loading ? '—' : value}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions + Recent Apps */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="card lg:col-span-1">
            <h2 className="font-bold text-base mb-4">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { href: '/jobs', icon: Briefcase, label: 'Browse New Jobs', desc: 'Find opportunities' },
                { href: '/applications', icon: FileText, label: 'My Applications', desc: 'Track your progress' },
                { href: '/chat', icon: MessageSquare, label: 'Messages', desc: 'Chat with employers' },
                { href: '/profile', icon: TrendingUp, label: 'Update Profile', desc: 'Keep it fresh' },
              ].map(({ href, icon: Icon, label, desc }) => (
                <Link key={href} href={href}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(108,99,255,0.12)' }}>
                    <Icon size={17} style={{ color: '#6c63ff' }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold group-hover:text-violet-400 transition-colors">{label}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                  </div>
                  <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} className="ml-auto flex-shrink-0 group-hover:translate-x-1 transition-transform" />
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Applications */}
          <div className="card lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base">Recent Applications</h2>
              <Link href="/applications" className="text-xs font-medium" style={{ color: '#6c63ff' }}>View all →</Link>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 rounded-xl animate-pulse" style={{ background: 'var(--bg-hover)' }} />
                ))}
              </div>
            ) : recentApps.length === 0 ? (
              <div className="text-center py-8">
                <Briefcase size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
                <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>No applications yet</p>
                <Link href="/jobs" className="btn-primary py-2 px-5 text-sm">Browse Jobs</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentApps.map(app => {
                  const statusConfig = APPLICATION_STATUSES[app.status] || {};
                  return (
                    <Link key={app._id} href={`/applications/${app._id}`}>
                      <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
                        <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center font-bold text-sm flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(224,64,251,0.1))' }}>
                          {app.job?.companyLogo ? <img src={app.job.companyLogo} alt="" className="w-full h-full object-cover" /> : app.job?.companyName?.[0] || '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{app.job?.title || 'Job Deleted'}</p>
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{app.job?.companyName} • {timeAgo(app.createdAt)}</p>
                        </div>
                        <span className={`badge-${app.status} badge text-xs flex-shrink-0`}>
                          {statusConfig.icon} {statusConfig.label || app.status}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
