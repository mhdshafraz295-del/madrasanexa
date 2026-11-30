import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Award,
  Calendar,
  Quote,
  User,
  Sparkles,
} from 'lucide-react';
import type { ExecutiveMember, MadrasaThemeTokens } from '../../services/api';

interface MadrasaPublicExecutiveProps {
  executiveMembers: ExecutiveMember[];
  theme: MadrasaThemeTokens;
}

export const MadrasaPublicExecutive: React.FC<MadrasaPublicExecutiveProps> = ({
  executiveMembers,
  theme: _theme,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  // Filter only active members and sort by displayOrder
  const members = (executiveMembers || [])
    .filter((m) => m && m.isActive !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  const totalMembers = members.length;

  // Helper to identify President (excluding Vice President)
  const isPresident = (pos: string) => {
    const p = (pos || '').toLowerCase();
    return p.includes('president') && !p.includes('vice');
  };

  // Helper to identify Principal / Mudir
  const isPrincipal = (pos: string) => {
    const p = (pos || '').toLowerCase();
    return p.includes('principal') || p.includes('mudir');
  };

  // Partition into Featured Dual Leadership (President & Principal/Mudir) and Committee Members
  const president = members.find((m) => isPresident(m.position));
  const principal = members.find((m) => isPrincipal(m.position));
  const leadershipMembers = [president, principal].filter(Boolean) as ExecutiveMember[];
  const leadershipIds = new Set(leadershipMembers.map((m) => m.id));

  // The remaining members for the committee deck
  const committeeMembers = members.filter((m) => !leadershipIds.has(m.id));

  // Active state for committee deck
  const [activeCommitteeId, setActiveCommitteeId] = useState<string>('');

  useEffect(() => {
    if (committeeMembers.length > 0) {
      if (!activeCommitteeId || !committeeMembers.some((m) => m.id === activeCommitteeId)) {
        setActiveCommitteeId(committeeMembers[0].id);
      }
    }
  }, [committeeMembers, activeCommitteeId]);

  // Scroll entrance animation observer with reduced-motion support
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setIsRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsRevealed(true);
        }
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  if (totalMembers === 0) {
    return null;
  }

  // Derive initials
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join('');
  };

  // Committee members navigation helpers
  const currentCommitteeIdx = Math.max(
    0,
    committeeMembers.findIndex((m) => m.id === activeCommitteeId)
  );

  const activeCommitteeMember = committeeMembers[currentCommitteeIdx] || committeeMembers[0];

  const handleNextCommittee = () => {
    if (committeeMembers.length <= 1) return;
    const nextIdx = (currentCommitteeIdx + 1) % committeeMembers.length;
    setActiveCommitteeId(committeeMembers[nextIdx].id);
  };

  const handlePrevCommittee = () => {
    if (committeeMembers.length <= 1) return;
    const prevIdx = (currentCommitteeIdx - 1 + committeeMembers.length) % committeeMembers.length;
    setActiveCommitteeId(committeeMembers[prevIdx].id);
  };

  // Touch swipe support for mobile committee spotlight
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);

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
    if (distance > 40) {
      handleNextCommittee();
    } else if (distance < -40) {
      handlePrevCommittee();
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  // Window visible cards for desktop expanding track (max 5 persistent cards around active)
  const getVisibleCommitteeCards = () => {
    const len = committeeMembers.length;
    if (len <= 5) {
      return committeeMembers;
    }
    const idx = currentCommitteeIdx;
    const windowedIndices = [
      (idx - 2 + len) % len,
      (idx - 1 + len) % len,
      idx,
      (idx + 1) % len,
      (idx + 2) % len,
    ];
    return windowedIndices.map((i) => committeeMembers[i]);
  };

  const visibleCommitteeCards = getVisibleCommitteeCards();

  return (
    <section
      id="executive-board"
      ref={containerRef}
      className="scroll-mt-28 py-8 sm:py-12 overflow-x-clip"
      aria-label="Executive Board & Leadership"
    >
      <style>{`
        .exec-reveal-up {
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 700ms cubic-bezier(0.22, 1, 0.36, 1), transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .exec-reveal-up.is-revealed {
          opacity: 1 !important;
          transform: translateY(0) !important;
        }
        @media (prefers-reduced-motion: reduce) {
          .exec-reveal-up {
            opacity: 1 !important;
            transform: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* Section Header */}
      <div className={`text-center max-w-3xl mx-auto mb-10 sm:mb-12 px-4 exec-reveal-up ${isRevealed ? 'is-revealed' : ''}`}>
        <div className="inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#136F4A] mb-2.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-2xs">
          <ShieldCheck className="w-3.5 h-3.5 text-[#136F4A]" />
          <span>Governance & Leadership</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-serif font-bold tracking-tight text-[#0F172A] mb-3">
          Executive Committee & Board
        </h2>
        <div className="w-16 h-1 bg-[#136F4A] mx-auto rounded-full mb-3" />
        <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
          Guiding the institution with visionary leadership, steadfast Islamic stewardship, and devoted community governance.
        </p>
      </div>

      {/* ========================================================= */}
      {/* 1. TOP DUAL LEADERSHIP SPOTLIGHT (President & Mudir)     */}
      {/* ========================================================= */}
      {leadershipMembers.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-12 sm:mb-16">
          <div
            className={`grid grid-cols-1 ${
              leadershipMembers.length > 1 ? 'md:grid-cols-2' : 'max-w-2xl mx-auto'
            } gap-6`}
          >
            {leadershipMembers.map((leader, lIdx) => {
              const delayClass = lIdx === 0 ? '' : 'delay-150';

              return (
                <div
                  key={leader.id}
                  className={`exec-reveal-up ${isRevealed ? 'is-revealed' : ''} ${delayClass} bg-white rounded-[26px] border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col sm:flex-row relative group overflow-hidden`}
                >
                  {/* Left Content Pane */}
                  <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between space-y-4 relative z-10">
                    {/* Floating Pill Role Badge & Term Period */}
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#136F4A] text-white shadow-2xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                        <span>{leader.position}</span>
                      </span>
                      {leader.termPeriod && (
                        <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-[#B45309] border border-amber-200/80 shadow-2xs">
                          <Calendar className="w-3 h-3 text-[#B45309]" />
                          <span>{leader.termPeriod}</span>
                        </span>
                      )}
                    </div>

                    {/* Leadership Message / Quote */}
                    <div className="relative py-1">
                      <Quote className="w-5 h-5 text-emerald-200 absolute -top-1 -left-1 pointer-events-none" />
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-700 font-medium italic pl-4 line-clamp-5">
                        {leader.messageOrBio
                          ? `"${leader.messageOrBio}"`
                          : '"Dedicated to uplifting Islamic scholarship, preserving sacred traditions, and guiding students and teachers with steadfast wisdom and community service."'}
                      </p>
                    </div>

                    {/* Name & Qualifications */}
                    <div className="pt-2 border-t border-slate-100">
                      <h3 className="text-lg sm:text-xl font-bold font-serif text-[#0F172A] group-hover:text-[#136F4A] transition-colors tracking-tight">
                        {leader.fullName}
                      </h3>
                      {leader.qualification && (
                        <div className="text-xs sm:text-sm font-semibold text-[#136F4A] mt-0.5 flex items-center space-x-1.5">
                          <Award className="w-3.5 h-3.5 text-[#136F4A] shrink-0" />
                          <span>{leader.qualification}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Rounded Portrait Pane */}
                  <div className="w-full sm:w-[200px] md:w-[220px] lg:w-[230px] shrink-0 p-3 sm:p-3.5 flex items-center justify-center bg-slate-50">
                    <div className="w-full h-56 sm:h-full min-h-[220px] rounded-2xl overflow-hidden bg-white border border-slate-200/80 relative shadow-2xs">
                      {leader.photoUrl ? (
                        <>
                          <img
                            src={leader.photoUrl}
                            alt={leader.fullName}
                            className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                            loading="eager"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              const fallback = e.currentTarget.parentElement?.querySelector('.exec-fallback-avatar');
                              if (fallback) (fallback as HTMLElement).style.display = 'flex';
                            }}
                          />
                          <div className="exec-fallback-avatar hidden w-full h-full flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                            <span className="text-3xl font-bold font-serif">{getInitials(leader.fullName)}</span>
                            <User className="w-6 h-6 mt-1.5 opacity-40" />
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                          <span className="text-3xl font-bold font-serif">{getInitials(leader.fullName)}</span>
                          <User className="w-6 h-6 mt-1.5 opacity-40" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. BOARD & COMMITTEE MEMBERS (PERSISTENT-CARD EXPANDING)  */}
      {/* ========================================================= */}
      {committeeMembers.length > 0 && (
        <div className={`max-w-6xl mx-auto px-4 xl:px-6 relative exec-reveal-up ${isRevealed ? 'is-revealed' : ''}`}>
          {/* Subheader if Leadership Spotlight is also present */}
          {leadershipMembers.length > 0 && (
            <div className="text-center mb-6 sm:mb-8">
              <div className="inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#136F4A] px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#136F4A]" />
                <span>Board of Management & Committee Members</span>
              </div>
            </div>
          )}

          {/* DESKTOP EXPANDING DECK TRACK */}
          <div className="hidden lg:block">
            <div className="flex items-stretch justify-center gap-3.5 xl:gap-4 max-w-6xl mx-auto overflow-hidden py-3">
              {visibleCommitteeCards.map((member) => {
                const isCurrent = member.id === activeCommitteeId;
                return (
                  <div
                    key={member.id}
                    onClick={() => !isCurrent && setActiveCommitteeId(member.id)}
                    className={`h-[380px] overflow-hidden shrink-0 transition-[width,flex-basis,transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isCurrent
                        ? 'w-[560px] xl:w-[640px] rounded-[28px] bg-white border border-slate-200/90 shadow-md relative flex select-text'
                        : 'w-[115px] xl:w-[130px] rounded-[22px] cursor-pointer relative group border border-slate-200/80 bg-slate-50 shadow-2xs hover:shadow-md hover:-translate-y-1 hover:border-emerald-300 select-none'
                    }`}
                    title={!isCurrent ? `View ${member.fullName} (${member.position})` : undefined}
                  >
                    {isCurrent ? (
                      /* EXPANDED ACTIVE CARD CONTENT (image_62de46.jpg style) */
                      <>
                        {/* Left Text Pane */}
                        <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between overflow-hidden relative z-10 transition-opacity duration-300 delay-150">
                          {/* Top: Floating Pill Role & Term */}
                          <div className="flex items-center flex-wrap gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#136F4A] text-white shadow-2xs">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                              <span>{member.position}</span>
                            </span>
                            {member.termPeriod && (
                              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-[#B45309] border border-amber-200/80 shadow-2xs">
                                <Calendar className="w-3 h-3 text-[#B45309]" />
                                <span>{member.termPeriod}</span>
                              </span>
                            )}
                          </div>

                          {/* Middle: Crisp Quote */}
                          <div className="relative my-auto py-2">
                            <Quote className="w-5 h-5 text-emerald-200 absolute -top-1 -left-1 pointer-events-none" />
                            <p className="text-xs sm:text-sm xl:text-[14.5px] leading-relaxed text-slate-700 font-medium italic pl-4 line-clamp-4">
                              {member.messageOrBio
                                ? `"${member.messageOrBio}"`
                                : '"Devoted to preserving sacred Islamic knowledge, nurturing steadfast character, and serving the students and community with integrity."'}
                            </p>
                          </div>

                          {/* Bottom: Name & Qualifications */}
                          <div className="pt-2 border-t border-slate-100">
                            <h4 className="text-lg xl:text-xl font-bold font-serif text-[#0F172A] truncate tracking-tight">
                              {member.fullName}
                            </h4>
                            {member.qualification && (
                              <div className="text-xs font-semibold text-[#136F4A] mt-0.5 flex items-center space-x-1.5 truncate">
                                <Award className="w-3.5 h-3.5 text-[#136F4A] shrink-0" />
                                <span className="truncate">{member.qualification}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Right Rounded Portrait Frame */}
                        <div className="w-[220px] xl:w-[250px] shrink-0 p-3 sm:p-3.5 flex items-center justify-center bg-slate-50">
                          <div className="w-full h-full rounded-2xl overflow-hidden bg-white border border-slate-200/80 relative shadow-2xs">
                            {member.photoUrl ? (
                              <>
                                <img
                                  src={member.photoUrl}
                                  alt={member.fullName}
                                  className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                                  loading="eager"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    const fb = e.currentTarget.parentElement?.querySelector('.exec-fallback-avatar');
                                    if (fb) (fb as HTMLElement).style.display = 'flex';
                                  }}
                                />
                                <div className="exec-fallback-avatar hidden w-full h-full flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                                  <span className="text-3xl font-bold font-serif">{getInitials(member.fullName)}</span>
                                  <User className="w-6 h-6 mt-1.5 opacity-40" />
                                </div>
                              </>
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                                <span className="text-3xl font-bold font-serif">{getInitials(member.fullName)}</span>
                                <User className="w-6 h-6 mt-1.5 opacity-40" />
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    ) : (
                      /* COLLAPSED CARD CONTENT */
                      <>
                        {member.photoUrl ? (
                          <>
                            <img
                              src={member.photoUrl}
                              alt={member.fullName}
                              className="w-full h-full object-cover object-top brightness-95 group-hover:brightness-100 group-hover:scale-105 transition-all duration-500"
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const fb = e.currentTarget.parentElement?.querySelector('.exec-fallback-mini');
                                if (fb) (fb as HTMLElement).style.display = 'flex';
                              }}
                            />
                            <div className="exec-fallback-mini hidden w-full h-full flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                              <span className="text-xl font-bold font-serif">{getInitials(member.fullName)}</span>
                              <User className="w-4 h-4 mt-1 opacity-50" />
                            </div>
                          </>
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                            <span className="text-xl font-bold font-serif">{getInitials(member.fullName)}</span>
                            <User className="w-4 h-4 mt-1 opacity-50" />
                          </div>
                        )}
                        {/* Bottom overlay with Floating Pill Position & Name */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/30 to-transparent flex flex-col justify-end p-2.5 text-center">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#136F4A] text-white truncate max-w-full mb-1 shadow-2xs">
                            {member.position}
                          </span>
                          <span className="text-xs font-bold text-white truncate">
                            {member.fullName.split(' ')[0]}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Navigation Counter */}
            {committeeMembers.length > 1 && (
              <div className="mt-5 flex items-center justify-center">
                <span className="text-xs font-semibold text-slate-700 px-3.5 py-1 rounded-full bg-slate-100 border border-slate-200">
                  {currentCommitteeIdx + 1} of {committeeMembers.length}
                </span>
              </div>
            )}
          </div>

          {/* MOBILE / TABLET COMMITTEE LAYOUT */}
          <div
            className="block lg:hidden max-w-md mx-auto touch-pan-y"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {/* Single Spotlight Card (image_62de46.jpg inspired) */}
            <div className="w-full rounded-[24px] sm:rounded-[28px] bg-white border border-slate-200/90 shadow-sm overflow-hidden">
              {/* Rounded Portrait Frame on Top */}
              <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-slate-50">
                {activeCommitteeMember.photoUrl ? (
                  <>
                    <img
                      src={activeCommitteeMember.photoUrl}
                      alt={activeCommitteeMember.fullName}
                      className="w-full h-full object-cover object-top"
                      loading="eager"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const fb = e.currentTarget.parentElement?.querySelector('.exec-active-fallback');
                        if (fb) (fb as HTMLElement).style.display = 'flex';
                      }}
                    />
                    <div className="exec-active-fallback hidden w-full h-full flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                      <span className="text-4xl font-serif font-bold">{getInitials(activeCommitteeMember.fullName)}</span>
                      <User className="w-7 h-7 mt-2 opacity-40" />
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                    <span className="text-4xl font-serif font-bold">{getInitials(activeCommitteeMember.fullName)}</span>
                    <User className="w-7 h-7 mt-2 opacity-40" />
                  </div>
                )}

                {/* Floating Pill Role Badge on Portrait */}
                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#136F4A] text-white shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                  <span>{activeCommitteeMember.position}</span>
                </div>

                {/* Floating Term Badge on Portrait */}
                {activeCommitteeMember.termPeriod && (
                  <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 text-[#B45309] border border-amber-200/80 shadow-xs flex items-center space-x-1">
                    <Calendar className="w-3 h-3 text-[#B45309]" />
                    <span>{activeCommitteeMember.termPeriod}</span>
                  </div>
                )}
              </div>

              {/* Card Details & Quote */}
              <div className="p-5 sm:p-6 space-y-3 bg-white">
                <div>
                  <h4 className="text-lg sm:text-xl font-bold font-serif text-[#0F172A] tracking-tight">
                    {activeCommitteeMember.fullName}
                  </h4>
                  {activeCommitteeMember.qualification && (
                    <div className="text-xs sm:text-sm font-semibold text-[#136F4A] mt-0.5 flex items-center space-x-1.5">
                      <Award className="w-3.5 h-3.5 text-[#136F4A] shrink-0" />
                      <span>{activeCommitteeMember.qualification}</span>
                    </div>
                  )}
                </div>

                <div className="relative pl-3.5 border-l-2 border-[#136F4A] py-1 bg-slate-50/70 rounded-r-xl">
                  <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed line-clamp-4">
                    {activeCommitteeMember.messageOrBio
                      ? `"${activeCommitteeMember.messageOrBio}"`
                      : '"Devoted to preserving sacred Islamic knowledge, nurturing steadfast character, and serving the community with vision and integrity."'}
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile Controls & Avatar Selector */}
            {committeeMembers.length > 1 && (
              <div className="mt-4 space-y-3">
                {/* Counter */}
                <div className="flex items-center justify-center">
                  <span className="text-xs font-semibold text-slate-700 px-3.5 py-1 rounded-full bg-slate-100 border border-slate-200">
                    {currentCommitteeIdx + 1} of {committeeMembers.length}
                  </span>
                </div>

                {/* Avatar Strip */}
                <div className="w-full overflow-x-auto no-scrollbar py-1 px-1 flex items-center justify-center">
                  <div className="inline-flex items-center space-x-2">
                    {committeeMembers.map((member) => {
                      const isCurrent = member.id === activeCommitteeId;
                      return (
                        <button
                          key={`mob-avatar-${member.id}`}
                          type="button"
                          onClick={() => setActiveCommitteeId(member.id)}
                          className={`relative shrink-0 p-0.5 rounded-xl transition-all ${
                            isCurrent ? 'scale-110 opacity-100' : 'opacity-60 hover:opacity-100'
                          }`}
                          title={`${member.fullName} (${member.position})`}
                        >
                          <div
                            className={`w-11 h-11 rounded-xl overflow-hidden bg-slate-100 flex items-center justify-center border-2 transition-all ${
                              isCurrent
                                ? 'border-[#136F4A] ring-2 ring-[#136F4A]/30 shadow-xs'
                                : 'border-slate-200'
                            }`}
                          >
                            {member.photoUrl ? (
                              <img
                                src={member.photoUrl}
                                alt={member.fullName}
                                className="w-full h-full object-cover object-top"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <span className="text-[11px] font-bold text-[#136F4A]">
                                {getInitials(member.fullName)}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default MadrasaPublicExecutive;
