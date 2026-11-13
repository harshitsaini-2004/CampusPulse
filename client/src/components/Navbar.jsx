import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Activity,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  QrCode,
  Shield,
  Sliders,
  UserPlus,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import NotificationBell from './NotificationBell';
import PWAInstallPrompt from './PWAInstallPrompt';

const publicLinks = [
  { label: 'Home', id: 'home', to: '/' },
  { label: 'Features', id: 'features', to: '/#features' },
  { label: 'How It Works', id: 'how-it-works', to: '/#how-it-works' },
  { label: 'Contact', id: 'contact', to: '/#contact' },
];

export default function Navbar() {
  const { user, isAuthenticated, role, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection('');
      return undefined;
    }

    const sections = publicLinks
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visibleSections[0]) setActiveSection(visibleSections[0].target.id);
      },
      { rootMargin: '-18% 0px -62% 0px', threshold: [0.1, 0.35, 0.7] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname !== '/' || !location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    requestAnimationFrame(() => target.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    }));
  }, [location.hash, location.pathname]);

  const navigateToSection = (id) => {
    setActiveSection(id);
    setMobileOpen(false);
    const targetPath = id === 'home' ? '/' : `/#${id}`;
    if (location.pathname !== '/') {
      navigate(targetPath);
      return;
    }

    navigate(targetPath, { replace: true });
    const target = document.getElementById(id);
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior });
    } else {
      target?.scrollIntoView({ behavior, block: 'start' });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (role === 'admin' || role === 'subadmin') return '/admin/dashboard';
    if (role === 'staff') return '/staff/dashboard';
    return '/student/dashboard';
  };

  const getRoleBadge = () => {
    const roleConfig = {
      admin: { icon: Shield, label: 'Admin', classes: 'bg-indigo-100 text-indigo-800', iconClass: 'text-indigo-600' },
      subadmin: { icon: Shield, label: 'Subadmin', classes: 'bg-violet-100 text-violet-800', iconClass: 'text-violet-600' },
      staff: { icon: Wrench, label: 'Staff', classes: 'bg-amber-100 text-amber-800', iconClass: 'text-amber-600' },
      student: { icon: GraduationCap, label: 'Student', classes: 'bg-emerald-100 text-emerald-800', iconClass: 'text-emerald-600' },
    };
    const config = roleConfig[role] || roleConfig.student;
    const Icon = config.icon;
    return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${config.classes}`}><Icon className={`mr-1 h-3 w-3 ${config.iconClass}`} />{config.label}</span>;
  };

  const publicNav = (
    <>
      <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
        {publicLinks.map((link) => (
          <button
            key={link.to}
            type="button"
            onClick={() => navigateToSection(link.id)}
            className={`relative py-2 text-sm font-medium transition after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-indigo-600 after:transition-all ${
              activeSection === link.id ? 'text-indigo-700 after:w-full' : 'text-slate-600 after:w-0 hover:text-indigo-600 hover:after:w-full'
            }`}
          >
            {link.label}
          </button>
        ))}
      </nav>
      <div className="hidden items-center gap-2 sm:flex">
        <Link to="/login" className="inline-flex items-center rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"><LogIn className="mr-1.5 h-4 w-4 text-slate-500" />Sign In</Link>
        <Link to="/register" className="inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"><UserPlus className="mr-1.5 h-4 w-4" />Register</Link>
      </div>
      <button type="button" onClick={() => setMobileOpen((open) => !open)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
    </>
  );

  return (
    <header id="top" className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[4.5rem] items-center justify-between">
          <Link to="/" className="group flex items-center gap-3" onClick={() => setMobileOpen(false)}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200 transition group-hover:scale-105"><Activity className="h-5 w-5" /></div>
            <div><span className="text-xl font-bold tracking-tight text-slate-900">Campus<span className="text-indigo-600">Pulse</span></span><span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">Smart campus platform</span></div>
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <NotificationBell />
              <div className="hidden sm:block"><PWAInstallPrompt compact /></div>
              <Link to={getDashboardPath()} className="hidden items-center rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 sm:inline-flex"><LayoutDashboard className="mr-1.5 h-3.5 w-3.5 text-indigo-600" />Dashboard</Link>
              {role === 'student' && <><Link to="/student/scan-qr" className="hidden items-center rounded-xl px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600 sm:inline-flex"><QrCode className="mr-1.5 h-3.5 w-3.5 text-indigo-600" />Scan QR</Link><Link to="/student/my-complaints" className="hidden items-center rounded-xl px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600 md:inline-flex"><FileText className="mr-1.5 h-3.5 w-3.5 text-slate-400" />My Complaints</Link><Link to="/student/new-complaint" className="inline-flex items-center rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"><PlusCircle className="mr-1 h-3.5 w-3.5" />Report Issue</Link></>}
              {role === 'staff' && <Link to="/staff/assigned-complaints" className="inline-flex items-center rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800"><Wrench className="mr-1.5 h-3.5 w-3.5 text-amber-600" />Assigned Tasks</Link>}
              {(role === 'admin' || role === 'subadmin') && <><Link to="/admin/sla" className="hidden items-center rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 md:inline-flex"><Sliders className="mr-1.5 h-3.5 w-3.5 text-violet-600" />SLA</Link><Link to="/admin/complaints" className="hidden items-center rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 md:inline-flex"><FileText className="mr-1.5 h-3.5 w-3.5 text-indigo-600" />All Issues</Link><Link to="/admin/equipment" className="hidden items-center rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 md:inline-flex"><Layers className="mr-1.5 h-3.5 w-3.5 text-amber-600" />Equipment</Link><Link to="/admin/users" className="hidden items-center rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 md:inline-flex"><Users className="mr-1.5 h-3.5 w-3.5 text-indigo-500" />Users</Link></>}
              <button type="button" onClick={() => setMobileOpen((open) => !open)} className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 md:hidden" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
              <div className="flex items-center gap-2 border-l border-slate-200 pl-2"><div className="hidden text-right sm:block"><div className="text-xs font-bold leading-tight text-slate-900">{user?.name}</div><div className="mt-0.5 flex justify-end">{getRoleBadge()}</div></div><div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-xs font-bold text-white">{user?.name?.charAt(0).toUpperCase() || 'U'}</div><button onClick={handleLogout} title="Sign Out" className="min-h-11 min-w-11 rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"><LogOut className="mx-auto h-4 w-4" /></button></div>
            </div>
          ) : publicNav}
        </div>
        {!isAuthenticated && mobileOpen && <div className="border-t border-slate-100 py-4 md:hidden"><nav className="flex flex-col gap-1" aria-label="Mobile navigation">{publicLinks.map((link) => <button key={link.to} type="button" onClick={() => navigateToSection(link.id)} className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${activeSection === link.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'}`}>{link.label}</button>)}<div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4"><Link to="/login" onClick={() => setMobileOpen(false)} className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700">Sign In</Link><Link to="/register" onClick={() => setMobileOpen(false)} className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white">Register</Link></div></nav></div>}
        {!isAuthenticated && mobileOpen && <div className="border-t border-slate-100 py-4 md:hidden"><nav className="flex flex-col gap-1" aria-label="Mobile navigation">{publicLinks.map((link) => <button key={link.to} type="button" onClick={() => navigateToSection(link.id)} className={`min-h-11 rounded-lg px-3 py-2.5 text-left text-sm font-medium ${activeSection === link.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'}`}>{link.label}</button>)}<div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4"><Link to="/login" onClick={() => setMobileOpen(false)} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700">Sign In</Link><Link to="/register" onClick={() => setMobileOpen(false)} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white">Register</Link></div><div className="mt-2"><PWAInstallPrompt /></div></nav></div>}
        {isAuthenticated && mobileOpen && <div className="border-t border-slate-100 py-3 md:hidden"><nav className="grid grid-cols-2 gap-1" aria-label="Account navigation"><Link onClick={() => setMobileOpen(false)} to={getDashboardPath()} className="min-h-11 rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-indigo-50"><LayoutDashboard className="mr-2 inline h-4 w-4 text-indigo-600" />Dashboard</Link>{role === 'student' && <><Link onClick={() => setMobileOpen(false)} to="/student/scan-qr" className="min-h-11 rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-indigo-50"><QrCode className="mr-2 inline h-4 w-4 text-indigo-600" />Scan QR</Link><Link onClick={() => setMobileOpen(false)} to="/student/my-complaints" className="min-h-11 rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-indigo-50"><FileText className="mr-2 inline h-4 w-4 text-indigo-600" />My Complaints</Link></>}<div className="col-span-2 mt-1"><PWAInstallPrompt /></div></nav></div>}
      </div>
    </header>
  );
}
