'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import JobCard from '@/components/jobs/JobCard';
import { Search, Filter, X, ChevronLeft, ChevronRight, Loader, Briefcase } from 'lucide-react';
import { JOB_TYPES, EXPERIENCE_LEVELS, JOB_CATEGORIES } from '@/utils/helpers';

function JobsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    type: searchParams.get('type') || '',
    category: searchParams.get('category') || '',
    location: searchParams.get('location') || '',
    experience: searchParams.get('experience') || '',
    sort: searchParams.get('sort') || 'latest',
    page: parseInt(searchParams.get('page')) || 1,
  });

  useEffect(() => { fetchJobs(); }, [filters]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
      const res = await fetch(`/api/jobs?${params}`);
      const data = await res.json();
      setJobs(data.jobs || []);
      setPagination(data.pagination || {});
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({ search: '', type: '', category: '', location: '', experience: '', sort: 'latest', page: 1 });
  };

  const hasActiveFilters = filters.type || filters.category || filters.location || filters.experience;

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold mb-2">Find Your Next Role</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{pagination.total || 0} opportunities available</p>
        </div>

        {/* Search & Sort bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <Search size={18} style={{ color: 'var(--text-muted)' }} className="flex-shrink-0" />
            <input
              className="flex-1 bg-transparent text-sm outline-none"
              style={{ color: 'var(--text-primary)' }}
              placeholder="Search jobs, companies, skills..."
              value={filters.search}
              onChange={e => updateFilter('search', e.target.value)}
            />
            {filters.search && (
              <button onClick={() => updateFilter('search', '')}><X size={14} style={{ color: 'var(--text-muted)' }} /></button>
            )}
          </div>
          <select
            className="px-4 py-3 rounded-xl border text-sm outline-none"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
            value={filters.sort}
            onChange={e => updateFilter('sort', e.target.value)}
          >
            <option value="latest">Latest First</option>
            <option value="oldest">Oldest First</option>
            <option value="salary_high">Salary: High to Low</option>
            <option value="salary_low">Salary: Low to High</option>
            <option value="popular">Most Applied</option>
          </select>
          <button onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${showFilters ? 'border-violet-500 text-violet-400' : ''}`}
            style={{ background: 'var(--bg-card)', borderColor: showFilters ? '' : 'var(--border)', color: showFilters ? '' : 'var(--text-secondary)' }}>
            <Filter size={16} />{hasActiveFilters ? `Filters (${[filters.type, filters.category, filters.location, filters.experience].filter(Boolean).length})` : 'Filters'}
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="card mb-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Filters</h3>
              {hasActiveFilters && <button onClick={clearFilters} className="text-sm" style={{ color: '#6c63ff' }}>Clear all</button>}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Job Type</label>
                <select className="input-field text-sm" value={filters.type} onChange={e => updateFilter('type', e.target.value)}>
                  <option value="">All Types</option>
                  {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Category</label>
                <select className="input-field text-sm" value={filters.category} onChange={e => updateFilter('category', e.target.value)}>
                  <option value="">All Categories</option>
                  {JOB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Location</label>
                <input className="input-field text-sm" placeholder="City, State..." value={filters.location} onChange={e => updateFilter('location', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Experience</label>
                <select className="input-field text-sm" value={filters.experience} onChange={e => updateFilter('experience', e.target.value)}>
                  <option value="">All Levels</option>
                  {EXPERIENCE_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Active filter tags */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 mb-6">
            {[['type', filters.type], ['category', filters.category], ['location', filters.location], ['experience', filters.experience]].filter(([, v]) => v).map(([key, val]) => (
              <span key={key} className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border"
                style={{ background: 'rgba(108,99,255,0.1)', borderColor: 'rgba(108,99,255,0.3)', color: '#a78bfa' }}>
                {val}
                <button onClick={() => updateFilter(key, '')}><X size={12} /></button>
              </span>
            ))}
          </div>
        )}

        {/* Jobs Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-3">
              <Loader size={32} className="animate-spin" style={{ color: '#6c63ff' }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Finding opportunities...</p>
            </div>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--bg-card)' }}>
              <Briefcase size={28} style={{ color: 'var(--text-muted)' }} />
            </div>
            <h3 className="text-xl font-bold mb-2">No jobs found</h3>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>Try adjusting your filters or search terms</p>
            <button onClick={clearFilters} className="btn-primary py-2 px-6">Clear Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {jobs.map(job => <JobCard key={job._id} job={job} />)}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              onClick={() => updateFilter('page', filters.page - 1)}
              disabled={filters.page <= 1}
              className="p-2 rounded-xl border hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ borderColor: 'var(--border)' }}>
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
              let page = i + 1;
              if (pagination.totalPages > 5) {
                const start = Math.max(1, filters.page - 2);
                page = start + i;
                if (page > pagination.totalPages) return null;
              }
              return (
                <button key={page} onClick={() => updateFilter('page', page)}
                  className="w-10 h-10 rounded-xl text-sm font-semibold transition-all"
                  style={{
                    background: filters.page === page ? 'linear-gradient(135deg, #6c63ff, #e040fb)' : 'var(--bg-card)',
                    color: filters.page === page ? 'white' : 'var(--text-secondary)',
                    border: `1px solid ${filters.page === page ? 'transparent' : 'var(--border)'}`,
                  }}>
                  {page}
                </button>
              );
            })}
            <button
              onClick={() => updateFilter('page', filters.page + 1)}
              disabled={filters.page >= pagination.totalPages}
              className="p-2 rounded-xl border hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ borderColor: 'var(--border)' }}>
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function JobsPage() {
  return <Suspense fallback={<div className="min-h-screen" style={{ background: 'var(--bg-primary)' }} />}><JobsContent /></Suspense>;
}
