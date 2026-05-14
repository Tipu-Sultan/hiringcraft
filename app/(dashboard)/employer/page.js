'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Briefcase, Users, BarChart2, PlusCircle, ArrowRight, Clock, TrendingUp, CheckCircle, Eye, Loader } from 'lucide-react';
import { APPLICATION_STATUSES, timeAgo } from '@/utils/helpers';

export default function EmployerDashboardPage() {
  const { user, authFetch } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchAnalytics();
  }, [user]);

  const fetchAnalytics = async () => {
    try {
      const res = await authFetch('/api/employer/analytics');
      const data = await res.json();
      if (res.ok) setAnalytics(data);
    } finally {
      setLoading(false);
    }
  };

  const statCards = analytics ? [
    { label: 'Active Jobs', value: analytics.overview.activeJobs, icon: Briefcase, color: '#6c63ff', link: '/employer/jobs' },
    { label: 'Total Applications', value: analytics.overview.totalApplications, icon: Users, color: '#e040fb', link: '/employer/applicants' },
    { label: 'Interviews Scheduled', value: analytics.overview.interviewApplications, icon: TrendingUp, color: '#ffc107', link: '/employer/applicants?status=interview' },
    { label: 'Hired', value: analytics.overview.acceptedApplications, icon: CheckCircle, color: '#00e5a0', link: '/employer/applicants?status=accepted' },
  ] : [];

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-extrabold mb-1">
              Welcome, {user?.companyName || user?.name?.split(' ')[0]}! 🏢
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>Manage your jobs and find the best talent</p>
          </div>
          <Link href="/employer/post-job" className="btn-primary flex items-center gap-2 text-sm py-2.5 px-5">
            <PlusCircle size={16} />Post a Job
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader size={28} className="animate-spin" style={{ color: '#6c63ff' }} /></div>
        ) : (
          <>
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
                    <div className="text-2xl font-extrabold mb-0.5">{value}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</div>
                  </div>
                </Link>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Applications */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-base">Recent Applicants</h2>
                  <Link href="/employer/applicants" className="text-xs font-medium" style={{ color: '#6c63ff' }}>View all →</Link>
                </div>
                {analytics?.recentApplications?.length === 0 ? (
                  <div className="text-center py-8">
                    <Users size={28} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No applicants yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {analytics?.recentApplications?.map(app => {
                      const statusConfig = APPLICATION_STATUSES[app.status] || {};
                      return (
                        <Link key={app._id} href={`/employer/applicants/${app._id}`}>
                          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
                            <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center font-bold text-sm flex-shrink-0"
                              style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
                              {app.applicant?.avatar
                                ? <img src={app.applicant.avatar} alt="" className="w-full h-full object-cover" />
                                : app.applicant?.name?.[0]}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold truncate">{app.applicant?.name}</p>
                              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{app.job?.title} • {timeAgo(app.createdAt)}</p>
                            </div>
                            <span className={`badge-${app.status} badge text-xs flex-shrink-0`}>
                              {statusConfig.icon} {statusConfig.label?.split(' ')[0]}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Top Jobs */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-base">Top Performing Jobs</h2>
                  <Link href="/employer/jobs" className="text-xs font-medium" style={{ color: '#6c63ff' }}>View all →</Link>
                </div>
                {analytics?.jobStats?.length === 0 ? (
                  <div className="text-center py-8">
                    <Briefcase size={28} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
                    <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>No jobs posted yet</p>
                    <Link href="/employer/post-job" className="btn-primary text-sm py-2 px-4">Post First Job</Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {analytics?.jobStats?.map(job => (
                      <Link key={job._id} href={`/employer/jobs`}>
                        <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
                          <div className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0"
                            style={{ background: 'rgba(108,99,255,0.15)', color: '#6c63ff' }}>
                            <Briefcase size={15} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate">{job.title}</p>
                            <div className="flex items-center gap-3 text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                              <span className="flex items-center gap-1"><Users size={10} />{job.applicationsCount} applied</span>
                              <span className="flex items-center gap-1"><Eye size={10} />{job.views} views</span>
                            </div>
                          </div>
                          <span className={`badge-${job.status} badge text-xs`}>{job.status}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="card lg:col-span-2">
                <h2 className="font-bold text-base mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { href: '/employer/post-job', icon: PlusCircle, label: 'Post New Job', color: '#6c63ff' },
                    { href: '/employer/applicants', icon: Users, label: 'Review Applicants', color: '#e040fb' },
                    { href: '/employer/analytics', icon: BarChart2, label: 'View Analytics', color: '#ffc107' },
                    { href: '/chat', icon: Clock, label: 'Messages', color: '#00e5a0' },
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
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
