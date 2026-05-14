'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import dynamic from 'next/dynamic';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Loader, Plus, X, ArrowLeft, Save } from 'lucide-react';
import { JOB_TYPES, EXPERIENCE_LEVELS, JOB_CATEGORIES } from '@/utils/helpers';
import toast from 'react-hot-toast';
import { Suspense } from 'react';

const RichTextEditor = dynamic(() => import('@/components/forms/RichTextEditor'), { ssr: false, loading: () => <div className="h-48 rounded-xl animate-pulse" style={{ background: 'var(--bg-hover)' }} /> });

function PostJobForm() {
  const { user, authFetch } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  const [loading, setLoading] = useState(false);
  const [loadingJob, setLoadingJob] = useState(!!editId);
  const [newSkill, setNewSkill] = useState('');
  const [newBenefit, setNewBenefit] = useState('');

  const [form, setForm] = useState({
    title: '', description: '', requirements: '', responsibilities: '',
    location: '', type: 'Full-time', category: 'Technology', experienceLevel: 'Mid Level',
    salaryMin: '', salaryMax: '', salaryCurrency: 'USD', salaryPeriod: 'yearly',
    skills: [], benefits: [], applicationDeadline: null,
    status: 'active', urgent: false, featured: false,
  });

  useEffect(() => {
    if (editId) {
      fetchJob(editId);
    }
  }, [editId]);

  const fetchJob = async (id) => {
    try {
      const res = await fetch(`/api/jobs/${id}`);
      const data = await res.json();
      if (res.ok) {
        const j = data.job;
        setForm({
          title: j.title, description: j.description, requirements: j.requirements || '',
          responsibilities: j.responsibilities || '', location: j.location, type: j.type,
          category: j.category, experienceLevel: j.experienceLevel, salaryMin: j.salaryMin || '',
          salaryMax: j.salaryMax || '', salaryCurrency: j.salaryCurrency || 'USD',
          salaryPeriod: j.salaryPeriod || 'yearly', skills: j.skills || [],
          benefits: j.benefits || [], applicationDeadline: j.applicationDeadline ? new Date(j.applicationDeadline) : null,
          status: j.status, urgent: j.urgent || false, featured: j.featured || false,
        });
      }
    } finally {
      setLoadingJob(false);
    }
  };

  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !form.skills.includes(s)) {
      setForm(p => ({ ...p, skills: [...p.skills, s] }));
      setNewSkill('');
    }
  };

  const addBenefit = () => {
    const b = newBenefit.trim();
    if (b && !form.benefits.includes(b)) {
      setForm(p => ({ ...p, benefits: [...p.benefits, b] }));
      setNewBenefit('');
    }
  };

  const handleSubmit = async (e, asDraft = false) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.location) {
      return toast.error('Title, description, and location are required');
    }
    setLoading(true);
    try {
      const payload = { ...form, status: asDraft ? 'draft' : 'active' };
      const url = editId ? `/api/jobs/${editId}` : '/api/jobs';
      const method = editId ? 'PUT' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(editId ? 'Job updated!' : asDraft ? 'Saved as draft!' : 'Job posted successfully! 🎉');
      router.push('/employer/jobs');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));

  if (loadingJob) return (
    <DashboardLayout>
      <div className="flex justify-center py-20"><Loader size={28} className="animate-spin" style={{ color: '#6c63ff' }} /></div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="p-2 rounded-xl hover:bg-white/5 transition-colors">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl font-extrabold">{editId ? 'Edit Job' : 'Post a Job'}</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Find your perfect candidate</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="card">
            <h2 className="font-bold text-base mb-4">Job Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1.5">Job Title <span className="text-red-400">*</span></label>
                <input className="input-field" placeholder="e.g. Senior Frontend Developer" value={form.title} onChange={e => set('title', e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Location <span className="text-red-400">*</span></label>
                <input className="input-field" placeholder="e.g. San Francisco, CA or Remote" value={form.location} onChange={e => set('location', e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Job Type</label>
                <select className="input-field" value={form.type} onChange={e => set('type', e.target.value)}>
                  {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Category</label>
                <select className="input-field" value={form.category} onChange={e => set('category', e.target.value)}>
                  {JOB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Experience Level</label>
                <select className="input-field" value={form.experienceLevel} onChange={e => set('experienceLevel', e.target.value)}>
                  {EXPERIENCE_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Salary */}
          <div className="card">
            <h2 className="font-bold text-base mb-4">Compensation</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Min Salary</label>
                <input className="input-field" type="number" placeholder="50000" value={form.salaryMin} onChange={e => set('salaryMin', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Max Salary</label>
                <input className="input-field" type="number" placeholder="100000" value={form.salaryMax} onChange={e => set('salaryMax', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Currency</label>
                <select className="input-field" value={form.salaryCurrency} onChange={e => set('salaryCurrency', e.target.value)}>
                  {['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Period</label>
                <select className="input-field" value={form.salaryPeriod} onChange={e => set('salaryPeriod', e.target.value)}>
                  <option value="hourly">Hourly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="card">
            <h2 className="font-bold text-base mb-4">Job Description <span className="text-red-400">*</span></h2>
            <RichTextEditor value={form.description} onChange={v => set('description', v)} placeholder="Describe the role, company culture, team..." />
          </div>

          <div className="card">
            <h2 className="font-bold text-base mb-4">Requirements</h2>
            <RichTextEditor value={form.requirements} onChange={v => set('requirements', v)} placeholder="List qualifications, education, experience required..." />
          </div>

          <div className="card">
            <h2 className="font-bold text-base mb-4">Responsibilities</h2>
            <RichTextEditor value={form.responsibilities} onChange={v => set('responsibilities', v)} placeholder="What will this person be doing day-to-day..." />
          </div>

          {/* Skills */}
          <div className="card">
            <h2 className="font-bold text-base mb-4">Required Skills</h2>
            <div className="flex flex-wrap gap-2 mb-3">
              {form.skills.map(skill => (
                <span key={skill} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm"
                  style={{ background: 'rgba(108,99,255,0.1)', color: '#a78bfa', border: '1px solid rgba(108,99,255,0.2)' }}>
                  {skill}<button type="button" onClick={() => set('skills', form.skills.filter(s => s !== skill))}><X size={12} /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input className="input-field flex-1 text-sm" placeholder="e.g. React, TypeScript..." value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} />
              <button type="button" onClick={addSkill} className="px-4 py-2.5 rounded-xl text-sm font-medium"
                style={{ background: 'rgba(108,99,255,0.15)', color: '#6c63ff', border: '1px solid rgba(108,99,255,0.2)' }}>
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Benefits */}
          <div className="card">
            <h2 className="font-bold text-base mb-4">Benefits & Perks</h2>
            <div className="flex flex-wrap gap-2 mb-3">
              {form.benefits.map(b => (
                <span key={b} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm"
                  style={{ background: 'rgba(0,229,160,0.1)', color: '#00e5a0', border: '1px solid rgba(0,229,160,0.2)' }}>
                  {b}<button type="button" onClick={() => set('benefits', form.benefits.filter(x => x !== b))}><X size={12} /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input className="input-field flex-1 text-sm" placeholder="e.g. Health Insurance, Remote Work..." value={newBenefit}
                onChange={e => setNewBenefit(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addBenefit(); } }} />
              <button type="button" onClick={addBenefit} className="px-4 py-2.5 rounded-xl text-sm font-medium"
                style={{ background: 'rgba(0,229,160,0.1)', color: '#00e5a0', border: '1px solid rgba(0,229,160,0.2)' }}>
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Settings */}
          <div className="card">
            <h2 className="font-bold text-base mb-4">Job Settings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Application Deadline</label>
                <DatePicker
                  selected={form.applicationDeadline}
                  onChange={date => set('applicationDeadline', date)}
                  minDate={new Date()}
                  placeholderText="Select deadline (optional)"
                  className="input-field w-full"
                  dateFormat="MMMM d, yyyy"
                />
              </div>
              <div className="flex flex-col gap-3 justify-end">
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={`w-11 h-6 rounded-full transition-colors relative ${form.urgent ? '' : ''}`}
                    style={{ background: form.urgent ? 'linear-gradient(135deg, #6c63ff, #e040fb)' : 'var(--bg-hover)' }}
                    onClick={() => set('urgent', !form.urgent)}>
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${form.urgent ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </div>
                  <span className="text-sm font-medium">Mark as Urgent</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={`w-11 h-6 rounded-full transition-colors relative`}
                    style={{ background: form.featured ? 'linear-gradient(135deg, #ffc107, #ff6b35)' : 'var(--bg-hover)' }}
                    onClick={() => set('featured', !form.featured)}>
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${form.featured ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </div>
                  <span className="text-sm font-medium">Featured Job</span>
                </label>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pb-8">
            <button type="button" onClick={e => handleSubmit(e, true)} disabled={loading}
              className="btn-secondary flex items-center gap-2 py-3 px-6">
              <Save size={16} />Save as Draft
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2 py-3">
              {loading ? <Loader size={16} className="animate-spin" /> : editId ? '✏️ Update Job' : '🚀 Publish Job'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

export default function PostJobPage() {
  return <Suspense><PostJobForm /></Suspense>;
}
