import React from 'react';
import { AlertCircle, AlertTriangle, ArrowUp, ArrowDown } from 'lucide-react';

export default function PriorityBadge({ priority, className = '' }) {
  const configs = {
    Critical: {
      bg: 'bg-red-100 text-red-800 border-red-200',
      icon: AlertCircle,
      dot: 'bg-red-600',
    },
    High: {
      bg: 'bg-orange-100 text-orange-800 border-orange-200',
      icon: AlertTriangle,
      dot: 'bg-orange-500',
    },
    Medium: {
      bg: 'bg-amber-100 text-amber-800 border-amber-200',
      icon: ArrowUp,
      dot: 'bg-amber-500',
    },
    Low: {
      bg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      icon: ArrowDown,
      dot: 'bg-emerald-500',
    },
  };

  const config = configs[priority] || configs.Medium;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border uppercase tracking-wider ${config.bg} ${className}`}
    >
      <Icon className="w-3 h-3 mr-1 shrink-0" />
      {priority}
    </span>
  );
}

