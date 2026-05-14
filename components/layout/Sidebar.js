'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard, Briefcase, FileText, MessageSquare, Bell, User, LogOut,
  PlusCircle, Users, BarChart2, Shield, Settings, ChevronRight, TrendingUp
} from 'lucide-react';

const navConfig = {
  normal: [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
    { href: '/jobs', icon: Briefcase, label: 'Browse Jobs' },
    { href: '/applications', icon: FileText, label: 'My Applications' },
    { href: '/chat', icon: MessageSquare, label: 'Messages' },
    { href: '/dashboard/notifications', icon: Bell, label: 'Notifications' },
    { href: '/profile', icon: User, label: 'Profile' },
  ],
  employer: [
    { href: '/employer', icon: LayoutDashboard, label: 'Overview' },
    { href: '/employer/post-job', icon: PlusCircle, label: 'Post a Job' },
    { href: '/employer/jobs', icon: Briefcase, label: 'My Jobs' },
    { href: '/employer/applicants', icon: Users, label: 'Applicants' },
    { href: '/employer/analytics', icon: BarChart2, label: 'Analytics' },
    { href: '/chat', icon: MessageSquare, label: 'Messages' },
    { href: '/dashboard/notifications', icon: Bell, label: 'Notifications' },
    { href: '/profile', icon: User, label: 'Profile' },
  ],
  admin: [
    { href: '/admin', icon: LayoutDashboard, label: 'Overview' },
    { href: '/admin/users', icon: Users, label: 'Users' },
    { href: '/admin/jobs', icon: Briefcase, label: 'Jobs' },
    { href: '/admin/reports', icon: TrendingUp, label: 'Reports' },
    { href: '/dashboard/notifications', icon: Bell, label: 'Notifications' },
    { href: '/profile', icon: Settings, label: 'Settings' },
  ],
};

export default function Sidebar({ onClose }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const navItems = navConfig[user?.role] || navConfig.normal;

  const isActive = (href) => {
    if (href === '/dashboard' && pathname === '/dashboard') return true;
    if (href !== '/dashboard' && pathname.startsWith(href)) return true;
    return false;
  };

  return (
    <aside className="flex flex-col h-full" style={{ background: 'var(--bg-card)', borderRight: '1px solid var(--border)' }}>
      {/* Logo */}
      <div className="p-6 border-b" style={{ borderColor: 'var(--border)' }}>
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
            <Briefcase size={18} className="text-white" />
          </div>
          <span className="font-extrabold text-lg">Hiring<span className="gradient-text">Craft</span></span>
        </Link>
      </div>

      {/* User Info */}
      <div className="px-4 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--bg-hover)' }}>
          <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
            {user?.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" /> : user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{user?.name}</p>
            <span className="text-xs px-2 py-0.5 rounded-full capitalize"
              style={{
                background: user?.role === 'admin' ? 'rgba(244,67,54,0.15)' : user?.role === 'employer' ? 'rgba(108,99,255,0.15)' : 'rgba(0,229,160,0.15)',
                color: user?.role === 'admin' ? '#f44336' : user?.role === 'employer' ? '#6c63ff' : '#00e5a0',
              }}>
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = isActive(href);
          return (
            <Link key={href} href={href} onClick={onClose}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
                active ? 'text-white' : 'hover:bg-white/5'
              }`}
              style={{
                background: active ? 'linear-gradient(135deg, rgba(108,99,255,0.2), rgba(224,64,251,0.15))' : '',
                color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                borderLeft: active ? '3px solid #6c63ff' : '3px solid transparent',
              }}>
              <Icon size={18} style={{ color: active ? '#6c63ff' : 'var(--text-muted)' }} className="flex-shrink-0" />
              <span>{label}</span>
              {active && <ChevronRight size={14} className="ml-auto" style={{ color: '#6c63ff' }} />}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
        <button onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors">
          <LogOut size={18} />Sign Out
        </button>
      </div>
    </aside>
  );
}
