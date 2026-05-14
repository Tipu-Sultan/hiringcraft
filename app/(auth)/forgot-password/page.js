'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Briefcase, Loader, ArrowLeft, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSent(true);
      toast.success('Reset email sent!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--bg-primary)' }}>
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
              <Briefcase size={20} className="text-white" />
            </div>
            <span className="font-extrabold text-2xl">Hiring<span className="gradient-text">Craft</span></span>
          </Link>
        </div>
        <div className="card">
          {sent ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(0,229,160,0.15)' }}>
                <CheckCircle size={32} style={{ color: '#00e5a0' }} />
              </div>
              <h2 className="text-2xl font-bold mb-2">Check your email</h2>
              <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
                We sent a password reset link to <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>. Check your inbox and spam folder.
              </p>
              <Link href="/login" className="btn-primary w-full flex items-center justify-center gap-2 py-3">
                Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-1">Forgot password?</h2>
              <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>Enter your email and we'll send you a reset link</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Email address</label>
                  <input className="input-field" type="email" placeholder="you@example.com"
                    value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
                  {loading ? <Loader size={16} className="animate-spin" /> : 'Send Reset Link'}
                </button>
              </form>
              <div className="mt-6 pt-6 border-t text-center" style={{ borderColor: 'var(--border)' }}>
                <Link href="/login" className="flex items-center justify-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <ArrowLeft size={14} /> Back to Sign In
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
