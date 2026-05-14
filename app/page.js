import Navbar from '@/components/layout/Navbar';
import Link from 'next/link';
import { Search, Briefcase, Users, TrendingUp, ArrowRight, Star, Zap, Globe, Shield } from 'lucide-react';

export default function HomePage() {
  const stats = [
    { label: 'Active Jobs', value: '10+', icon: Briefcase },
    { label: 'Companies', value: '2+', icon: Users },
    { label: 'Hired Monthly', value: '5+', icon: TrendingUp },
  ];

  const features = [
    { icon: Zap, title: 'Real-Time Chat', desc: 'Instant messaging between employers and candidates powered by Ably.' },
    { icon: Globe, title: 'Remote Friendly', desc: 'Thousands of remote and hybrid opportunities across all time zones.' },
    { icon: Shield, title: 'Verified Employers', desc: 'All employers are vetted. Report bad actors and our admins act fast.' },
    { icon: Star, title: 'Smart Tracking', desc: 'Track every step of your application with a detailed visual timeline.' },
  ];

  const categories = ['Technology','Design','Marketing','Finance','Healthcare','Education','Engineering','Data Science'];

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <Navbar />
      <section className="relative pt-32 pb-24 px-4 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl" style={{ background: 'radial-gradient(circle, #6c63ff, transparent)' }} />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-8 blur-3xl" style={{ background: 'radial-gradient(circle, #e040fb, transparent)' }} />
        </div>
        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-8 border" style={{ background: 'rgba(108,99,255,0.1)', borderColor: 'rgba(108,99,255,0.3)', color: '#a78bfa' }}>
            <Zap size={14} /><span>Real-time applications & instant updates</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight mb-6">
            Your Career, <span className="gradient-text">Crafted</span><br />With Precision.
          </h1>
          <p className="text-xl md:text-2xl max-w-2xl mx-auto mb-12 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Discover opportunities that match your ambition. Post jobs that attract the best talent.
          </p>
          <div className="max-w-2xl mx-auto mb-12">
            <div className="flex gap-2 p-2 rounded-2xl border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
              <div className="flex-1 flex items-center gap-3 px-4">
                <Search size={18} style={{ color: 'var(--text-muted)' }} className="flex-shrink-0" />
                <input type="text" placeholder="Job title, skill, or company..." className="flex-1 bg-transparent text-sm outline-none" style={{ color: 'var(--text-primary)' }} />
              </div>
              <Link href="/jobs" className="btn-primary text-sm py-3 px-6 flex items-center gap-2">Search <ArrowRight size={16} /></Link>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-8">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(108,99,255,0.15)' }}>
                  <Icon size={18} style={{ color: '#6c63ff' }} />
                </div>
                <div className="text-left">
                  <div className="text-xl font-extrabold gradient-text">{value}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-3">Browse by Category</h2>
          <p className="text-center mb-10" style={{ color: 'var(--text-secondary)' }}>Explore opportunities in your field</p>
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map(cat => (
              <Link key={cat} href={`/jobs?category=${encodeURIComponent(cat)}`} className="px-5 py-2.5 rounded-xl text-sm font-semibold border hover:border-violet-500/50 hover:bg-violet-500/10 transition-all duration-200" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg-card)' }}>
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>
      {/* <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why HiringCraft?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card-hover text-center group">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-all group-hover:scale-110" style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.2), rgba(224,64,251,0.15))' }}>
                  <Icon size={24} style={{ color: '#6c63ff' }} />
                </div>
                <h3 className="font-bold text-base mb-2">{title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section> */}
      {/* <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-3xl p-12 text-center relative overflow-hidden border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <div className="absolute inset-0 opacity-20" style={{ background: 'linear-gradient(135deg, #6c63ff20, #e040fb20)' }} />
            <div className="relative">
              <h2 className="text-4xl font-extrabold mb-4">Ready to get started?</h2>
              <p className="text-lg mb-8" style={{ color: 'var(--text-secondary)' }}>Join thousands crafting careers together.</p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/register" className="btn-primary text-base py-4 px-8 flex items-center gap-2">Find a Job <ArrowRight size={18} /></Link>
                <Link href="/register?role=employer" className="btn-secondary text-base py-4 px-8">Post a Job</Link>
              </div>
            </div>
          </div>
        </div>
      </section> */}
      <footer className="py-8 border-t text-center" style={{ borderColor: 'var(--border)' }}>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>© 2024 HiringCraft. All rights reserved.</p>
      </footer>
    </div>
  );
}
