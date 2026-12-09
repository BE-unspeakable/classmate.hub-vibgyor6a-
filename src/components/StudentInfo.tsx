import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Bus,
  Footprints,
  GraduationCap,
  Shield,
  X,
  UserCheck
} from 'lucide-react';

interface StudentInfoRow {
  rollNumber: number;
  name: string;
  oppositeName: string;
  house: 'Earth' | 'Air' | 'Fire' | 'Water';
  morningRoute: 'Walker' | 'Bus';
}

const CLASS_TEACHER = 'Samiksha Dudeja';

const STUDENT_ROSTER: StudentInfoRow[] = [
  { rollNumber: 1, name: 'Aaradhya Tripathi', oppositeName: 'Ayhdaraa Ihtapirt', house: 'Air', morningRoute: 'Walker' },
  { rollNumber: 2, name: 'Adhya Jain', oppositeName: 'Ayhda Niaj', house: 'Fire', morningRoute: 'Walker' },
  { rollNumber: 3, name: 'Anay Srivastava', oppositeName: 'Yana Avatsavirs', house: 'Air', morningRoute: 'Walker' },
  { rollNumber: 4, name: 'Aveesh Kapoor', oppositeName: 'Hseeva Roopak', house: 'Fire', morningRoute: 'Bus' },
  { rollNumber: 5, name: 'Chhavi Bijaka', oppositeName: 'Ivahhc', house: 'Earth', morningRoute: 'Bus' },
  { rollNumber: 6, name: 'Dhaani Joshi', oppositeName: 'Inaahd Ihsoj', house: 'Fire', morningRoute: 'Bus' },
  { rollNumber: 7, name: 'Dhairya Choudhary', oppositeName: 'Ayriahd Yrahduohc', house: 'Air', morningRoute: 'Bus' },
  { rollNumber: 8, name: 'Himanshi Tanwar', oppositeName: 'Ihsnamih Rawnat', house: 'Earth', morningRoute: 'Walker' },
  { rollNumber: 9, name: 'Jasmaira Kashyap', oppositeName: 'Ariamsaj Payhsak', house: 'Water', morningRoute: 'Walker' },
  { rollNumber: 10, name: 'Kayan Sinha', oppositeName: 'Nayak Ahnis', house: 'Earth', morningRoute: 'Bus' },
  { rollNumber: 11, name: 'Kiyaan Gupta', oppositeName: 'Naayik Atpug', house: 'Fire', morningRoute: 'Bus' },
  { rollNumber: 12, name: 'Krishiv Nagi', oppositeName: 'Vihsirk Igan', house: 'Earth', morningRoute: 'Bus' },
  { rollNumber: 13, name: 'Neelabh Bose', oppositeName: 'Hbaleen Esob', house: 'Water', morningRoute: 'Walker' },
  { rollNumber: 14, name: 'Reyansh Vyas', oppositeName: 'Hsnayer Sayv', house: 'Earth', morningRoute: 'Bus' },
  { rollNumber: 15, name: 'Rianshi Singh', oppositeName: 'Ihsnair Hgnis', house: 'Air', morningRoute: 'Bus' },
  { rollNumber: 16, name: 'Ritvik Chauhan', oppositeName: 'Kivtir Nahuahc', house: 'Earth', morningRoute: 'Bus' },
  { rollNumber: 17, name: 'Ronit Das', oppositeName: 'Tinor Sad', house: 'Earth', morningRoute: 'Bus' },
  { rollNumber: 18, name: 'Shaurya Agarwal', oppositeName: 'Ayruahs Lawraga', house: 'Earth', morningRoute: 'Bus' },
  { rollNumber: 19, name: 'Shiven Kapoor', oppositeName: 'Nevihs Roopak', house: 'Earth', morningRoute: 'Walker' },
  { rollNumber: 20, name: 'Siddharth Chauhan', oppositeName: 'Htrahddis Nahuahc', house: 'Air', morningRoute: 'Walker' },
  { rollNumber: 21, name: 'Suhani Singh', oppositeName: 'Inahus Hgnis', house: 'Earth', morningRoute: 'Bus' },
  { rollNumber: 22, name: 'Vaani Tyagi', oppositeName: 'Inaav Igayt', house: 'Air', morningRoute: 'Bus' },
  { rollNumber: 23, name: 'Yahvi Shrestha', oppositeName: 'Ivhay Ahtserhs', house: 'Fire', morningRoute: 'Bus' },
];

