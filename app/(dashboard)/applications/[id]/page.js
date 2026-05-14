'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import ApplicationTimeline from '@/components/dashboard/ApplicationTimeline';
import Link from 'next/link';
import { MapPin, Briefcase, Clock, ArrowLeft, MessageSquare, Loader } from 'lucide-react';
import { APPLICATION_STATUSES, formatDate, timeAgo } from '@/utils/helpers';
import toast from 'react-hot-toast';

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const { authFetch } = useAuth();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);

  useEffect(() => { fetchApplication(); }, [id]);

  const fetchApplication = async () => {
    try {
      const res = await authFetch(`/api/applications/${id}`);
      const data = await res.json();
      if (res.ok) setApplication(data.application);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <DashboardLayout>
      <div className="flex items-center justify-center py-20">
        <Loader size={28} className="animate-spin" style={{ color: '#6c63ff' }} />
      </div>
    </DashboardLayout>
  );

  if (!application) return (
    <DashboardLayout>
      <div className="p-6 text-center">
        <p>Application not found</p>
        <Link href="/applications" className="btn-primary mt-4 py-2 px-4">Back</Link>
      </div>
    </DashboardLayout>
  );

  const { job, employer, status, coverLetter, createdAt, interviewDate, interviewMode, interviewLocation, interviewNotes } = application;
  const statusConfig = APPLICATION_STATUSES[status] || {};

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-4xl mx-auto">
        <Link href="/applications" className="inline-flex items-center gap-1.5 text-sm mb-6 hover:text-violet-400 transition-colors" style={{ color: 'var(--text-secondary)' }}>
          <ArrowLeft size={15} />Back to Applications
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main */}
          <div className="lg:col-span-2 space-y-5">
            {/* Job Card */}
            <div className="card">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden flex items-center justify-center font-bold text-xl flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(224,64,251,0.1))' }}>
                  {job?.companyLogo ? <img src={job.companyLogo} alt="" className="w-full h-full object-cover" /> : <span className="gradient-text">{job?.companyName?.[0]}</span>}
                </div>
                <div className="flex-1">
                  <h1 className="text-xl font-bold">{job?.title || 'Deleted Job'}</h1>
                  <p style={{ color: '#6c63ff' }} className="font-semibold">{job?.companyName}</p>
                  <div className="flex flex-wrap gap-3 mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {job?.location && <span className="flex items-center gap-1"><MapPin size={11} />{job.location}</span>}
                    {job?.type && <span className="flex items-center gap-1"><Briefcase size={11} />{job.type}</span>}
                    <span className="flex items-center gap-1"><Clock size={11} />Applied {timeAgo(createdAt)}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                <span className={`badge-${status} badge`}>
                  {statusConfig.icon} {statusConfig.label || status}
                </span>
                {job?._id && <Link href={`/jobs/${job._id}`} className="text-xs" style={{ color: '#6c63ff' }}>View Job →</Link>}
              </div>
            </div>

            {/* Interview Details */}
            {(status === 'interview' || status === 'accepted') && interviewDate && (
              <div className="card" style={{ borderColor: 'rgba(108,99,255,0.3)', background: 'rgba(108,99,255,0.05)' }}>
                <h3 className="font-bold mb-3 flex items-center gap-2">📅 Interview Scheduled</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span style={{ color: 'var(--text-muted)' }}>Date & Time</span><p className="font-semibold mt-0.5">{formatDate(interviewDate)}</p></div>
                  <div><span style={{ color: 'var(--text-muted)' }}>Mode</span><p className="font-semibold mt-0.5 capitalize">{interviewMode || 'Online'}</p></div>
                  {interviewLocation && <div className="col-span-2"><span style={{ color: 'var(--text-muted)' }}>Location/Link</span><p className="font-semibold mt-0.5">{interviewLocation}</p></div>}
                  {interviewNotes && <div className="col-span-2"><span style={{ color: 'var(--text-muted)' }}>Notes</span><p className="mt-0.5">{interviewNotes}</p></div>}
                </div>
              </div>
            )}

            {/* Application Timeline */}
            <div className="card">
              <h3 className="font-bold mb-5">Application Journey</h3>
              <ApplicationTimeline application={application} />
            </div>

            {/* Cover Letter */}
            {coverLetter && (
              <div className="card">
                <h3 className="font-bold mb-3">Your Cover Letter</h3>
                <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text-secondary)' }}>{coverLetter}</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Message Employer */}
            {employer && (
              <div className="card">
                <h3 className="font-bold text-sm mb-3">Contact Employer</h3>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center font-bold text-sm"
                    style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
                    {employer.avatar ? <img src={employer.avatar} alt="" className="w-full h-full object-cover" /> : employer.name?.[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{employer.companyName || employer.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Employer</p>
                  </div>
                </div>
                <Link href={`/chat?userId=${employer._id}`}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors"
                  style={{ background: 'rgba(108,99,255,0.1)', color: '#6c63ff', border: '1px solid rgba(108,99,255,0.2)' }}>
                  <MessageSquare size={15} />Send Message
                </Link>
              </div>
            )}

            {/* Status History Count */}
            <div className="card">
              <h3 className="font-bold text-sm mb-3">Timeline Events</h3>
              <p className="text-3xl font-extrabold gradient-text">{application.timeline?.length || 0}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>status updates recorded</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
