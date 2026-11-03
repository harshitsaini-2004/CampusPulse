import React from 'react';
import StatusBadge from './StatusBadge';
import { User, Clock } from 'lucide-react';

export default function ComplaintTimeline({ timeline = [] }) {
  if (!timeline || timeline.length === 0) {
    return (
      <div className="py-6 text-center text-xs text-slate-400">
        No timeline events recorded yet.
      </div>
    );
  }

  // Sort timeline chronologically (latest at bottom, or latest at top - let's show chronological flow)
  const sorted = [...timeline].sort((a, b) => new Date(a.at) - new Date(b.at));

  return (
    <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
      {sorted.map((item, idx) => {
        const formattedDate = new Date(item.at).toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });

        const actor = item.by || {};
        const actorRole = actor.role || 'user';

        return (
          <div key={item._id || idx} className="relative group">
            {/* Timeline node circle */}
            <div className="absolute -left-[30px] top-1 w-3.5 h-3.5 rounded-full bg-white border-2 border-indigo-600 group-hover:scale-125 transition-transform shadow-xs" />

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <StatusBadge status={item.status} className="scale-90 origin-left" />
                  <span className="text-xs font-semibold text-slate-800 flex items-center">
                    <User className="w-3 h-3 mr-1 text-slate-400" />
                    {actor.name || 'Campus System'}
                  </span>
                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-slate-200 text-slate-600">
                    {actorRole}
                  </span>
                </div>

                <span className="text-[11px] text-slate-400 flex items-center">
                  <Clock className="w-3 h-3 mr-1" />
                  {formattedDate}
                </span>
              </div>

              {item.note && (
                <p className="text-xs text-slate-600 pl-1 leading-relaxed border-l-2 border-indigo-200 ml-1">
                  {item.note}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

