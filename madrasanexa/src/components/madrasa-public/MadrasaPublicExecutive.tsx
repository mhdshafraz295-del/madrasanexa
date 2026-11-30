import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Award,
  Calendar,
  Quote,
  ChevronLeft,
  ChevronRight,
  User,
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

  // The remaining members for the persistent-card expanding deck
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

  const handlePrevCommittee = () => {
    if (committeeMembers.length <= 1) return;
    const prevIdx = (currentCommitteeIdx - 1 + committeeMembers.length) % committeeMembers.length;
    setActiveCommitteeId(committeeMembers[prevIdx].id);
  };

  const handleNextCommittee = () => {
    if (committeeMembers.length <= 1) return;
    const nextIdx = (currentCommitteeIdx + 1) % committeeMembers.length;
    setActiveCommitteeId(committeeMembers[nextIdx].id);
  };

  // Window visible cards for persistent-card expanding track (max 5 persistent cards around active)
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
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 px-4">
        <div className="scroll-reveal-text inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#136F4A] mb-2.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-2xs">
          <ShieldCheck className="w-3.5 h-3.5 text-[#136F4A]" />
          <span>Governance & Leadership</span>
        </div>
        <h2 className="scroll-reveal-text delay-100 text-2xl sm:text-4xl font-serif font-bold tracking-tight text-[#0F172A] mb-3">
          Executive Committee & Board
        </h2>
        <div className="scroll-reveal-text delay-150 w-16 h-1 bg-[#136F4A] mx-auto rounded-full mb-3" />
        <p className="scroll-reveal-text delay-200 text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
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
              const isOdd = lIdx % 2 === 0;
              const motionClass = isOdd ? 'scroll-reveal-pinned-card-left' : 'scroll-reveal-pinned-card-right';
              const delayClass = lIdx === 0 ? 'delay-100' : 'delay-200';

              return (
                <div
                  key={leader.id}
                  className={`${motionClass} ${delayClass} bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col sm:flex-row relative group`}
                >
                  {/* Minimalist Pinned Clasp Cue */}
                  <div className="pinned-card-cue" aria-hidden="true" />
                  {/* Left Content Pane */}
                  <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between space-y-4 relative z-10">
                    {/* Badges: Clean Forest Green Leadership Pill + Term Period */}
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#136F4A] text-white shadow-2xs">
                        <ShieldCheck className="w-3.5 h-3.5 text-white shrink-0" />
                        <span>{leader.position}</span>
                      </span>
                      {leader.termPeriod && (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 border border-slate-200 text-slate-700">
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

                  {/* Right Portrait Pane */}
                  <div className="w-full sm:w-[200px] md:w-[220px] lg:w-[230px] shrink-0 p-3 sm:p-3.5 flex items-center justify-center bg-slate-50">
                    <div className="w-full h-56 sm:h-full min-h-[220px] rounded-2xl overflow-hidden bg-white border border-slate-200 relative shadow-2xs">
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
        <div className="max-w-6xl mx-auto px-4 xl:px-6 relative scroll-reveal-frame-expand">
          {/* Subheader if Leadership Spotlight is also present */}
          {leadershipMembers.length > 0 && (
            <div className="text-center mb-6 sm:mb-8">
              <div className="inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#136F4A] px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-2xs">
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
                        ? 'w-[560px] xl:w-[640px] rounded-3xl bg-white border border-slate-200 shadow-lg relative flex select-text'
                        : 'w-[115px] xl:w-[130px] rounded-2xl cursor-pointer relative group border border-slate-200 bg-slate-50 shadow-xs hover:shadow-md hover:-translate-y-1 select-none'
                    }`}
                    title={!isCurrent ? `View ${member.fullName} (${member.position})` : undefined}
                  >
                    {isCurrent ? (
                      /* EXPANDED ACTIVE CARD CONTENT */
                      <>
                        {/* Left Text Pane */}
                        <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between overflow-hidden relative z-10 transition-opacity duration-300 delay-150">
                          {/* Top: Position & Term */}
                          <div className="flex items-center flex-wrap gap-2">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#136F4A] text-white shadow-2xs">
                              {member.position}
                            </span>
                            {member.termPeriod && (
                              <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 border border-slate-200 text-slate-700">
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

                        {/* Right Portrait Frame */}
                        <div className="w-[220px] xl:w-[250px] shrink-0 p-3 flex items-center justify-center bg-slate-50">
                          <div className="w-full h-full rounded-2xl overflow-hidden bg-white border border-slate-200 relative shadow-2xs">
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
                        {/* Bottom dark navy overlay with Name & Position */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/30 to-transparent flex flex-col justify-end p-2.5 text-center">
                          <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-[#136F4A] text-white truncate max-w-full mb-1">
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

            {/* Desktop Navigation Controls: Prev/Next & Counter */}
            {committeeMembers.length > 1 && (
              <div className="mt-5 flex items-center justify-center space-x-4">
                <button
                  type="button"
                  onClick={handlePrevCommittee}
                  aria-label="Previous Committee Member"
                  className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-[#136F4A] flex items-center justify-center shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <span className="text-xs font-semibold text-slate-700 px-3 py-1 rounded-full bg-slate-100 border border-slate-200">
                  {currentCommitteeIdx + 1} of {committeeMembers.length}
                </span>

                <button
                  type="button"
                  onClick={handleNextCommittee}
                  aria-label="Next Committee Member"
                  className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-[#136F4A] flex items-center justify-center shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* MOBILE / TABLET COMMITTEE LAYOUT */}
          <div className="block lg:hidden max-w-md mx-auto">
            {/* Single Spotlight Card */}
            <div className="w-full rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              {/* Portrait Top Frame */}
              <div className="relative h-60 sm:h-72 w-full overflow-hidden bg-slate-50">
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

                {/* Position Pill Floating Bottom-Left */}
                <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#136F4A] text-white shadow-xs">
                  {activeCommitteeMember.position}
                </div>

                {/* Term Period Floating Bottom-Right */}
                {activeCommitteeMember.termPeriod && (
                  <div className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 border border-slate-200 text-slate-700 shadow-xs flex items-center space-x-1">
                    <Calendar className="w-3 h-3 text-[#B45309]" />
                    <span>{activeCommitteeMember.termPeriod}</span>
                  </div>
                )}
              </div>

              {/* Details & Quote */}
              <div className="p-5 sm:p-6 space-y-3">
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

                <div className="relative pl-3 border-l-2 border-emerald-500 py-1">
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
              <div className="mt-5 space-y-3.5">
                {/* Prev / Next & Counter */}
                <div className="flex items-center justify-center space-x-4">
                  <button
                    type="button"
                    onClick={handlePrevCommittee}
                    aria-label="Previous Committee Member"
                    className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-[#136F4A] flex items-center justify-center shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-semibold text-slate-700 px-3 py-1 rounded-full bg-slate-100 border border-slate-200">
                    {currentCommitteeIdx + 1} of {committeeMembers.length}
                  </span>
                  <button
                    type="button"
                    onClick={handleNextCommittee}
                    aria-label="Next Committee Member"
                    className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-[#136F4A] flex items-center justify-center shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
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
