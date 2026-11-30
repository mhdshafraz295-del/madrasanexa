import React from 'react';
import { Building2, BookOpen, Compass, Award, ShieldCheck, ArrowRight } from 'lucide-react';
import type { MadrasaThemeTokens } from '../../services/api';

export interface MadrasaPublicAboutProps {
  madrasaName: string;
  introduction?: string | null;
  generatedSummary?: string | null;
  aboutImageUrl?: string | null;
  mission?: string | null;
  vision?: string | null;
  syllabusInfo?: string | null;
  rulesAndRegulations?: string | null;
  theme: MadrasaThemeTokens;
}

export const MadrasaPublicAbout: React.FC<MadrasaPublicAboutProps> = ({
  madrasaName,
  introduction,
  generatedSummary,
  mission,
  vision,
  syllabusInfo,
  rulesAndRegulations,
}) => {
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
    <section id="about" className="scroll-mt-28 py-6">
      {/* Split Container: Crisp Dark Navy Left Panel + Soft Neutral Light Right Panel */}
      <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 bg-white scroll-reveal-frame-expand">

        {/* Left Panel: Crisp Dark Navy */}
        <div className="lg:col-span-5 bg-[#0F172A] text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="scroll-reveal-text inline-flex items-center space-x-2 text-[11px] font-bold uppercase tracking-wider text-[#EAB308] mb-3 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 w-fit">
              <Building2 className="w-3.5 h-3.5 text-[#EAB308]" />
              <span>Heritage & Foundations</span>
            </div>

            <h2 className="scroll-reveal-text delay-100 font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight mb-4">
              Welcome to {madrasaName || 'Our Madrasa'}
            </h2>

            <div className="scroll-reveal-text delay-150 w-16 h-1 bg-[#136F4A] rounded-full mb-5" />

            <p className="scroll-reveal-text delay-200 text-sm sm:text-base text-slate-300 leading-relaxed font-normal whitespace-pre-line">
              {introduction ||
                `${madrasaName || 'Our madrasa'} is dedicated to establishing sound religious foundations and inspiring our students toward righteousness, academic diligence, and exemplary prophetic character.`}
            </p>
          </div>

          <div className="scroll-reveal-text delay-250 relative z-10 mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-3">
            <a
              href="#curriculum"
              onClick={(e) => handleNavClick(e, '#curriculum')}
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-full bg-[#136F4A] hover:bg-[#0F5132] text-white font-bold text-xs uppercase tracking-wider shadow-xs hover:shadow-sm transition-all cursor-pointer"
            >
              <span>Explore Programs</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </a>
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, '#contact')}
              className="inline-flex items-center space-x-2 px-4 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <span>Campus Directory</span>
            </a>
          </div>
        </div>

        {/* Right Panel: Soft Neutral Light with 2x2 Grid of Clean Data Cards */}
        <div className="lg:col-span-7 bg-slate-50/70 p-6 sm:p-8 lg:p-12 flex flex-col justify-center">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-7 w-full">

            {/* 1. Academic & Moral Framework */}
            <div className="scroll-reveal-pinned-card-left delay-100 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 border-t-4 border-t-[#136F4A] shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A]">
                    <BookOpen className="w-5 h-5 text-[#136F4A]" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#136F4A] px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-100">
                    Academics
                  </span>
                </div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#0F172A] mb-1.5">
                  Academic Framework
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  {generatedSummary || syllabusInfo || 'Comprehensive Islamic education combining Quranic mastery, Hadith sciences, and accredited academic curricula.'}
                </p>
              </div>
            </div>

            {/* 2. Guiding Purpose / Mission */}
            <div className="scroll-reveal-pinned-card-right delay-150 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 border-t-4 border-t-[#EAB308] shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#B45309]">
                    <Compass className="w-5 h-5 text-[#B45309]" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309] px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/60">
                    Purpose
                  </span>
                </div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#0F172A] mb-1.5">
                  Our Mission
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  {mission || 'To cultivate a deep, living understanding of the Quran and Sunnah, empowering students toward righteousness, piety, and exemplary service.'}
                </p>
              </div>
            </div>

            {/* 3. Future Horizon / Vision */}
            <div className="scroll-reveal-pinned-card-left delay-200 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 border-t-4 border-t-[#136F4A] shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A]">
                    <Award className="w-5 h-5 text-[#136F4A]" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#136F4A] px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-100">
                    Horizon
                  </span>
                </div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#0F172A] mb-1.5">
                  Our Vision
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  {vision || 'To be recognized as a premier center of classical scholarship, moral refinement, and academic distinction nurturing upright community guides.'}
                </p>
              </div>
            </div>

            {/* 4. Institutional Discipline & Adab */}
            <div className="scroll-reveal-pinned-card-right delay-250 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 border-t-4 border-t-[#B45309] shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#B45309]">
                    <ShieldCheck className="w-5 h-5 text-[#B45309]" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309] px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/60">
                    Conduct
                  </span>
                </div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#0F172A] mb-1.5">
                  Character & Conduct
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal line-clamp-4">
                  {rulesAndRegulations ||
                    'Upholding authentic Islamic adab, spiritual modesty, academic diligence, and respectful conduct across all campus environments.'}
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};

export default MadrasaPublicAbout;
