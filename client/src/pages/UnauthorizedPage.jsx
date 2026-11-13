import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function UnauthorizedPage() {
  const { user, role } = useAuth();

  const getDashboardLink = () => {
    if (role === 'admin' || role === 'subadmin') return '/admin/dashboard';
    if (role === 'staff') return '/staff/dashboard';
    return '/student/dashboard';
  };

  return (
    <div className="py-20 max-w-md mx-auto text-center space-y-6">
      <div className="w-16 h-16 rounded-3xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-sm">
        <ShieldAlert className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Access Denied</h1>
        <p className="text-sm text-slate-500">
          Only students can report issues. Staff and admins can view and resolve complaints from their dashboard.
        </p>
        <p className="text-sm text-slate-500">
          You are currently logged in as{' '}
          <span className="font-semibold text-slate-700 capitalize">{role || 'Guest'}</span> (
          {user?.email || 'N/A'}). You do not have sufficient RBAC privileges to view this page.
        </p>
      </div>

      <div className="pt-2">
        <Link
          to={getDashboardLink()}
          className="inline-flex items-center px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm shadow-md shadow-indigo-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Your Dashboard
        </Link>
      </div>
    </div>
  );
}
