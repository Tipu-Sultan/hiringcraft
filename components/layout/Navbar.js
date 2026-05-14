'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import {
  Bell,
  Menu,
  X,
  Briefcase,
  ChevronDown,
  User,
  LogOut,
  Settings,
  LayoutDashboard,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, authFetch } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();

      const interval = setInterval(fetchUnreadCount, 30000);

      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const res = await authFetch(
        '/api/notifications?unreadOnly=true&limit=1'
      );

      if (res.ok) {
        const data = await res.json();

        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const getDashboardLink = () => {
    if (!user) return '/dashboard';

    if (user.role === 'employer') return '/employer';

    if (user.role === 'admin') return '/admin';

    return '/dashboard';
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'glass shadow-xl shadow-black/20'
            : 'glass shadow-xl shadow-black/20'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex items-center justify-between h-16">

            {/* LOGO */}
            <Link
              href="/"
              className="flex items-center gap-2 group"
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{
                  background:
                    'linear-gradient(135deg, #6c63ff, #e040fb)',
                }}
              >
                <Briefcase
                  size={18}
                  className="text-white"
                />
              </div>

              <span className="font-extrabold text-xl tracking-tight">
                Hiring
                <span className="gradient-text">
                  Craft
                </span>
              </span>
            </Link>

            {/* DESKTOP NAV */}
            <div className="hidden md:flex items-center gap-8">

              <Link
                href="/jobs"
                className="text-sm font-medium transition-colors"
                style={{ color: 'var(--text-secondary)' }}
                onMouseEnter={(e) =>
                  (e.target.style.color = '#6c63ff')
                }
                onMouseLeave={(e) =>
                  (e.target.style.color =
                    'var(--text-secondary)')
                }
              >
                Browse Jobs
              </Link>

              <Link
                href="/jobs?type=Remote"
                className="text-sm font-medium transition-colors"
                style={{ color: 'var(--text-secondary)' }}
                onMouseEnter={(e) =>
                  (e.target.style.color = '#6c63ff')
                }
                onMouseLeave={(e) =>
                  (e.target.style.color =
                    'var(--text-secondary)')
                }
              >
                Remote
              </Link>

              {user?.role === 'employer' && (
                <Link
                  href="/employer/post-job"
                  className="text-sm font-medium transition-colors"
                  style={{
                    color: 'var(--text-secondary)',
                  }}
                  onMouseEnter={(e) =>
                    (e.target.style.color = '#6c63ff')
                  }
                  onMouseLeave={(e) =>
                    (e.target.style.color =
                      'var(--text-secondary)')
                  }
                >
                  Post a Job
                </Link>
              )}
            </div>

            {/* RIGHT SECTION */}
            <div className="hidden md:flex items-center gap-3">

              {user ? (
                <>

                  {/* NOTIFICATIONS */}
                  <Link
                    href="/dashboard/notifications"
                    className="relative p-2 rounded-xl hover:bg-white/5 transition-colors"
                  >
                    <Bell
                      size={20}
                      style={{
                        color: 'var(--text-secondary)',
                      }}
                    />

                    {unreadCount > 0 && (
                      <span
                        className="absolute top-1 right-1 w-4 h-4 rounded-full text-xs flex items-center justify-center text-white font-bold"
                        style={{
                          background:
                            'linear-gradient(135deg, #6c63ff, #e040fb)',
                          fontSize: '10px',
                        }}
                      >
                        {unreadCount > 9
                          ? '9+'
                          : unreadCount}
                      </span>
                    )}
                  </Link>

                  {/* USER DROPDOWN */}
                  <div className="relative z-50">

                    {/* DROPDOWN BUTTON */}
                    <button
                      onClick={() =>
                        setUserDropdown(!userDropdown)
                      }
                      className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/5 transition-colors"
                    >
                      <div
                        className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-white text-sm font-bold"
                        style={{
                          background:
                            'linear-gradient(135deg, #6c63ff, #e040fb)',
                        }}
                      >
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          user.name?.[0]?.toUpperCase()
                        )}
                      </div>

                      <span
                        className="text-sm font-medium"
                        style={{
                          color: 'var(--text-primary)',
                        }}
                      >
                        {user.name?.split(' ')[0]}
                      </span>

                      <ChevronDown
                        size={14}
                        style={{
                          color: 'var(--text-muted)',
                        }}
                        className={`transition-transform ${
                          userDropdown
                            ? 'rotate-180'
                            : ''
                        }`}
                      />
                    </button>

                    {/* DROPDOWN MENU */}
                    {userDropdown && (
                      <div
                        className="absolute right-0 top-full mt-2 w-52 rounded-2xl border shadow-2xl overflow-hidden animate-slide-up z-50"
                        style={{
                          background: 'var(--bg-card)',
                          borderColor: 'var(--border)',
                        }}
                      >

                        <div
                          className="px-4 py-3 border-b"
                          style={{
                            borderColor: 'var(--border)',
                          }}
                        >
                          <p className="text-sm font-semibold">
                            {user.name}
                          </p>

                          <p
                            className="text-xs mt-0.5 capitalize"
                            style={{
                              color: 'var(--text-muted)',
                            }}
                          >
                            {user.role}
                          </p>
                        </div>

                        <div className="py-1">

                          <Link
                            href={getDashboardLink()}
                            onClick={() =>
                              setUserDropdown(false)
                            }
                            className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-white/5 transition-colors"
                          >
                            <LayoutDashboard
                              size={16}
                              style={{
                                color: 'var(--accent)',
                              }}
                            />

                            Dashboard
                          </Link>

                          <Link
                            href="/profile"
                            onClick={() =>
                              setUserDropdown(false)
                            }
                            className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-white/5 transition-colors"
                          >
                            <User
                              size={16}
                              style={{
                                color: 'var(--text-muted)',
                              }}
                            />

                            Profile
                          </Link>

                          <button
                            onClick={() => {
                              logout();
                              setUserDropdown(false);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-red-500/10 text-red-400 transition-colors"
                          >
                            <LogOut size={16} />

                            Sign Out
                          </button>

                        </div>
                      </div>
                    )}
                  </div>

                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="btn-secondary text-sm py-2 px-4"
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/register"
                    className="btn-primary text-sm py-2 px-4"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* MOBILE MENU TOGGLE */}
            <button
              className="md:hidden p-2 rounded-xl hover:bg-white/5"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? (
                <X size={20} />
              ) : (
                <Menu size={20} />
              )}
            </button>

          </div>
        </div>

        {/* MOBILE MENU */}
        {menuOpen && (
          <div
            className="md:hidden border-t animate-slide-up"
            style={{
              background: 'var(--bg-card)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="px-4 py-4 space-y-3">

              <Link
                href="/jobs"
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-sm font-medium"
              >
                Browse Jobs
              </Link>

              <Link
                href="/jobs?type=Remote"
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-sm font-medium"
              >
                Remote Jobs
              </Link>

              {user ? (
                <>
                  <Link
                    href={getDashboardLink()}
                    onClick={() => setMenuOpen(false)}
                    className="block py-2 text-sm font-medium"
                  >
                    Dashboard
                  </Link>

                  <Link
                    href="/dashboard/notifications"
                    onClick={() => setMenuOpen(false)}
                    className="block py-2 text-sm font-medium"
                  >
                    Notifications

                    {unreadCount > 0 && (
                      <span
                        className="ml-2 px-2 py-0.5 rounded-full text-xs text-white"
                        style={{
                          background: 'var(--accent)',
                        }}
                      >
                        {unreadCount}
                      </span>
                    )}
                  </Link>

                  <button
                    onClick={logout}
                    className="w-full text-left py-2 text-sm font-medium text-red-400"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="block py-2 text-sm font-medium"
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setMenuOpen(false)}
                    className="btn-primary block text-center text-sm"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* OVERLAY */}
      {userDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setUserDropdown(false)}
        />
      )}
    </>
  );
}