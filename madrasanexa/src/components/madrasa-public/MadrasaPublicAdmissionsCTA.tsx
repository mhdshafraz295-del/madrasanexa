import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ChevronRight, Sparkles } from 'lucide-react';
import type { MadrasaThemeTokens } from '../../services/api';

interface MadrasaPublicAdmissionsCTAProps {
  slug: string;
  theme: MadrasaThemeTokens;
  hasActiveAdmissions: boolean;
  activeIntakeName?: string;
  activeAcademicYear?: string | number;
}

export const MadrasaPublicAdmissionsCTA: React.FC<MadrasaPublicAdmissionsCTAProps> = ({
  slug,
  theme: _theme,
  hasActiveAdmissions,
  activeIntakeName,
  activeAcademicYear,
}) => {
  return (
    <section
      className="scroll-reveal-frame-expand relative overflow-hidden rounded-3xl p-6 sm:p-12 lg:p-14 text-white shadow-md border border-slate-800 bg-[#0F172A]"
    >
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8">
        <div className="max-w-2xl text-center lg:text-left space-y-3">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-[#EAB308] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#EAB308]" />
            <span>Admissions & Enrollment</span>
          </div>

          <h3 className="text-xl sm:text-3xl lg:text-4xl font-serif font-bold tracking-tight text-white leading-tight break-words">
            Begin Your Child's Journey in Sacred Knowledge
          </h3>

          <p className="text-slate-300 text-xs sm:text-base leading-relaxed font-normal">
            {hasActiveAdmissions ? (
              <>
                Applications are actively being received for{' '}
                <strong className="text-white underline decoration-[#EAB308]">
                  {activeIntakeName || 'the current academic cycle'}
                </strong>{' '}
                {activeAcademicYear ? `(${activeAcademicYear})` : ''}. Review guidelines and submit online.
              </>
            ) : (
              'Discover our curriculum, class standards, baseline assessments, and admissions guidelines.'
            )}
          </p>
        </div>

        <div className="shrink-0 w-full sm:w-auto text-center">
          <Link
            to={`/madrasa/${slug}/admissions`}
            className="inline-flex items-center justify-center space-x-2.5 px-6 py-3.5 sm:px-8 sm:py-4 rounded-full font-bold text-xs sm:text-sm uppercase tracking-wider text-white bg-[#136F4A] hover:bg-[#0F5132] hover:shadow-md transition-all cursor-pointer w-full sm:w-auto shadow-xs"
          >
            <GraduationCap className="w-5 h-5 shrink-0 text-white" />
            <span>{hasActiveAdmissions ? 'View Intake & Apply' : 'Admissions Portal'}</span>
            <ChevronRight className="w-4 h-4 shrink-0 text-white" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default MadrasaPublicAdmissionsCTA;
