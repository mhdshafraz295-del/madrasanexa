import React from 'react';
import { BookOpen, GraduationCap, ShieldCheck, Sparkles, Award, Compass, ArrowRight } from 'lucide-react';
import type { MadrasaThemeTokens, CurriculumPayload, CurriculumProgramme } from '../../services/api';

interface MadrasaPublicDisciplinesProps {
  curriculum?: CurriculumPayload | null;
  theme: MadrasaThemeTokens;
}

const ICONS = [BookOpen, GraduationCap, Award, Compass, Sparkles, ShieldCheck];

export const MadrasaPublicDisciplines: React.FC<MadrasaPublicDisciplinesProps> = ({
  curriculum,
}) => {
  // Extract strictly published programmes from real tenant curriculum
  const publishedProgrammes: CurriculumProgramme[] = (curriculum?.programmes || []).filter(
    (p) => p.isPublished
  );

  // If the active madrasa has no published programmes in its backend profile,
  // return null cleanly — zero fake cards or hardcoded placeholder disciplines.
  if (publishedProgrammes.length === 0) {
    return null;
  }

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const id = href.replace('#', '');
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 88;
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo({
        top: Math.max(0, elementPosition - headerOffset),
        behavior: 'smooth',
      });
      window.history.pushState(null, '', href);
    }
  };

  return (
    <section className="py-8 sm:py-12" id="academic-disciplines" aria-label="Academic Disciplines">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 px-4">
        <div className="scroll-reveal-text inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#136F4A] mb-2.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#EAB308]" />
          <span>Our Academic Programs</span>
        </div>
        <h2 className="scroll-reveal-text delay-100 text-2xl sm:text-4xl font-serif font-bold tracking-tight text-[#0F172A] mb-3">
          Academic Pathways & Disciplines
        </h2>
        <div className="scroll-reveal-text delay-150 w-16 h-1 bg-[#136F4A] mx-auto rounded-full mb-3" />
        <p className="scroll-reveal-text delay-200 text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
          Structured academic tracks and classical sciences published by our faculty, nurturing scholarly depth and character.
        </p>
      </div>

      {/* Responsive Cards Grid (Real Published Programs Only) with Pinned / Angled Card Presentation & Connector Cues */}
      <div className="relative max-w-7xl mx-auto px-2 sm:px-4">
        {publishedProgrammes.length > 1 && (
          <div className="pinned-connector-line hidden lg:block" aria-hidden="true" />
        )}

        <div
          className={`grid gap-6 sm:gap-7 items-stretch relative z-10 ${
            publishedProgrammes.length === 1
              ? 'grid-cols-1 max-w-md mx-auto'
              : publishedProgrammes.length === 2
              ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto'
              : publishedProgrammes.length === 3
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {publishedProgrammes.map((prog, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            const levelCount = prog.levels?.length || 0;
            const isSingle = publishedProgrammes.length === 1;
            const isOdd = idx % 2 === 0;
            const motionClass = isSingle
              ? 'scroll-reveal-pinned-card-center'
              : isOdd
              ? 'scroll-reveal-pinned-card-left'
              : 'scroll-reveal-pinned-card-right';
            const delayClass = idx === 0 ? 'delay-100' : idx === 1 ? 'delay-150' : idx === 2 ? 'delay-200' : 'delay-250';

            return (
              <div
                key={prog.id}
                className={`${motionClass} ${delayClass} bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col group p-6 sm:p-7 justify-between relative`}
              >
                {/* Minimalist Pinned Card Clasp Cue */}
                <div className="pinned-card-cue" aria-hidden="true" />

                <div>
                  {/* Emblem Icon Badge */}
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] mb-5 transition-transform duration-300 group-hover:scale-105">
                    <Icon className="w-6 h-6 text-[#136F4A]" />
                  </div>

                  {/* Subtitle / Code */}
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#136F4A] block mb-1.5">
                    {prog.code ? `Code: ${prog.code}` : 'Published Program'}
                  </span>

                  {/* Program Title */}
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-[#0F172A] group-hover:text-[#136F4A] transition-colors mb-2.5 leading-snug">
                    {prog.name}
                  </h3>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal mb-5 line-clamp-3">
                    {prog.description ||
                      (levelCount > 0
                        ? `Structured multi-stage pathway encompassing ${levelCount} formal academic level${levelCount > 1 ? 's' : ''}.`
                        : 'Authentic syllabus focusing on core academic mastery, spiritual refinement, and scholarly excellence.')}
                  </p>

                  {/* Metadata Pills */}
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    {levelCount > 0 && (
                      <span className="inline-flex items-center text-[10px] sm:text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        {levelCount} {levelCount === 1 ? 'Level' : 'Levels'}
                      </span>
                    )}
                    {prog.durationYears ? (
                      <span className="inline-flex items-center text-[10px] sm:text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-[#B45309] border border-amber-200/60">
                        {prog.durationYears} {prog.durationYears === 1 ? 'Year' : 'Years'}
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Bottom Navigation Link */}
                <a
                  href="#curriculum"
                  onClick={(e) => handleNavClick(e, '#curriculum')}
                  className="inline-flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#136F4A] hover:text-[#0F5132] transition-colors pt-4 border-t border-slate-100 w-full"
                >
                  <span>Explore Syllabus</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MadrasaPublicDisciplines;
