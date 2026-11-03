import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Wrench,
  CheckCircle2,
  Clock,
  CalendarCheck,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export default function StaffDashboard() {
  const { user } = useAuth();

  return (
    <div className="py-8 space-y-8">
      {/* Staff Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 rounded-3xl p-8 text-white shadow-xl shadow-amber-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-200" />
            Staff Portal • Department: {user?.department || 'Maintenance'}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome, {user?.name}!
          </h1>
          <p className="text-amber-100 text-sm max-w-xl">
            View assigned hostel & lab maintenance tasks, update status proofs, beat SLA countdowns, and review lab reservations.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <span className="inline-flex items-center px-3.5 py-2 rounded-xl bg-white/20 text-white font-medium text-xs backdrop-blur-md">
            <Wrench className="w-4 h-4 mr-1.5" />
            Maintenance Team
          </span>
        </div>
      </div>

      {/* Staff Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Assigned to Me</span>
            <Wrench className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">0</div>
          <span className="text-[11px] text-slate-400">Complaints in queue</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Overdue / Warning</span>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">0</div>
          <span className="text-[11px] text-red-600 font-medium">Near SLA breach</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Resolved Today</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">0</div>
          <span className="text-[11px] text-emerald-600 font-medium">Resolution proof uploaded</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Bookings to Approve</span>
            <CalendarCheck className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">0</div>
          <span className="text-[11px] text-slate-400">Lab & hall requests</span>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-amber-50/50 border border-amber-200 flex items-start space-x-4">
        <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-sm">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-slate-900">Staff RBAC Verified</h3>
          <p className="text-xs text-slate-600">
            Your staff privileges are loaded. You have access to assigned complaints queue, status lifecycle updates, and facility booking approvals.
          </p>
        </div>
      </div>
    </div>
  );
}
