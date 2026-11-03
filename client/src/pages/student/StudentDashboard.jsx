import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  Calendar,
  QrCode,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <div className="py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-xl shadow-indigo-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-300" />
            Student Portal • Department: {user?.department || 'General'}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome, {user?.name}!
          </h1>
          <p className="text-indigo-100 text-sm max-w-xl">
            Report maintenance issues in hostels or labs, track real-time SLA countdowns, and book campus resources.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => alert('Complaint creation will be fully active in Phase 3!')}
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-white text-indigo-700 font-semibold text-sm hover:bg-indigo-50 shadow-sm transition-colors"
          >
            <PlusCircle className="w-4 h-4 mr-2 text-indigo-600" />
            New Complaint
          </button>
          <button
            onClick={() => alert('Equipment QR scanning will be active in Phase 4!')}
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-indigo-500/40 hover:bg-indigo-500/60 border border-white/20 text-white font-medium text-sm transition-colors"
          >
            <QrCode className="w-4 h-4 mr-2" />
            Scan QR
          </button>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">My Complaints</span>
            <FileText className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">0</div>
          <span className="text-[11px] text-slate-400">Total submitted</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">In Progress / SLA</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">0</div>
          <span className="text-[11px] text-amber-600 font-medium">Under active SLA resolution</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Resolved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">0</div>
          <span className="text-[11px] text-emerald-600 font-medium">Awaiting rating & feedback</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Resource Bookings</span>
            <Calendar className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">0</div>
          <span className="text-[11px] text-slate-400">Labs / Seminar halls</span>
        </div>
      </div>

      {/* Role Verification & Roadmap Card */}
      <div className="p-6 rounded-3xl bg-indigo-50/50 border border-indigo-100 flex items-start space-x-4">
        <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-slate-900">Phase 2: Auth & RBAC Active</h3>
          <p className="text-xs text-slate-600">
            You are securely authenticated with JWT access and refresh tokens. Role-based access control guarantees you have Student permissions. Phase 3 will introduce complete complaint reporting with 5MB photo uploads and timeline tracking.
          </p>
        </div>
      </div>
    </div>
  );
}