const HOUSE_STYLES: Record<StudentInfoRow['house'], string> = {
  Earth: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Air: 'bg-sky-50 text-sky-700 border-sky-200',
  Fire: 'bg-rose-50 text-rose-700 border-rose-200',
  Water: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

const HOUSE_SUMMARY = [
  { name: 'Earth House', countLabel: '10 kids', accent: 'bg-emerald-50 border-emerald-200 text-emerald-900', badge: 'bg-emerald-600' },
  { name: 'Air House', countLabel: '6 kids', accent: 'bg-sky-50 border-sky-200 text-sky-900', badge: 'bg-sky-600' },
  { name: 'Fire House', countLabel: '5 kids', accent: 'bg-rose-50 border-rose-200 text-rose-900', badge: 'bg-rose-600' },
  { name: 'Water House', countLabel: '2 kids', accent: 'bg-indigo-50 border-indigo-200 text-indigo-900', badge: 'bg-indigo-600' },
];

export const StudentInfo: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHouse, setSelectedHouse] = useState<'All' | StudentInfoRow['house']>('All');
  const [selectedRoute, setSelectedRoute] = useState<'All' | StudentInfoRow['morningRoute']>('All');

  const filteredStudents = useMemo(() => {
    return STUDENT_ROSTER.filter((student) => {
      if (selectedHouse !== 'All' && student.house !== selectedHouse) return false;
      if (selectedRoute !== 'All' && student.morningRoute !== selectedRoute) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesRoll = String(student.rollNumber) === q;
        const matchesName = student.name.toLowerCase().includes(q);
        const matchesOpposite = student.oppositeName.toLowerCase().includes(q);
        const matchesHouse = student.house.toLowerCase().includes(q);
        if (!matchesRoll && !matchesName && !matchesOpposite && !matchesHouse) return false;
      }
      return true;
    });
  }, [searchQuery, selectedHouse, selectedRoute]);

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-sky-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-semibold tracking-wide border border-indigo-400/20">
              <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
              <span>Vibgyor Gurugram 6A · Student Roster</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Student Info
            </h1>
            <p className="text-sm text-indigo-100/90 leading-relaxed">
              Official Class 6A student list with roll numbers, opposite names, house assignments, and morning commute details.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 shrink-0 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 uppercase tracking-wider">
              <UserCheck className="w-4 h-4" />
              <span>Class Teacher</span>
            </div>
            <p className="text-lg font-extrabold text-white">{CLASS_TEACHER}</p>
            <p className="text-xs text-indigo-200">{STUDENT_ROSTER.length} Students Listed</p>
          </div>
        </div>

        {/* Transport & House Summary Strip */}
        <div className="mt-6 pt-5 border-t border-indigo-700/50 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="text-xs text-indigo-200 font-medium">Class Teacher</div>
            <div className="text-sm font-bold mt-0.5 text-white">{CLASS_TEACHER}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="text-xs text-indigo-200 font-medium">Total Students</div>
            <div className="text-lg font-bold mt-0.5 text-amber-300">{STUDENT_ROSTER.length}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="text-xs text-indigo-200 font-medium flex items-center gap-1.5">
              <Footprints className="w-3.5 h-3.5 text-emerald-300" />
              <span>Number of Walkers</span>
            </div>
            <div className="text-lg font-bold mt-0.5 text-emerald-300">8</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="text-xs text-indigo-200 font-medium flex items-center gap-1.5">
              <Bus className="w-3.5 h-3.5 text-sky-300" />
              <span>Number of Bus Users</span>
            </div>
            <div className="text-lg font-bold mt-0.5 text-sky-300">26</div>
          </div>
        </div>
      </section>

      {/* House Counts Breakdown */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {HOUSE_SUMMARY.map((house) => (
          <button
            key={house.name}
            type="button"
            onClick={() => {
              const short = house.name.replace(' House', '') as StudentInfoRow['house'];
              setSelectedHouse((prev) => (prev === short ? 'All' : short));
            }}
            className={`text-left p-4 rounded-2xl border transition-all shadow-xs hover:shadow-sm ${house.accent} ${
              selectedHouse === house.name.replace(' House', '') ? 'ring-2 ring-indigo-500 ring-offset-1' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider">{house.name}</span>
              <span className={`w-2.5 h-2.5 rounded-full ${house.badge}`} />
            </div>
            <p className="text-lg sm:text-xl font-extrabold mt-1">{house.countLabel}</p>
          </button>
        ))}
      </section>

      {/* Search & Filter Controls */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by roll number, student name, or opposite name..."
            className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {(['All', 'Earth', 'Air', 'Fire', 'Water'] as const).map((house) => (
              <button
                key={house}
                type="button"
                onClick={() => setSelectedHouse(house)}
                className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors ${
                  selectedHouse === house
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {house}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {(['All', 'Walker', 'Bus'] as const).map((route) => (
              <button
                key={route}
                type="button"
                onClick={() => setSelectedRoute(route)}
                className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors ${
                  selectedRoute === route
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {route}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Student Info Table */}
      <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 sm:px-6 py-3.5 bg-sky-50 border-b border-sky-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <Users className="w-4 h-4 text-sky-600" />
            <span>Class Teacher - {CLASS_TEACHER}</span>
          </div>
          <span className="text-xs font-semibold text-slate-600">
            Showing {filteredStudents.length} of {STUDENT_ROSTER.length} students
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-rose-600 text-white text-xs font-bold uppercase tracking-wider">
                <th className="py-3 px-4 w-28">Roll Number</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Opposite Name</th>
                <th className="py-3 px-4">House</th>
                <th className="py-3 px-4">Transport</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500 text-sm">
                    No students match the current search or filter.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr
                    key={student.rollNumber}
                    className="hover:bg-slate-50/90 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono font-bold text-slate-700">
                      {student.rollNumber}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {student.name}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {student.oppositeName}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${HOUSE_STYLES[student.house]}`}>
                        <Shield className="w-3 h-3" />
                        <span>{student.house}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        student.morningRoute === 'Walker'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {student.morningRoute === 'Walker' ? (
                          <Footprints className="w-3 h-3 text-amber-600" />
                        ) : (
                          <Bus className="w-3 h-3 text-indigo-600" />
                        )}
                        <span>{student.morningRoute}</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t-2 border-slate-200 text-xs font-bold text-slate-800">
                <td colSpan={5} className="py-3 px-4 text-center">
                  Number of Walkers- 8 &nbsp;|&nbsp; Number of Bus users- 26
                </td>
              </tr>
              <tr className="bg-rose-50/70 border-t border-rose-200 text-xs font-bold text-slate-800">
                <td className="py-2.5 px-4 text-emerald-800">Earth House: 10 kids</td>
                <td className="py-2.5 px-4 text-sky-800">Air House: 6 kids</td>
                <td className="py-2.5 px-4 text-rose-800">Fire House: 5 kids</td>
                <td colSpan={2} className="py-2.5 px-4 text-indigo-800">Water House: 2 kids</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
};
