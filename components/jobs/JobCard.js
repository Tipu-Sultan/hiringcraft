'use client';
import Link from 'next/link';
import { MapPin, Clock, DollarSign, Briefcase, Zap, Star } from 'lucide-react';
import { timeAgo, salaryToText } from '@/utils/helpers';

const typeColors = {
  'Full-time': 'text-green-400 bg-green-500/15',
  'Part-time': 'text-blue-400 bg-blue-500/15',
  'Contract': 'text-orange-400 bg-orange-500/15',
  'Freelance': 'text-yellow-400 bg-yellow-500/15',
  'Internship': 'text-pink-400 bg-pink-500/15',
  'Remote': 'text-purple-400 bg-purple-500/15',
};

export default function JobCard({ job }) {
  const salary = job.salaryMin && job.salaryMax
    ? `${salaryToText(job.salaryMin)} – ${salaryToText(job.salaryMax)}`
    : job.salaryMin
    ? `From ${salaryToText(job.salaryMin)}`
    : null;

  return (
    <Link href={`/jobs/${job._id}`} className="block">
      <div className="card-hover group cursor-pointer relative overflow-hidden">
        {/* Featured/Urgent badges */}
        {(job.featured || job.urgent) && (
          <div className="absolute top-3 right-3 flex gap-1">
            {job.featured && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-yellow-400 bg-yellow-500/15">
                <Star size={10} />Featured
              </span>
            )}
            {job.urgent && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-red-400 bg-red-500/15">
                <Zap size={10} />Urgent
              </span>
            )}
          </div>
        )}

        <div className="flex items-start gap-4">
          {/* Company Logo */}
          <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center text-white font-bold"
            style={{ background: 'linear-gradient(135deg, #6c63ff33, #e040fb33)', border: '1px solid var(--border)' }}>
            {job.companyLogo ? (
              <img src={job.companyLogo} alt={job.companyName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-lg gradient-text">{job.companyName?.[0]?.toUpperCase()}</span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-base group-hover:text-violet-400 transition-colors truncate pr-16">
              {job.title}
            </h3>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>{job.companyName}</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className={`badge text-xs ${typeColors[job.type] || 'text-gray-400 bg-gray-500/15'}`}>
            <Briefcase size={10} className="mr-1" />{job.type}
          </span>
          <span className="badge text-xs" style={{ color: 'var(--text-secondary)', background: 'var(--bg-hover)' }}>
            <MapPin size={10} className="mr-1" />{job.location}
          </span>
          {salary && (
            <span className="badge text-xs text-green-400 bg-green-500/15">
              <DollarSign size={10} className="mr-1" />{salary}/{job.salaryPeriod || 'yr'}
            </span>
          )}
        </div>

        {job.skills?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {job.skills.slice(0, 4).map(skill => (
              <span key={skill} className="text-xs px-2 py-0.5 rounded-md font-medium"
                style={{ background: 'var(--bg-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                {skill}
              </span>
            ))}
            {job.skills.length > 4 && (
              <span className="text-xs px-2 py-0.5 rounded-md" style={{ color: 'var(--text-muted)' }}>
                +{job.skills.length - 4} more
              </span>
            )}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
            <Clock size={12} />
            <span>{timeAgo(job.createdAt)}</span>
          </div>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {job.applicationsCount || 0} applicant{job.applicationsCount !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </Link>
  );
}
