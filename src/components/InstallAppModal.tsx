import React, { useState } from 'react';
import { 
  Download, 
  X, 
  Laptop, 
  Smartphone, 
  Apple, 
  ExternalLink, 
  Copy, 
  Check, 
  ShieldCheck, 
  Sparkles,
  Zap,
  WifiOff
} from 'lucide-react';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInstall?: () => Promise<boolean> | void;
  isInstallable?: boolean;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
  onInstall,
  isInstallable = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [activePlatform, setActivePlatform] = useState<'chrome' | 'android' | 'ios'>('chrome');

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleInstallClick = async () => {
    if (onInstall) {
      await onInstall();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 md:p-6 bg-slate-950/75 backdrop-blur-sm animate-fade-in text-slate-800 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-[calc(100vw-1.25rem)] sm:max-w-lg overflow-hidden flex flex-col max-h-[92dvh] my-auto">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 bg-gradient-to-r from-indigo-900 to-indigo-800 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center font-bold shrink-0">
              <Download className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h2 id="install-modal-title" className="text-sm sm:text-base font-bold text-white leading-tight flex flex-wrap items-center gap-1.5">
                <span>Download &amp; Install App</span>
                <span className="text-[10px] bg-emerald-500 text-white px-2 py-0.5 rounded-full font-extrabold uppercase tracking-wider shrink-0">
                  Google PWA
                </span>
              </h2>
              <p className="text-[11px] sm:text-xs text-indigo-200 truncate">
                Install Vibgyor Gurugram 6A onto your device like an app
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-indigo-200 hover:text-white rounded-lg hover:bg-white/10 transition-colors shrink-0"
            title="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-4 sm:space-y-5 text-xs text-slate-600 flex-1 min-w-0">
          {/* Main Action Banner */}
          <div className="bg-indigo-50 border border-indigo-200/80 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div className="flex items-center gap-3">
              <img
                src="/graduation-cap-avatar.svg"
                alt="App icon"
                className="w-12 h-12 rounded-xl shadow-md border border-indigo-200 shrink-0"
              />
              <div>
                <p className="font-bold text-slate-900 text-sm">Vibgyor Gurugram 6A</p>
                <p className="text-slate-500 text-[11px]">Class Student Portal · Version 1.0</p>
              </div>
            </div>

            <button
              onClick={handleInstallClick}
              className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold rounded-xl shadow-md shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer text-xs"
            >
              <Download className="w-4 h-4 text-emerald-300" />
              <span>{isInstallable ? 'Install Now (Google Chrome)' : 'Download App'}</span>
            </button>
          </div>

          {/* Key Advantages */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
              <Zap className="w-4 h-4 text-amber-500 mx-auto mb-1" />
              <p className="font-bold text-slate-800 text-[11px]">1-Tap Launch</p>
              <p className="text-[10px] text-slate-500">Home screen icon</p>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
              <WifiOff className="w-4 h-4 text-indigo-500 mx-auto mb-1" />
              <p className="font-bold text-slate-800 text-[11px]">Works Offline</p>
              <p className="text-[10px] text-slate-500">No WiFi required</p>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
              <Sparkles className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
              <p className="font-bold text-slate-800 text-[11px]">Full Screen</p>
              <p className="text-[10px] text-slate-500">No browser URL bar</p>
            </div>
          </div>

          {/* Platform Guide Tabs */}
          <div>
            <div className="flex flex-wrap border-b border-slate-200 gap-1 pb-1.5">
              <button
                onClick={() => setActivePlatform('chrome')}
                className={`flex items-center gap-1.5 px-3 py-1.5 font-bold rounded-lg transition-colors ${
                  activePlatform === 'chrome'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Laptop className="w-3.5 h-3.5" />
                <span>Chrome (PC / Mac)</span>
              </button>

              <button
                onClick={() => setActivePlatform('android')}
                className={`flex items-center gap-1.5 px-3 py-1.5 font-bold rounded-lg transition-colors ${
                  activePlatform === 'android'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Android</span>
              </button>

              <button
                onClick={() => setActivePlatform('ios')}
                className={`flex items-center gap-1.5 px-3 py-1.5 font-bold rounded-lg transition-colors ${
                  activePlatform === 'ios'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Apple className="w-3.5 h-3.5" />
                <span>iPhone / iPad</span>
              </button>
            </div>

            <div className="pt-3">
              {activePlatform === 'chrome' && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <p className="font-bold text-slate-800">In Google Chrome / Edge on Computer:</p>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-600">
                    <li>Look at the right side of the <strong>Chrome address bar</strong> (URL bar).</li>
                    <li>Click the <strong>Install App icon (📥 / 💻)</strong>: "Install Vibgyor Gurugram 6A".</li>
                    <li>Alternatively, click Chrome's <strong>3 dots (⋮)</strong> &gt; <strong>Save and share</strong> &gt; <strong>Install page as app</strong>.</li>
                  </ol>
                </div>
              )}

              {activePlatform === 'android' && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <p className="font-bold text-slate-800">In Google Chrome on Android Phones:</p>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-600">
                    <li>Tap the <strong>three dots menu (⋮)</strong> at top right corner of Chrome.</li>
                    <li>Select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</li>
                    <li>The app will download with the graduation cap icon onto your phone launcher!</li>
                  </ol>
                </div>
              )}

              {activePlatform === 'ios' && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <p className="font-bold text-slate-800">In Apple Safari on iPhone / iPad:</p>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-600">
                    <li>Tap the <strong>Share button (⎙ with arrow pointing up)</strong> in Safari.</li>
                    <li>Scroll down and tap <strong>"Add to Home Screen"</strong>.</li>
                    <li>Tap <strong>"Add"</strong> at the top right to download.</li>
                  </ol>
                </div>
              )}
            </div>
          </div>

          {/* Direct Link & Open in Tab */}
          <div className="p-3 bg-slate-100 rounded-xl space-y-2">
            <span className="font-bold text-slate-700 block">App URL:</span>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                readOnly
                value={currentUrl}
                className="flex-1 min-w-0 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px] font-mono text-slate-700 truncate"
              />
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex-1 sm:flex-none justify-center px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-semibold flex items-center gap-1 shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none justify-center px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold flex items-center gap-1 shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Tab</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-4 sm:px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl transition-colors text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
