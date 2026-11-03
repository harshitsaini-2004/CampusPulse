import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, CheckCircle } from 'lucide-react';

export default function SLACountdownBadge({ slaDueAt, status, resolvedAt, className = '' }) {
  const [timeLeft, setTimeLeft] = useState('');
  const [isOverdue, setIsOverdue] = useState(false);

  useEffect(() => {
    if (status === 'Resolved' || status === 'Closed') {
      return;
    }

    const calculateTime = () => {
      const now = new Date().getTime();
      const due = new Date(slaDueAt).getTime();
      const diff = due - now;

      if (diff <= 0) {
        setIsOverdue(true);
        const overdueHours = Math.abs(Math.floor(diff / (1000 * 60 * 60)));
        const overdueMins = Math.abs(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)));
        setTimeLeft(`${overdueHours}h ${overdueMins}m overdue`);
      } else {
        setIsOverdue(false);
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        if (days > 0) {
          setTimeLeft(`${days}d ${hours}h left`);
        } else {
          setTimeLeft(`${hours}h ${mins}m left`);
        }
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 60000); // refresh every minute
    return () => clearInterval(interval);
  }, [slaDueAt, status]);

  if (status === 'Resolved' || status === 'Closed') {
    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 ${className}`}
      >
        <CheckCircle className="w-3 h-3 mr-1 text-emerald-500" />
        SLA Met
      </span>
    );
  }

  if (isOverdue || status === 'Escalated') {
    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-red-100 text-red-800 border border-red-300 animate-pulse ${className}`}
      >
        <AlertTriangle className="w-3 h-3 mr-1 text-red-600" />
        OVERDUE: {timeLeft}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 ${className}`}
    >
      <Clock className="w-3 h-3 mr-1 text-indigo-500" />
      {timeLeft || 'Calculating...'}
    </span>
  );
}

