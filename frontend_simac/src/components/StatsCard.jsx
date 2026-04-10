import { Clock, Timer, AlertTriangle } from 'lucide-react';

const icons = {
  history: Clock,
  timer: Timer,
  alert: AlertTriangle,
};

export default function StatsCard({ title, value, subtitle, change, changeType, variant = 'primary' }) {
  const IconComponent = icons[variant] || Clock;
  
  const borderColors = {
    primary: 'border-l-4 border-primary',
    secondary: 'border-l-4 border-secondary',
    error: 'border-l-4 border-error',
  };

  const textColors = {
    primary: 'text-primary',
    secondary: 'text-secondary',
    error: 'text-error',
  };

  return (
    <div className={`bg-white p-6 rounded-xl editorial-shadow border-l-4 ${borderColors[variant]}`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest font-label mb-1">
            {title}
          </p>
          <h4 className={`text-3xl font-extrabold font-headline ${textColors[variant]}`}>
            {value}
          </h4>
        </div>
        <IconComponent className={`w-6 h-6 ${variant === 'error' ? 'text-error-container text-error' : 'text-primary-fixed-dim'}`} />
      </div>
      <div className="mt-4 flex items-center gap-2">
        {change && (
          <span className={`text-xs font-bold ${changeType === 'positive' ? 'text-secondary' : 'text-error'}`}>
            {change}
          </span>
        )}
        <span className="text-[10px] text-on-surface-variant">{subtitle}</span>
      </div>
    </div>
  );
}