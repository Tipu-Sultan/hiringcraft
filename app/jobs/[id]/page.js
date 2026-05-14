'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { MapPin, Clock, IndianRupee, Briefcase, Users, Eye, Star, Zap, AlertTriangle, ChevronLeft, Loader, CheckCircle, Send } from 'lucide-react';
import { timeAgo, salaryToText, APPLICATION_STATUSES } from '@/utils/helpers';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function JobDetailPage() {
  const { id } = useParams();
  const { user, authFetch } = useAuth();
  const router = useRouter();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');

  useEffect(() => {
    fetchJob();
    if (user) checkApplication();
  }, [id, user]);

  const fetchJob = async () => {
    try {
      const res = await fetch(`/api/jobs/${id}`);
      const data = await res.json();
      if (res.ok) setJob(data.job);
    } finally {
      setLoading(false);
    }
  };

  const checkApplication = async () => {
    try {
      const res = await authFetch(`/api/applications`);
      const data = await res.json();
      const applied = data.applications?.some(a => a.job?._id === id || a.job === id);
      setAlreadyApplied(applied);
    } catch {}
  };

  const handleApply = async () => {
    if (!user) { router.push('/login'); return; }
    setApplying(true);
    try {
      const res = await authFetch(`/api/jobs/${id}/apply`, {
        method: 'POST',
        body: JSON.stringify({ coverLetter }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAlreadyApplied(true);
      setShowApplyModal(false);
      toast.success('Application submitted! 🎉');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setApplying(false);
    }
  };

  const handleReport = async () => {
    if (!reportReason) return toast.error('Please provide a reason');
    try {
      const res = await authFetch(`/api/jobs/${id}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: reportReason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setShowReportModal(false);
      toast.success('Job reported. Our team will review it.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
      <Loader size={32} className="animate-spin" style={{ color: '#6c63ff' }} />
    </div>
  );

  if (!job) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
      <div className="text-center">
        <p className="text-xl font-bold mb-4">Job not found</p>
        <Link href="/jobs" className="btn-primary py-2 px-6">Browse Jobs</Link>
      </div>
    </div>
  );

  const salary = job.salaryMin || job.salaryMax
    ? `${salaryToText(job.salaryMin,job.salaryCurrency)} – ${salaryToText(job.salaryMax,job.salaryCurrency)}`
    : null;

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 pt-24 pb-16">
        <Link href="/jobs" className="inline-flex items-center gap-1.5 text-sm mb-6 hover:text-violet-400 transition-colors" style={{ color: 'var(--text-secondary)' }}>
          <ChevronLeft size={16} />Back to Jobs
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Header */}
            <div className="card">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl overflow-hidden flex items-center justify-center text-2xl font-bold flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.2), rgba(224,64,251,0.15))', border: '1px solid var(--border)' }}>
                  {job.companyLogo ? <img src={job.companyLogo} alt={job.companyName} className="w-full h-full object-cover" /> : <span className="gradient-text">{job.companyName?.[0]}</span>}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap gap-2 mb-2">
                    {job.featured && <span className="badge bg-yellow-500/15 text-yellow-400 flex items-center gap-1"><Star size={10} />Featured</span>}
                    {job.urgent && <span className="badge bg-red-500/15 text-red-400 flex items-center gap-1"><Zap size={10} />Urgent</span>}
                  </div>
                  <h1 className="text-2xl font-extrabold mb-1">{job.title}</h1>
                  <p className="text-base font-semibold" style={{ color: '#6c63ff' }}>{job.companyName}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-6">
                {[
                  { icon: MapPin, label: job.location },
                  { icon: Briefcase, label: job.type },
                  { icon: Clock, label: job.experienceLevel },
                  ...(salary ? [{ icon: IndianRupee, label: `${salary} / ${job.salaryPeriod || 'yr'}` }] : []),
                ].map(({ icon: Icon, label }, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <Icon size={14} style={{ color: '#6c63ff' }} className="flex-shrink-0" />
                    <span className="truncate">{label}</span>
                  </div>
                ))}
              </div>
              {job.skills?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {job.skills.map(skill => (
                    <span key={skill} className="text-xs px-3 py-1.5 rounded-lg font-medium"
                      style={{ background: 'rgba(108,99,255,0.1)', color: '#a78bfa', border: '1px solid rgba(108,99,255,0.2)' }}>
                      {skill}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span className="flex items-center gap-1"><Clock size={11} />Posted {timeAgo(job.createdAt)}</span>
                <span className="flex items-center gap-1"><Eye size={11} />{job.views || 0} views</span>
                <span className="flex items-center gap-1"><Users size={11} />{job.applicationsCount || 0} applicants</span>
                {job.applicationDeadline && <span>Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}</span>}
              </div>
            </div>

            {/* Description */}
            <div className="card">
              <h2 className="text-lg font-bold mb-4">Job Description</h2>
              <div className="prose-content text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}
                dangerouslySetInnerHTML={{ __html: job.description }} />
            </div>
            {job.requirements && (
              <div className="card">
                <h2 className="text-lg font-bold mb-4">Requirements</h2>
                <div className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}
                  dangerouslySetInnerHTML={{ __html: job.requirements }} />
              </div>
            )}
            {job.responsibilities && (
              <div className="card">
                <h2 className="text-lg font-bold mb-4">Responsibilities</h2>
                <div className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}
                  dangerouslySetInnerHTML={{ __html: job.responsibilities }} />
              </div>
            )}
            {job.benefits?.length > 0 && (
              <div className="card">
                <h2 className="text-lg font-bold mb-4">Benefits & Perks</h2>
                <div className="flex flex-wrap gap-2">
                  {job.benefits.map(b => (
                    <span key={b} className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg"
                      style={{ background: 'rgba(0,229,160,0.1)', color: '#00e5a0', border: '1px solid rgba(0,229,160,0.2)' }}>
                      <CheckCircle size={13} />{b}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Apply Card */}
            <div className="card sticky top-24">
              {alreadyApplied ? (
                <div className="text-center py-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: 'rgba(0,229,160,0.15)' }}>
                    <CheckCircle size={24} style={{ color: '#00e5a0' }} />
                  </div>
                  <p className="font-bold text-base mb-1">Application Submitted!</p>
                  <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>Track your application status</p>
                  <Link href="/applications" className="btn-primary w-full flex items-center justify-center gap-2 py-2.5 text-sm">
                    View Application
                  </Link>
                </div>
              ) : (
                <>
                  <h3 className="font-bold text-base mb-1">Interested?</h3>
                  <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>Apply in minutes. Get notified instantly.</p>
                  {user?.role === 'normal' || !user ? (
                    <button onClick={() => user ? setShowApplyModal(true) : router.push('/login')}
                      className="btn-primary w-full flex items-center justify-center gap-2 py-3">
                      <Send size={16} />{user ? 'Apply Now' : 'Sign in to Apply'}
                    </button>
                  ) : (
                    <p className="text-sm text-center" style={{ color: 'var(--text-muted)' }}>{user.role.charAt(0).toUpperCase() + user.role.slice(1)} cannot apply to jobs</p>
                  )}
                </>
              )}
              {user && (
                <button onClick={() => setShowReportModal(true)}
                  className="w-full mt-3 flex items-center justify-center gap-2 text-xs py-2 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors">
                  <AlertTriangle size={12} />Report this job
                </button>
              )}
            </div>

            {/* Company Info */}
            {job.employer && (
              <div className="card">
                <h3 className="font-bold text-sm mb-4">About the Company</h3>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center font-bold"
                    style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.2), rgba(224,64,251,0.15))' }}>
                    {job.employer.companyLogo ? <img src={job.employer.companyLogo} alt="" className="w-full h-full object-cover" /> : <span className="gradient-text text-sm">{job.employer.companyName?.[0] || job.employer.name?.[0]}</span>}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{job.employer.companyName || job.employer.name}</p>
                    {job.employer.industry && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{job.employer.industry}</p>}
                  </div>
                </div>
                {job.employer.companyDescription && (
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{job.employer.companyDescription}</p>
                )}
                {job.employer.companySize && (
                  <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}><Users size={11} className="inline mr-1" />{job.employer.companySize} employees</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70" onClick={() => setShowApplyModal(false)} />
          <div className="relative w-full max-w-lg card animate-slide-up">
            <h3 className="text-xl font-bold mb-1">Apply for {job.title}</h3>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>{job.companyName}</p>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1.5">Cover Letter <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
              <textarea
                className="input-field resize-none"
                rows={5}
                placeholder="Why are you interested in this role? What makes you a great fit?..."
                value={coverLetter}
                onChange={e => setCoverLetter(e.target.value)}
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowApplyModal(false)} className="btn-secondary flex-1 py-3">Cancel</button>
              <button onClick={handleApply} disabled={applying} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                {applying ? <Loader size={16} className="animate-spin" /> : <><Send size={16} />Submit Application</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70" onClick={() => setShowReportModal(false)} />
          <div className="relative w-full max-w-md card animate-slide-up">
            <h3 className="text-xl font-bold mb-1">Report Job</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Help us keep HiringCraft safe</p>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1.5">Reason for report</label>
              <textarea className="input-field resize-none" rows={3} placeholder="Describe the issue..." value={reportReason} onChange={e => setReportReason(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowReportModal(false)} className="btn-secondary flex-1 py-2.5">Cancel</button>
              <button onClick={handleReport} className="flex-1 py-2.5 rounded-xl font-semibold text-white bg-red-500 hover:bg-red-600 transition-colors">Report</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
