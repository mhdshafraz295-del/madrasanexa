import React from 'react';
import { Target, Compass } from 'lucide-react';
import type { MadrasaThemeTokens } from '../../services/api';

interface MadrasaPublicMissionVisionProps {
  mission?: string | null;
  vision?: string | null;
  theme: MadrasaThemeTokens;
}

export const MadrasaPublicMissionVision: React.FC<MadrasaPublicMissionVisionProps> = ({
  mission,
  vision,
}) => {
  return (
    <section id="mission" className="scroll-mt-28 py-6">
      <div className="max-w-5xl mx-auto relative px-2 sm:px-4">
        {/* Subtle Horizontal Connector Bar */}
        <div className="pinned-connector-line hidden md:block" aria-hidden="true" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 sm:gap-8 items-stretch relative z-10">

          {/* Mission Card (Pinned / Angled Left) */}
          <div className="scroll-reveal-pinned-card-left delay-100 bg-white rounded-2xl border border-slate-200 p-7 sm:p-9 shadow-xs hover:shadow-md transition-all duration-300 group flex flex-col h-full relative">
            {/* Minimalist Pinned Card Clasp Cue */}
            <div className="pinned-card-cue" aria-hidden="true" />

            <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] mb-5 shadow-2xs transition-transform duration-300 group-hover:scale-105">
              <Target className="w-6 h-6 text-[#136F4A]" />
            </div>

            <span className="text-[11px] font-bold text-[#136F4A] uppercase tracking-wider mb-1 block">
              Guiding Purpose
            </span>

            <h3 className="font-serif text-xl sm:text-2xl font-bold mb-3 tracking-tight text-[#0F172A] group-hover:text-[#136F4A] transition-colors">
              Our Mission
            </h3>

            <p className="text-xs sm:text-sm md:text-base leading-relaxed whitespace-pre-line flex-1 text-slate-600 font-normal">
              {mission ||
                'To cultivate a deep, living understanding of the Holy Quran, Sunnah, and classical Islamic sciences, empowering each student to lead a life of knowledge, piety, and exemplary service to community and humanity.'}
            </p>
          </div>

          {/* Vision Card (Pinned / Angled Right) */}
          <div className="scroll-reveal-pinned-card-right delay-200 bg-white rounded-2xl border border-slate-200 p-7 sm:p-9 shadow-xs hover:shadow-md transition-all duration-300 group flex flex-col h-full relative">
            {/* Minimalist Pinned Card Clasp Cue */}
            <div className="pinned-card-cue" aria-hidden="true" />

            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#EAB308] mb-5 shadow-2xs transition-transform duration-300 group-hover:scale-105">
              <Compass className="w-6 h-6 text-[#EAB308]" />
            </div>

            <span className="text-[11px] font-bold text-[#136F4A] uppercase tracking-wider mb-1 block">
              Future Horizon
            </span>

            <h3 className="font-serif text-xl sm:text-2xl font-bold mb-3 tracking-tight text-[#0F172A] group-hover:text-[#136F4A] transition-colors">
              Our Vision
            </h3>

            <p className="text-xs sm:text-sm md:text-base leading-relaxed whitespace-pre-line flex-1 text-slate-600 font-normal">
              {vision ||
                'To be recognized as a premier center of Islamic scholarship, spiritual refinement, and academic distinction, nurturing generations of upright leaders and compassionate community guides.'}
            </p>
          </div>

        </div>
      </div>
    </section>
  );
};

export default MadrasaPublicMissionVision;
