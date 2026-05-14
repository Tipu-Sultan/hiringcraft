'use client';
import { APPLICATION_STATUSES, formatDate } from '@/utils/helpers';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

const STATUS_ORDER = ['pending', 'reviewing', 'shortlisted', 'interview', 'accepted'];

export default function ApplicationTimeline({ application }) {
  const { timeline, status } = application;
  const isRejected = status === 'rejected';

  const getStepStatus = (step) => {
    const stepIndex = STATUS_ORDER.indexOf(step);
    const currentIndex = STATUS_ORDER.indexOf(status);
    if (isRejected) return 'inactive';
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'inactive';
  };

  return (
    <div className="space-y-6">
      {/* Visual progress */}
      <div className="flex items-center gap-0">
        {STATUS_ORDER.map((step, i) => {
          const stepStatus = getStepStatus(step);
          const config = APPLICATION_STATUSES[step];
          return (
            <div key={step} className="flex items-center flex-1">
              <div className="flex flex-col items-center gap-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                  stepStatus === 'completed' ? 'text-white' :
                  stepStatus === 'current' ? 'text-white' :
                  'text-gray-600'
                }`}
                  style={{
                    background: stepStatus === 'completed' ? 'linear-gradient(135deg, #6c63ff, #e040fb)' :
                      stepStatus === 'current' ? 'linear-gradient(135deg, #6c63ff, #e040fb)' :
                      'var(--bg-hover)',
                    border: stepStatus === 'inactive' ? '2px solid var(--border)' : 'none',
                    boxShadow: stepStatus === 'current' ? '0 0 0 4px rgba(108,99,255,0.2)' : 'none',
                  }}>
                  {stepStatus === 'completed' ? <CheckCircle2 size={16} /> :
                    stepStatus === 'current' ? <Clock size={16} /> :
                    <Circle size={16} />}
                </div>
                <span className={`text-xs font-medium hidden sm:block ${
                  stepStatus === 'inactive' ? '' : 'text-violet-400'
                }`} style={{ color: stepStatus === 'inactive' ? 'var(--text-muted)' : '' }}>
                  {config.label.split(' ')[0]}
                </span>
              </div>
              {i < STATUS_ORDER.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 transition-all`}
                  style={{
                    background: getStepStatus(STATUS_ORDER[i + 1]) !== 'inactive' || getStepStatus(step) === 'completed'
                      ? 'linear-gradient(90deg, #6c63ff, #e040fb)' : 'var(--border)',
                  }} />
              )}
            </div>
          );
        })}
      </div>

      {isRejected && (
        <div className="p-4 rounded-xl border" style={{ background: 'rgba(244,67,54,0.08)', borderColor: 'rgba(244,67,54,0.2)' }}>
          <p className="text-sm font-semibold text-red-400">❌ Application Not Selected</p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            Thank you for your interest. The employer has moved forward with other candidates.
          </p>
        </div>
      )}

      {/* Timeline log */}
      {timeline?.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Activity Log</h4>
          {[...timeline].reverse().map((entry, i) => {
            const config = APPLICATION_STATUSES[entry.status] || {};
            return (
              <div key={i} className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                  style={{ background: 'var(--bg-hover)' }}>
                  {config.icon || '📋'}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{entry.message || `Status: ${config.label || entry.status}`}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {formatDate(entry.timestamp)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
