import React from 'react';
import { Layers, Terminal, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-20 py-8 text-sm text-slate-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-700">CampusPulse</span>
            <span>— Smart Campus Issue & Resource Tracker</span>
          </div>

          <div className="flex items-center space-x-4 text-xs">
            <span className="flex items-center">
              <Layers className="w-3.5 h-3.5 mr-1 text-indigo-500" />
              MERN Stack
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center">
              <Terminal className="w-3.5 h-3.5 mr-1 text-slate-500" />
              Node v24 + Express 4.21
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-500" />
              MongoDB 8.3
            </span>
          </div>

          <div className="text-xs text-slate-400">
            MCA Final Year Project • Designed for Harshit Saini
          </div>
        </div>
      </div>
    </footer>
  );
}

