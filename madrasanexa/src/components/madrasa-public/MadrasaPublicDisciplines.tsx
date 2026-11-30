import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Award,
  Compass,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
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

  const totalPrograms = publishedProgrammes.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [glidingState, setGlidingState] = useState<{
    direction: 'next' | 'prev';
    isGliding: boolean;
  } | null>(null);

  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  // Swipe gesture tracking
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);

  // Hover state tracking for subtle lift & tilt responsiveness
  const [hoveredDiff, setHoveredDiff] = useState<number | null>(null);

  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const motionListener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', motionListener);

    return () => {
      window.removeEventListener('resize', checkMobile);
      mq.removeEventListener('change', motionListener);
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Safe index bounds
  useEffect(() => {
    if (activeIndex >= totalPrograms && totalPrograms > 0) {
      setActiveIndex(0);
    }
  }, [totalPrograms, activeIndex]);

  // If the active madrasa has no published programmes in its backend profile,
  // return null cleanly — zero fake cards or hardcoded placeholder disciplines.
  if (totalPrograms === 0) {
    return null;
  }

  const handleNext = () => {
    if (glidingState?.isGliding || totalPrograms <= 1) return;
    if (prefersReducedMotion) {
      setActiveIndex((prev) => (prev + 1) % totalPrograms);
      return;
    }
    setGlidingState({ direction: 'next', isGliding: true });
    transitionTimerRef.current = setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % totalPrograms);
      setGlidingState(null);
    }, 340);
  };

  const handlePrev = () => {
    if (glidingState?.isGliding || totalPrograms <= 1) return;
    if (prefersReducedMotion) {
      setActiveIndex((prev) => (prev - 1 + totalPrograms) % totalPrograms);
      return;
    }
    setGlidingState({ direction: 'prev', isGliding: true });
    transitionTimerRef.current = setTimeout(() => {
      setActiveIndex((prev) => (prev - 1 + totalPrograms) % totalPrograms);
      setGlidingState(null);
    }, 340);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.targetTouches[0].clientX);
    setTouchEndX(null);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStartX === null || touchEndX === null) return;
    const distance = touchStartX - touchEndX;
    const minSwipeDistance = 40;
    if (distance > minSwipeDistance) {
      handleNext();
    } else if (distance < -minSwipeDistance) {
      handlePrev();
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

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

  // Find longest programme content to power invisible structural spacer (guarantees zero layout shift)
  const longestProg = publishedProgrammes.reduce((prev, curr) => {
    const prevScore = (prev.name?.length || 0) + (prev.description?.length || 0);
    const currScore = (curr.name?.length || 0) + (curr.description?.length || 0);
    return currScore > prevScore ? curr : prev;
  }, publishedProgrammes[0]);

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

      {/* Stacked Card Deck Carousel Container */}
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6">
        {totalPrograms === 1 ? (
          /* Single Card Case: Clean Centered Card */
          <div className="max-w-xl mx-auto">
            {publishedProgrammes.map((prog, idx) => {
              const Icon = ICONS[idx % ICONS.length];
              const levelCount = prog.levels?.length || 0;
              return (
                <div
                  key={prog.id}
                  className="bg-white rounded-3xl border border-slate-200 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col p-6 sm:p-8 justify-between relative"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#136F4A] px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-100">
                        {prog.code ? `Code: ${prog.code}` : 'Published Program'}
                      </span>
                      {levelCount > 0 && (
                        <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 font-mono">
                          {levelCount} Level{levelCount > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] mb-5">
                      <Icon className="w-6 h-6 text-[#136F4A]" />
                    </div>

                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0F172A] mb-2.5 leading-snug">
                      {prog.name}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal mb-6">
                      {prog.description ||
                        (levelCount > 0
                          ? `Structured multi-stage pathway encompassing ${levelCount} formal academic level${levelCount > 1 ? 's' : ''}.`
                          : 'Authentic syllabus focusing on core academic mastery, spiritual refinement, and scholarly excellence.')}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mb-6">
                      {levelCount > 0 && (
                        <span className="inline-flex items-center text-[10px] sm:text-[11px] font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          {levelCount} {levelCount === 1 ? 'Level' : 'Levels'}
                        </span>
                      )}
                      {prog.durationYears ? (
                        <span className="inline-flex items-center text-[10px] sm:text-[11px] font-semibold px-3 py-1 rounded-full bg-amber-50 text-[#B45309] border border-amber-200/60">
                          {prog.durationYears} {prog.durationYears === 1 ? 'Year' : 'Years'}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <a
                    href="#curriculum"
                    onClick={(e) => handleNavClick(e, '#curriculum')}
                    className="inline-flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#136F4A] hover:text-[#0F5132] transition-colors pt-4 border-t border-slate-100 w-full group/btn cursor-pointer"
                  >
                    <span>Explore Syllabus</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                  </a>
                </div>
              );
            })}
          </div>
        ) : (
          /* Multi-Card Stacked Deck Carousel with Offset Peeking Cards */
          <div className="max-w-2xl mx-auto sm:pr-8">
            {/* Visual Header Strip with Program Title and Cycle Pill */}
            <div className="flex items-center justify-between mb-4 px-2">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#136F4A]" />
                <span className="text-xs font-serif font-bold text-[#0F172A] tracking-tight">
                  {publishedProgrammes[activeIndex]?.name}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-50 text-[#136F4A] border border-emerald-100 shadow-2xs">
                <span>{activeIndex + 1}</span>
                <span className="text-slate-400">/</span>
                <span>{totalPrograms}</span>
              </div>
            </div>

            {/* Stack Stage with Structural Spacer (Ensures Zero Layout Shift) */}
            <div
              className="relative w-full overflow-visible touch-pan-y"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              {/* Invisible structural spacer card sizing the container to the largest content item */}
              <div
                className="invisible pointer-events-none select-none w-[calc(100%-60px)] sm:w-[calc(100%-120px)] p-6 sm:p-8 rounded-3xl border border-transparent flex flex-col justify-between"
                aria-hidden="true"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                      {longestProg.code ? `Code: ${longestProg.code}` : 'Published Program'}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-mono">
                      {(longestProg.levels?.length || 1)} Levels
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-2xl mb-5" />
                  <h3 className="font-serif text-xl sm:text-2xl font-bold mb-2.5 leading-snug">
                    {longestProg.name}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed mb-6">
                    {longestProg.description ||
                      'Structured multi-stage pathway encompassing formal academic levels with core academic mastery.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mb-6">
                    <span className="text-[10px] sm:text-[11px] px-3 py-1 rounded-full">Levels</span>
                    <span className="text-[10px] sm:text-[11px] px-3 py-1 rounded-full">Years</span>
                  </div>
                </div>
                <div className="pt-4 border-t text-xs">Explore Syllabus</div>
              </div>

              {/* Positioned Stack Cards */}
              {publishedProgrammes.map((prog, idx) => {
                const Icon = ICONS[idx % ICONS.length];
                const levelCount = prog.levels?.length || 0;
                const isAmber = idx % 2 === 1;

                // Relative offset from current active index
                const diff = (idx - activeIndex + totalPrograms) % totalPrograms;
                const isFront = diff === 0;
                const isGlidingCurrent = isFront && glidingState?.isGliding;
                const isHovered = hoveredDiff === diff;

                // Calculate visual transform and stacking order with authentic physical angle/tilt & peek
                let transform = 'translate3d(0, 0, 0) rotate(0deg) scale(1)';
                let opacity = 1;
                let zIndex = 30;
                let pointerEvents: 'auto' | 'none' = 'auto';

                if (prefersReducedMotion) {
                  // Reduced motion: static rendering of active card with no offset peek
                  if (diff === 0) {
                    transform = 'translate3d(0, 0, 0) scale(1)';
                    opacity = 1;
                    zIndex = 30;
                    pointerEvents = 'auto';
                  } else {
                    transform = 'translate3d(0, 0, 0) scale(0.95)';
                    opacity = 0;
                    zIndex = 0;
                    pointerEvents = 'none';
                  }
                } else if (isGlidingCurrent) {
                  // Active card currently gliding out
                  if (glidingState.direction === 'next') {
                    transform = 'translate3d(-115%, 16px, 0) rotate(-7deg) scale(0.95)';
                  } else {
                    transform = 'translate3d(115%, 16px, 0) rotate(7deg) scale(0.95)';
                  }
                  opacity = 0;
                  zIndex = 35;
                  pointerEvents = 'none';
                } else if (glidingState?.isGliding) {
                  // Other cards advancing into their next position during glide
                  if (glidingState.direction === 'next') {
                    if (diff === 1) {
                      // Second card scaling up to front
                      transform = 'translate3d(0, 0, 0) rotate(0deg) scale(1)';
                      opacity = 1;
                      zIndex = 30;
                      pointerEvents = 'auto';
                    } else if (diff === 2) {
                      // Third card advancing to second peek
                      transform = isMobile
                        ? 'translate3d(24px, -6px, 0) rotate(3deg) scale(0.96)'
                        : 'translate3d(58px, -10px, 0) rotate(4.5deg) scale(0.96)';
                      opacity = 0.9;
                      zIndex = 20;
                      pointerEvents = 'auto';
                    } else {
                      transform = isMobile
                        ? 'translate3d(46px, -12px, 0) rotate(5.8deg) scale(0.92)'
                        : 'translate3d(112px, -20px, 0) rotate(8.5deg) scale(0.92)';
                      opacity = diff === 3 ? 0.6 : 0;
                      zIndex = diff === 3 ? 10 : 0;
                      pointerEvents = 'none';
                    }
                  } else {
                    // Gliding prev
                    if (diff === totalPrograms - 1) {
                      transform = 'translate3d(0, 0, 0) rotate(0deg) scale(1)';
                      opacity = 1;
                      zIndex = 30;
                      pointerEvents = 'auto';
                    } else if (diff === 0) {
                      transform = isMobile
                        ? 'translate3d(24px, -6px, 0) rotate(3deg) scale(0.96)'
                        : 'translate3d(58px, -10px, 0) rotate(4.5deg) scale(0.96)';
                      opacity = 0.9;
                      zIndex = 20;
                      pointerEvents = 'auto';
                    } else {
                      transform = isMobile
                        ? 'translate3d(46px, -12px, 0) rotate(5.8deg) scale(0.92)'
                        : 'translate3d(112px, -20px, 0) rotate(8.5deg) scale(0.92)';
                      opacity = diff === 1 ? 0.6 : 0;
                      zIndex = diff === 1 ? 10 : 0;
                      pointerEvents = 'none';
                    }
                  }
                } else {
                  // Standard stacked deck resting & hover states
                  if (diff === 0) {
                    transform = isHovered
                      ? 'translate3d(0, -6px, 0) rotate(0deg) scale(1.008)'
                      : 'translate3d(0, 0, 0) rotate(0deg) scale(1)';
                    opacity = 1;
                    zIndex = 30;
                    pointerEvents = 'auto';
                  } else if (diff === 1) {
                    // Peek Card 1: Clear right-side offset and noticeable tilt angle
                    transform = isMobile
                      ? isHovered
                        ? 'translate3d(30px, -10px, 0) rotate(4deg) scale(0.97)'
                        : 'translate3d(24px, -6px, 0) rotate(3deg) scale(0.96)'
                      : isHovered
                        ? 'translate3d(68px, -16px, 0) rotate(5.5deg) scale(0.97)'
                        : 'translate3d(58px, -10px, 0) rotate(4.5deg) scale(0.96)';
                    opacity = 0.92;
                    zIndex = 20;
                    pointerEvents = 'auto';
                  } else if (diff === 2) {
                    // Peek Card 2: Stronger right-side offset and prominent tilt angle
                    transform = isMobile
                      ? isHovered
                        ? 'translate3d(52px, -16px, 0) rotate(6.8deg) scale(0.93)'
                        : 'translate3d(46px, -12px, 0) rotate(5.8deg) scale(0.92)'
                      : isHovered
                        ? 'translate3d(122px, -26px, 0) rotate(9.8deg) scale(0.93)'
                        : 'translate3d(112px, -20px, 0) rotate(8.5deg) scale(0.92)';
                    opacity = 0.65;
                    zIndex = 10;
                    pointerEvents = 'auto';
                  } else {
                    transform = isMobile
                      ? 'translate3d(52px, -16px, 0) rotate(6.8deg) scale(0.88)'
                      : 'translate3d(122px, -26px, 0) rotate(9.8deg) scale(0.88)';
                    opacity = 0;
                    zIndex = 0;
                    pointerEvents = 'none';
                  }
                }

                const transition = prefersReducedMotion
                  ? 'none'
                  : 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease, box-shadow 360ms ease, border-color 360ms ease';

                return (
                  <div
                    key={prog.id}
                    onClick={() => {
                      if (!isFront && !glidingState?.isGliding) {
                        setActiveIndex(idx);
                      }
                    }}
                    onMouseEnter={() => setHoveredDiff(diff)}
                    onMouseLeave={() => setHoveredDiff(null)}
                    style={{
                      transform,
                      transformOrigin: 'bottom left',
                      opacity,
                      zIndex,
                      pointerEvents,
                      transition,
                    }}
                    className={`absolute top-0 left-0 w-[calc(100%-60px)] sm:w-[calc(100%-120px)] bg-white rounded-3xl border flex flex-col p-6 sm:p-8 justify-between select-none ${
                      isFront
                        ? 'border-slate-300 shadow-sm ring-1 ring-emerald-500/25 cursor-default'
                        : 'border-slate-200 shadow-xs cursor-pointer hover:border-emerald-400 hover:shadow-md'
                    }`}
                    title={!isFront ? `View ${prog.name}` : undefined}
                  >
                    <div>
                      {/* Top Header Strip: Code Badge & Level Count */}
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#136F4A] px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-100">
                          {prog.code ? `Code: ${prog.code}` : 'Published Program'}
                        </span>
                        {levelCount > 0 && (
                          <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 font-mono">
                            {levelCount} Level{levelCount > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>

                      {/* Emblem Icon Badge (Alternating Emerald & Warm Golden-Amber) */}
                      <div
                        className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-105 ${
                          isAmber
                            ? 'bg-amber-50 border-amber-200 text-[#B45309]'
                            : 'bg-emerald-50 border-emerald-100 text-[#136F4A]'
                        }`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>

                      {/* Program Title */}
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0F172A] mb-2.5 leading-snug">
                        {prog.name}
                      </h3>

                      {/* Program Description */}
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal mb-6 line-clamp-3">
                        {prog.description ||
                          (levelCount > 0
                            ? `Structured multi-stage pathway encompassing ${levelCount} formal academic level${levelCount > 1 ? 's' : ''}.`
                            : 'Authentic syllabus focusing on core academic mastery, spiritual refinement, and scholarly excellence.')}
                      </p>

                      {/* Metadata Badges */}
                      <div className="flex flex-wrap items-center gap-2 mb-6">
                        {levelCount > 0 && (
                          <span className="inline-flex items-center text-[10px] sm:text-[11px] font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                            {levelCount} {levelCount === 1 ? 'Level' : 'Levels'}
                          </span>
                        )}
                        {prog.durationYears ? (
                          <span className="inline-flex items-center text-[10px] sm:text-[11px] font-semibold px-3 py-1 rounded-full bg-amber-50 text-[#B45309] border border-amber-200/60">
                            {prog.durationYears} {prog.durationYears === 1 ? 'Year' : 'Years'}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {/* Bottom Navigation Link */}
                    <a
                      href="#curriculum"
                      onClick={(e) => handleNavClick(e, '#curriculum')}
                      className="inline-flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#136F4A] hover:text-[#0F5132] transition-colors pt-4 border-t border-slate-100 w-full group/btn cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5">
                        <span>Explore Syllabus</span>
                        <span className="text-[10px] font-normal text-slate-400">({prog.name})</span>
                      </span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                    </a>
                  </div>
                );
              })}
            </div>

            {/* Stacked Card Deck Carousel Controls */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 px-2">
              <div className="flex items-center space-x-3">
                {/* Previous Button */}
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous Program Card"
                  className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50 text-[#136F4A] flex items-center justify-center shadow-2xs hover:shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Dot Indicators */}
                <div className="flex items-center space-x-2 px-1" role="tablist" aria-label="Program Carousel Pagination">
                  {publishedProgrammes.map((prog, pIdx) => {
                    const isActive = pIdx === activeIndex;
                    return (
                      <button
                        key={prog.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`View ${prog.name}`}
                        onClick={() => {
                          if (!glidingState?.isGliding) setActiveIndex(pIdx);
                        }}
                        className={`transition-all duration-300 rounded-full cursor-pointer ${
                          isActive
                            ? 'w-7 h-2.5 bg-[#136F4A] shadow-2xs'
                            : 'w-2.5 h-2.5 bg-slate-200 hover:bg-emerald-200'
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Next Button */}
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next Program Card"
                  className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50 text-[#136F4A] flex items-center justify-center shadow-2xs hover:shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* User Guide Hint Pill */}
              <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
                <span className="text-[11px] text-slate-500">
                  Tap background cards or use arrows to cycle
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default MadrasaPublicDisciplines;