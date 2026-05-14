'use client';
import { useState, useEffect, useRef } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import { Camera, Plus, X, Loader, Save, User } from 'lucide-react';
import { validatePhone, phoneToText } from '@/utils/helpers';
import toast from 'react-hot-toast';

// ==================== INPUT FIELD COMPONENT (Outside) ====================
const InputField = ({ 
  label, 
  name, 
  type = 'text', 
  placeholder, 
  helperText, 
  value, 
  onChange 
}) => (
  <div>
    <label className="block text-sm font-medium mb-1.5">{label}</label>
    <input
      type={type}
      className="input-field"
      placeholder={placeholder}
      value={value || ''}
      onChange={onChange}
    />
    {helperText && (
      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
        {helperText}
      </p>
    )}
  </div>
);

export default function ProfilePage() {
  const { user, authFetch, updateUser } = useAuth();

  const [form, setForm] = useState({
    name: '', 
    phone: '', 
    bio: '', 
    location: '', 
    website: '', 
    linkedin: '', 
    github: '',
    skills: [], 
    avatar: '', 
    resume: '',
    companyName: '', 
    companyDescription: '', 
    companySize: '', 
    companyWebsite: '', 
    industry: '',
  });

  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileRef = useRef(null);
  const resumeRef = useRef(null);

  // Load user data
  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '', 
        phone: user.phone || '', 
        bio: user.bio || '',
        location: user.location || '', 
        website: user.website || '',
        linkedin: user.linkedin || '', 
        github: user.github || '',
        skills: user.skills || [], 
        avatar: user.avatar || '', 
        resume: user.resume || '',
        companyName: user.companyName || '', 
        companyDescription: user.companyDescription || '',
        companySize: user.companySize || '', 
        companyWebsite: user.companyWebsite || '',
        industry: user.industry || '',
      });
    }
  }, [user]);

  // File Upload Helper
  const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'hiringcraft_web');

    setUploading(true);
    try {
      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_NAME || 'dxpmr6u40';
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      return data.secure_url;
    } catch (error) {
      toast.error('Upload failed');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFile(file);
    if (url) {
      setForm(prev => ({ ...prev, avatar: url }));
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFile(file);
    if (url) {
      setForm(prev => ({ ...prev, resume: url }));
      toast.success('Resume uploaded successfully!');
    }
  };

  // Skill Handlers
  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (trimmed && !form.skills.includes(trimmed)) {
      setForm(prev => ({ ...prev, skills: [...prev.skills, trimmed] }));
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setForm(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  // Generic Input Change Handler
  const handleInputChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = async () => {
    // Phone validation
    if (form.phone && !validatePhone(form.phone)) {
      return toast.error(`Invalid phone number: ${phoneToText(form.phone)}`);
    }

    setSaving(true);
    try {
      const res = await authFetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to update profile');

      updateUser(data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-extrabold">Edit Profile</h1>
          <button
            onClick={handleSave}
            disabled={saving || uploading}
            className="btn-primary flex items-center gap-2 py-2.5 px-6 text-sm font-medium disabled:opacity-60"
          >
            {saving ? (
              <Loader size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}
            Save Changes
          </button>
        </div>

        <div className="space-y-8">
          {/* ==================== AVATAR ==================== */}
          <div className="card">
            <h2 className="font-bold text-base mb-4">Profile Photo</h2>
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-2xl overflow-hidden flex items-center justify-center text-4xl font-bold border-4 border-white shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
                  {form.avatar ? (
                    <img src={form.avatar} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <User size={40} className="text-white" />
                  )}
                </div>
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center shadow-md"
                  style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}
                >
                  {uploading ? <Loader size={14} className="animate-spin text-white" /> : <Camera size={14} className="text-white" />}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </div>

              <div>
                <p className="text-lg font-semibold">{user?.name}</p>
                <p className="text-sm capitalize text-gray-500">{user?.role}</p>
                <p className="text-xs mt-1 text-gray-500">Click camera icon to change photo</p>
                <p className="text-xs mt-1 text-red-500">After upload avatar/resume please, save changes.</p>
              </div>
            </div>
          </div>

          {/* ==================== BASIC INFORMATION ==================== */}
          <div className="card">
            <h2 className="font-bold text-base mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <InputField
                label="Full Name"
                name="name"
                placeholder="Your full name"
                value={form.name}
                onChange={handleInputChange('name')}
              />

              <InputField
                label="Phone Number"
                name="phone"
                placeholder="+1 234 567 8900"
                value={form.phone}
                onChange={handleInputChange('phone')}
                helperText={
                  form.phone && validatePhone(form.phone)
                    ? `✅ ${phoneToText(form.phone)}`
                    : ''
                }
              />

              <InputField
                label="Location"
                name="location"
                placeholder="City, Country"
                value={form.location}
                onChange={handleInputChange('location')}
              />

              <InputField
                label="Website"
                name="website"
                type="url"
                placeholder="https://yoursite.com"
                value={form.website}
                onChange={handleInputChange('website')}
              />

              <InputField
                label="LinkedIn Profile"
                name="linkedin"
                type="url"
                placeholder="https://linkedin.com/in/yourprofile"
                value={form.linkedin}
                onChange={handleInputChange('linkedin')}
              />

              <InputField
                label="GitHub Profile"
                name="github"
                type="url"
                placeholder="https://github.com/yourusername"
                value={form.github}
                onChange={handleInputChange('github')}
              />

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1.5">Bio</label>
                <textarea
                  className="input-field resize-none"
                  rows={4}
                  placeholder="Tell employers about yourself..."
                  value={form.bio}
                  onChange={handleInputChange('bio')}
                />
              </div>
            </div>
          </div>

          {/* ==================== SKILLS (Job Seeker Only) ==================== */}
          {user?.role === 'normal' && (
            <div className="card">
              <h2 className="font-bold text-base mb-4">Skills</h2>
              <div className="flex flex-wrap gap-2 mb-4">
                {form.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm"
                    style={{
                      background: 'rgba(108,99,255,0.1)',
                      color: '#6c63ff',
                      border: '1px solid rgba(108,99,255,0.2)'
                    }}
                  >
                    {skill}
                    <button onClick={() => removeSkill(skill)} className="hover:text-red-500">
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  className="input-field flex-1"
                  placeholder="Add a new skill (e.g. React, Python)"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                />
                <button
                  onClick={addSkill}
                  className="px-5 py-2.5 rounded-xl font-medium"
                  style={{
                    background: 'rgba(108,99,255,0.15)',
                    color: '#6c63ff',
                    border: '1px solid rgba(108,99,255,0.3)'
                  }}
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>
          )}

          {/* ==================== RESUME (Job Seeker Only) ==================== */}
          {user?.role === 'normal' && (
            <div className="card">
              <h2 className="font-bold text-base mb-4">Resume</h2>
              {form.resume ? (
                <div className="flex items-center justify-between p-4 rounded-2xl border" style={{ borderColor: 'var(--border)' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                      <span className="text-red-600 font-bold text-sm">PDF</span>
                    </div>
                    <div>
                      <p className="font-medium">Resume Uploaded</p>
                      <a href={form.resume} target="_blank" rel="noopener noreferrer" className="text-violet-600 text-sm hover:underline">
                        View / Download
                      </a>
                    </div>
                  </div>
                  <button
                    onClick={() => resumeRef.current?.click()}
                    className="text-violet-600 hover:underline text-sm"
                  >
                    Replace
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => resumeRef.current?.click()}
                  className="w-full border-2 border-dashed rounded-2xl p-10 text-center hover:border-violet-400 transition-colors"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <Plus size={32} className="mx-auto mb-3 text-gray-400" />
                  <p className="font-medium">Upload Resume</p>
                  <p className="text-sm text-gray-500 mt-1">PDF, DOC, DOCX (Max 10MB)</p>
                </button>
              )}
              <input
                ref={resumeRef}
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={handleResumeUpload}
              />
            </div>
          )}

          {/* ==================== COMPANY INFO (Employer Only) ==================== */}
          {user?.role === 'employer' && (
            <div className="card">
              <h2 className="font-bold text-base mb-4">Company Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <InputField
                  label="Company Name"
                  name="companyName"
                  placeholder="Your Company Name"
                  value={form.companyName}
                  onChange={handleInputChange('companyName')}
                />

                <InputField
                  label="Industry"
                  name="industry"
                  placeholder="e.g. Technology, Finance"
                  value={form.industry}
                  onChange={handleInputChange('industry')}
                />

                <InputField
                  label="Company Size"
                  name="companySize"
                  placeholder="e.g. 50-200 employees"
                  value={form.companySize}
                  onChange={handleInputChange('companySize')}
                />

                <InputField
                  label="Company Website"
                  name="companyWebsite"
                  type="url"
                  placeholder="https://company.com"
                  value={form.companyWebsite}
                  onChange={handleInputChange('companyWebsite')}
                />

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1.5">Company Description</label>
                  <textarea
                    className="input-field resize-none"
                    rows={4}
                    placeholder="Describe your company..."
                    value={form.companyDescription}
                    onChange={handleInputChange('companyDescription')}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}