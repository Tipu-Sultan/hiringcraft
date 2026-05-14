'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Eye, EyeOff, Briefcase, User, Building, ArrowRight, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

function RegisterForm() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: searchParams.get('role') || 'normal', companyName: '',
  });
  const [otp, setOtp] = useState('');
  const [userId, setUserId] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const { login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) return toast.error('All fields required');
    if (formData.password.length < 6) return toast.error('Password must be at least 6 characters');
    if (formData.role === 'employer' && !formData.companyName) return toast.error('Company name required');

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUserId(data.userId);
      setStep(2);
      setResendTimer(60);
      toast.success('OTP sent to your email!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) return toast.error('Enter a valid 6-digit OTP');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      login(data.token, data.user);
      toast.success('Account verified! Welcome to HiringCraft 🎉');
      const redirect = formData.role === 'employer' ? '/dashboard/employer' : '/dashboard';
      router.push(redirect);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResendTimer(60);
      toast.success('New OTP sent!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20" style={{ background: 'var(--bg-primary)' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-80 h-80 rounded-full opacity-10 blur-3xl" style={{ background: 'radial-gradient(circle, #6c63ff, transparent)' }} />
        <div className="absolute bottom-1/3 left-1/4 w-64 h-64 rounded-full opacity-8 blur-3xl" style={{ background: 'radial-gradient(circle, #e040fb, transparent)' }} />
      </div>
      <div className="relative w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
              <Briefcase size={20} className="text-white" />
            </div>
            <span className="font-extrabold text-2xl">Hiring<span className="gradient-text">Craft</span></span>
          </Link>
        </div>

        <div className="card">
          {step === 1 ? (
            <>
              <h2 className="text-2xl font-bold mb-1">Create account</h2>
              <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>Join HiringCraft and start your journey</p>

              {/* Role Toggle */}
              <div className="flex gap-2 mb-6 p-1 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--bg-secondary)' }}>
                {[
                  { value: 'normal', label: 'Job Seeker', icon: User },
                  { value: 'employer', label: 'Employer', icon: Building },
                ].map(({ value, label, icon: Icon }) => (
                  <button key={value} type="button"
                    onClick={() => setFormData(p => ({ ...p, role: value }))}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${formData.role === value ? 'text-white shadow-md' : ''}`}
                    style={{ background: formData.role === value ? 'linear-gradient(135deg, #6c63ff, #e040fb)' : '' }}>
                    <Icon size={15} />{label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Full Name</label>
                  <input className="input-field" placeholder="John Doe" value={formData.name}
                    onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required />
                </div>
                {formData.role === 'employer' && (
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Company Name</label>
                    <input className="input-field" placeholder="Acme Corp" value={formData.companyName}
                      onChange={e => setFormData(p => ({ ...p, companyName: e.target.value }))} required />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-1.5">Email</label>
                  <input className="input-field" type="email" placeholder="you@example.com" value={formData.email}
                    onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Password</label>
                  <div className="relative">
                    <input className="input-field pr-10" type={showPass ? 'text' : 'password'} placeholder="Min 6 characters" value={formData.password}
                      onChange={e => setFormData(p => ({ ...p, password: e.target.value }))} required />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5">
                      {showPass ? <EyeOff size={16} style={{ color: 'var(--text-muted)' }} /> : <Eye size={16} style={{ color: 'var(--text-muted)' }} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
                  {loading ? <Loader size={16} className="animate-spin" /> : <><span>Create Account</span><ArrowRight size={16} /></>}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.2), rgba(224,64,251,0.15))' }}>
                  <span className="text-3xl">📧</span>
                </div>
                <h2 className="text-2xl font-bold mb-1">Verify your email</h2>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  We sent a 6-digit code to <strong style={{ color: 'var(--text-primary)' }}>{formData.email}</strong>
                </p>
              </div>
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Enter OTP</label>
                  <input className="input-field text-center text-2xl font-mono tracking-widest" maxLength={6} placeholder="000000"
                    value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} required />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
                  {loading ? <Loader size={16} className="animate-spin" /> : <><span>Verify & Continue</span><ArrowRight size={16} /></>}
                </button>
                <div className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                  Didn&apos;t receive it?{' '}
                  <button type="button" onClick={handleResendOtp} disabled={resendTimer > 0}
                    className="font-semibold" style={{ color: resendTimer > 0 ? 'var(--text-muted)' : '#6c63ff' }}>
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
                  </button>
                </div>
              </form>
            </>
          )}

          <div className="mt-6 pt-6 border-t text-center text-sm" style={{ borderColor: 'var(--border)' }}>
            <span style={{ color: 'var(--text-muted)' }}>Already have an account?{' '}</span>
            <Link href="/login" className="font-semibold" style={{ color: '#6c63ff' }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return <Suspense><RegisterForm /></Suspense>;
}
