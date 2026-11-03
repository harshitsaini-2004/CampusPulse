import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { getMyComplaints } from '../../services/complaintService';
import ComplaintCard from '../../components/complaints/ComplaintCard';
import {
  FileText,
  Clock,
  Calendar,
  QrCode,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Loader2,
} from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const res = await getMyComplaints({ limit: 3 });
        setComplaints(res.data.complaints);
      } catch (err) {
        console.error('Failed to load recent complaints', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecent();
  }, []);

  const totalCount = complaints.length;
  const inProgressCount = complaints.filter(
    (c) => c.status === 'In Progress' || c.status === 'Assigned' || c.status === 'Open'
  ).length;
  const resolvedCount = complaints.filter(
    (c) => c.status === 'Resolved' || c.status === 'Closed'
  ).length;

  return (
    <div className="py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-xl shadow-indigo-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-300" />
            Student Workspace • {user?.department || 'General'}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-indigo-100 text-sm max-w-xl">
            Report maintenance issues in hostels or labs, track real-time SLA countdowns, and book campus resources.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/student/new-complaint"
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-white text-indigo-700 font-semibold text-sm hover:bg-indigo-50 shadow-sm transition-colors"
          >
            <PlusCircle className="w-4 h-4 mr-2 text-indigo-600" />
            Report Issue
          </Link>
          <Link
            to="/student/scan-qr"
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-indigo-500/40 hover:bg-indigo-500/60 border border-white/20 text-white font-medium text-sm transition-colors"
          >
            <QrCode className="w-4 h-4 mr-2" />
            Scan Equipment QR
          </Link>
          <Link
            to="/student/my-complaints"
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/40 border border-white/20 text-white font-medium text-sm transition-colors"
          >
            <FileText className="w-4 h-4 mr-2" />
            My Issues
          </Link>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Reported Issues</span>
            <FileText className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{totalCount}</div>
          <span className="text-[11px] text-slate-400">Submitted by you</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">In Progress / Active SLA</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{inProgressCount}</div>
          <span className="text-[11px] text-amber-600 font-medium">Technicians addressing</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Resolved / Closed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{resolvedCount}</div>
          <span className="text-[11px] text-emerald-600 font-medium">Work completed</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Facility Bookings</span>
            <Calendar className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">0</div>
          <span className="text-[11px] text-slate-400">Labs & halls (Phase 6)</span>
        </div>
      </div>

      {/* Recent Issues List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Reported Issues</h2>
            <p className="text-xs text-slate-500">Your latest issues and resolution timeline progress</p>
          </div>
          <Link
            to="/student/my-complaints"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center"
          >
            View All My Issues <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400 flex items-center justify-center">
            <Loader2 className="w-4 h-4 mr-2 animate-spin text-indigo-600" />
            Loading recent issues...
          </div>
        ) : complaints.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <p className="text-xs text-slate-500">You haven't reported any issues yet.</p>
            <Link
              to="/student/new-complaint"
              className="inline-flex items-center px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
            >
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Report Issue Now
            </Link>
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
