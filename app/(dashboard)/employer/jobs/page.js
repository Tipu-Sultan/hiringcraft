'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Briefcase, Eye, Users, Edit, Trash2, PlusCircle, Loader, MoreVertical, Pause, Play } from 'lucide-react';
import { timeAgo } from '@/utils/helpers';
import toast from 'react-hot-toast';

export default function EmployerJobsPage() {
  const { authFetch } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [actionJobId, setActionJobId] = useState(null);

  useEffect(() => { fetchJobs(); }, [filterStatus]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (filterStatus) params.set('status', filterStatus);
      const res = await authFetch(`/api/employer/jobs?${params}`);
      const data = await res.json();
      setJobs(data.jobs || []);
    } finally {
      setLoading(false);
    }
  };

  const updateJobStatus = async (jobId, status) => {
    try {
      const res = await authFetch(`/api/jobs/${jobId}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed');
      setJobs(prev => prev.map(j => j._id === jobId ? { ...j, status } : j));
      toast.success(`Job ${status === 'active' ? 'activated' : status === 'paused' ? 'paused' : 'closed'}`);
    } catch {
      toast.error('Failed to update job');
    }
    setActionJobId(null);
  };

  const deleteJob = async (jobId) => {
    if (!confirm('Delete this job? This cannot be undone.')) return;
    try {
      const res = await authFetch(`/api/jobs/${jobId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed');
      setJobs(prev => prev.filter(j => j._id !== jobId));
      toast.success('Job deleted');
    } catch {
      toast.error('Failed to delete job');
    }
  };

  const statusTabs = [
    { value: '', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'paused', label: 'Paused' },
    { value: 'closed', label: 'Closed' },
    { value: 'draft', label: 'Drafts' },
  ];

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold mb-1">My Jobs</h1>
            <p style={{ color: 'var(--text-secondary)' }}>{jobs.length} job{jobs.length !== 1 ? 's' : ''} posted</p>
          </div>
          <Link href="/dashboard/employer/post-job" className="btn-primary flex items-center gap-2 text-sm py-2.5 px-5">
            <PlusCircle size={16} />Post a Job
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {statusTabs.map(({ value, label }) => (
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
          <div className="flex justify-center py-16"><Loader size={28} className="animate-spin" style={{ color: '#6c63ff' }} /></div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20">
            <Briefcase size={40} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
            <h3 className="text-lg font-bold mb-2">No jobs found</h3>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>Post your first job to start finding talent</p>
            <Link href="/dashboard/employer/post-job" className="btn-primary py-2.5 px-6">Post a Job</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map(job => (
              <div key={job._id} className="card hover:border-violet-500/30 transition-all">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-bold text-base">{job.title}</h3>
                      {job.urgent && <span className="badge bg-red-500/15 text-red-400 text-xs">⚡ Urgent</span>}
                      {job.featured && <span className="badge bg-yellow-500/15 text-yellow-400 text-xs">⭐ Featured</span>}
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      <span>{job.location}</span>
                      <span>•</span>
                      <span>{job.type}</span>
                      <span>•</span>
                      <span>Posted {timeAgo(job.createdAt)}</span>
                    </div>
                    <div className="flex flex-wrap gap-4 mt-3 text-sm">
                      <span className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                        <Users size={14} style={{ color: '#6c63ff' }} />{job.applicationsCount || 0} applicants
                      </span>
                      <span className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                        <Eye size={14} style={{ color: '#e040fb' }} />{job.views || 0} views
                      </span>
                      <span className={`badge-${job.isBlocked ? 'blocked' : job.status} badge text-xs`}>
                        {job.isBlocked ? '🚫 Blocked' : job.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Link href={`/dashboard/employer/applicants?jobId=${job._id}`}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-white/10 transition-colors border"
                      style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
                      <Users size={13} className="inline mr-1" />Applicants
                    </Link>
                    <Link href={`/dashboard/employer/post-job?edit=${job._id}`}
                      className="p-2 rounded-lg hover:bg-white/10 transition-colors" title="Edit">
                      <Edit size={15} style={{ color: 'var(--text-muted)' }} />
                    </Link>
                    <div className="relative">
                      <button onClick={() => setActionJobId(actionJobId === job._id ? null : job._id)}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                        <MoreVertical size={15} style={{ color: 'var(--text-muted)' }} />
                      </button>
                      {actionJobId === job._id && (
                        <>
                          <div className="fixed inset-0 z-40" onClick={() => setActionJobId(null)} />
                          <div className="absolute right-0 top-full mt-1 w-40 rounded-xl border shadow-xl z-50 overflow-hidden animate-slide-up"
                            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                            {job.status === 'active'
                              ? <button onClick={() => updateJobStatus(job._id, 'paused')} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-white/5"><Pause size={13} />Pause</button>
                              : <button onClick={() => updateJobStatus(job._id, 'active')} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-white/5"><Play size={13} />Activate</button>}
                            <button onClick={() => updateJobStatus(job._id, 'closed')} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-white/5">
                              <Briefcase size={13} />Close Job
                            </button>
                            <Link href={`/jobs/${job._id}`} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-white/5">
                              <Eye size={13} />Preview
                            </Link>
                            <button onClick={() => deleteJob(job._id)} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10">
                              <Trash2 size={13} />Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
