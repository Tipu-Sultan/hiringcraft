'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Bell, Check, CheckCheck, Loader, Briefcase, MessageSquare, FileText, Settings, AlertTriangle } from 'lucide-react';
import { timeAgo } from '@/utils/helpers';
import toast from 'react-hot-toast';

const typeIcons = {
  application_received: FileText,
  application_status: Briefcase,
  interview_scheduled: '📅',
  job_posted: Briefcase,
  message: MessageSquare,
  system: AlertTriangle,
  account: Settings,
};

export default function NotificationsPage() {
  const { authFetch } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    try {
      const res = await authFetch('/api/notifications?limit=50');
      const data = await res.json();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await authFetch('/api/notifications', {
        method: 'PUT',
        body: JSON.stringify({ notificationId }),
      });
      setNotifications(prev => prev.map(n => n._id === notificationId ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await authFetch('/api/notifications', {
        method: 'PUT',
        body: JSON.stringify({ markAll: true }),
      });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch {}
  };

  const getTypeColor = (type) => {
    const colors = {
      application_received: '#6c63ff',
      application_status: '#00e5a0',
      interview_scheduled: '#e040fb',
      job_posted: '#6c63ff',
      message: '#ffc107',
      system: '#f44336',
      account: '#ff6b35',
    };
    return colors[type] || '#6c63ff';
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold mb-1">Notifications</h1>
            <p style={{ color: 'var(--text-secondary)' }}>{unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}</p>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl hover:bg-white/5 transition-colors"
              style={{ color: '#6c63ff', border: '1px solid rgba(108,99,255,0.3)' }}>
              <CheckCheck size={15} />Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader size={28} className="animate-spin" style={{ color: '#6c63ff' }} /></div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-20">
            <Bell size={40} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
            <h3 className="text-lg font-bold mb-2">No notifications</h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map(notif => {
              const color = getTypeColor(notif.type);
              return (
                <div key={notif._id}
                  className={`card cursor-pointer transition-all hover:border-violet-500/30 ${!notif.isRead ? '' : 'opacity-70'}`}
                  onClick={() => { if (!notif.isRead) markAsRead(notif._id); }}
                  style={{ borderColor: !notif.isRead ? 'rgba(108,99,255,0.25)' : 'var(--border)', background: !notif.isRead ? 'rgba(108,99,255,0.04)' : 'var(--bg-card)' }}>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${color}20` }}>
                      <Bell size={18} style={{ color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold">{notif.title}</p>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {!notif.isRead && <div className="w-2 h-2 rounded-full" style={{ background: color }} />}
                          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{timeAgo(notif.createdAt)}</span>
                        </div>
                      </div>
                      <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>{notif.message}</p>
                      {notif.link && (
                        <Link href={notif.link} onClick={e => e.stopPropagation()} className="text-xs mt-1.5 inline-flex items-center gap-1" style={{ color: '#6c63ff' }}>
                          View details →
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
