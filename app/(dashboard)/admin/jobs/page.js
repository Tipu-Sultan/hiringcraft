'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Briefcase, Search, Shield, ShieldOff, Star, Loader, AlertTriangle, Eye, Users, ExternalLink } from 'lucide-react';
import { timeAgo } from '@/utils/helpers';
import toast from 'react-hot-toast';

function AdminJobsContent() {
  const { authFetch } = useAuth();
  const searchParams = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [reportedOnly, setReportedOnly] = useState(searchParams.get('reported') === 'true');
  const [selectedJob, setSelectedJob] = useState(null);
  const [blockReason, setBlockReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [pagination, setPagination] = useState({});

  useEffect(() => { fetchJobs(); }, [search, statusFilter, reportedOnly]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '20' });
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      if (reportedOnly) params.set('reported', 'true');
      const res = await authFetch(`/api/admin/jobs?${params}`);
      const data = await res.json();
      setJobs(data.jobs || []);
      setPagination(data.pagination || {});
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (jobId, action, reason = '') => {
    setActionLoading(true);
    try {
      const res = await authFetch('/api/admin/jobs', {
        method: 'PUT',
        body: JSON.stringify({ jobId, action, reason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setJobs(prev => prev.map(j => j._id === jobId ? data.job : j));
      setSelectedJob(null);
      setBlockReason('');
      toast.success(`Job ${action}ed successfully`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold mb-1">Job Management</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{pagination.total || 0} jobs found</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5 flex-wrap">
          <div className="flex-1 min-w-48 flex items-center gap-2 px-4 py-2.5 rounded-xl border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <Search size={15} style={{ color: 'var(--text-muted)' }} />
            <input className="flex-1 bg-transparent text-sm outline-none" placeholder="Search jobs..." value={search}
              onChange={e => setSearch(e.target.value)} style={{ color: 'var(--text-primary)' }} />
          </div>
          <div className="flex gap-2 flex-wrap">
            {[{ value: '', label: 'All' }, { value: 'active', label: 'Active' }, { value: 'closed', label: 'Closed' }, { value: 'blocked', label: '🚫 Blocked' }].map(({ value, label }) => (
              <button key={value} onClick={() => setStatusFilter(value)}
                className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${statusFilter === value ? 'text-white' : ''}`}
                style={{ background: statusFilter === value ? 'linear-gradient(135deg, #6c63ff, #e040fb)' : 'var(--bg-card)', border: `1px solid ${statusFilter === value ? 'transparent' : 'var(--border)'}`, color: statusFilter === value ? 'white' : 'var(--text-secondary)' }}>
                {label}
              </button>
            ))}
            <button onClick={() => setReportedOnly(!reportedOnly)}
              className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${reportedOnly ? 'text-white' : ''}`}
              style={{ background: reportedOnly ? '#ffc107' : 'var(--bg-card)', border: `1px solid ${reportedOnly ? '#ffc107' : 'var(--border)'}`, color: reportedOnly ? '#000' : 'var(--text-secondary)' }}>
              ⚠️ Reported Only
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Loader size={28} className="animate-spin" style={{ color: '#6c63ff' }} /></div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20">
            <Briefcase size={40} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
            <h3 className="text-lg font-bold mb-2">No jobs found</h3>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map(job => (
              <div key={job._id} className="card hover:border-violet-500/30 transition-all">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold">{job.title}</h3>
                      {job.isBlocked && <span className="badge-blocked badge text-xs">🚫 Blocked</span>}
                      {job.featured && <span className="badge bg-yellow-500/15 text-yellow-400 text-xs">⭐ Featured</span>}
                      {job.urgent && <span className="badge bg-red-500/15 text-red-400 text-xs">⚡ Urgent</span>}
                      {job.reportCount > 0 && <span className="badge bg-orange-500/15 text-orange-400 text-xs">⚠️ {job.reportCount} reports</span>}
                    </div>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {job.employer?.name} ({job.employer?.email}) • {job.location} • {timeAgo(job.createdAt)}
                    </p>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      <span className="flex items-center gap-1"><Users size={11} />{job.applicationsCount} applicants</span>
                      <span className="flex items-center gap-1"><Eye size={11} />{job.views} views</span>
                      <span className={`badge-${job.status} badge`}>{job.status}</span>
                    </div>
                    {job.isBlocked && job.blockReason && (
                      <p className="text-xs mt-1 text-red-400">Block reason: {job.blockReason}</p>
                    )}
                    {/* Show reports */}
                    {job.reportCount > 0 && job.reports?.length > 0 && (
                      <div className="mt-2 p-2 rounded-lg" style={{ background: 'rgba(255,193,7,0.08)', border: '1px solid rgba(255,193,7,0.2)' }}>
                        <p className="text-xs font-medium text-yellow-400 mb-1">Recent Reports:</p>
                        {job.reports.slice(0, 2).map((r, i) => (
                          <p key={i} className="text-xs" style={{ color: 'var(--text-muted)' }}>• {r.reason}</p>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 flex-col sm:flex-row">
                    <Link href={`/jobs/${job._id}`} target="_blank"
                      className="p-2 rounded-lg hover:bg-white/10 transition-colors" title="View job">
                      <ExternalLink size={14} style={{ color: 'var(--text-muted)' }} />
                    </Link>
                    <button onClick={() => handleAction(job._id, 'feature')} title={job.featured ? 'Unfeature' : 'Feature'}
                      className="p-2 rounded-lg hover:bg-yellow-500/10 transition-colors">
                      <Star size={14} fill={job.featured ? '#ffc107' : 'none'} stroke="#ffc107" />
                    </button>
                    {job.isBlocked ? (
                      <button onClick={() => handleAction(job._id, 'unblock')} disabled={actionLoading}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-green-400 hover:bg-green-500/10 border border-green-500/30">
                        <ShieldOff size={13} />Unblock
                      </button>
                    ) : (
                      <button onClick={() => setSelectedJob(job)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:bg-red-500/10 border border-red-500/30">
                        <Shield size={13} />Block
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Block Job Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70" onClick={() => { setSelectedJob(null); setBlockReason(''); }} />
          <div className="relative w-full max-w-md card animate-slide-up">
            <h3 className="text-lg font-bold mb-1">Block Job Posting</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
              Block <strong>"{selectedJob.title}"</strong> by {selectedJob.employer?.name}? The employer will be notified.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1.5">Reason for blocking</label>
              <textarea className="input-field resize-none" rows={3} placeholder="Fake job, scam, policy violation..."
                value={blockReason} onChange={e => setBlockReason(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setSelectedJob(null); setBlockReason(''); }} className="btn-secondary flex-1 py-2.5">Cancel</button>
              <button onClick={() => handleAction(selectedJob._id, 'block', blockReason)} disabled={actionLoading || !blockReason}
                className="flex-1 py-2.5 rounded-xl font-semibold text-white bg-red-500 hover:bg-red-600 disabled:opacity-60 flex items-center justify-center gap-2">
                {actionLoading ? <Loader size={14} className="animate-spin" /> : <><Shield size={14} />Block Job</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default function AdminJobsPage() {
  return <Suspense><AdminJobsContent /></Suspense>;
}
