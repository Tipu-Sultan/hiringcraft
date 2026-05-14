'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Loader, TrendingUp, Users, Eye, Briefcase } from 'lucide-react';

const COLORS = ['#6c63ff', '#e040fb', '#00e5a0', '#ffc107', '#f44336', '#ff6b35'];

export default function AnalyticsPage() {
  const { authFetch } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAnalytics(); }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await authFetch('/api/employer/analytics');
      const data = await res.json();
      if (res.ok) setAnalytics(data);
    } finally {
      setLoading(false);
    }
  };

  const customTooltipStyle = {
    backgroundColor: '#1a1a2e',
    border: '1px solid #2a2a3d',
    borderRadius: '12px',
    color: '#f0f0fa',
    fontSize: '12px',
  };

  if (loading) return (
    <DashboardLayout>
      <div className="flex justify-center py-20"><Loader size={28} className="animate-spin" style={{ color: '#6c63ff' }} /></div>
    </DashboardLayout>
  );

  const overview = analytics?.overview || {};
  const statusDist = analytics?.statusDistribution?.map(s => ({
    name: s._id.charAt(0).toUpperCase() + s._id.slice(1),
    value: s.count,
  })) || [];
  const monthlyData = analytics?.monthlyData?.map(d => ({
    name: `${d._id.year}-${String(d._id.month).padStart(2, '0')}`,
    applications: d.count,
  })) || [];

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold mb-1">Analytics</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Insights into your hiring performance</p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Jobs', value: overview.totalJobs, icon: Briefcase, color: '#6c63ff' },
            { label: 'Active Jobs', value: overview.activeJobs, icon: TrendingUp, color: '#00e5a0' },
            { label: 'Total Applicants', value: overview.totalApplications, icon: Users, color: '#e040fb' },
            { label: 'Hired', value: overview.acceptedApplications, icon: Eye, color: '#ffc107' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}20` }}>
                <Icon size={20} style={{ color }} />
              </div>
              <div className="text-2xl font-extrabold">{value || 0}</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Monthly Applications */}
          <div className="card">
            <h2 className="font-bold text-base mb-5">Applications Over Time</h2>
            {monthlyData.length === 0 ? (
              <div className="h-48 flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>No data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
                  <XAxis dataKey="name" tick={{ fill: '#666', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#666', fontSize: 11 }} />
                  <Tooltip contentStyle={customTooltipStyle} />
                  <Line type="monotone" dataKey="applications" stroke="#6c63ff" strokeWidth={2} dot={{ fill: '#6c63ff', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Status Distribution */}
          <div className="card">
            <h2 className="font-bold text-base mb-5">Application Status Distribution</h2>
            {statusDist.length === 0 ? (
              <div className="h-48 flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>No data yet</div>
            ) : (
              <div className="flex items-center gap-6">
                <ResponsiveContainer width="50%" height={180}>
                  <PieChart>
                    <Pie data={statusDist} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                      {statusDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={customTooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {statusDist.map((item, i) => (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                        <span style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                      </div>
                      <span className="font-semibold">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Top Jobs */}
        <div className="card">
          <h2 className="font-bold text-base mb-5">Job Performance</h2>
          {analytics?.jobStats?.length === 0 ? (
            <div className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No jobs posted yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={analytics?.jobStats?.map(j => ({ name: j.title.substring(0, 20) + (j.title.length > 20 ? '...' : ''), applicants: j.applicationsCount, views: j.views }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
                <XAxis dataKey="name" tick={{ fill: '#666', fontSize: 11 }} />
                <YAxis tick={{ fill: '#666', fontSize: 11 }} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Bar dataKey="applicants" fill="#6c63ff" radius={[4, 4, 0, 0]} name="Applicants" />
                <Bar dataKey="views" fill="#e040fb" radius={[4, 4, 0, 0]} name="Views" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
