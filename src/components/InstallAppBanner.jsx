import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

export default function InstallAppBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem('bb_install_dismissed') === 'true';
    } catch {
      return false;
    }
  });
  const [isStandalone, setIsStandalone] = useState(true);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsStandalone(standalone);

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (isStandalone || dismissed || !deferredPrompt) return null;

  const handleInstall = async () => {
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem('bb_install_dismissed', 'true');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-caramel/30 bg-espresso-800 px-4 py-3 text-cream-50 shadow-card">
      <div className="flex items-center gap-3">
        <img
          src="/icons/icon-192.png"
          alt="Brew & Bean"
          className="h-9 w-9 rounded-xl border border-white/15"
        />
        <div className="leading-tight">
          <div className="text-xs font-bold">Install Brew &amp; Bean App</div>
          <div className="text-[11px] text-cream-200/80">
            Add to your home screen for fast ordering
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleInstall}
          className="inline-flex items-center gap-1.5 rounded-xl bg-caramel px-3 py-1.5 text-xs font-bold text-white hover:bg-caramel-dark"
        >
          <Download className="h-3.5 w-3.5" />
          Install
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install banner"
          className="rounded-lg p-1 text-cream-300 hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
