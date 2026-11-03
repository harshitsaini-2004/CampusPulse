import React from 'react';
import {
  Clock,
  UserCheck,
  Wrench,
  CheckCircle2,
  Lock,
  Flame,
} from 'lucide-react';

export default function StatusBadge({ status, className = '' }) {
  const configs = {
    Open: {
      label: 'Open',
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: Clock,
      dot: 'bg-blue-500',
    },
    Assigned: {
      label: 'Assigned',
      bg: 'bg-purple-50 text-purple-700 border-purple-200',
      icon: UserCheck,
      dot: 'bg-purple-500',
    },
    'In Progress': {
      label: 'In Progress',
      bg: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: Wrench,
      dot: 'bg-amber-500',
    },
    Resolved: {
      label: 'Resolved',
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: CheckCircle2,
      dot: 'bg-emerald-500',
    },
    Closed: {
      label: 'Closed',
      bg: 'bg-slate-100 text-slate-700 border-slate-300',
      icon: Lock,
      dot: 'bg-slate-400',
    },
    Escalated: {
      label: 'Escalated',
      bg: 'bg-red-50 text-red-700 border-red-300 animate-pulse',
      icon: Flame,
      dot: 'bg-red-600',
    },
  };

  const config = configs[status] || configs.Open;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${config.bg} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 mr-1.5 shrink-0" />
      {config.label}
    </span>
  );
}

