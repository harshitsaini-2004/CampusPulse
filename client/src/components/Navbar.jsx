import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ShieldCheck, Database } from 'lucide-react';

export default function Navbar({ dbStatus }) {
  const isConnected = dbStatus?.isConnected;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Branding */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-200 group-hover:scale-105 transition-transform">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-700 to-violet-700 bg-clip-text text-transparent">
                CampusPulse
              </span>
              <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                MCA Final Year Project
              </span>
            </div>
          </Link>

          {/* Quick Health Status Indicator */}
          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700">
              <Database className="w-3.5 h-3.5 text-slate-500" />
              <span>MongoDB:</span>
              <span
                className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  isConnected
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full mr-1 ${
                    isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                  }`}
                />
                {isConnected ? 'Connected' : 'Standby / Local'}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                Phase 1 Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
