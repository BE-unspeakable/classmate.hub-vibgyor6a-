import React from 'react';
import { 
  GraduationCap, 
  Home, 
  Calendar, 
  UtensilsCrossed, 
  FileText, 
  Download,
  Globe,
  ExternalLink,
  Building2,
  Users,
  CalendarDays,
  Link2,
  Camera
} from 'lucide-react';

interface NavbarProps {
  activeTab: 'home' | 'holidays' | 'canteen' | 'notes' | 'timetable' | 'student-info' | 'school-info' | 'group-photos' | 'other-services';
  setActiveTab: (tab: 'home' | 'holidays' | 'canteen' | 'notes' | 'timetable' | 'student-info' | 'school-info' | 'group-photos' | 'other-services') => void;
  onInstallPwa?: () => void;
  isInstallable?: boolean;
  onOpenShareLink?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onInstallPwa,
  isInstallable,
  onOpenShareLink,
}) => {
  const currentSiteUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 h-16">
          {/* Zone 1: Wordmark */}
          <button 
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg p-1 shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-sm shadow-indigo-100">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-bold text-slate-900 tracking-tight block leading-tight">
                Vibgyor Gurugram 6A
              </span>
              <span className="text-xs text-slate-500 font-medium block leading-tight">
                Student Portal
              </span>
            </div>
          </button>

          {/* Zone 2: Clean text nav links */}
          <nav className="hidden md:flex items-center gap-1 text-xs lg:text-sm font-medium overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'home'
                  ? 'text-indigo-600 bg-indigo-50/70 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>

            <button
              onClick={() => setActiveTab('holidays')}
              className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'holidays'
                  ? 'text-indigo-600 bg-indigo-50/70 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Holidays</span>
            </button>

            <button
              onClick={() => setActiveTab('canteen')}
              className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'canteen'
                  ? 'text-indigo-600 bg-indigo-50/70 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>Canteen Menu</span>
            </button>

            <button
              onClick={() => setActiveTab('notes')}
              className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'notes'
                  ? 'text-indigo-600 bg-indigo-50/70 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Student Notes</span>
            </button>

            <button
              onClick={() => setActiveTab('timetable')}
              className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'timetable'
                  ? 'text-indigo-600 bg-indigo-50/70 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span>Timetable</span>
            </button>

            <button
              onClick={() => setActiveTab('student-info')}
              className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'student-info'
                  ? 'text-indigo-600 bg-indigo-50/70 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Student Info</span>
            </button>

            <button
              onClick={() => setActiveTab('school-info')}
              className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'school-info'
                  ? 'text-indigo-600 bg-indigo-50/70 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>School Info</span>
            </button>

            <button
              onClick={() => setActiveTab('group-photos')}
              className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'group-photos'
                  ? 'text-indigo-600 bg-indigo-50/70 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Group Photo</span>
            </button>

            <button
              onClick={() => setActiveTab('other-services')}
              className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'other-services'
                  ? 'text-indigo-600 bg-indigo-50/70 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <Link2 className="w-4 h-4" />
              <span>Other Services</span>
            </button>
          </nav>

          {/* Zone 3: PWA Install & Site Link */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Open Site in New Tab Direct Anchor Link */}
            <a
              href={currentSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
              title="Open site in a new browser tab/window"
            >
              <ExternalLink className="w-3.5 h-3.5 text-indigo-500" />
              <span>Open Link ↗</span>
            </a>

            {/* Share & Site Link Button */}
            {onOpenShareLink && (
              <button
                type="button"
                onClick={onOpenShareLink}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
                title="View direct site link, copy URL, or scan QR code"
              >
                <Globe className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden sm:inline">Site Link</span>
              </button>
            )}

            {/* Install / Download PWA Button */}
            {onInstallPwa && (
              <button
                type="button"
                onClick={onInstallPwa}
                className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
                title="Download application to your device like other apps from Google"
              >
                <Download className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden xs:inline">{isInstallable ? 'Install App' : 'Download App'}</span>
                <span className="xs:hidden">App</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="md:hidden flex items-center justify-between gap-1 py-2 border-t border-slate-100 text-[11px] font-medium text-slate-600 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 py-1 px-2 shrink-0 ${activeTab === 'home' ? 'text-indigo-600 font-semibold' : ''}`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>
          <button
            onClick={() => setActiveTab('holidays')}
            className={`flex flex-col items-center gap-1 py-1 px-2 shrink-0 ${activeTab === 'holidays' ? 'text-indigo-600 font-semibold' : ''}`}
          >
            <Calendar className="w-4 h-4" />
            <span>Holidays</span>
          </button>
          <button
            onClick={() => setActiveTab('canteen')}
            className={`flex flex-col items-center gap-1 py-1 px-2 shrink-0 ${activeTab === 'canteen' ? 'text-indigo-600 font-semibold' : ''}`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Canteen</span>
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`flex flex-col items-center gap-1 py-1 px-2 shrink-0 ${activeTab === 'notes' ? 'text-indigo-600 font-semibold' : ''}`}
          >
            <FileText className="w-4 h-4" />
            <span>Notes</span>
          </button>
          <button
            onClick={() => setActiveTab('timetable')}
            className={`flex flex-col items-center gap-1 py-1 px-2 shrink-0 ${activeTab === 'timetable' ? 'text-indigo-600 font-semibold' : ''}`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Timetable</span>
          </button>
          <button
            onClick={() => setActiveTab('student-info')}
            className={`flex flex-col items-center gap-1 py-1 px-2 shrink-0 ${activeTab === 'student-info' ? 'text-indigo-600 font-semibold' : ''}`}
          >
            <Users className="w-4 h-4" />
            <span>Students</span>
          </button>
          <button
            onClick={() => setActiveTab('school-info')}
            className={`flex flex-col items-center gap-1 py-1 px-2 shrink-0 ${activeTab === 'school-info' ? 'text-indigo-600 font-semibold' : ''}`}
          >
            <Building2 className="w-4 h-4" />
            <span>School</span>
          </button>
          <button
            onClick={() => setActiveTab('group-photos')}
            className={`flex flex-col items-center gap-1 py-1 px-2 shrink-0 ${activeTab === 'group-photos' ? 'text-indigo-600 font-semibold' : ''}`}
          >
            <Camera className="w-4 h-4" />
            <span>Photos</span>
          </button>
          <button
            onClick={() => setActiveTab('other-services')}
            className={`flex flex-col items-center gap-1 py-1 px-2 shrink-0 ${activeTab === 'other-services' ? 'text-indigo-600 font-semibold' : ''}`}
          >
            <Link2 className="w-4 h-4" />
            <span>Services</span>
          </button>
          {onInstallPwa && (
            <button
              onClick={onInstallPwa}
              className="flex flex-col items-center gap-1 py-1 px-2 shrink-0 text-indigo-600 font-semibold"
            >
              <Download className="w-4 h-4" />
              <span>Install</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
