import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { getAssignedComplaints } from '../../services/complaintService';
import ComplaintCard from '../../components/complaints/ComplaintCard';
import {
  Wrench,
  CheckCircle2,
  Clock,
  CalendarCheck,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Loader2,
} from 'lucide-react';

export default function StaffDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssigned = async () => {
      try {
        const res = await getAssignedComplaints({ limit: 3 });
        setComplaints(res.data.complaints);
      } catch (err) {
        console.error('Failed to load assigned complaints', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAssigned();
  }, []);

  const totalAssigned = complaints.length;
  const inProgressCount = complaints.filter((c) => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter(
    (c) => c.status === 'Resolved' || c.status === 'Closed'
  ).length;

  return (
    <div className="py-8 space-y-8">
      {/* Staff Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 rounded-3xl p-8 text-white shadow-xl shadow-amber-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-200" />
            Staff Portal • {user?.department || 'Maintenance'}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome, {user?.name}!
          </h1>
          <p className="text-amber-100 text-sm max-w-xl">
            View assigned hostel & lab maintenance tasks, update status proofs, beat SLA countdowns, and review lab reservations.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/staff/assigned-complaints"
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-white text-amber-800 font-semibold text-xs shadow-sm hover:bg-amber-50 transition-colors"
          >
            <Wrench className="w-4 h-4 mr-1.5 text-amber-600" />
            Open Work Orders
          </Link>
        </div>
      </div>

      {/* Staff Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Assigned to Me</span>
            <Wrench className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{totalAssigned}</div>
          <span className="text-[11px] text-slate-400">Complaints in queue</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">In Progress</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{inProgressCount}</div>
          <span className="text-[11px] text-amber-600 font-medium">Currently servicing</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Resolved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{resolvedCount}</div>
          <span className="text-[11px] text-emerald-600 font-medium">Resolution proof saved</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Bookings to Approve</span>
            <CalendarCheck className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">0</div>
          <span className="text-[11px] text-slate-400">Pending review (Phase 6)</span>
        </div>
      </div>

      {/* Assigned Tasks Preview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Urgent Tasks in Queue</h2>
            <p className="text-xs text-slate-500">Sorted by SLA countdown deadline</p>
          </div>
          <Link
            to="/staff/assigned-complaints"
            className="text-xs font-semibold text-amber-600 hover:text-amber-800 flex items-center"
          >
            View Full Queue <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400 flex items-center justify-center">
            <Loader2 className="w-4 h-4 mr-2 animate-spin text-amber-600" />
            Loading assigned tasks...
          </div>
        ) : complaints.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
            <p className="text-xs text-slate-500">No pending tasks assigned to you right now.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {complaints.map((c) => (
              <ComplaintCard key={c._id} complaint={c} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
