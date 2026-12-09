import React from 'react';
import {
  Building2,
  Calendar,
  UserCheck,
  BookOpen,
  MapPin,
  GraduationCap,
  Award,
  Users
} from 'lucide-react';

export const SchoolInfo: React.FC = () => {
  const schoolFacts = [
    {
      label: 'First Established',
      value: 'April 2004 (Goregaon, Mumbai)',
      icon: Calendar,
      accent: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    },
    {
      label: 'Founder',
      value: 'Rustom Kerawalla',
      icon: UserCheck,
      accent: 'bg-amber-50 text-amber-600 border-amber-100',
    },
    {
      label: 'Curriculum Board',
      value: 'CISCE, CBSE, CAIE, and A-levels',
      icon: BookOpen,
      accent: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    },
    {
      label: 'Presence',
      value: 'Expanded to over 40 schools across multiple Indian cities.',
      icon: MapPin,
      accent: 'bg-sky-50 text-sky-600 border-sky-100',
    },
    {
      label: 'Principal',
      value: 'Veena Gaur',
      icon: Award,
      accent: 'bg-purple-50 text-purple-600 border-purple-100',
    },
    {
      label: 'Coordinator',
      value: 'Jayanti Bhatia',
      icon: Users,
      accent: 'bg-rose-50 text-rose-600 border-rose-100',
    },
  ];

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-white shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-semibold tracking-wide border border-indigo-400/20">
              <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
              <span>VIBGYOR Group of Schools · Gurugram 6A</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              School Info
            </h1>
            <p className="text-sm text-indigo-100/90 leading-relaxed">
              Key institutional facts, campus leadership, curriculum boards, and nationwide network of VIBGYOR High &amp; VIBGYOR Group of Schools.
            </p>
          </div>

          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            <Building2 className="w-8 h-8 text-amber-300" />
          </div>
        </div>
      </section>

      {/* Main Summary Card (Exact Bulleted Facts) */}
      <section className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                School Overview &amp; Leadership
              </h2>
              <p className="text-xs text-slate-500">
                Official school profile &amp; campus leadership information
              </p>
            </div>
          </div>
        </div>

        {/* Clean explicit bullet list */}
        <ul className="space-y-3 bg-slate-50 border border-slate-200/80 rounded-2xl p-5 sm:p-6 text-sm sm:text-base text-slate-800">
          <li className="flex items-start gap-3">
            <span className="text-indigo-600 font-bold mt-0.5">•</span>
            <div>
              <span className="font-bold text-slate-900">First Established:</span>{' '}
              <span>April 2004 (Goregaon, Mumbai)</span>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-indigo-600 font-bold mt-0.5">•</span>
            <div>
              <span className="font-bold text-slate-900">Founder:</span>{' '}
              <span>Rustom Kerawalla</span>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-indigo-600 font-bold mt-0.5">•</span>
            <div>
              <span className="font-bold text-slate-900">Curriculum Board:</span>{' '}
              <span>CISCE, CBSE, CAIE, and A-levels</span>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-indigo-600 font-bold mt-0.5">•</span>
            <div>
              <span className="font-bold text-slate-900">Presence:</span>{' '}
              <span>Expanded to over 40 schools across multiple Indian cities.</span>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-indigo-600 font-bold mt-0.5">•</span>
            <div>
              <span className="font-bold text-slate-900">Principal:</span>{' '}
              <span>Veena Gaur</span>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-indigo-600 font-bold mt-0.5">•</span>
            <div>
              <span className="font-bold text-slate-900">Coordinator:</span>{' '}
              <span>Jayanti Bhatia</span>
            </div>
          </li>
        </ul>

        {/* Structured Info Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {schoolFacts.map((fact) => {
            const IconComponent = fact.icon;
            return (
              <div
                key={fact.label}
                className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-indigo-200 hover:shadow-xs transition-all flex items-start gap-4"
              >
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${fact.accent}`}>
                  <IconComponent className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {fact.label}
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                    {fact.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
