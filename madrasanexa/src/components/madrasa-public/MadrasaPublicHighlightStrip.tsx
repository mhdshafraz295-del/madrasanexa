import React from 'react';
import { Calendar, GraduationCap, BookOpen, Users, ChevronRight } from 'lucide-react';
import { formatHijriDate } from '../../utils/hijriDate';
import type { MadrasaThemeTokens } from '../../services/api';

interface MadrasaPublicHighlightStripProps {
  slug: string;
  theme: MadrasaThemeTokens;
  hasActiveAdmissions: boolean;
  activeIntakeName?: string;
  activeAcademicYear?: string | number;
  publishedProgramCount?: number;
  curriculumScope?: string;
}

export const MadrasaPublicHighlightStrip: React.FC<MadrasaPublicHighlightStripProps> = ({
  slug,
  hasActiveAdmissions,
  activeIntakeName,
  activeAcademicYear,
  publishedProgramCount,
  curriculumScope,
}) => {
  const hijri = formatHijriDate();
  const scopeLabel =
    curriculumScope ||
    (publishedProgramCount && publishedProgramCount > 0
      ? `${publishedProgramCount} Academic Track${publishedProgramCount > 1 ? 's' : ''}`
      : 'Islamic & Arabic Studies');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-12 relative z-20 scroll-reveal-glide-row">
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-4 sm:p-6 transition-all relative">
        {/* Minimalist Pinned Clasp Cue */}
        <div className="pinned-card-cue" aria-hidden="true" />

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6 items-center">

          {/* 1. Hijri Date */}
          <div className="flex items-center space-x-3.5 border-r border-slate-100 pr-3 sm:pr-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#EAB308] shrink-0">
              <Calendar className="w-5 h-5 text-[#EAB308]" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Hijri Calendar
              </span>
              <span className="text-xs sm:text-sm font-serif font-bold text-[#0F172A] truncate block">
                {hijri}
              </span>
            </div>
          </div>

          {/* 2. Academic Enrollment Status */}
          <div className="flex items-center space-x-3.5 border-r border-slate-100 pr-3 sm:pr-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] shrink-0">
              <GraduationCap className="w-5 h-5 text-[#136F4A]" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Admissions Status
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[#136F4A] flex items-center gap-1.5 truncate">
                <span className={`w-2 h-2 rounded-full shrink-0 ${hasActiveAdmissions ? 'bg-[#EAB308] animate-pulse' : 'bg-slate-400'}`} />
                <span className="truncate">{hasActiveAdmissions ? (activeIntakeName || 'Now Open') : 'In Session'}</span>
              </span>
            </div>
          </div>

          {/* 3. Classical Disciplines */}
          <div className="flex items-center space-x-3.5 border-r border-slate-100 pr-3 sm:pr-4 hidden sm:flex">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] shrink-0">
              <BookOpen className="w-5 h-5 text-[#136F4A]" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Curricula Scope
              </span>
              <span className="text-xs sm:text-sm font-serif font-bold text-[#0F172A] truncate block">
                {scopeLabel}
              </span>
            </div>
          </div>

          {/* 4. Academic Year */}
          <div className="flex items-center space-x-3.5 border-r border-slate-100 pr-3 sm:pr-4 hidden lg:flex">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] shrink-0">
              <Users className="w-5 h-5 text-[#136F4A]" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Academic Session
              </span>
              <span className="text-xs sm:text-sm font-serif font-bold text-[#0F172A] truncate block">
                {activeAcademicYear ? `Year ${activeAcademicYear}` : 'Current Academic Term'}
              </span>
            </div>
          </div>

          {/* 5. Direct Action CTA */}
          <div className="col-span-2 sm:col-span-1 flex justify-end">
            {hasActiveAdmissions ? (
              <a
                href={`/madrasa/${slug}/admissions?apply=true`}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-[#136F4A] hover:bg-[#0F5132] text-white text-xs font-bold uppercase tracking-wider shadow-xs hover:shadow-sm transition-all"
              >
                <span>Apply Online</span>
                <ChevronRight className="w-3.5 h-3.5 text-white" />
              </a>
            ) : (
              <a
                href="#curriculum"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-[#136F4A] hover:bg-[#0F5132] text-white text-xs font-bold uppercase tracking-wider shadow-xs hover:shadow-sm transition-all"
              >
                <span>View Syllabus</span>
                <ChevronRight className="w-3.5 h-3.5 text-white" />
              </a>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default MadrasaPublicHighlightStrip;
