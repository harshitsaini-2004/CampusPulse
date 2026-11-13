import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import NotificationsPage from './pages/NotificationsPage';

import StudentDashboard from './pages/student/StudentDashboard';
import NewComplaintPage from './pages/student/NewComplaintPage';
import MyComplaintsPage from './pages/student/MyComplaintsPage';
import ScanQRPage from './pages/student/ScanQRPage';

import StaffDashboard from './pages/staff/StaffDashboard';
import AssignedComplaintsPage from './pages/staff/AssignedComplaintsPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagementPage from './pages/admin/UserManagementPage';
import AllComplaintsPage from './pages/admin/AllComplaintsPage';
import EquipmentManagerPage from './pages/admin/EquipmentManagerPage';
import SLAConfigPage from './pages/admin/SLAConfigPage';

import ComplaintDetailPage from './pages/complaints/ComplaintDetailPage';

export default function App() {
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && !navigator.onLine,
  );

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 selection:bg-indigo-500 selection:text-white">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#0f172a',
                color: '#f8fafc',
                fontSize: '13px',
                borderRadius: '12px',
                padding: '12px 16px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#0f172a',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#0f172a',
                },
              },
            }}
          />

          <Navbar />
          {isOffline && (
            <div
              role="status"
              className="bg-amber-100 px-4 py-2 text-center text-xs font-semibold text-amber-900"
            >
              You are offline
            </div>
          )}

          <main className="flex-1 max-w-7xl mx-auto w-full px-4 pb-[env(safe-area-inset-bottom)] sm:px-6 lg:px-8">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* Shared Protected Route: Complaint Detail */}
              <Route
                path="/complaints/:id"
                element={
                  <ProtectedRoute>
                    <ComplaintDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Student Role Protected Routes */}
              <Route
                path="/notifications"
                element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>}
              />
              <Route
                path="/student/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/new-complaint"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <NewComplaintPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/my-complaints"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <MyComplaintsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/scan-qr"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <ScanQRPage />
                  </ProtectedRoute>
                }
              />

              {/* Staff Role Protected Routes */}
              <Route
                path="/staff/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['staff', 'subadmin', 'admin']}>
                    <StaffDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff/assigned-complaints"
                element={
                  <ProtectedRoute allowedRoles={['staff', 'subadmin', 'admin']}>
                    <AssignedComplaintsPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Role Protected Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'subadmin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'subadmin']}>
                    <UserManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/complaints"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'subadmin']}>
                    <AllComplaintsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/equipment"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'subadmin']}>
                    <EquipmentManagerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/sla"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'subadmin']}>
                    <SLAConfigPage />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all 404 */}
              <Route
                path="*"
                element={
                  <div className="py-20 text-center space-y-4">
                    <h2 className="text-3xl font-bold text-slate-800">Page Not Found</h2>
                    <p className="text-slate-500 text-sm">The requested URL does not exist.</p>
                    <a
                      href="/"
                      className="inline-flex items-center px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium text-sm hover:bg-indigo-700 transition-colors"
                    >
                      Return to Home
                    </a>
                  </div>
                }
              />
            </Routes>
          </main>

          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}
