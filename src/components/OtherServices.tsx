import React, { useState } from 'react';
import {
  ExternalLink,
  Link2,
  Copy,
  Check,
  Globe,
  GraduationCap,
  Layers,
  ShieldCheck
} from 'lucide-react';

interface ExternalServiceItem {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  url: string;
  badge: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  buttonBg: string;
  icon: React.ComponentType<{ className?: string }>;
}

const OTHER_SERVICES: ExternalServiceItem[] = [
  {
    id: 'hubbleorion-parent',
    name: 'HubbleOrion Parent Portal',
    subtitle: 'gateway.ampersandgroup.in',
    description: 'Direct access to the Ampersand HubbleOrion Parent Web App login portal.',
    url: 'https://gateway.ampersandgroup.in/realms/ampersand-external/protocol/openid-connect/auth?client_id=hubbleorion-parent-web-app&scope=openid%20email%20profile&response_type=code&redirect_uri=https%3A%2F%2Fhubbleorion.hubblehox.com%2Fapi%2Fauth%2Fcallback%2Fkeycloak&state=nAQ4OvYNiP9GyBsK-44r4Kb6jCoJ8R0ZUEDtS2EKWh0&code_challenge=naPrWn7nSpULJ-LhF00_oBepCOFXa8ehyr2uerRQyQo&code_challenge_method=S256',
    badge: 'Parent Portal',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    accentBorder: 'border-indigo-200',
    buttonBg: 'bg-indigo-600 hover:bg-indigo-700',
    icon: Globe,
  },
  {
    id: 'studentkare',
    name: 'StudentKare Login',
    subtitle: 'www.studentkare.com',
    description: 'Official StudentKare portal login page for student services and account access.',
    url: 'https://www.studentkare.com/?login=Login',
    badge: 'Student Portal',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
    buttonBg: 'bg-emerald-600 hover:bg-emerald-700',
    icon: GraduationCap,
  },
  {
    id: 'osehub',
    name: 'OSEHub',
    subtitle: 'osehub.com',
    description: 'Open the OSEHub web portal directly in a new browser tab.',
    url: 'https://osehub.com/',
    badge: 'External Hub',
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-700',
    accentBorder: 'border-sky-200',
    buttonBg: 'bg-sky-600 hover:bg-sky-700',
    icon: Layers,
  },
];

export const OtherServices: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // clipboard fallback ignored
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-indigo-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-semibold tracking-wide border border-indigo-400/20">
              <Link2 className="w-3.5 h-3.5 text-amber-300" />
              <span>Vibgyor Gurugram 6A · Quick External Links</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Other Services
            </h1>
            <p className="text-sm text-indigo-100/90 leading-relaxed">
              Quick one-click access to useful external student portals and shared links. Every link opens safely in a new tab.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 shrink-0 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Links</span>
            </div>
            <p className="text-lg font-extrabold text-white">{OTHER_SERVICES.length} Services</p>
            <p className="text-xs text-indigo-200">Opens in new browser tab</p>
          </div>
        </div>
      </section>

      {/* Links Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {OTHER_SERVICES.map((service) => {
          const IconComponent = service.icon;
          const isCopied = copiedId === service.id;

          return (
            <div
              key={service.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className={`w-12 h-12 rounded-xl ${service.accentBg} ${service.accentText} flex items-center justify-center shrink-0`}>
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${service.accentBg} ${service.accentText} ${service.accentBorder}`}>
                    {service.badge}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  {service.name}
                </h2>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  {service.subtitle}
                </p>

                <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                  {service.description}
                </p>

                {/* Visible URL box */}
                <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Direct URL
                  </div>
                  <a
                    href={service.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-indigo-600 hover:text-indigo-800 hover:underline break-all block"
                  >
                    {service.url}
                  </a>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2">
                <a
                  href={service.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex-1 py-2.5 px-4 ${service.buttonBg} text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm`}
                >
                  <span>Open Link</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(service.id, service.url)}
                  className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 flex items-center justify-center gap-1.5 transition-colors shrink-0"
                  title="Copy link URL"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
