'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Users, Search, Filter, Loader, ChevronRight, Star, MapPin, Briefcase } from 'lucide-react';
import { APPLICATION_STATUSES, timeAgo } from '@/utils/helpers';

function ApplicantsContent() {
  const { authFetch } = useAuth();
  const searchParams = useSearchParams();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState(searchParams.get('status') || '');
  const [jobId] = useState(searchParams.get('jobId') || '');
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({});

  useEffect(() => { fetchApplicants(); }, [filterStatus, jobId]);

  const fetchApplicants = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '30' });
      if (filterStatus) params.set('status', filterStatus);
      if (jobId) params.set('jobId', jobId);
      const res = await authFetch(`/api/employer/applicants?${params}`);
      const data = await res.json();
      setApplications(data.applications || []);
      setPagination(data.pagination || {});
    } finally {
      setLoading(false);
    }
  };

  const filtered = search
    ? applications.filter(a =>
        a.applicant?.name?.toLowerCase().includes(search.toLowerCase()) ||
        a.job?.title?.toLowerCase().includes(search.toLowerCase())
      )
    : applications;

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold mb-1">Applicants</h1>
            <p style={{ color: 'var(--text-secondary)' }}>{pagination.total || 0} total applicants</p>
          </div>
        </div>

        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-xl border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <Search size={15} style={{ color: 'var(--text-muted)' }} />
            <input className="flex-1 bg-transparent text-sm outline-none" placeholder="Search by name or job..." value={search} onChange={e => setSearch(e.target.value)} style={{ color: 'var(--text-primary)' }} />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {[{ value: '', label: 'All' }, ...Object.entries(APPLICATION_STATUSES).map(([v, { label, icon }]) => ({ value: v, label: `${icon} ${label.split(' ')[0]}` }))].map(({ value, label }) => (
              <button key={value} onClick={() => setFilterStatus(value)}
                className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${filterStatus === value ? 'text-white' : 'hover:bg-white/5'}`}
                style={{ background: filterStatus === value ? 'linear-gradient(135deg, #6c63ff, #e040fb)' : 'var(--bg-card)', border: `1px solid ${filterStatus === value ? 'transparent' : 'var(--border)'}`, color: filterStatus === value ? 'white' : 'var(--text-secondary)' }}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Loader size={28} className="animate-spin" style={{ color: '#6c63ff' }} /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Users size={40} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
            <h3 className="text-lg font-bold mb-2">No applicants found</h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{filterStatus ? 'Try a different filter' : 'Applicants will appear here once people apply to your jobs'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(app => {
              const statusConfig = APPLICATION_STATUSES[app.status] || {};
              return (
                <Link key={app._id} href={`/employer/applicants/${app._id}`}>
                  <div className="card card-hover cursor-pointer group">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-11 h-11 rounded-full overflow-hidden flex items-center justify-center font-bold flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
                        {app.applicant?.avatar ? <img src={app.applicant.avatar} alt="" className="w-full h-full object-cover" /> : app.applicant?.name?.[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-sm group-hover:text-violet-400 transition-colors">{app.applicant?.name}</h3>
                          <span className={`badge-${app.status} badge text-xs`}>{statusConfig.icon} {statusConfig.label?.split(' ')[0]}</span>
                        </div>
                        <p className="text-xs mt-0.5" style={{ color: '#6c63ff' }}>{app.job?.title}</p>
                        {app.applicant?.location && (
                          <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                            <MapPin size={10} />{app.applicant.location}
                          </p>
                        )}
                      </div>
                    </div>
                    {app.applicant?.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {app.applicant.skills.slice(0, 4).map(s => (
                          <span key={s} className="text-xs px-2 py-0.5 rounded" style={{ background: 'var(--bg-hover)', color: 'var(--text-muted)' }}>{s}</span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
                      <span>Applied {timeAgo(app.createdAt)}</span>
                      <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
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

export default function ApplicantsPage() {
  return <Suspense><ApplicantsContent /></Suspense>;
}
