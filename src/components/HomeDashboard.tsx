import React from 'react';
import { HolidayItem, CanteenMenuItem } from '../types';
import { 
  Calendar, 
  UtensilsCrossed, 
  ArrowRight, 
  Clock, 
  Coffee, 
  Download,
  Sparkles,
  Globe,
  ExternalLink,
  Copy,
  Check,
  FileText,
  Building2,
  Users,
  CalendarDays,
  Link2,
  Camera
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { useLiveDate } from '../utils/dateUtils';

interface HomeDashboardProps {
  holidays: HolidayItem[];
  canteenMenu: CanteenMenuItem[];
  onNavigate: (tab: 'home' | 'holidays' | 'canteen' | 'notes' | 'timetable' | 'student-info' | 'school-info' | 'group-photos' | 'other-services') => void;
  onInstallPwa?: () => void;
  isInstallable?: boolean;
  onOpenShareModal?: () => void;
  bannerImage: string;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  holidays,
  canteenMenu,
  onNavigate,
  onInstallPwa,
  isInstallable,
  onOpenShareModal,
  bannerImage,
}) => {
  const [copiedLink, setCopiedLink] = React.useState(false);
  const siteUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = () => {
    try {
      if (siteUrl) {
        navigator.clipboard.writeText(siteUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      }
    } catch {
      // fallback
    }
  };

  // Helper to identify Saturdays and Sundays as official weekend holidays
  const getWeekendHolidayInfo = (dateStr: string): HolidayItem | null => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const day = date.getDay();
    if (day === 6) {
      return {
        id: `wknd_sat_${dateStr}`,
        title: 'Saturday Weekend Holiday',
        startDate: dateStr,
        endDate: dateStr,
        startDayName: 'Saturday',
        endDayName: 'Saturday',
        durationDays: 1,
        category: 'public',
        holidayType: 'WEEKEND HOLIDAY',
        description: 'Official weekly weekend school holiday for Saturday.',
        isConfirmed: true,
      };
    }
    if (day === 0) {
      return {
        id: `wknd_sun_${dateStr}`,
        title: 'Sunday Weekend Holiday',
        startDate: dateStr,
        endDate: dateStr,
        startDayName: 'Sunday',
        endDayName: 'Sunday',
        durationDays: 1,
        category: 'public',
        holidayType: 'WEEKEND HOLIDAY',
        description: 'Official weekly weekend school holiday for Sunday.',
        isConfirmed: true,
      };
    }
    return null;
  };

  // Live auto-updating date everyday for holidays & canteen
  const { todayStr, tomorrowStr, todayDisplay } = useLiveDate();
  const holidayToday = holidays.find(h => h.startDate <= todayStr && h.endDate >= todayStr) || getWeekendHolidayInfo(todayStr);
  const holidayTomorrow = holidays.find(h => h.startDate <= tomorrowStr && h.endDate >= tomorrowStr) || getWeekendHolidayInfo(tomorrowStr);

  const upcomingHolidays = holidays
    .filter(h => h.startDate >= todayStr)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const nextHoliday = holidayToday || upcomingHolidays[0] || holidays[0];

  // Calculate days remaining to next holiday
  const getDaysRemaining = (dateStr: string) => {
    const target = new Date(dateStr).getTime();
    const current = new Date(todayStr).getTime();
    const diff = Math.ceil((target - current) / (1000 * 60 * 60 * 24));
    return diff >= 0 ? diff : 0;
  };

  const daysToNextHoliday = holidayToday ? 0 : (nextHoliday ? getDaysRemaining(nextHoliday.startDate) : 0);

  const notes = React.useMemo(() => {
    return storageService.getNotes();
  }, []);

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* Hero Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-slate-900 text-white shadow-sm">
        <div className="absolute inset-0 z-0 opacity-35">
          <img
            src={bannerImage}
            alt="Classroom lounge"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-transparent" />
        </div>

        <div className="relative z-10 p-6 sm:p-10 max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300 mb-2">
            <span>Vibgyor Gurugram 6A Student Portal</span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1.5">
              <span>{todayDisplay}</span>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 bg-emerald-900/60 border border-emerald-500/40 px-1.5 py-0.5 rounded font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Welcome to Vibgyor Gurugram 6A
          </h1>

          <div className="mt-3 inline-block rounded-xl bg-amber-400/15 border border-amber-300/40 px-4 py-2">
            <p className="text-xl sm:text-3xl font-black uppercase tracking-wider text-amber-300 leading-tight">
              OWNER: RITVIK CHAUHAN
            </p>
          </div>

          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Your all-in-one class portal. Check official school holidays and upcoming breaks, 
            explore the 5-week Gurugram campus canteen menu, and organize your revision notes and homework checklists.
          </p>

          {/* Quick Links & Actions: Direct Site Link, Chrome Download, QR Code */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {/* Direct clickable link to open site in a new tab */}
            <a
              href={siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all group"
              title="Open site in a new browser window or tab"
            >
              <ExternalLink className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>Open Site in New Tab ↗</span>
            </a>

            {/* Copy link button */}
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
              title="Copy link to clipboard"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300 font-bold">Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Copy Site Link</span>
                </>
              )}
            </button>

            {/* Share & QR Code modal trigger */}
            {onOpenShareModal && (
              <button
                type="button"
                onClick={onOpenShareModal}
                className="px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
                title="View QR Code and full sharing options"
              >
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                <span>Share / QR Code</span>
              </button>
            )}

            {onInstallPwa && (
              <button
                type="button"
                onClick={onInstallPwa}
                className="px-3.5 py-2 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                title="Download this app on Google Chrome"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isInstallable ? 'Download App (Chrome)' : 'Install App'}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Prominent Site Link Quick Bar */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-900">Direct Link to Open This Site</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Online & Ready
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Bookmark this link or open it directly in Google Chrome on your computer, tablet, or phone.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto min-w-0">
          <input
            type="text"
            readOnly
            value={siteUrl}
            onClick={(e) => (e.target as HTMLInputElement).select()}
            className="flex-1 min-w-0 md:w-64 px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-700 select-all focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />

          <a
            href={siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open ↗</span>
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg border border-slate-200 flex items-center gap-1 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
      </section>

      {/* Core Action Cards (Holidays, Canteen, Student Notes, Timetable, Student Info, School Info) */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card 1: Holidays Status & Calendar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-md font-mono">
                {holidayToday ? 'Holiday Today!' : `In ${daysToNextHoliday} Days`}
              </span>
            </div>

            <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
              School Holidays
            </h2>

            {/* Today & Tomorrow Quick Indicators */}
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-slate-500 font-medium">Holiday Today:</span>
                <span className={`font-semibold ${holidayToday ? 'text-emerald-700 font-bold' : 'text-slate-700'}`}>
                  {holidayToday ? `🎉 ${holidayToday.title}` : 'No (School Day)'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-slate-500 font-medium">Holiday Tomorrow:</span>
                <span className={`font-semibold ${holidayTomorrow ? 'text-amber-700 font-bold' : 'text-slate-700'}`}>
                  {holidayTomorrow ? `🎉 ${holidayTomorrow.title}` : 'No (Regular Day)'}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 mt-3.5 leading-relaxed">
              {nextHoliday ? (
                <>Next holiday: <strong className="text-slate-800">{nextHoliday.title}</strong> ({nextHoliday.startDate}, {nextHoliday.startDayName || 'Weekday'}).</>
              ) : (
                'Review the full academic calendar and holiday schedule.'
              )}
            </p>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              <span>{holidays.length} official holidays in schedule</span>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={() => onNavigate('holidays')}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>View Holiday Calendar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Card 2: Canteen Menu */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <UtensilsCrossed className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md flex items-center gap-1 font-mono">
                <Coffee className="w-3.5 h-3.5" />
                <span>5-Week Cycle</span>
              </span>
            </div>

            <h2 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
              Canteen Menu
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Explore the official 5-week Gurugram campus catering schedule, daily lunch thalis, morning snacks, and evening drinks.
            </p>

            <div className="mt-4 p-3 bg-emerald-50/50 rounded-xl border border-emerald-100/70 space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center justify-between font-semibold text-emerald-800">
                <span>Gurugram Menu Schedule</span>
                <span>Weeks 1 to 5</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Full matrix table view with Monday to Friday breakfast, lunch, and snack menus.
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700 font-mono">{canteenMenu.length} menu items</span>
              <span>· Freshly prepared daily</span>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={() => onNavigate('canteen')}
              className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>Explore Canteen Menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Card 3: Student Notes */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-amber-300 hover:shadow-md transition-all flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1.5 text-amber-800 bg-amber-50">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Private & Local</span>
              </span>
            </div>

            <h2 className="text-lg font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
              My Personal Notes
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Write and save revision notes, study checklists, and formulas directly in the app. Only you can see your notes.
            </p>

            <div className="mt-4 p-3 bg-amber-50/50 rounded-xl border border-amber-100/70 space-y-1 text-xs">
              <div className="flex items-center justify-between font-semibold text-amber-900">
                <span>Personal Notebook</span>
                <span className="font-mono text-amber-800">
                  {notes.length} {notes.length === 1 ? 'Saved Note' : 'Saved Notes'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Subject tags, color themes, checklists, and quick formula formatting.
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="text-slate-500">Saved on your device</span>
              <span className="text-emerald-600 font-medium">100% Private</span>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={() => onNavigate('notes')}
              className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>Open My Notes</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Card 4: Class Timetable */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-violet-300 hover:shadow-md transition-all flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <CalendarDays className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold text-violet-800 bg-violet-50 px-2.5 py-1 rounded-md font-mono">
                Mon – Fri
              </span>
            </div>

            <h2 className="text-lg font-bold text-slate-900 group-hover:text-violet-700 transition-colors">
              Class Timetable
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Check Grade 6A periods 1–10 across Monday to Friday, including Maths, Science, Sanskrit, Skill, Comp, Robotics, and SPA slots.
            </p>

            <div className="mt-4 p-3 bg-violet-50/50 rounded-xl border border-violet-100/70 space-y-1 text-xs">
              <div className="flex items-center justify-between font-semibold text-violet-900">
                <span>Class Teacher</span>
                <span className="text-violet-800">Ms Samiksha Dudeja</span>
              </div>
              <div className="flex items-center justify-between font-semibold text-violet-900">
                <span>Schedule</span>
                <span className="text-violet-800 font-mono">Periods 1 – 10</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="text-slate-500">10 periods per day</span>
              <span className="text-emerald-600 font-medium">Includes SPA Slots</span>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={() => onNavigate('timetable')}
              className="w-full py-2.5 px-4 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>View Timetable</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Card 5: Student Info */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-rose-300 hover:shadow-md transition-all flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold text-rose-800 bg-rose-50 px-2.5 py-1 rounded-md font-mono">
                23 Students
              </span>
            </div>

            <h2 className="text-lg font-bold text-slate-900 group-hover:text-rose-700 transition-colors">
              Student Info
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              View the Class 6A student roster with roll numbers, opposite names, house groups, and morning route details.
            </p>

            <div className="mt-4 p-3 bg-rose-50/50 rounded-xl border border-rose-100/70 space-y-1 text-xs">
              <div className="flex items-center justify-between font-semibold text-rose-900">
                <span>Class Teacher</span>
                <span className="text-rose-800">Samiksha Dudeja</span>
              </div>
              <div className="flex items-center justify-between font-semibold text-rose-900">
                <span>Walkers / Bus</span>
                <span className="text-rose-800 font-mono">8 Walkers · 26 Bus</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="text-slate-500">Earth, Air, Fire, Water</span>
              <span className="text-rose-600 font-medium">4 Houses</span>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={() => onNavigate('student-info')}
              className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>View Student Info</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Card 5: School Info */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-sky-300 hover:shadow-md transition-all flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold text-sky-800 bg-sky-50 px-2.5 py-1 rounded-md font-mono">
                Est. 2004
              </span>
            </div>

            <h2 className="text-lg font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
              School Info
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Learn about VIBGYOR’s founding heritage, founder Rustom Kerawalla, leadership, curriculum boards, and 40+ schools across India.
            </p>

            <div className="mt-4 p-3 bg-sky-50/50 rounded-xl border border-sky-100/70 space-y-1 text-xs">
              <div className="flex items-center justify-between font-semibold text-sky-900">
                <span>Principal</span>
                <span className="text-sky-800">Veena Gaur</span>
              </div>
              <div className="flex items-center justify-between font-semibold text-sky-900">
                <span>Coordinator</span>
                <span className="text-sky-800">Jayanti Bhatia</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="text-slate-500">CISCE, CBSE, CAIE, A-levels</span>
              <span className="text-sky-600 font-medium">40+ Schools</span>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={() => onNavigate('school-info')}
              className="w-full py-2.5 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>View School Info</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Card 7: Other Services */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-teal-300 hover:shadow-md transition-all flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <Link2 className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-md font-mono">
                3 Links
              </span>
            </div>

            <h2 className="text-lg font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
              Other Services
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Quickly access external school &amp; student portals including HubbleOrion Parent Portal, StudentKare Login, and OSEHub.
            </p>

            <div className="mt-4 p-3 bg-teal-50/50 rounded-xl border border-teal-100/70 space-y-1 text-xs">
              <div className="flex items-center justify-between font-semibold text-teal-900">
                <span>StudentKare</span>
                <span className="text-teal-800">Login Portal</span>
              </div>
              <div className="flex items-center justify-between font-semibold text-teal-900">
                <span>HubbleOrion &amp; OSEHub</span>
                <span className="text-teal-800">Direct Links</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="text-slate-500">Opens in new browser tab</span>
              <span className="text-teal-600 font-medium">Copy &amp; Open</span>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={() => onNavigate('other-services')}
              className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>Open Other Services</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Card 8: Group Photo */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-fuchsia-300 hover:shadow-md transition-all flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-fuchsia-50 text-fuchsia-600 flex items-center justify-center">
                <Camera className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold text-fuchsia-800 bg-fuchsia-50 px-2.5 py-1 rounded-md font-mono">
                7 Photos
              </span>
            </div>

            <h2 className="text-lg font-bold text-slate-900 group-hover:text-fuchsia-700 transition-colors">
              Group Photo
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Browse all 7 Class 6A classroom group photos with Upanita and classmates, zoom in, or download copies.
            </p>

            <div className="mt-4 rounded-xl overflow-hidden border border-fuchsia-100 aspect-[16/9] bg-slate-100">
              <img
                src={`${import.meta.env.BASE_URL || '/'}assets/aistudio/WhatsApp_Image_2026-12-02_at_14.06.48_8676a14c.jpeg`}
                alt="Class 6A Group Photo Preview"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="text-slate-500">Class 6A Memories</span>
              <span className="text-fuchsia-600 font-medium">View &amp; Download</span>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={() => onNavigate('group-photos')}
              className="w-full py-2.5 px-4 bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>View Group Photos</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
