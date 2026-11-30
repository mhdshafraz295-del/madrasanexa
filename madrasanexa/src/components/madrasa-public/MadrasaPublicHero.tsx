import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ChevronRight,
  GraduationCap,
  Sparkles,
  ArrowDown,
} from 'lucide-react';
import type { MadrasaThemeTokens } from '../../services/api';

interface MadrasaPublicHeroProps {
  slug: string;
  madrasaName: string;
  heroTitle?: string | null;
  heroSubtitle?: string | null;
  heroImageUrl?: string | null;
  theme: MadrasaThemeTokens;
  hasActiveAdmissions: boolean;
  activeIntakeName?: string;
  activeAcademicYear?: string | number;
}

export const MadrasaPublicHero: React.FC<MadrasaPublicHeroProps> = ({
  slug,
  madrasaName,
  heroTitle,
  heroSubtitle,
  heroImageUrl,
  theme: _theme,
  hasActiveAdmissions,
  activeIntakeName,
  activeAcademicYear,
}) => {
  const effectiveHeroImage = heroImageUrl || '/assest/images/bg.login.png';

  const handleScrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const id = targetId.replace('#', '');
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 88;
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo({
        top: Math.max(0, elementPosition - headerOffset),
        behavior: 'smooth',
      });
      window.history.pushState(null, '', targetId);
    }
  };

  return (
    <section
      className="relative overflow-hidden overflow-x-hidden w-full text-white py-14 sm:py-24 lg:py-32 bg-[#0F172A]"
    >
      {/* Background Hero Image */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img
          src={effectiveHeroImage}
          alt={madrasaName}
          className="w-full h-full object-cover object-center select-none"
          loading="eager"
        />
      </div>

      {/* Deep Forest Green & Crisp Dark Navy Scrim Overlay: high contrast and clean typography */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/92 via-[#0F5132]/85 to-[#0F172A]/65 sm:bg-gradient-to-r sm:from-[#0F172A]/95 sm:via-[#0F5132]/85 sm:via-55% sm:to-[#0F172A]/50 pointer-events-none"
        aria-hidden="true"
      />

      {/* Hero Content Container */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full overflow-x-hidden sm:overflow-visible">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

          {/* Left Column: Editorial Headline & Actions */}
          <div className="lg:col-span-7 xl:col-span-8 text-center lg:text-left min-w-0">
            {/* Institutional Accreditation / Excellence Badge */}
            <div className="scroll-reveal-text inline-flex flex-wrap items-center justify-center lg:justify-start gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-white text-[11px] sm:text-xs font-semibold uppercase tracking-wider mb-5 sm:mb-6 shadow-xs max-w-full">
              <Sparkles className="w-3.5 h-3.5 text-[#EAB308] shrink-0" />
              <span className="text-center">Established Arabic & Islamic College</span>
              <span className="w-1 h-1 rounded-full bg-[#EAB308] hidden sm:inline-block" />
              <ShieldCheck className="w-3.5 h-3.5 text-[#EAB308] shrink-0 hidden sm:inline-block" />
            </div>

            {/* Institution Title / Headline in Serif */}
            <h1
              className="scroll-reveal-text delay-100 font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight max-w-3xl leading-[1.18] mb-5 sm:mb-6 text-white break-words drop-shadow-sm"
            >
              {heroTitle || `Welcome to ${madrasaName}`}
            </h1>

            {/* Subtitle / Institutional Mission Tagline */}
            <p
              className="scroll-reveal-text delay-150 text-sm sm:text-base lg:text-lg max-w-2xl font-normal leading-relaxed text-slate-200 mb-7 sm:mb-8 text-balance break-words mx-auto lg:mx-0"
            >
              {heroSubtitle ||
                'Nurturing faithful hearts, scholarly intellects, and exemplary Islamic character through authentic classical learning and holistic moral development.'}
            </p>

            {/* Primary and Secondary Action Buttons */}
            <div className="scroll-reveal-text delay-200 flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 max-w-full">
              {hasActiveAdmissions ? (
                <Link
                  to={`/madrasa/${slug}/admissions?apply=true`}
                  className="inline-flex items-center space-x-2.5 px-6 py-3.5 rounded-full font-bold text-xs sm:text-sm text-white bg-[#136F4A] hover:bg-[#0F5132] shadow-xs hover:shadow-md transition-all cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-white" />
                  <span>Apply for Admissions</span>
                  <ChevronRight className="w-4 h-4 text-white" />
                </Link>
              ) : (
                <a
                  href="#about"
                  onClick={(e) => handleScrollToSection(e, '#about')}
                  className="inline-flex items-center space-x-2.5 px-6 py-3.5 rounded-full font-bold text-xs sm:text-sm text-white bg-[#136F4A] hover:bg-[#0F5132] shadow-xs hover:shadow-md transition-all cursor-pointer"
                >
                  <span>Explore Our Institution</span>
                  <ArrowDown className="w-4 h-4 text-white" />
                </a>
              )}

              <a
                href="#curriculum"
                onClick={(e) => handleScrollToSection(e, '#curriculum')}
                className="inline-flex items-center space-x-2 px-5 py-3.5 rounded-full font-semibold text-xs sm:text-sm text-white bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 shadow-xs transition-all cursor-pointer"
              >
                <span>Academic Curriculum</span>
                <ChevronRight className="w-4 h-4 text-white/90" />
              </a>
            </div>

            {/* Active Admissions Callout Pill */}
            {hasActiveAdmissions && activeIntakeName ? (
              <div className="scroll-reveal-text delay-250 mt-5 sm:mt-6 inline-flex items-center space-x-2 text-xs font-semibold px-4 py-2 rounded-full bg-slate-900/80 backdrop-blur-md border border-[#EAB308]/40 text-white max-w-full">
                <span className="w-2 h-2 rounded-full bg-[#EAB308] animate-ping shrink-0" />
                <span className="truncate">
                  Now Enrolling: {activeIntakeName} {activeAcademicYear ? `(${activeAcademicYear})` : ''}
                </span>
              </div>
            ) : null}
          </div>

          {/* Right Column: Floating Spotlight Card (Showcase Frame Expansion with Pinned Card Cue) */}
          <div className="lg:col-span-5 xl:col-span-4 mt-4 lg:mt-0 max-w-full">
            <div className="scroll-reveal-frame-expand delay-150 bg-white rounded-2xl p-6 sm:p-7 shadow-lg border border-slate-200 text-left relative max-w-full group">
              {/* Minimalist Pinned Card Clasp Cue */}
              <div className="pinned-card-cue" aria-hidden="true" />

              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] mb-4">
                <Sparkles className="w-6 h-6 text-[#EAB308]" />
              </div>

              <span className="text-[11px] font-bold uppercase tracking-wider text-[#136F4A] block mb-1">
                {hasActiveAdmissions ? 'Active Enrollment' : 'Institutional Excellence'}
              </span>

              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight mb-2">
                {hasActiveAdmissions && activeIntakeName
                  ? activeIntakeName
                  : 'Sacred Knowledge & Distinction'}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6 font-normal">
                {hasActiveAdmissions
                  ? `Online applications are actively being received for the ${activeAcademicYear ? `Academic Year ${activeAcademicYear}` : 'upcoming academic session'}. Register early to secure enrollment.`
                  : 'Cultivating scholarly intellects, righteous character, and deep understanding of the Holy Quran, Sunnah, and classical Islamic disciplines.'}
              </p>

              {hasActiveAdmissions ? (
                <Link
                  to={`/madrasa/${slug}/admissions?apply=true`}
                  className="w-full inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-full bg-[#136F4A] hover:bg-[#0F5132] text-white font-bold text-xs uppercase tracking-wider shadow-xs hover:shadow-sm transition-all cursor-pointer"
                >
                  <span>Enroll Online Now</span>
                  <ChevronRight className="w-4 h-4 text-white" />
                </Link>
              ) : (
                <a
                  href="#about"
                  onClick={(e) => handleScrollToSection(e, '#about')}
                  className="w-full inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-full bg-[#136F4A] hover:bg-[#0F5132] text-white font-bold text-xs uppercase tracking-wider shadow-xs hover:shadow-sm transition-all cursor-pointer"
                >
                  <span>Discover Our Story</span>
                  <ChevronRight className="w-4 h-4 text-white" />
                </a>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default MadrasaPublicHero;
