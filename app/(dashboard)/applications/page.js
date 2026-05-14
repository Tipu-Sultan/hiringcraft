'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { FileText, Search, Filter, Clock, MapPin, Briefcase, Loader, ChevronRight } from 'lucide-react';
import { APPLICATION_STATUSES, timeAgo, salaryToText } from '@/utils/helpers';

function ApplicationsContent() {
  const { authFetch } = useAuth();
  const searchParams = useSearchParams();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState(searchParams.get('status') || '');
  const [pagination, setPagination] = useState({});

  useEffect(() => { fetchApplications(); }, [filterStatus]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '20' });
      if (filterStatus) params.set('status', filterStatus);
      const res = await authFetch(`/api/applications?${params}`);
      const data = await res.json();
      setApplications(data.applications || []);
      setPagination(data.pagination || {});
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold mb-1">My Applications</h1>
            <p style={{ color: 'var(--text-secondary)' }}>{pagination.total || 0} total applications</p>
          </div>
          <Link href="/jobs" className="btn-primary text-sm py-2.5 px-5">Find Jobs</Link>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {[
            { value: '', label: 'All' },
            ...Object.entries(APPLICATION_STATUSES).map(([value, { label, icon }]) => ({ value, label: `${icon} ${label}` })),
          ].map(({ value, label }) => (
            <button key={value} onClick={() => setFilterStatus(value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${filterStatus === value ? 'text-white' : 'hover:bg-white/5'}`}
              style={{
                background: filterStatus === value ? 'linear-gradient(135deg, #6c63ff, #e040fb)' : 'var(--bg-card)',
                border: `1px solid ${filterStatus === value ? 'transparent' : 'var(--border)'}`,
                color: filterStatus === value ? 'white' : 'var(--text-secondary)',
              }}>
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader size={28} className="animate-spin" style={{ color: '#6c63ff' }} />
          </div>
        ) : applications.length === 0 ? (
          <div className="text-center py-20">
            <FileText size={40} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
            <h3 className="text-lg font-bold mb-2">No applications found</h3>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              {filterStatus ? 'No applications with this status' : "You haven't applied to any jobs yet"}
            </p>
            <Link href="/jobs" className="btn-primary py-2.5 px-6">Browse Jobs</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {applications.map(app => {
              const statusConfig = APPLICATION_STATUSES[app.status] || {};
              return (
                <Link key={app._id} href={`/applications/${app._id}`}>
                  <div className="card hover:border-violet-500/30 transition-all cursor-pointer group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center font-bold flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(224,64,251,0.1))' }}>
                        {app.job?.companyLogo ? <img src={app.job.companyLogo} alt="" className="w-full h-full object-cover" /> : <span className="text-lg gradient-text">{app.job?.companyName?.[0]}</span>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-bold group-hover:text-violet-400 transition-colors">{app.job?.title || 'Job Deleted'}</h3>
                            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{app.job?.companyName}</p>
                          </div>
                          <span className={`badge-${app.status} badge text-xs flex-shrink-0 mt-0.5`}>
                            {statusConfig.icon} {statusConfig.label || app.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-3 mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                          {app.job?.location && <span className="flex items-center gap-1"><MapPin size={11} />{app.job.location}</span>}
                          {app.job?.type && <span className="flex items-center gap-1"><Briefcase size={11} />{app.job.type}</span>}
                          <span className="flex items-center gap-1"><Clock size={11} />Applied {timeAgo(app.createdAt)}</span>
                        </div>
                        {/* Mini timeline */}
                        <div className="flex items-center gap-1 mt-3">
                          {['pending', 'reviewing', 'shortlisted', 'interview', 'accepted'].map((s, i) => {
                            const statuses = ['pending', 'reviewing', 'shortlisted', 'interview', 'accepted'];
                            const currentIdx = statuses.indexOf(app.status);
                            const isRejected = app.status === 'rejected';
                            const filled = !isRejected && i <= currentIdx;
                            return (
                              <div key={s} className="flex items-center gap-1 flex-1">
                                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: filled ? '#6c63ff' : 'var(--border)' }} />
                                {i < 4 && <div className="flex-1 h-px" style={{ background: filled && i < currentIdx ? '#6c63ff' : 'var(--border)' }} />}
                              </div>
                            );
                          })}
                          {app.status === 'rejected' && <span className="text-xs text-red-400 ml-2">Not selected</span>}
                        </div>
                      </div>
                      <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} className="flex-shrink-0 mt-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function ApplicationsPage() {
  return <Suspense><ApplicationsContent /></Suspense>;
}
