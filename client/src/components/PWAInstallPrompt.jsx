import React, { useEffect, useState } from 'react';
import { Download, Share2 } from 'lucide-react';

export default function PWAInstallPrompt({ compact = false }) {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);
  const [showTip, setShowTip] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => setInstallPrompt(null);
    const ios = /iphone|ipad|ipod/i.test(window.navigator.userAgent)
      && !window.navigator.standalone;

    setIsIOS(ios);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (isIOS) {
      setShowTip((visible) => !visible);
      return;
    }
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  if (!installPrompt && !isIOS) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleInstall}
        className={`inline-flex min-h-11 items-center justify-center rounded-xl font-semibold transition ${
          compact
            ? 'px-2.5 text-xs text-indigo-700 hover:bg-indigo-50'
            : 'w-full gap-2 bg-indigo-600 px-4 text-sm text-white shadow-md shadow-indigo-200 hover:bg-indigo-700'
        }`}
        aria-label="Install CampusPulse app"
      >
        {isIOS ? <Share2 className="h-4 w-4" /> : <Download className="h-4 w-4" />}
        <span>{isIOS ? 'How to install' : 'Install app'}</span>
      </button>
      {isIOS && showTip && (
        <p className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-indigo-100 bg-white p-3 text-xs leading-relaxed text-slate-600 shadow-lg">
          Tap Share, then <strong className="text-slate-800">Add to Home Screen</strong>.
        </p>
      )}
    </div>
  );
}
