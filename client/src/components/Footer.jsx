import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowUpRight, QrCode } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'Features', to: '/#features' },
  { label: 'How It Works', to: '/#how-it-works' },
  { label: 'Contact', to: '/#contact' },
];

export default function Footer() {
  const { isAuthenticated, role } = useAuth();
  const canReport = !isAuthenticated || role === 'student';

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200"><Activity className="h-5 w-5" /></span>
              <span className="text-xl font-bold tracking-tight text-slate-900">Campus<span className="text-indigo-600">Pulse</span></span>
            </Link>
            <p className="mt-5 text-sm font-medium text-slate-600">Smart Campus Issue and Resource Tracker</p>
            <p className="mt-3 text-sm leading-6 text-slate-500">A clearer, more connected way for students and campus teams to keep everyday campus life moving.</p>
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900">Quick Links</h2>
            <nav className="mt-4 flex flex-col gap-3" aria-label="Footer navigation">
              {quickLinks.map((link) => <Link key={link.label} to={link.to} className="text-sm text-slate-500 transition hover:text-indigo-600">{link.label}</Link>)}
            </nav>
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900">Student Services</h2>
            <nav className="mt-4 flex flex-col gap-3" aria-label="Student services">
              {canReport && <Link to={isAuthenticated ? '/student/new-complaint' : '/login'} className="text-sm text-slate-500 transition hover:text-indigo-600">Report an Issue</Link>}
              {role === 'student' && <Link to="/student/my-complaints" className="text-sm text-slate-500 transition hover:text-indigo-600">Track Complaints</Link>}
              <span className="text-sm text-slate-400">Facility Booking <span className="text-xs">(coming soon)</span></span>
              {role === 'student' && <Link to="/student/scan-qr" className="inline-flex items-center gap-1 text-sm text-slate-500 transition hover:text-indigo-600"><QrCode className="h-3.5 w-3.5" />Equipment Support</Link>}
            </nav>
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900">Get started</h2>
            <p className="mt-4 text-sm leading-6 text-slate-500">Create your account to access campus issue reporting and tracking.</p>
            <Link to="/register" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 transition hover:text-indigo-700">Create an account <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>Copyright © 2026 CampusPulse.</span>
          <span>All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
