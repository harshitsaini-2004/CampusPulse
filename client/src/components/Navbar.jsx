import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Activity,
  Shield,
  Wrench,
  GraduationCap,
  LogOut,
  LogIn,
  UserPlus,
  LayoutDashboard,
  FileText,
  PlusCircle,
  Users,
  QrCode,
  Layers,
} from 'lucide-react';

export default function Navbar({ dbStatus }) {
  const { user, isAuthenticated, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'staff') return '/staff/dashboard';
    return '/student/dashboard';
  };

  const getRoleBadge = () => {
    if (role === 'admin') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-100 text-indigo-800">
          <Shield className="w-3 h-3 mr-1 text-indigo-600" />
          Admin
        </span>
      );
    }
    if (role === 'staff') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
          <Wrench className="w-3 h-3 mr-1 text-amber-600" />
          Staff
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
        <GraduationCap className="w-3 h-3 mr-1 text-emerald-600" />
        Student
      </span>
    );
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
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

          {/* Navigation Items */}
          <div className="flex items-center space-x-3">
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardPath()}
                  className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
                  Dashboard
                </Link>

                {/* Role Specific Nav Links */}
                {role === 'student' && (
                  <>
                    <Link
                      to="/student/scan-qr"
                      className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 hover:text-indigo-600 hover:bg-slate-50 transition-colors"
                    >
                      <QrCode className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
                      Scan QR
                    </Link>
                    <Link
                      to="/student/my-complaints"
                      className="hidden md:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 hover:text-indigo-600 hover:bg-slate-50 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                      My Issues
                    </Link>
                    <Link
                      to="/student/new-complaint"
                      className="inline-flex items-center px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition-colors"
                    >
                      <PlusCircle className="w-3.5 h-3.5 mr-1" />
                      Report Issue
                    </Link>
                  </>
                )}

                {role === 'staff' && (
                  <Link
                    to="/staff/assigned-complaints"
                    className="inline-flex items-center px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold hover:bg-amber-100 transition-colors"
                  >
                    <Wrench className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                    Assigned Tasks
                  </Link>
                )}

                {role === 'admin' && (
                  <>
                    <Link
                      to="/admin/complaints"
                      className="hidden md:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
                      All Issues
                    </Link>
                    <Link
                      to="/admin/equipment"
                      className="hidden md:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <Layers className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                      Equipment
                    </Link>
                    <Link
                      to="/admin/users"
                      className="hidden md:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <Users className="w-3.5 h-3.5 mr-1.5 text-indigo-500" />
                      Users
                    </Link>
                  </>
                )}

                <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
                  <div className="text-right hidden sm:block">
                    <div className="text-xs font-bold text-slate-900 leading-tight">
                      {user?.name}
                    </div>
                    <div className="flex items-center justify-end mt-0.5">
                      {getRoleBadge()}
                    </div>
                  </div>

                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>

                  <button
                    onClick={handleLogout}
                    title="Sign Out"
                    className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 mr-1 text-slate-500" />
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-200 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5 mr-1" />
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
