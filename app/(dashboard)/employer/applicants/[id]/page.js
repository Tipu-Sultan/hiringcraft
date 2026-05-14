'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import Link from 'next/link';
import { ArrowLeft, Mail, Phone, Globe, GitBranch, Link2, FileText, Loader, MessageSquare, Star } from 'lucide-react';
import { APPLICATION_STATUSES, formatDate, timeAgo, phoneToText } from '@/utils/helpers';
import toast from 'react-hot-toast';

export default function ApplicantDetailPage() {
  const { id } = useParams();
  const { authFetch } = useAuth();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [form, setForm] = useState({
    status: '', message: '', employerNotes: '', rating: 0,
    interviewDate: null, interviewMode: 'online', interviewLocation: '',
  });

  useEffect(() => { fetchApplication(); }, [id]);

  const fetchApplication = async () => {
    try {
      const res = await authFetch(`/api/applications/${id}`);
      const data = await res.json();
      if (res.ok) {
        setApplication(data.application);
        setForm(p => ({
          ...p,
          status: data.application.status,
          employerNotes: data.application.employerNotes || '',
          rating: data.application.rating || 0,
          interviewDate: data.application.interviewDate ? new Date(data.application.interviewDate) : null,
          interviewMode: data.application.interviewMode || 'online',
          interviewLocation: data.application.interviewLocation || '',
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      const res = await authFetch(`/api/applications/${id}`, {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setApplication(data.application);
      toast.success('Application updated! Applicant notified via email & chat.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return (
    <DashboardLayout>
      <div className="flex justify-center py-20"><Loader size={28} className="animate-spin" style={{ color: '#6c63ff' }} /></div>
    </DashboardLayout>
  );

  if (!application) return (
    <DashboardLayout>
      <div className="p-6 text-center"><p>Not found</p></div>
    </DashboardLayout>
  );

  const { applicant, job, coverLetter, createdAt, timeline } = application;

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-5xl mx-auto">
        <Link href="/employer/applicants" className="inline-flex items-center gap-1.5 text-sm mb-6 hover:text-violet-400 transition-colors" style={{ color: 'var(--text-secondary)' }}>
          <ArrowLeft size={15} />Back to Applicants
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Applicant Info */}
          <div className="lg:col-span-1 space-y-5">
            <div className="card text-center">
              <div className="w-20 h-20 rounded-2xl overflow-hidden flex items-center justify-center font-bold text-2xl mx-auto mb-3"
                style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
                {applicant?.avatar ? <img src={applicant.avatar} alt="" className="w-full h-full object-cover" /> : applicant?.name?.[0]}
              </div>
              <h2 className="font-bold text-lg">{applicant?.name}</h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{applicant?.location || 'No location'}</p>
              <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>
                {applicant?.email && (
                  <a href={`mailto:${applicant.email}`} className="flex items-center justify-center gap-2 text-xs hover:text-violet-400 transition-colors" style={{ color: 'var(--text-secondary)' }}>
                    <Mail size={13} />{applicant.email}
                  </a>
                )}
                {applicant?.phone && (
                  <p className="flex items-center justify-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <Phone size={13} />{applicant.phone}
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>({phoneToText(applicant.phone)})</span>
                  </p>
                )}
                {applicant?.Link2 && <a href={applicant.Link2} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-xs text-blue-400"><Link2 size={13} />Link2</a>}
                {applicant?.GitBranch && <a href={applicant.GitBranch} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}><GitBranch size={13} />GitBranch</a>}
                {applicant?.website && <a href={applicant.website} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}><Globe size={13} />Website</a>}
              </div>
              <div className="mt-3 pt-3 border-t flex gap-2" style={{ borderColor: 'var(--border)' }}>
                <Link href={`/chat?userId=${applicant?._id}`} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium"
                  style={{ background: 'rgba(108,99,255,0.1)', color: '#6c63ff', border: '1px solid rgba(108,99,255,0.2)' }}>
                  <MessageSquare size={13} />Message
                </Link>
                {applicant?.resume && (
                  <a href={applicant.resume} target="_blank" rel="noreferrer" className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium"
                    style={{ background: 'rgba(0,229,160,0.1)', color: '#00e5a0', border: '1px solid rgba(0,229,160,0.2)' }}>
                    <FileText size={13} />Resume
                  </a>
                )}
              </div>
            </div>

            {/* Skills */}
            {applicant?.skills?.length > 0 && (
              <div className="card">
                <h3 className="font-bold text-sm mb-3">Skills</h3>
                <div className="flex flex-wrap gap-1.5">
                  {applicant.skills.map(s => (
                    <span key={s} className="text-xs px-2.5 py-1 rounded-lg"
                      style={{ background: 'rgba(108,99,255,0.1)', color: '#a78bfa', border: '1px solid rgba(108,99,255,0.2)' }}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Bio */}
            {applicant?.bio && (
              <div className="card">
                <h3 className="font-bold text-sm mb-2">About</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{applicant.bio}</p>
              </div>
            )}
          </div>

          {/* Right Panel */}
          <div className="lg:col-span-2 space-y-5">
            {/* Job + Status */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold">Applied for: <span style={{ color: '#6c63ff' }}>{job?.title}</span></h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Applied {timeAgo(createdAt)}</p>
                </div>
                <span className={`badge-${application.status} badge`}>
                  {APPLICATION_STATUSES[application.status]?.icon} {APPLICATION_STATUSES[application.status]?.label}
                </span>
              </div>

              {/* Status Update */}
              <div className="space-y-4 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                <h4 className="font-semibold text-sm">Update Application Status</h4>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(APPLICATION_STATUSES).map(([value, { label, icon, color }]) => (
                    <button key={value} type="button"
                      onClick={() => setForm(p => ({ ...p, status: value }))}
                      className={`p-2.5 rounded-xl text-xs font-medium text-center transition-all border ${form.status === value ? 'border-violet-500' : ''}`}
                      style={{
                        background: form.status === value ? 'rgba(108,99,255,0.15)' : 'var(--bg-hover)',
                        color: form.status === value ? '#6c63ff' : 'var(--text-secondary)',
                        borderColor: form.status === value ? '#6c63ff' : 'var(--border)',
                      }}>
                      <div className="text-base mb-0.5">{icon}</div>
                      {label.split(' ')[0]}
                    </button>
                  ))}
                </div>

                {/* Interview details */}
                {form.status === 'interview' && (
                  <div className="space-y-3 p-4 rounded-xl" style={{ background: 'rgba(108,99,255,0.05)', border: '1px solid rgba(108,99,255,0.2)' }}>
                    <h5 className="text-sm font-semibold" style={{ color: '#6c63ff' }}>📅 Schedule Interview</h5>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Date & Time</label>
                        <DatePicker selected={form.interviewDate} onChange={date => setForm(p => ({ ...p, interviewDate: date }))}
                          showTimeSelect dateFormat="MMM d, yyyy h:mm aa" placeholderText="Select date & time"
                          className="input-field w-full text-sm" minDate={new Date()} />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Mode</label>
                        <select className="input-field text-sm" value={form.interviewMode} onChange={e => setForm(p => ({ ...p, interviewMode: e.target.value }))}>
                          <option value="online">Online (Video Call)</option>
                          <option value="offline">In-Person</option>
                          <option value="phone">Phone Call</option>
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Location / Meeting Link</label>
                        <input className="input-field text-sm" placeholder="e.g. https://meet.google.com/... or Office Address"
                          value={form.interviewLocation} onChange={e => setForm(p => ({ ...p, interviewLocation: e.target.value }))} />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Message to Applicant (optional)</label>
                  <textarea className="input-field resize-none text-sm" rows={2} placeholder="Add a personal message..."
                    value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Internal Notes (not visible to applicant)</label>
                  <textarea className="input-field resize-none text-sm" rows={2} placeholder="Your private notes..."
                    value={form.employerNotes} onChange={e => setForm(p => ({ ...p, employerNotes: e.target.value }))} />
                </div>

                {/* Rating */}
                <div>
                  <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Rate Applicant</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button key={star} type="button" onClick={() => setForm(p => ({ ...p, rating: star }))}>
                        <Star size={20} fill={form.rating >= star ? '#ffc107' : 'none'} stroke={form.rating >= star ? '#ffc107' : 'var(--text-muted)'} />
                      </button>
                    ))}
                  </div>
                </div>

                <button onClick={handleUpdate} disabled={updating} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                  {updating ? <Loader size={16} className="animate-spin" /> : '✅ Update & Notify Applicant'}
                </button>
                <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
                  Email + auto chat message will be sent to the applicant
                </p>
              </div>
            </div>

            {/* Cover Letter */}
            {coverLetter && (
              <div className="card">
                <h3 className="font-bold text-sm mb-3">Cover Letter</h3>
                <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text-secondary)' }}>{coverLetter}</p>
              </div>
            )}

            {/* Timeline */}
            {timeline?.length > 0 && (
              <div className="card">
                <h3 className="font-bold text-sm mb-4">Activity Timeline</h3>
                <div className="space-y-3">
                  {[...timeline].reverse().map((entry, i) => {
                    const config = APPLICATION_STATUSES[entry.status] || {};
                    return (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                          style={{ background: 'var(--bg-hover)' }}>{config.icon || '📋'}</div>
                        <div>
                          <p className="text-sm font-medium">{entry.message}</p>
                          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{formatDate(entry.timestamp)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
