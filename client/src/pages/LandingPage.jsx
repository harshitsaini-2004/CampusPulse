import React, { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Database,
  Flame,
  QrCode,
  Calendar,
  Layers,
  ArrowRight,
  RefreshCw,
  Server,
  Cpu,
  AlertTriangle,
} from 'lucide-react';
import { getHealthStatus } from '../services/healthService';

export default function LandingPage({ onStatusUpdate }) {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastChecked, setLastChecked] = useState(null);

  const fetchHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getHealthStatus();
      setHealth(res.data);
      if (onStatusUpdate) {
        onStatusUpdate(res.data?.database);
      }
      setLastChecked(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Health fetch failed:', err);
      setError(err.friendlyMessage || 'Unable to connect to backend server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const collections = [
    { name: 'User', desc: 'Students, Staff, Admins, Auth & RBAC roles', ready: true },
    { name: 'Complaint', desc: 'Issues, SLA due dates, timeline logs, ratings', ready: true },
    { name: 'Equipment', desc: 'Lab & hostel items, serial numbers, QR codes', ready: true },
    { name: 'Resource', desc: 'Seminar halls, computer labs, projectors', ready: true },
    { name: 'Booking', desc: 'Slots, overlap prevention, approval workflow', ready: true },
    { name: 'Notification', desc: 'Socket.io live alerts & system triggers', ready: true },
    { name: 'SLAConfig', desc: 'Critical/High/Med/Low configurable hours', ready: true },
  ];

  const phases = [
    { num: 'W1', title: 'Setup & DB Connection', desc: 'Project scaffolding, Mongoose schemas, security & health check', status: 'completed' },
    { num: 'W2', title: 'Auth & RBAC', desc: 'JWT + refresh token, httpOnly cookies, role middleware', status: 'next' },
    { num: 'W3-4', title: 'Complaints & Timeline', desc: 'Photo upload, status lifecycle, timeline audit trail', status: 'upcoming' },
    { num: 'W5', title: 'Equipment & QR Flow', desc: 'QR code generator, scanning pre-filled complaints', status: 'upcoming' },
    { num: 'W6', title: 'SLA Cron & Escalation', desc: 'Hourly cron, automatic escalation & email alerts', status: 'upcoming' },
    { num: 'W7-8', title: 'Resource Booking', desc: 'Time-slot overlap prevention & approval workflow', status: 'upcoming' },
    { num: 'W9', title: 'Socket.io Notifications', desc: 'Real-time in-app pushes for updates & escalations', status: 'upcoming' },
    { num: 'W10-11', title: 'Analytics & Heatmap', desc: 'Leaflet campus problem hotspots, Recharts & CSV', status: 'upcoming' },
    { num: 'W12', title: 'Tests, Seed & Deploy', desc: 'Jest test suites, demo seed data, Atlas/Render setup', status: 'upcoming' },
  ];

  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-white rounded-3xl border border-indigo-100/60 p-8 md:p-12 shadow-sm">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold">
            <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-ping" />
            <span>MCA Final Year Project • Phase 1 Ready</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            Smart Campus Issue & <br />
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Resource Tracker
            </span>
          </h1>

          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Say goodbye to paper complaints and untracked issues. CampusPulse automates student issue reporting, assigns staff, auto-escalates overdue SLAs via background cron jobs, and streamlines lab & seminar hall bookings without double-booking.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#live-status"
              className="inline-flex items-center px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-md shadow-indigo-200 transition-colors"
            >
              <Activity className="w-4 h-4 mr-2" />
              Live Server & DB Health
            </a>
            <a
              href="#collections"
              className="inline-flex items-center px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-medium border border-slate-200 shadow-sm transition-colors"
            >
              <Database className="w-4 h-4 mr-2 text-indigo-600" />
              7 Mongoose Models Ready
            </a>
          </div>
        </div>
      </section>

      {/* Live Server & Database Health Monitor */}
      <section id="live-status" className="scroll-mt-24 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 flex items-center">
              <Server className="w-6 h-6 mr-2 text-indigo-600" />
              Backend & Database Connection Health
            </h2>
            <p className="text-sm text-slate-500">
              Live status pinged from <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono text-xs">/api/v1/health</code>
            </p>
          </div>
          <button
            onClick={fetchHealth}
            disabled={loading}
            className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 shadow-sm transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Status
          </button>
        </div>

        {error ? (
          <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start space-x-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-semibold text-base">Backend Connection Notice</h3>
              <p className="text-sm text-amber-700">{error}</p>
              <p className="text-xs text-amber-600 pt-1">
                Make sure the backend server is running via <code className="bg-white/80 px-1.5 py-0.5 rounded font-mono">npm run server</code>.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* MongoDB Card */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center">
                  <Database className="w-4 h-4 mr-1 text-slate-500" />
                  MongoDB Connection
                </span>
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    health?.database?.isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                  }`}
                />
              </div>
              <div className="text-2xl font-bold text-slate-900 capitalize">
                {health?.database?.state || 'Standby'}
              </div>
              <div className="text-xs text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Database:</span>
                <span className="font-mono text-slate-700">{health?.database?.name || 'campuspulse'}</span>
              </div>
            </div>

            {/* API Status Card */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center">
                  <Activity className="w-4 h-4 mr-1 text-indigo-500" />
                  API State
                </span>
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800 uppercase">
                  {health?.status || 'Online'}
                </span>
              </div>
              <div className="text-2xl font-bold text-slate-900">
                REST v1.0.0
              </div>
              <div className="text-xs text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Environment:</span>
                <span className="font-medium text-slate-700 uppercase">{health?.environment || 'development'}</span>
              </div>
            </div>

            {/* Server Uptime Card */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center">
                  <Clock className="w-4 h-4 mr-1 text-amber-500" />
                  Server Uptime
                </span>
              </div>
              <div className="text-2xl font-bold text-slate-900">
                {health?.uptime || 'Active'}
              </div>
              <div className="text-xs text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Checked at:</span>
                <span className="font-mono text-slate-700">{lastChecked || 'Just now'}</span>
              </div>
            </div>

            {/* Node & Memory Card */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center">
                  <Cpu className="w-4 h-4 mr-1 text-violet-500" />
                  Node.js Runtime
                </span>
              </div>
              <div className="text-2xl font-bold text-slate-900">
                {health?.system?.nodeVersion || 'v24.x'}
              </div>
              <div className="text-xs text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Heap Memory:</span>
                <span className="font-mono text-slate-700">
                  {health?.system?.memoryUsageMB?.heapUsed ? `${health.system.memoryUsageMB.heapUsed} MB` : 'Optimal'}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 7 Mongoose Collections Overview */}
      <section id="collections" className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center">
            <Layers className="w-6 h-6 mr-2 text-indigo-600" />
            7 Core Database Collections (Mongoose Schemas Defined)
          </h2>
          <p className="text-sm text-slate-500">
            Phase 1 provides the complete schema foundation with field constraints, references, and optimized indexes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {collections.map((col, idx) => (
            <div
              key={col.name}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 transition-colors shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 text-lg flex items-center">
                  <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 text-xs font-semibold flex items-center justify-center mr-2">
                    {idx + 1}
                  </span>
                  {col.name}
                </span>
                <span className="inline-flex items-center text-xs text-emerald-600 font-medium">
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Model Ready
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{col.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 12-Week Roadmap Tracker */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center">
            <Clock className="w-6 h-6 mr-2 text-indigo-600" />
            Project Phases & 12-Week Development Roadmap
          </h2>
          <p className="text-sm text-slate-500">
            Following structured phased delivery with verification after each milestone.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {phases.map((p) => {
            const isCompleted = p.status === 'completed';
            const isNext = p.status === 'next';

            return (
              <div
                key={p.num}
                className={`p-5 rounded-2xl border transition-all ${
                  isCompleted
                    ? 'bg-emerald-50/40 border-emerald-300 shadow-sm'
                    : isNext
                    ? 'bg-indigo-50/50 border-indigo-400 shadow-md ring-2 ring-indigo-500/20'
                    : 'bg-white border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded ${
                      isCompleted
                        ? 'bg-emerald-100 text-emerald-800'
                        : isNext
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {p.num}
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-600" />
                      Completed
                    </span>
                  ) : isNext ? (
                    <span className="text-xs font-bold text-indigo-700 animate-pulse">
                      Pending Your "continue"
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">Upcoming</span>
                  )}
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{p.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

