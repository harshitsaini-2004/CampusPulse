import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { getComplaints } from '../../services/complaintService';
import { getSLAConfig, getSLAStatus } from '../../services/slaService';
import {
  Users,
  Clock,
  ArrowRight,
  Sliders,
  Sparkles,
  FileText,
} from 'lucide-react';

export default function AdminDashboard() {
  const { user, role } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [slaStatus, setSlaStatus] = useState({ cronRunning: false });
  const [slaConfig, setSlaConfig] = useState({});

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await getComplaints({ limit: 5 });
        setComplaints(res.data.complaints);
        setTotalCount(res.data.pagination.total);
      } catch (err) {
        console.error('Failed to load complaints summary', err);
      }
    };
    fetchComplaints();
  }, []);

  useEffect(() => {
    Promise.all([getSLAStatus(), getSLAConfig()])
      .then(([statusResponse, configResponse]) => {
        setSlaStatus(statusResponse.data);
        const values = {};
        configResponse.data.configs.forEach((config) => { values[config.priority] = config.hours; });
        setSlaConfig(values);
      })
      .catch((error) => console.error('Failed to load SLA summary', error));
  }, []);

  const openCount = complaints.filter((c) => c.status === 'Open').length;
  const inProgressCount = complaints.filter(
    (c) => c.status === 'In Progress' || c.status === 'Assigned'
  ).length;

  return (
    <div className="py-8 space-y-8">
      {/* Admin Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 text-white shadow-xl shadow-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-medium text-indigo-300">
            <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-400" />
            {role === 'subadmin' ? 'Administration Center • Operations Access' : 'Administration Center • Master Access'}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Administrator Console: {user?.name}
          </h1>
          <p className="text-slate-300 text-sm max-w-xl">
            {role === 'subadmin'
              ? 'Manage campus complaints, assignments, equipment, and SLA monitoring.'
              : 'Control campus user accounts, assign staff responsibilities, configure SLA thresholds, oversee problem hotspots, and monitor facility bookings.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/complaints"
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-500/20 transition-all"
          >
            <FileText className="w-4 h-4 mr-2" />
            All Complaints ({totalCount})
          </Link>
          <Link
            to="/admin/users"
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs transition-all"
          >
            <Users className="w-4 h-4 mr-2" />
            User Management
          </Link>
        </div>
      </div>

      {/* Admin Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/admin/complaints"
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-400 shadow-sm transition-all group space-y-1 block"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Campus Issues</span>
            <FileText className="w-4 h-4 text-indigo-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-slate-900 flex items-center justify-between">
            <span>{totalCount} Total</span>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </div>
          <span className="text-[11px] text-indigo-600 font-medium">Click to manage & assign</span>
        </Link>

        <Link
          to="/admin/users"
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-400 shadow-sm transition-all group space-y-1 block"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">User Accounts</span>
            <Users className="w-4 h-4 text-indigo-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-slate-900 flex items-center justify-between">
            <span>Manage</span>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </div>
          <span className="text-[11px] text-indigo-600 font-medium">Students, Staff & Admins</span>
        </Link>

        <Link to="/admin/sla" className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1 hover:border-indigo-400">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">SLA Engine</span>
            <Clock className="w-4 h-4 text-emerald-500" />
          </div>
          <div className={`text-2xl font-bold ${slaStatus.cronRunning ? 'text-emerald-600' : 'text-slate-900'}`}>{slaStatus.cronRunning ? 'Active' : 'Stopped'}</div>
          <span className="text-[11px] text-slate-500 font-medium">{slaStatus.lastRunAt ? `Last run ${new Date(slaStatus.lastRunAt).toLocaleString()}` : 'No run recorded'}</span>
        </Link>

        <Link to="/admin/sla" className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1 hover:border-indigo-400">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Configured SLAs</span>
            <Sliders className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-sm font-semibold text-slate-800 pt-1">
            Crit: {slaConfig.Critical || '-'}h • High: {slaConfig.High || '-'}h
          </div>
          <span className="text-[11px] text-slate-400">Med: {slaConfig.Medium || '-'}h • Low: {slaConfig.Low || '-'}h</span>
        </Link>
      </div>

    </div>
  );
}
