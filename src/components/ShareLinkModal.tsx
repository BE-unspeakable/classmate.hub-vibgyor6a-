import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { 
  X, 
  ExternalLink, 
  Copy, 
  Check, 
  Share2, 
  QrCode, 
  Globe, 
  Smartphone, 
  Download,
  Info
} from 'lucide-react';

interface ShareLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInstallPwa?: () => void;
  isInstallable?: boolean;
}

export const ShareLinkModal: React.FC<ShareLinkModalProps> = ({
  isOpen,
  onClose,
  onInstallPwa,
  isInstallable,
}) => {
  const [siteUrl, setSiteUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showQr, setShowQr] = useState<boolean>(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const url = window.location.href;
      setSiteUrl(url);

      // Generate QR Code
      QRCode.toDataURL(url, {
        width: 240,
        margin: 2,
        color: {
          dark: '#1e1b4b',
          light: '#ffffff',
        },
      })
        .then((dataUrl: string) => {
          setQrDataUrl(dataUrl);
        })
        .catch((err: unknown) => {
          console.error('Failed to generate QR code', err);
        });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && siteUrl) {
        await navigator.clipboard.writeText(siteUrl);
      } else if (inputRef.current) {
        inputRef.current.select();
        document.execCommand('copy');
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      if (inputRef.current) {
        inputRef.current.select();
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Vibgyor Gurugram 6A',
          text: 'Open Vibgyor Gurugram 6A student portal on Chrome:',
          url: siteUrl,
        });
      } catch {
        // User dismissed share dialog
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 md:p-6 bg-slate-950/70 backdrop-blur-sm animate-fade-in overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="w-full max-w-[calc(100vw-1.25rem)] sm:max-w-lg max-h-[92dvh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 my-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400 shrink-0">
              <Globe className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 id="share-modal-title" className="font-bold text-sm sm:text-base leading-tight truncate">
                Open &amp; Share This Site
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                Direct link to open in Google Chrome or mobile
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-4 sm:space-y-5 min-w-0">
          {/* Main Clickable Link Section */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Direct Site URL Link
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <input
                  ref={inputRef}
                  type="text"
                  readOnly
                  value={siteUrl}
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                  className="w-full min-w-0 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-800 select-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Copy Button */}
              <button
                type="button"
                onClick={handleCopy}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 ${
                  copied
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                }`}
                title="Copy link to clipboard"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>

            {copied && (
              <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1 animate-fade-in">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>Link copied to clipboard! You can now paste it into Chrome or send it to anyone.</span>
              </p>
            )}
          </div>

          {/* Action Buttons: Open in New Tab & Web Share */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-0.5">
            <a
              href={siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl border border-indigo-200 transition-colors shadow-sm group"
            >
              <ExternalLink className="w-4 h-4 text-indigo-600 group-hover:scale-110 transition-transform shrink-0" />
              <span>Open in New Tab / Chrome</span>
            </a>

            <button
              type="button"
              onClick={handleNativeShare}
              className="flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 transition-colors shadow-sm"
            >
              <Share2 className="w-4 h-4 text-slate-600 shrink-0" />
              <span>Share Link (Mobile / App)</span>
            </button>
          </div>

          {/* QR Code Section for Mobile */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4">
            {qrDataUrl ? (
              <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm shrink-0">
                <img
                  src={qrDataUrl}
                  alt="Site Link QR Code"
                  className="w-24 h-24 sm:w-28 sm:h-28 object-contain"
                />
              </div>
            ) : (
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg bg-slate-200 flex items-center justify-center shrink-0">
                <QrCode className="w-8 h-8 text-slate-400" />
              </div>
            )}

            <div className="space-y-1.5 text-center sm:text-left min-w-0">
              <div className="flex items-center justify-center sm:justify-start gap-1.5 font-bold text-slate-900 text-xs">
                <Smartphone className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Scan with Phone Camera to Open</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Open your smartphone&apos;s camera or QR scanner, point it at this QR code, and tap the notification banner to open the portal instantly in Chrome!
              </p>
            </div>
          </div>

          {/* Chrome Download Advice */}
          <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-3.5 text-xs text-indigo-900 space-y-1.5">
            <div className="font-bold flex items-center gap-1.5 text-indigo-950">
              <Download className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Download &amp; Install from Chrome</span>
            </div>
            <p className="text-[11px] text-indigo-800 leading-relaxed">
              Once opened in Google Chrome: Click the <strong>Install</strong> button in the top address bar on computer, or tap <strong>Add to Home screen</strong> in the Chrome mobile menu (⋮).
            </p>
            {onInstallPwa && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInstallPwa();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] rounded-lg shadow-sm transition-colors"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>{isInstallable ? 'Install Now on this Device' : 'Trigger Download App'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-xs rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
