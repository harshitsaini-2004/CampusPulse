import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogIn, Mail, Lock, Eye, EyeOff, Loader2, UserCheck, Shield, Wrench } from 'lucide-react';
import PWAInstallPrompt from '../../components/PWAInstallPrompt';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname;
  const showDemoLogin = import.meta.env.DEV || import.meta.env.VITE_SHOW_DEMO_LOGIN === 'true';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      const loggedInUser = await login(email, password);
      // Navigate to destination or role dashboard
      if (redirectPath) {
        navigate(redirectPath, { replace: true });
      } else {
        if (loggedInUser.role === 'admin' || loggedInUser.role === 'subadmin') navigate('/admin/dashboard', { replace: true });
        else if (loggedInUser.role === 'staff') navigate('/staff/dashboard', { replace: true });
        else navigate('/student/dashboard', { replace: true });
      }
    } catch (err) {
      setErrorMessage(err.friendlyMessage || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  // Demo auto-fill helper for viva examiner / evaluator
  const fillDemoCredentials = (role) => {
    if (role === 'student') {
      setEmail('rahul.sharma@campuspulse.edu');
      setPassword('Password123!');
    } else if (role === 'staff') {
      setEmail('priya.staff@campuspulse.edu');
      setPassword('StaffPassword123!');
    } else if (role === 'admin') {
      setEmail('admin@campuspulse.edu');
      setPassword('AdminPassword123!');
    }
  };

  return (
    <div className="py-12 max-w-md mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-100 p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto shadow-sm">
            <LogIn className="w-6 h-6" />
          </div>
          <PWAInstallPrompt />
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Sign in to CampusPulse</h2>
          <p className="text-xs text-slate-500">
            Access your role-based student, staff, or admin workspace
          </p>
        </div>

        {/* Demo Credentials Quick-Fill (Examiner / Dev convenience) */}
        {showDemoLogin && <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Demo Credentials (Quick Test)
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemoCredentials('student')}
              className="px-2 py-1.5 rounded-lg bg-white hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-300 border border-slate-200 text-xs font-medium text-slate-700 transition-colors flex items-center justify-center shadow-xs"
            >
              <UserCheck className="w-3.5 h-3.5 mr-1 text-emerald-500" />
              Student
            </button>
            <button
              type="button"
              onClick={() => fillDemoCredentials('staff')}
              className="px-2 py-1.5 rounded-lg bg-white hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-300 border border-slate-200 text-xs font-medium text-slate-700 transition-colors flex items-center justify-center shadow-xs"
            >
              <Wrench className="w-3.5 h-3.5 mr-1 text-amber-500" />
              Staff
            </button>
            <button
              type="button"
              onClick={() => fillDemoCredentials('admin')}
              className="px-2 py-1.5 rounded-lg bg-white hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-300 border border-slate-200 text-xs font-medium text-slate-700 transition-colors flex items-center justify-center shadow-xs"
            >
              <Shield className="w-3.5 h-3.5 mr-1 text-indigo-600" />
              Admin
            </button>
          </div>
        </div>}

        {errorMessage && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@campuspulse.edu"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-200 transition-all flex items-center justify-center disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center pt-2 border-t border-slate-100 text-xs text-slate-500">
          New student?{' '}
          <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
