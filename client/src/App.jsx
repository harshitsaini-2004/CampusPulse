import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';

export default function App() {
  const [dbStatus, setDbStatus] = useState(null);

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#fff',
              fontSize: '14px',
              borderRadius: '10px',
            },
          }}
        />

        <Navbar dbStatus={dbStatus} />

        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <Routes>
            <Route path="/" element={<LandingPage onStatusUpdate={setDbStatus} />} />
            {/* Additional routes will be mounted in Phase 2+ */}
            <Route
              path="*"
              element={
                <div className="py-20 text-center space-y-4">
                  <h2 className="text-3xl font-bold text-slate-800">Page Not Found</h2>
                  <p className="text-slate-500">The requested page does not exist.</p>
                  <a
                    href="/"
                    className="inline-flex items-center px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700"
                  >
                    Return Home
                  </a>
                </div>
              }
            />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}
