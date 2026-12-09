import React, { useState, useMemo } from 'react';
import {
  Clock,
  CalendarDays,
  Search,
  X,
  UserCheck,
  GraduationCap,
  Sparkles,
  LayoutGrid,
  List
} from 'lucide-react';
import { getCanteenDateInfoForDate, useLiveDate } from '../utils/dateUtils';

type Weekday = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

const WEEKDAYS: Weekday[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const SHORT_DAY_LABELS: Record<Weekday, string> = {
  Monday: 'Mon',
  Tuesday: 'Tue',
  Wednesday: 'Wed',
  Thursday: 'Thu',
  Friday: 'Fri',
};

interface TimetablePeriodRow {
  id: string;
  periodNumber: number;
  subjects: Record<Weekday, string>;
}

const CLASS_TEACHER = 'Ms Samiksha Dudeja';

const TIMETABLE_ROWS: TimetablePeriodRow[] = [
  {
    id: 'p1',
    periodNumber: 1,
    subjects: {
      Monday: 'Art',
      Tuesday: 'Maths',
      Wednesday: 'Geo',
      Thursday: 'Skill',
      Friday: 'Science',
    },
  },
  {
    id: 'p2',
    periodNumber: 2,
    subjects: {
      Monday: 'Art',
      Tuesday: 'Maths',
      Wednesday: 'Science',
      Thursday: 'Skill',
      Friday: 'Science',
    },
  },
  {
    id: 'p3',
    periodNumber: 3,
    subjects: {
      Monday: 'Maths',
      Tuesday: 'SPA',
      Wednesday: 'SPA',
      Thursday: 'Maths',
      Friday: 'Comp',
    },
  },
  {
    id: 'p4',
    periodNumber: 4,
    subjects: {
      Monday: 'His | Civics',
      Tuesday: 'SPA',
      Wednesday: 'SPA',
      Thursday: 'Eng.Lang',
      Friday: 'Maths',
    },
  },
  {
    id: 'p5',
    periodNumber: 5,
    subjects: {
      Monday: 'Science',
      Tuesday: 'Robotics',
      Wednesday: 'His | Civics',
      Thursday: 'Sanskrit',
      Friday: 'SPA',
    },
  },
  {
    id: 'p6',
    periodNumber: 6,
    subjects: {
      Monday: 'Eng.Lit',
      Tuesday: 'Eng.Lit',
      Wednesday: 'Comp',
      Thursday: 'Eng.Lit',
      Friday: 'SPA',
    },
  },
  {
    id: 'p7',
    periodNumber: 7,
    subjects: {
      Monday: 'Sanskrit',
      Tuesday: 'Hindi',
      Wednesday: 'Eng.Lang',
      Thursday: 'Library',
      Friday: 'Eng.Lang',
    },
  },
  {
    id: 'p8',
    periodNumber: 8,
    subjects: {
      Monday: 'Hindi',
      Tuesday: 'Geo',
      Wednesday: 'Hindi',
      Thursday: 'Hindi',
      Friday: 'Hindi',
    },
  },
  {
    id: 'p9',
    periodNumber: 9,
    subjects: {
      Monday: 'Geo',
      Tuesday: 'His | Civics',
      Wednesday: 'Maths',
      Thursday: 'Science',
      Friday: 'Geo',
    },
  },
  {
    id: 'p10',
    periodNumber: 10,
    subjects: {
      Monday: 'Enrichment',
      Tuesday: 'Science',
      Wednesday: 'Maths',
      Thursday: 'Science',
      Friday: 'His | Civics',
    },
  },
];

const isSpaSubject = (subject: string) => subject === 'SPA' || subject.startsWith('SPA-');

const getSubjectBadgeClasses = (subject: string, isMatch: boolean, hasSearch: boolean) => {
  if (hasSearch && !isMatch) {
    return 'text-slate-400 bg-slate-50/50 border-slate-100 opacity-50';
  }
  if (isSpaSubject(subject)) {
    return 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold shadow-2xs';
  }
  if (hasSearch && isMatch) {
    return 'bg-amber-100 text-amber-950 border-amber-400 font-bold ring-2 ring-amber-400/50';
  }
  return 'text-slate-800 bg-white border-transparent font-medium';
};

export const Timetable: React.FC = () => {
  const { todayStr, todayDisplay } = useLiveDate();
  const dateInfo = useMemo(() => {
    const [y, m, d] = todayStr.split('-').map(Number);
    return getCanteenDateInfoForDate(new Date(y, m - 1, d));
  }, [todayStr]);

  const currentWeekday: Weekday | null = dateInfo.isWeekend ? null : dateInfo.day;

  const [viewMode, setViewMode] = useState<'weekly' | 'daily'>('weekly');
  const [selectedDay, setSelectedDay] = useState<Weekday>(currentWeekday || 'Monday');
  const [searchQuery, setSearchQuery] = useState('');

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const hasSearch = trimmedQuery.length > 0;

  const allSubjects = useMemo(() => {
    const set = new Set<string>();
    TIMETABLE_ROWS.forEach((row) => {
      WEEKDAYS.forEach((day) => set.add(row.subjects[day]));
    });
    return Array.from(set).sort();
  }, []);

  const matchingCount = useMemo(() => {
    if (!hasSearch) return 0;
    let count = 0;
    TIMETABLE_ROWS.forEach((row) => {
      WEEKDAYS.forEach((day) => {
        if (row.subjects[day].toLowerCase().includes(trimmedQuery)) {
          count += 1;
        }
      });
    });
    return count;
  }, [hasSearch, trimmedQuery]);

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-emerald-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-semibold tracking-wide border border-indigo-400/20">
              <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
              <span>VIBGYOR HIGH · Grade - 6A</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Class 6A Timetable
            </h1>
            <p className="text-sm text-indigo-100/90 leading-relaxed">
              Updated Monday to Friday period schedule covering all 10 daily periods, subjects, Sanskrit, Skill, Robotics, Library, and SPA sessions.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 shrink-0 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 uppercase tracking-wider">
              <UserCheck className="w-4 h-4" />
              <span>Class Teacher</span>
            </div>
            <p className="text-lg font-extrabold text-white">{CLASS_TEACHER}</p>
            <p className="text-xs text-indigo-200 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-300" />
              <span>Periods 1 – 10 (Mon – Fri)</span>
            </p>
          </div>
        </div>

        {/* Quick Metadata Strip */}
        <div className="mt-6 pt-5 border-t border-indigo-700/50 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="text-xs text-indigo-200 font-medium">Today</div>
            <div className="text-sm font-bold mt-0.5 text-white">
              {currentWeekday ? `${currentWeekday} (School Day)` : 'Weekend'}
            </div>
            <div className="text-[11px] text-indigo-200/80 mt-0.5">{todayDisplay}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="text-xs text-indigo-200 font-medium">Daily Periods</div>
            <div className="text-lg font-bold mt-0.5 text-amber-300">10 Periods</div>
            <div className="text-[11px] text-indigo-200/80">Monday to Friday</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="text-xs text-indigo-200 font-medium">Special Activities</div>
            <div className="text-sm font-bold mt-0.5 text-emerald-300">Skill, Robotics, Library</div>
            <div className="text-[11px] text-indigo-200/80">Enrichment &amp; Art</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="text-xs text-indigo-200 font-medium">SPA Sessions</div>
            <div className="text-sm font-bold mt-0.5 text-emerald-300">Tue, Wed &amp; Fri</div>
            <div className="text-[11px] text-indigo-200/80">Highlighted in green</div>
          </div>
        </div>
      </section>

      {/* Controls: View Mode, Subject Search & Highlighting */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search or highlight a subject (e.g., Maths, Science, SPA, Sanskrit, Comp)..."
              className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                title="Clear subject search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* View Mode Toggle + SPA Legend */}
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              <span>Green = SPA</span>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
              <button
                type="button"
                onClick={() => setViewMode('weekly')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  viewMode === 'weekly'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Weekly Table</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('daily')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  viewMode === 'daily'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Day View</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Subject Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <span className="text-[11px] font-semibold text-slate-500 shrink-0 mr-1">Quick highlight:</span>
          {allSubjects.map((subject) => {
            const active = trimmedQuery === subject.toLowerCase();
            return (
              <button
                key={subject}
                type="button"
                onClick={() => setSearchQuery(active ? '' : subject)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : isSpaSubject(subject)
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {subject}
              </button>
            );
          })}
        </div>

        {hasSearch && (
          <div className="text-xs text-slate-600 flex items-center justify-between pt-1 border-t border-slate-100">
            <span>
              Highlighting <strong className="text-slate-900">&ldquo;{searchQuery.trim()}&rdquo;</strong>:{' '}
              <span className="font-semibold text-indigo-700">{matchingCount}</span>{' '}
              {matchingCount === 1 ? 'period' : 'periods'} per week
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-indigo-600 hover:text-indigo-800 font-semibold"
            >
              Reset
            </button>
          </div>
        )}
      </section>

      {/* Weekly Timetable Matrix */}
      {viewMode === 'weekly' && (
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <CalendarDays className="w-4 h-4 text-indigo-600" />
              <span>Grade - 6A · Class Teacher: {CLASS_TEACHER}</span>
            </div>
            <span className="text-xs font-bold tracking-wider uppercase text-slate-600 bg-white px-2.5 py-1 rounded-md border border-slate-200">
              VIBGYOR HIGH
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[660px] text-center">
              <thead>
                <tr className="bg-slate-900 text-white text-xs sm:text-sm font-bold">
                  <th className="py-3.5 px-3 border-r border-slate-700 w-24">
                    Period
                  </th>
                  {WEEKDAYS.map((day) => {
                    const isToday = currentWeekday === day;
                    return (
                      <th
                        key={day}
                        className={`py-3.5 px-3 border-r last:border-r-0 border-slate-700 ${
                          isToday ? 'bg-indigo-700' : ''
                        }`}
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          <span>{SHORT_DAY_LABELS[day]}</span>
                          {isToday && (
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-300 text-slate-950">
                              Today
                            </span>
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                {TIMETABLE_ROWS.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-extrabold text-indigo-700 bg-slate-50/60 border-r border-slate-200 whitespace-nowrap">
                      {row.periodNumber}
                    </td>
                    {WEEKDAYS.map((day) => {
                      const subject = row.subjects[day];
                      const isMatch = hasSearch && subject.toLowerCase().includes(trimmedQuery);
                      const isTodayCol = currentWeekday === day;
                      const spa = isSpaSubject(subject);

                      return (
                        <td
                          key={day}
                          className={`p-1.5 sm:p-2 border-r last:border-r-0 border-slate-200 ${
                            isTodayCol && !spa ? 'bg-indigo-50/35' : ''
                          } ${spa ? 'bg-emerald-50/70' : ''}`}
                        >
                          <div
                            className={`px-2 py-2 rounded-lg border text-xs sm:text-[13px] leading-snug transition-all ${getSubjectBadgeClasses(
                              subject,
                              isMatch,
                              hasSearch
                            )}`}
                          >
                            {subject}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Day View (Mobile-friendly single-day breakdown) */}
      {viewMode === 'daily' && (
        <section className="space-y-4">
          {/* Day selector tabs */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 p-1.5 rounded-2xl overflow-x-auto no-scrollbar shadow-xs">
            {WEEKDAYS.map((day) => {
              const active = selectedDay === day;
              const isToday = currentWeekday === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`flex-1 min-w-[96px] py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span>{day}</span>
                  {isToday && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                        active ? 'bg-amber-300 text-slate-950' : 'bg-indigo-100 text-indigo-700'
                      }`}
                    >
                      Today
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-4 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                <CalendarDays className="w-4 h-4 text-indigo-600" />
                <span>{selectedDay} Schedule · Grade 6A</span>
              </div>
              <span className="text-xs font-semibold text-slate-500">10 Periods</span>
            </div>

            <div className="divide-y divide-slate-200">
              {TIMETABLE_ROWS.map((row) => {
                const subject = row.subjects[selectedDay];
                const isMatch = hasSearch && subject.toLowerCase().includes(trimmedQuery);
                const spa = isSpaSubject(subject);

                return (
                  <div
                    key={row.id}
                    className={`px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 ${
                      hasSearch && !isMatch ? 'opacity-45' : ''
                    } ${spa ? 'bg-emerald-50/60' : 'hover:bg-slate-50'}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 font-extrabold text-xs flex items-center justify-center shrink-0">
                        P{row.periodNumber}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-slate-500">
                          Period {row.periodNumber}
                        </div>
                        <div
                          className={`text-sm sm:text-base font-bold truncate ${
                            spa ? 'text-emerald-900' : 'text-slate-900'
                          }`}
                        >
                          {subject}
                        </div>
                      </div>
                    </div>

                    {spa && (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold shrink-0">
                        SPA
                      </span>
                    )}
                    {isMatch && !spa && (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold shrink-0">
                        Match
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
