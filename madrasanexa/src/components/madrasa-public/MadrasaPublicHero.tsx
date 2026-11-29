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
  theme,
  hasActiveAdmissions,
  activeIntakeName,
  activeAcademicYear,
}) => {
  const overlayColor = theme.heroOverlay || '#0B3B2C';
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
      className="relative overflow-hidden overflow-x-hidden w-full text-white py-14 sm:py-24 lg:py-32"
      style={{ backgroundColor: overlayColor }}
    >
      {/* Background Hero Image (Sharp, High-Clarity Architecture via object-cover object-center) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img
          src={effectiveHeroImage}
          alt={madrasaName}
          className="w-full h-full object-cover object-center select-none"
          loading="eager"
        />
      </div>

      {/* Deep Forest Green Directional Scrim Overlay: rich institutional forest green gradient across hero surface */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#0B3B2C]/92 via-[#0B3B2C]/80 to-[#0B3B2C]/60 sm:bg-gradient-to-r sm:from-[#0B3B2C]/95 sm:via-[#0B3B2C]/82 sm:via-55% sm:to-[#0B3B2C]/45 sm:to-95% pointer-events-none"
        aria-hidden="true"
      />

      {/* Subtle Warm Gold Radial Ambient Glow */}
      <div
        className="absolute inset-0 pointer-events-none opacity-70"
        style={{
          backgroundImage: `radial-gradient(circle at 80% 25%, rgba(212, 175, 55, 0.15) 0%, transparent 60%)`,
        }}
        aria-hidden="true"
      />

      {/* Subtle Geometric Diamond Pattern Texture Blend (Low opacity to keep image sharp) */}
      <div
        className="absolute inset-0 bg-islamic-diamond-pattern pointer-events-none opacity-5 sm:opacity-10"
        aria-hidden="true"
      />

      {/* Hero Content Container */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full overflow-x-hidden sm:overflow-visible">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

          {/* Left Column: Editorial Headline & Actions */}
          <div className="lg:col-span-7 xl:col-span-8 text-center lg:text-left min-w-0">
            {/* Institutional Accreditation / Excellence Badge */}
            <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#07281D]/75 border border-[#DFC076]/60 backdrop-blur-md text-[#F5F5F1] text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-5 sm:mb-6 shadow-[0_2px_12px_rgba(0,0,0,0.35)] max-w-full">
              <Sparkles className="w-3.5 h-3.5 text-[#DFC076] shrink-0" />
              <span className="text-center drop-shadow-xs">Established Arabic & Islamic College</span>
              <span className="w-1 h-1 rounded-full bg-[#DFC076]/80 hidden sm:inline-block" />
              <ShieldCheck className="w-3.5 h-3.5 text-[#DFC076] shrink-0 hidden sm:inline-block" />
            </div>

            {/* Institution Title / Headline in Serif */}
            <h1
              className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight max-w-3xl leading-[1.18] mb-5 sm:mb-6 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] [text-shadow:_0_2px_8px_rgba(0,0,0,0.8)] break-words"
              style={{ color: theme.heroTextColor || '#FFFFFF' }}
            >
              {heroTitle || `Welcome to ${madrasaName}`}
            </h1>

            {/* Subtitle / Institutional Mission Tagline */}
            <p
              className="text-sm sm:text-base lg:text-lg max-w-2xl font-normal leading-relaxed text-[#F8F8F5] mb-7 sm:mb-8 text-balance break-words mx-auto lg:mx-0 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)] [text-shadow:_0_1px_4px_rgba(0,0,0,0.7)]"
            >
              {heroSubtitle ||
                'Nurturing faithful hearts, scholarly intellects, and exemplary Islamic character through authentic classical learning and holistic moral development.'}
            </p>

            {/* Primary and Secondary Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 max-w-full">
              {hasActiveAdmissions ? (
                <Link
                  to={`/madrasa/${slug}/admissions?apply=true`}
                  className="inline-flex items-center space-x-2.5 px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#0B3B2C] hover:bg-[#07281D] border border-[#DFC076]/50 shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-[#DFC076]" />
                  <span>Apply for Admissions</span>
                  <ChevronRight className="w-4 h-4 text-[#DFC076]" />
                </Link>
              ) : (
                <a
                  href="#about"
                  onClick={(e) => handleScrollToSection(e, '#about')}
                  className="inline-flex items-center space-x-2.5 px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#0B3B2C] hover:bg-[#07281D] border border-[#DFC076]/50 shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  <span>Explore Our Institution</span>
                  <ArrowDown className="w-4 h-4 text-[#DFC076]" />
                </a>
              )}

              <a
                href="#curriculum"
                onClick={(e) => handleScrollToSection(e, '#curriculum')}
                className="inline-flex items-center space-x-2 px-5 py-3.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-[#07281D]/60 hover:bg-[#07281D]/85 backdrop-blur-md border border-[#DFC076]/60 hover:border-[#DFC076] shadow-[0_2px_12px_rgba(0,0,0,0.3)] hover:shadow-[0_4px_18px_rgba(197,160,89,0.25)] transition-all cursor-pointer"
              >
                <span>Academic Curriculum</span>
                <ChevronRight className="w-4 h-4 text-white/90" />
              </a>
            </div>

            {/* Active Admissions Callout Pill */}
            {hasActiveAdmissions && activeIntakeName ? (
              <div className="mt-5 sm:mt-6 inline-flex items-center space-x-2 text-xs font-semibold px-4 py-2 rounded-full bg-[#07281D]/75 backdrop-blur-md border border-[#DFC076]/60 shadow-[0_2px_12px_rgba(0,0,0,0.35)] text-white max-w-full">
                <span className="w-2 h-2 rounded-full bg-[#E5C178] animate-ping shrink-0" />
                <span className="truncate drop-shadow-xs">
                  Now Enrolling: {activeIntakeName} {activeAcademicYear ? `(${activeAcademicYear})` : ''}
                </span>
              </div>
            ) : null}
          </div>

          {/* Right Column: Floating Spotlight Card (Editorial reference inspired) */}
          <div className="lg:col-span-5 xl:col-span-4 mt-4 lg:mt-0 max-w-full">
            <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-[0_12px_40px_rgba(0,0,0,0.18)] border-0 text-left relative overflow-hidden max-w-full">
              <div className="w-12 h-12 rounded-xl bg-[#FAF8F3] border border-[#C5A059]/40 flex items-center justify-center text-[#0B3B2C] mb-4 shadow-2xs">
                <Sparkles className="w-6 h-6 text-[#C5A059]" />
              </div>

              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B3B2C] block mb-1">
                {hasActiveAdmissions ? 'Active Enrollment' : 'Institutional Excellence'}
              </span>

              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1C2826] tracking-tight mb-2">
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
                  className="w-full inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#DFC076] to-[#C5A059] text-[#1C2826] font-bold text-xs uppercase tracking-wider shadow-xs hover:shadow-md transition-all cursor-pointer"
                >
                  <span>Enroll Online Now</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              ) : (
                <a
                  href="#about"
                  onClick={(e) => handleScrollToSection(e, '#about')}
                  className="w-full inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#DFC076] to-[#C5A059] text-[#1C2826] font-bold text-xs uppercase tracking-wider shadow-xs hover:shadow-md transition-all cursor-pointer"
                >
                  <span>Discover Our Story</span>
                  <ChevronRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
