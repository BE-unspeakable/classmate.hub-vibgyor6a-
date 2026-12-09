import React, { useState, useEffect } from 'react';
import { HolidayItem } from '../types';
import { useLiveDate, formatDisplayDate } from '../utils/dateUtils';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Edit3, 
  Trash2, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp, 
  X,
  Info,
  CalendarCheck2,
  CalendarX2,
  Sparkles,
  RefreshCw
} from 'lucide-react';

interface HolidayCalendarProps {
  holidays: HolidayItem[];
  onAddHoliday: (holiday: Omit<HolidayItem, 'id'>) => void;
  onUpdateHoliday: (holiday: HolidayItem) => void;
  onDeleteHoliday: (id: string) => void;
}

export const HolidayCalendar: React.FC<HolidayCalendarProps> = ({
  holidays,
  onAddHoliday,
  onUpdateHoliday,
  onDeleteHoliday,
}) => {
  // Live auto-updating date everyday
  const { todayStr, tomorrowStr, todayDisplay, tomorrowDisplay } = useLiveDate();

  // Filters & Pagination
  const [filterType, setFilterType] = useState<'upcoming' | 'past' | 'all'>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<HolidayItem | null>(null);


  // Form states
  const [title, setTitle] = useState('');
  const [holidayType, setHolidayType] = useState('STATE HOLIDAY');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startDayName, setStartDayName] = useState('Monday');
  const [endDayName, setEndDayName] = useState('Monday');
  const [durationDays, setDurationDays] = useState(1);
  const [category, setCategory] = useState<'public' | 'break' | 'festival' | 'exam_prep' | 'state' | 'national' | 'city'>('state');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  // Generate all Saturdays and Sundays as official school weekend holidays
  const allCombinedHolidays = React.useMemo(() => {
    const weekendHolidays: HolidayItem[] = [];
    const curYear = new Date().getFullYear();
    const start = new Date(Math.min(curYear, 2026) - 1, 0, 1);
    const end = new Date(Math.max(curYear, 2027) + 2, 11, 31);
    const cur = new Date(start);

    while (cur <= end) {
      const day = cur.getDay();
      if (day === 6 || day === 0) {
        const yyyy = cur.getFullYear();
        const mm = String(cur.getMonth() + 1).padStart(2, '0');
        const dd = String(cur.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;
        const isSat = day === 6;

        weekendHolidays.push({
          id: `wknd_${isSat ? 'sat' : 'sun'}_${dateStr}`,
          title: isSat ? 'Saturday Weekend Holiday' : 'Sunday Weekend Holiday',
          startDate: dateStr,
          endDate: dateStr,
          startDayName: isSat ? 'Saturday' : 'Sunday',
          endDayName: isSat ? 'Saturday' : 'Sunday',
          durationDays: 1,
          category: 'public',
          holidayType: 'WEEKEND HOLIDAY',
          description: isSat 
            ? 'Official weekly Saturday school holiday. Campus & classes closed.' 
            : 'Official weekly Sunday school holiday. Campus & classes closed.',
          isConfirmed: true,
        });
      }
      cur.setDate(cur.getDate() + 1);
    }

    const existingDates = new Set(holidays.map(h => h.startDate));
    const newWeekends = weekendHolidays.filter(w => !existingDates.has(w.startDate));
    return [...holidays, ...newWeekends];
  }, [holidays]);

  // Helper to format days calculation
  const getDaysDiff = (dateStr: string) => {
    const target = new Date(dateStr).getTime();
    const current = new Date(todayStr).getTime();
    return Math.ceil((target - current) / (1000 * 60 * 60 * 24));
  };

  // Check: Is today a holiday? (Includes Saturdays, Sundays, and festivals)
  const holidayToday = allCombinedHolidays.find(h => h.startDate <= todayStr && h.endDate >= todayStr);

  // Check: Is tomorrow a holiday? (Includes Saturdays, Sundays, and festivals)
  const holidayTomorrow = allCombinedHolidays.find(h => h.startDate <= tomorrowStr && h.endDate >= tomorrowStr);

  // Nearest upcoming holiday
  const upcomingHolidays = allCombinedHolidays
    .filter(h => h.startDate >= todayStr)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const nextHoliday = upcomingHolidays[0];

  // Request browser notification permission

  // Filter and Search logic
  const filteredAndSortedHolidays = allCombinedHolidays.filter(h => {
    const daysDiff = getDaysDiff(h.startDate);
    const isPast = daysDiff < 0;
    const isUpcoming = daysDiff >= 0;

    // Filter by type
    if (filterType === 'upcoming' && !isUpcoming) return false;
    if (filterType === 'past' && !isPast) return false;

    // Search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchTitle = h.title.toLowerCase().includes(query);
      const matchType = (h.holidayType || '').toLowerCase().includes(query);
      const matchCategory = h.category.toLowerCase().includes(query);
      const matchDate = h.startDate.includes(query) || h.endDate.includes(query);
      const matchDay = (h.startDayName || '').toLowerCase().includes(query);
      return matchTitle || matchType || matchCategory || matchDate || matchDay;
    }

    return true;
  }).sort((a, b) => {
    if (filterType === 'past') {
      // For past holidays, sort nearest past first (descending by date)
      return b.startDate.localeCompare(a.startDate);
    }
    // For upcoming or all, sort ascending
    return a.startDate.localeCompare(b.startDate);
  });

  const displayedHolidays = filteredAndSortedHolidays.slice(0, visibleCount);
  const hasMore = filteredAndSortedHolidays.length > visibleCount;

  // Format date helper: 2026-10-19 -> 19-Oct-26
  const formatDisplayDate = (isoDate: string) => {
    try {
      const parts = isoDate.split('-');
      if (parts.length !== 3) return isoDate;
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthIdx = parseInt(parts[1], 10) - 1;
      const yearShort = parts[0].slice(2);
      return `${parts[2]}-${months[monthIdx]}-${yearShort}`;
    } catch {
      return isoDate;
    }
  };

  // Form Handlers
  const handleOpenAdd = () => {
    setEditingHoliday(null);
    setTitle('');
    setHolidayType('STATE HOLIDAY');
    setStartDate('2026-10-25');
    setEndDate('2026-10-25');
    setStartDayName('Sunday');
    setEndDayName('Sunday');
    setDurationDays(1);
    setCategory('state');
    setDescription('');
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (h: HolidayItem) => {
    setEditingHoliday(h);
    setTitle(h.title);
    setHolidayType(h.holidayType || 'STATE HOLIDAY');
    setStartDate(h.startDate);
    setEndDate(h.endDate);
    setStartDayName(h.startDayName || 'Monday');
    setEndDayName(h.endDayName || 'Monday');
    setDurationDays(h.durationDays);
    setCategory(h.category || 'state');
    setDescription(h.description);
    setFormError('');
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startDate) {
      setFormError('Please enter holiday title and starting date.');
      return;
    }

    const calculatedDays = Math.max(1, durationDays);

    if (editingHoliday) {
      onUpdateHoliday({
        ...editingHoliday,
        title: title.trim().toUpperCase(),
        holidayType,
        startDate,
        endDate: endDate || startDate,
        startDayName,
        endDayName: endDayName || startDayName,
        durationDays: calculatedDays,
        category,
        description: description.trim(),
      });
    } else {
      onAddHoliday({
        title: title.trim().toUpperCase(),
        holidayType,
        startDate,
        endDate: endDate || startDate,
        startDayName,
        endDayName: endDayName || startDayName,
        durationDays: calculatedDays,
        category,
        description: description.trim(),
        isConfirmed: true,
      });
    }

    setShowModal(false);
  };

  return (
    <div className="space-y-6 pb-12">

      {/* DUAL STATUS CARDS: Is it Holiday Today? & Is it Holiday Tomorrow? */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Status Card 1: Today */}
        <div className={`p-5 rounded-2xl border transition-all ${
          holidayToday 
            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-950 ring-2 ring-emerald-400' 
            : 'bg-white border-slate-200 text-slate-800 shadow-sm'
        }`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                holidayToday ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {holidayToday ? <CalendarCheck2 className="w-5 h-5" /> : <CalendarX2 className="w-5 h-5" />}
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <span>Today's Status · {todayDisplay}</span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded font-mono lowercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    live
                  </span>
                </span>
                <h2 className="text-lg font-bold leading-tight">
                  {holidayToday ? (
                    <span className="text-emerald-700">🎉 Today is a Holiday!</span>
                  ) : (
                    <span className="text-slate-900">📖 No Holiday Today</span>
                  )}
                </h2>
              </div>
            </div>

            <span className={`px-2.5 py-1 text-xs font-semibold rounded-lg font-mono ${
              holidayToday 
                ? 'bg-emerald-600 text-white' 
                : 'bg-slate-100 text-slate-600'
            }`}>
              {holidayToday ? 'OFFICIAL HOLIDAY' : 'REGULAR DAY'}
            </span>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
            {holidayToday ? (
              <p>
                <strong>{holidayToday.title}</strong> ({holidayToday.holidayType}). School is closed today!
              </p>
            ) : (
              <p>
                Regular school schedule / study day. No official public holiday scheduled for today.
              </p>
            )}
          </div>
        </div>

        {/* Status Card 2: Tomorrow */}
        <div className={`p-5 rounded-2xl border transition-all ${
          holidayTomorrow 
            ? 'bg-amber-500/10 border-amber-500 text-amber-950 ring-2 ring-amber-400' 
            : 'bg-white border-slate-200 text-slate-800 shadow-sm'
        }`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                holidayTomorrow ? 'bg-amber-600 text-white' : 'bg-indigo-50 text-indigo-600'
              }`}>
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <span>Tomorrow's Status · {tomorrowDisplay}</span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.2 rounded font-mono lowercase">
                    upcoming
                  </span>
                </span>
                <h2 className="text-lg font-bold leading-tight">
                  {holidayTomorrow ? (
                    <span className="text-amber-700">🎉 Tomorrow is a Holiday!</span>
                  ) : (
                    <span className="text-slate-900">⏰ No Holiday Tomorrow</span>
                  )}
                </h2>
              </div>
            </div>

            <span className={`px-2.5 py-1 text-xs font-semibold rounded-lg font-mono ${
              holidayTomorrow 
                ? 'bg-amber-600 text-white' 
                : 'bg-indigo-50 text-indigo-700'
            }`}>
              {holidayTomorrow ? 'HOLIDAY TOMORROW' : 'REGULAR TOMORROW'}
            </span>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 flex items-center justify-between">
            <div>
              {holidayTomorrow ? (
                <p>
                  <strong>{holidayTomorrow.title}</strong>! School will be closed tomorrow.
                </p>
              ) : (
                <p>
                  Next school holiday is <strong className="text-slate-900">{nextHoliday?.title}</strong> in <strong className="font-mono text-indigo-600">{getDaysDiff(nextHoliday?.startDate || '')} days</strong> ({nextHoliday?.startDate}).
                </p>
              )}
            </div>
          </div>
        </div>
      </div>


      {/* SEARCH & FILTERS BAR */}
      <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* 3 Main Filter Tabs: Upcoming, Past, All */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              onClick={() => {
                setFilterType('upcoming');
                setVisibleCount(10);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                filterType === 'upcoming'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Upcoming Holidays ({allCombinedHolidays.filter(h => getDaysDiff(h.startDate) >= 0).length})
            </button>
            <button
              onClick={() => {
                setFilterType('past');
                setVisibleCount(10);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                filterType === 'past'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Past Holidays ({allCombinedHolidays.filter(h => getDaysDiff(h.startDate) < 0).length})
            </button>
            <button
              onClick={() => {
                setFilterType('all');
                setVisibleCount(10);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                filterType === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Holidays ({allCombinedHolidays.length})
            </button>
          </div>

          {/* Add Custom Holiday button */}
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Holiday</span>
          </button>
        </div>

        {/* Live Search Input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(10);
            }}
            placeholder="Search by holiday name (e.g. Diwali, Holi, Good Friday), type, or month..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* HOLIDAYS TABLE (Displays nearest 10 with "Show More" option) */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-slate-900 text-sm">
              {filterType === 'upcoming' ? 'Nearest Upcoming Holidays' : filterType === 'past' ? 'Recent Past Holidays' : 'All School Holidays'}
            </span>
            <span className="text-slate-500 ml-2">
              Showing {displayedHolidays.length} of {filteredAndSortedHolidays.length} entries
            </span>
          </div>

          <span className="text-[11px] text-slate-400 font-mono">
            Session 2026–2027
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                <th className="py-3 px-4">Holiday Type</th>
                <th className="py-3 px-4">Holiday Name</th>
                <th className="py-3 px-4">From Date</th>
                <th className="py-3 px-4">From Day</th>
                <th className="py-3 px-4">To Date</th>
                <th className="py-3 px-4">To Day</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Days Left / Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {displayedHolidays.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No holidays match your search and filter criteria.
                  </td>
                </tr>
              ) : (
                displayedHolidays.map((holiday) => {
                  const daysDiff = getDaysDiff(holiday.startDate);
                  const isPast = daysDiff < 0;
                  const isToday = daysDiff === 0;

                  return (
                    <tr 
                      key={holiday.id} 
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isToday ? 'bg-emerald-50/60 font-semibold' : ''
                      }`}
                    >
                      {/* Holiday Type */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono tracking-wider ${
                          holiday.holidayType === 'WEEKEND HOLIDAY'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : holiday.holidayType === 'NATIONAL HOLIDAY'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : holiday.holidayType === 'CITY HOLIDAY'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        }`}>
                          {holiday.holidayType || 'STATE HOLIDAY'}
                        </span>
                      </td>

                      {/* Holiday Name */}
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                        {holiday.title}
                      </td>

                      {/* From Date */}
                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap tabular-nums">
                        {formatDisplayDate(holiday.startDate)}
                      </td>

                      {/* From Day */}
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {holiday.startDayName || 'Weekday'}
                      </td>

                      {/* To Date */}
                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap tabular-nums">
                        {formatDisplayDate(holiday.endDate)}
                      </td>

                      {/* To Day */}
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {holiday.endDayName || holiday.startDayName || 'Weekday'}
                      </td>

                      {/* Duration */}
                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap tabular-nums">
                        {holiday.durationDays} {holiday.durationDays === 1 ? 'Day' : 'Days'}
                      </td>

                      {/* Days Left / Status */}
                      <td className="py-3 px-4 whitespace-nowrap font-mono">
                        {isToday ? (
                          <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded font-bold">
                            Today!
                          </span>
                        ) : isPast ? (
                          <span className="text-slate-400">
                            Past ({Math.abs(daysDiff)} {Math.abs(daysDiff) === 1 ? 'day' : 'days'} ago)
                          </span>
                        ) : (
                          <span className="text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded font-semibold tabular-nums">
                            in {daysDiff} {daysDiff === 1 ? 'day' : 'days'}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEdit(holiday)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Edit holiday"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Remove "${holiday.title}" from holiday list?`)) {
                                onDeleteHoliday(holiday.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Delete holiday"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* SHOW MORE / SHOW LESS BUTTONS */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs">
          <span className="text-slate-500">
            Showing {displayedHolidays.length} of {filteredAndSortedHolidays.length} holidays
          </span>

          <div className="flex items-center gap-2">
            {hasMore && (
              <button
                onClick={() => setVisibleCount(prev => prev + 10)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
              >
                <span>Show More ({filteredAndSortedHolidays.length - visibleCount} remaining)</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            )}

            {visibleCount > 10 && (
              <button
                onClick={() => setVisibleCount(10)}
                className="px-3 py-2 bg-white hover:bg-slate-200 border border-slate-300 text-slate-700 font-semibold rounded-xl transition-colors flex items-center gap-1"
              >
                <span>Show First 10</span>
                <ChevronUp className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Holiday Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 md:p-6 bg-slate-950/70 backdrop-blur-sm animate-fade-in overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-[calc(100vw-1.25rem)] sm:max-w-lg max-h-[92dvh] flex flex-col overflow-hidden my-auto">
            <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingHoliday ? 'Edit School Holiday' : 'Add New School Holiday'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-4 text-xs">
              {formError && (
                <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded border border-rose-200">
                  {formError}
                </p>
              )}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Holiday Name *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. DIWALI or GOOD FRIDAY"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 uppercase font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Holiday Type
                  </label>
                  <select
                    value={holidayType}
                    onChange={(e) => setHolidayType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="STATE HOLIDAY">STATE HOLIDAY</option>
                    <option value="NATIONAL HOLIDAY">NATIONAL HOLIDAY</option>
                    <option value="CITY HOLIDAY">CITY HOLIDAY</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={durationDays}
                    onChange={(e) => setDurationDays(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    From Date (YYYY-MM-DD) *
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    From Day Name
                  </label>
                  <select
                    value={startDayName}
                    onChange={(e) => setStartDayName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    To Date (YYYY-MM-DD)
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    To Day Name
                  </label>
                  <select
                    value={endDayName}
                    onChange={(e) => setEndDayName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Description / Remarks
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  placeholder="Notes about school closure, festival celebration, etc."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-2 font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-sm"
                >
                  {editingHoliday ? 'Save Changes' : 'Add Holiday'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
