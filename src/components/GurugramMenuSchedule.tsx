import React, { useState, useEffect } from 'react';
import { 
  GURUGRAM_MENU_WEEKS, 
  DayOfWeek, 
  getActiveMenuDateInfo,
  WeekMenuSchedule
} from '../data/gurugramCanteenMenu';
import { useLiveDate } from '../utils/dateUtils';
import { 
  Calendar, 
  Sun, 
  Utensils, 
  Sparkles, 
  Coffee, 
  Search, 
  CheckCircle2, 
  FileText, 
  Table, 
  LayoutGrid, 
  ChevronRight,
  ShieldCheck,
  PlusCircle,
  Apple,
  RefreshCw
} from 'lucide-react';

interface GurugramMenuScheduleProps {
  className?: string;
}

export const GurugramMenuSchedule: React.FC<GurugramMenuScheduleProps> = ({
  className = '',
}) => {
  const { todayStr, todayDisplay } = useLiveDate();
  const currentAcademic = getActiveMenuDateInfo();
  const [selectedWeek, setSelectedWeek] = useState<number>(currentAcademic.week);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek | 'all'>(currentAcademic.isWeekend ? 'Monday' : currentAcademic.day);
  const [viewStyle, setViewStyle] = useState<'cards' | 'table'>('table');
  const [searchQuery, setSearchQuery] = useState('');

  // Auto-sync whenever today's date rolls over
  useEffect(() => {
    const updated = getActiveMenuDateInfo();
    setSelectedWeek(updated.week);
    if (!updated.isWeekend) {
      setSelectedDay(updated.day);
    }
  }, [todayStr]);

  const activeWeekData: WeekMenuSchedule = 
    GURUGRAM_MENU_WEEKS.find(w => w.week === selectedWeek) || GURUGRAM_MENU_WEEKS[0];

  const daysList: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  // Filter days based on selection or search query
  const matchingDays = daysList.filter(day => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const sched = activeWeekData.days[day];
      const matchMorning = sched.morningSnack.toLowerCase().includes(q);
      const matchLunch = 
        sched.lunch.vegetable.toLowerCase().includes(q) ||
        sched.lunch.dal.toLowerCase().includes(q) ||
        sched.lunch.rice.toLowerCase().includes(q) ||
        sched.lunch.dessert.toLowerCase().includes(q) ||
        sched.lunch.saladRaita.toLowerCase().includes(q) ||
        sched.lunch.chapati.toLowerCase().includes(q);
      const matchEvening = 
        sched.eveningSnack.toLowerCase().includes(q) ||
        sched.eveningBeverage.toLowerCase().includes(q);
      return matchMorning || matchLunch || matchEvening;
    }
    if (selectedDay === 'all') return true;
    return day === selectedDay;
  });

  return (
    <div className={`space-y-6 ${className}`}>

      {/* Official Header Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 rounded-2xl p-6 sm:p-7 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold backdrop-blur-sm mb-2">
              <FileText className="w-3.5 h-3.5" />
              <span>GURUGRAM MENU AY 2026-27 · PAGE 87</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Official Campus Catering Schedule
            </h2>
            <p className="text-sm text-amber-100 mt-1 max-w-2xl">
              Authentic 5-Week Rotation Menu for Pre Primary, Primary, Secondary & Kids Club. Complete balanced vegetarian meals prepared fresh on campus daily.
            </p>
          </div>

          <div className="bg-white/15 backdrop-blur-md rounded-xl p-3 sm:p-4 border border-white/20 text-xs shrink-0 space-y-1">
            <div className="flex items-center gap-2 font-bold text-amber-200">
              <Calendar className="w-4 h-4" />
              <span>Live Today: {todayDisplay}</span>
            </div>
            <div className="text-white font-medium flex items-center gap-1.5">
              <span>Week {currentAcademic.week} · {currentAcademic.day} {currentAcademic.isWeekend ? '(Weekend Preview)' : 'Today'}</span>
              <span className="inline-flex items-center gap-1 text-[10px] text-amber-300 bg-amber-950/60 border border-amber-400/40 px-1.5 py-0.5 rounded font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </div>
            <div className="text-amber-100 text-[11px]">
              Daily campus rotation · Updates automatically
            </div>
          </div>
        </div>
      </div>

      {/* Controls & Week Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
        {/* Cycle Weeks 1 - 5 Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
              Cycle Week:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5].map((wk) => (
                <button
                  key={wk}
                  onClick={() => setSelectedWeek(wk)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedWeek === wk
                      ? 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-600/30'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Week {wk}
                  {wk === currentAcademic.week && (
                    <span className="ml-1.5 text-[10px] bg-amber-500/80 text-white px-1.5 py-0.2 rounded font-normal">
                      Current
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
            <button
              onClick={() => setViewStyle('cards')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewStyle === 'cards'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards View</span>
            </button>
            <button
              onClick={() => setViewStyle('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewStyle === 'table'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>Table Matrix (Page 87)</span>
            </button>
          </div>
        </div>

        {/* Day Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Day selection pills */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => { setSelectedDay('all'); setSearchQuery(''); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedDay === 'all' && !searchQuery
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All 5 Days
            </button>
            {daysList.map(d => (
              <button
                key={d}
                onClick={() => { setSelectedDay(d); setSearchQuery(''); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  selectedDay === d && !searchQuery
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>{d}</span>
                {d === currentAcademic.day && (
                  <span className={`w-1.5 h-1.5 rounded-full ${selectedDay === d ? 'bg-white' : 'bg-amber-500'}`} />
                )}
              </button>
            ))}
          </div>

          {/* Search box */}
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes (e.g. Paneer, Dosa, Halwa)..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* VIEW 1: DETAILED DAY-BY-DAY CARDS */}
      {viewStyle === 'cards' && (
        <div className="space-y-6">
          {matchingDays.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500">
              <Search className="w-8 h-8 mx-auto text-slate-400 mb-2" />
              <p className="text-sm font-semibold">No menu dishes found matching "{searchQuery}"</p>
              <button
                onClick={() => setSearchQuery('')}
                className="mt-2 text-xs text-amber-600 font-bold hover:underline"
              >
                Clear search filter
              </button>
            </div>
          ) : (
            matchingDays.map(dayKey => {
              const schedule = activeWeekData.days[dayKey];
              const isToday = dayKey === currentAcademic.day && selectedWeek === currentAcademic.week;

              return (
                <div
                  key={dayKey}
                  className={`bg-white border rounded-2xl shadow-sm overflow-hidden transition-all ${
                    isToday ? 'border-amber-400 ring-2 ring-amber-300/40' : 'border-slate-200'
                  }`}
                >
                  {/* Card Day Header */}
                  <div className={`p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-b ${
                    isToday ? 'bg-amber-50 border-amber-200' : 'bg-slate-50/80 border-slate-200'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                        isToday ? 'bg-amber-600 text-white' : 'bg-slate-800 text-white'
                      }`}>
                        {dayKey.substring(0, 3)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                            {dayKey} Menu
                          </h3>
                          {isToday && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white uppercase tracking-wider">
                              Today's Menu
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          Cycle Week {selectedWeek} · Pre Primary, Primary, Secondary & Kids Club
                        </p>
                      </div>
                    </div>

                    <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-900 text-xs font-bold rounded-xl border border-amber-300">
                      <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                      <span>3-Meal Full Day Schedule</span>
                    </span>
                  </div>

                  {/* 3 Meal Sections Grid */}
                  <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* SECTION 1: Morning Snacks (3 cols) */}
                    <div className="lg:col-span-3 bg-amber-50/50 border border-amber-100 rounded-xl p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-amber-800 font-bold text-xs uppercase tracking-wider mb-2">
                          <Sun className="w-4 h-4 text-amber-600" />
                          <span>Morning Snacks</span>
                        </div>
                        <span className="text-[11px] font-medium text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded">
                          Pre Primary, Primary & Secondary
                        </span>
                        
                        <div className="mt-3 p-3 bg-white rounded-lg border border-amber-200/70 shadow-2xs">
                          <div className="font-bold text-slate-900 text-sm leading-snug">
                            {schedule.morningSnack}
                          </div>
                          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>100% Vegetarian · Freshly Made</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 text-center py-1.5 px-2 bg-amber-100/70 text-amber-800 text-[11px] font-medium rounded-lg">
                        Served during 10:00 AM Break
                      </div>
                    </div>

                    {/* SECTION 2: Lunch Thali (6 cols) */}
                    <div className="lg:col-span-6 bg-slate-50/80 border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2 text-slate-900 font-bold text-xs uppercase tracking-wider">
                            <Utensils className="w-4 h-4 text-emerald-600" />
                            <span>Primary & Secondary Lunch (Full Thali)</span>
                          </div>
                          <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            Complete Thali
                          </span>
                        </div>

                        {/* Thali Courses Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-3">
                          {/* Salad / Raita */}
                          <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 block">
                              🥗 Salad / Raita
                            </span>
                            <span className="text-xs font-semibold text-slate-900 block mt-0.5">
                              {schedule.lunch.saladRaita}
                            </span>
                          </div>

                          {/* Vegetable Main */}
                          <div className="bg-white p-2.5 rounded-lg border border-emerald-200 shadow-2xs ring-1 ring-emerald-500/10">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                              🥘 Vegetable Main
                            </span>
                            <span className="text-xs font-bold text-slate-900 block mt-0.5">
                              {schedule.lunch.vegetable}
                            </span>
                          </div>

                          {/* Dal / Curry */}
                          <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 block">
                              🥣 Dal / Curry
                            </span>
                            <span className="text-xs font-semibold text-slate-900 block mt-0.5">
                              {schedule.lunch.dal === 'NA' ? 'Special Gravy Included' : schedule.lunch.dal}
                            </span>
                          </div>

                          {/* Rice Item */}
                          <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 block">
                              🍚 Rice
                            </span>
                            <span className="text-xs font-semibold text-slate-900 block mt-0.5">
                              {schedule.lunch.rice}
                            </span>
                          </div>

                          {/* Chapati / Bread */}
                          <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600 block">
                              🫓 Bread / Sides
                            </span>
                            <span className="text-xs font-semibold text-slate-900 block mt-0.5">
                              {schedule.lunch.chapati}
                            </span>
                          </div>

                          {/* Dessert */}
                          <div className="bg-white p-2.5 rounded-lg border border-pink-200 shadow-2xs bg-pink-50/20">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-pink-600 block">
                              🍨 Dessert
                            </span>
                            <span className="text-xs font-bold text-pink-950 block mt-0.5">
                              {schedule.lunch.dessert}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200/60">
                        <span>Includes salad, cooked vegetable, rice, dal, fresh roti, and dessert</span>
                        <span className="font-mono font-bold text-slate-700">~520 kcal</span>
                      </div>
                    </div>

                    {/* SECTION 3: Kids Club Evening (3 cols) */}
                    <div className="lg:col-span-3 bg-purple-50/50 border border-purple-100 rounded-xl p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-purple-800 font-bold text-xs uppercase tracking-wider mb-2">
                          <Coffee className="w-4 h-4 text-purple-600" />
                          <span>Kids Club (Evening)</span>
                        </div>
                        <span className="text-[11px] font-medium text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded">
                          Afternoon Refreshments
                        </span>

                        <div className="space-y-2 mt-3">
                          <div className="p-2.5 bg-white rounded-lg border border-purple-200/70 shadow-2xs">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 block">
                              🥪 Evening Snack
                            </span>
                            <span className="text-xs font-bold text-slate-900 block mt-0.5">
                              {schedule.eveningSnack}
                            </span>
                          </div>

                          <div className="p-2.5 bg-white rounded-lg border border-purple-200/70 shadow-2xs">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 block">
                              🥤 Evening Beverage
                            </span>
                            <span className="text-xs font-bold text-slate-900 block mt-0.5">
                              {schedule.eveningBeverage}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 text-center py-1.5 px-2 bg-purple-100/70 text-purple-800 text-[11px] font-medium rounded-lg">
                        Served during 03:30 PM Kids Club
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* VIEW 2: OFFICIAL TIMETABLE MATRIX (PAGE 87 MATCH) */}
      {viewStyle === 'table' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 bg-amber-500 text-white flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base sm:text-lg tracking-wide uppercase">
                GURUGRAM MENU AY 2026-27 · CYCLE WEEK {selectedWeek}
              </h3>
              <p className="text-xs text-amber-100">
                Official Campus Dining Table (Transcribed from Page 87)
              </p>
            </div>
            <span className="text-xs font-mono font-bold bg-amber-600 px-3 py-1 rounded-lg">
              Page 87
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <th className="p-3 border-r border-slate-200 w-32">Section</th>
                  <th className="p-3 border-r border-slate-200 w-24">Meal Time</th>
                  <th className="p-3 border-r border-slate-200 w-28">Type / Item</th>
                  <th className="p-3 border-r border-slate-200 w-16 text-center">Week</th>
                  <th className="p-3 border-r border-slate-200">Monday</th>
                  <th className="p-3 border-r border-slate-200">Tuesday</th>
                  <th className="p-3 border-r border-slate-200">Wednesday</th>
                  <th className="p-3 border-r border-slate-200">Thursday</th>
                  <th className="p-3">Friday</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {/* SECTION 1: Pre Primary, Primary & Secondary Snacks */}
                <tr className="bg-amber-50/40 hover:bg-amber-50/70 transition-colors">
                  <td className="p-3 font-semibold text-slate-800 border-r border-slate-200" rowSpan={1}>
                    Pre Primary, Primary & Secondary Snacks
                  </td>
                  <td className="p-3 text-slate-600 border-r border-slate-200">Morning</td>
                  <td className="p-3 font-medium text-slate-700 border-r border-slate-200">Snacks</td>
                  <td className="p-3 text-center font-mono font-bold text-amber-800 border-r border-slate-200">
                    {selectedWeek}
                  </td>
                  <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                    {activeWeekData.days.Monday.morningSnack}
                  </td>
                  <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                    {activeWeekData.days.Tuesday.morningSnack}
                  </td>
                  <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                    {activeWeekData.days.Wednesday.morningSnack}
                  </td>
                  <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                    {activeWeekData.days.Thursday.morningSnack}
                  </td>
                  <td className="p-3 font-medium text-slate-900">
                    {activeWeekData.days.Friday.morningSnack}
                  </td>
                </tr>

                {/* SECTION 2: Primary & Secondary Lunch (6 rows) */}
                {[
                  { key: 'saladRaita', label: 'Salad / Raita' },
                  { key: 'vegetable', label: 'Vegetable' },
                  { key: 'rice', label: 'Rice' },
                  { key: 'dal', label: 'Dal' },
                  { key: 'chapati', label: 'Chapati' },
                  { key: 'dessert', label: 'Dessert' },
                ].map((item, idx) => (
                  <tr key={item.key} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                    {idx === 0 && (
                      <td
                        className="p-3 font-bold text-emerald-900 border-r border-slate-200 bg-emerald-50/30 align-top"
                        rowSpan={6}
                      >
                        Primary & Secondary Lunch
                      </td>
                    )}
                    <td className="p-3 text-slate-600 border-r border-slate-200">Lunch</td>
                    <td className="p-3 font-semibold text-slate-700 border-r border-slate-200">
                      {item.label}
                    </td>
                    <td className="p-3 text-center font-mono font-bold text-slate-600 border-r border-slate-200">
                      {selectedWeek}
                    </td>
                    <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                      {(activeWeekData.days.Monday.lunch as any)[item.key]}
                    </td>
                    <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                      {(activeWeekData.days.Tuesday.lunch as any)[item.key]}
                    </td>
                    <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                      {(activeWeekData.days.Wednesday.lunch as any)[item.key]}
                    </td>
                    <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                      {(activeWeekData.days.Thursday.lunch as any)[item.key]}
                    </td>
                    <td className="p-3 font-medium text-slate-900">
                      {(activeWeekData.days.Friday.lunch as any)[item.key]}
                    </td>
                  </tr>
                ))}

                {/* SECTION 3: Kids Club (Evening Snacks & Beverages) */}
                <tr className="bg-purple-50/30">
                  <td className="p-3 font-bold text-purple-900 border-r border-slate-200 align-top" rowSpan={2}>
                    Kids Club
                  </td>
                  <td className="p-3 text-slate-600 border-r border-slate-200">Evening</td>
                  <td className="p-3 font-semibold text-slate-700 border-r border-slate-200">Snacks</td>
                  <td className="p-3 text-center font-mono font-bold text-purple-700 border-r border-slate-200">
                    {selectedWeek}
                  </td>
                  <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                    {activeWeekData.days.Monday.eveningSnack}
                  </td>
                  <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                    {activeWeekData.days.Tuesday.eveningSnack}
                  </td>
                  <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                    {activeWeekData.days.Wednesday.eveningSnack}
                  </td>
                  <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                    {activeWeekData.days.Thursday.eveningSnack}
                  </td>
                  <td className="p-3 font-medium text-slate-900">
                    {activeWeekData.days.Friday.eveningSnack}
                  </td>
                </tr>

                <tr className="bg-purple-50/20">
                  <td className="p-3 text-slate-600 border-r border-slate-200">Evening</td>
                  <td className="p-3 font-semibold text-slate-700 border-r border-slate-200">Beverage</td>
                  <td className="p-3 text-center font-mono font-bold text-teal-700 border-r border-slate-200">
                    {selectedWeek}
                  </td>
                  <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                    {activeWeekData.days.Monday.eveningBeverage}
                  </td>
                  <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                    {activeWeekData.days.Tuesday.eveningBeverage}
                  </td>
                  <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                    {activeWeekData.days.Wednesday.eveningBeverage}
                  </td>
                  <td className="p-3 font-medium text-slate-900 border-r border-slate-200">
                    {activeWeekData.days.Thursday.eveningBeverage}
                  </td>
                  <td className="p-3 font-medium text-slate-900">
                    {activeWeekData.days.Friday.eveningBeverage}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
