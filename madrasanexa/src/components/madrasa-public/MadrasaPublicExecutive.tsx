import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Award,
  Calendar,
  Quote,
  User,
  Sparkles,
  ArrowDownRight,
  ArrowUpRight,
  X,
  ChevronDown,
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
  const [selectedMember, setSelectedMember] = useState<ExecutiveMember | null>(null);
  const [showAllCommittee, setShowAllCommittee] = useState(false);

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

  // The remaining members for the Board & Committee Cards
  const committeeMembers = members.filter((m) => !leadershipIds.has(m.id));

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

  // Derive initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join('');
  };

  // Visible committee cards (initial 6 or all when expanded)
  const visibleCommittee = showAllCommittee
    ? committeeMembers
    : committeeMembers.slice(0, 6);

  // Helper to render an individual card in cf8fcafdb85cf4b93d0d2e2810562323.jpg style
  const renderMemberCard = (
    member: ExecutiveMember,
    isLeadership = false,
    staggerClass = ''
  ) => {
    return (
      <div
        key={member.id}
        onClick={() => setSelectedMember(member)}
        className={`bg-white rounded-[26px] sm:rounded-[28px] border border-slate-200/90 shadow-xs hover:shadow-lg transition-all duration-500 flex flex-col overflow-hidden group relative cursor-pointer hover:-translate-y-2 ${staggerClass}`}
      >
        {/* Top Portrait Frame with Rounded Container */}
        <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-slate-100">
          {member.photoUrl ? (
            <>
              <img
                src={member.photoUrl}
                alt={member.fullName}
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const fb = e.currentTarget.parentElement?.querySelector('.exec-fallback-avatar');
                  if (fb) (fb as HTMLElement).style.display = 'flex';
                }}
              />
              <div className="exec-fallback-avatar hidden w-full h-full flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                <span className="text-4xl font-serif font-bold">{getInitials(member.fullName)}</span>
                <User className="w-8 h-8 mt-2 opacity-40" />
              </div>
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
              <span className="text-4xl font-serif font-bold">{getInitials(member.fullName)}</span>
              <User className="w-8 h-8 mt-2 opacity-40" />
            </div>
          )}

          {/* Gentle top gradient overlay to make floating tags pop cleanly */}
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/25 via-black/5 to-transparent pointer-events-none" />

          {/* Floating Pill Role Tag with Crisp Directional Pointer Triangle (cf8fcafdb85cf4b93d0d2e2810562323.jpg style) */}
          <div className="absolute top-4 left-4 z-20 max-w-[calc(100%-4.5rem)]">
            <div className="relative inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider bg-[#136F4A] text-white shadow-md border border-white/30 backdrop-blur-xs group-hover:bg-[#0F5132] transition-colors">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse shrink-0" />
              <span className="truncate">{member.position}</span>
              <ArrowDownRight className="w-3.5 h-3.5 text-emerald-200 shrink-0 group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform" />

              {/* Crisp Directional Pointer Triangle Pointing Directly Toward the Portrait */}
              <span
                className="absolute -bottom-1.5 left-5 w-0 h-0 border-x-[5px] border-x-transparent border-t-[6px] border-t-[#136F4A] group-hover:border-t-[#0F5132] transition-colors"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Floating Term / Tenure Badge (top-right) */}
          {member.termPeriod && (
            <div className="absolute top-4 right-4 z-20">
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold bg-white/95 text-[#B45309] border border-amber-200/80 shadow-xs backdrop-blur-xs">
                <Calendar className="w-3 h-3 text-[#B45309] shrink-0" />
                <span>{member.termPeriod}</span>
              </div>
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 space-y-3.5 bg-white">
          <div>
            <h3 className="text-lg sm:text-xl font-serif font-bold text-[#0F172A] tracking-tight group-hover:text-[#136F4A] transition-colors line-clamp-1">
              {member.fullName}
            </h3>
            {member.qualification && (
              <div className="text-xs sm:text-sm font-semibold text-[#136F4A] mt-0.5 flex items-center space-x-1.5 truncate">
                <Award className="w-3.5 h-3.5 text-[#136F4A] shrink-0" />
                <span className="truncate">{member.qualification}</span>
              </div>
            )}
          </div>

          {/* Quote / Bio Container */}
          <div className="relative pl-3.5 border-l-2 border-[#136F4A] py-1 bg-slate-50/70 rounded-r-xl">
            <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed line-clamp-3">
              {member.messageOrBio
                ? `"${member.messageOrBio}"`
                : isLeadership
                ? '"Dedicated to uplifting Islamic scholarship, preserving sacred traditions, and guiding students and teachers with steadfast wisdom."'
                : '"Devoted to preserving sacred Islamic knowledge, nurturing steadfast character, and serving the community with vision and integrity."'}
            </p>
          </div>

          {/* Card Footer: Subtle View Details Indicator */}
          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-500 group-hover:text-[#136F4A] transition-colors">
            <span>Official Committee Record</span>
            <span className="inline-flex items-center gap-1 text-[#136F4A] font-bold">
              <span>View Dossier</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </div>
    );
  };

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
      <div className={`text-center max-w-3xl mx-auto mb-10 sm:mb-14 px-4 exec-reveal-up ${isRevealed ? 'is-revealed' : ''}`}>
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
        <div className={`max-w-5xl mx-auto px-4 sm:px-6 mb-12 sm:mb-16 exec-reveal-up ${isRevealed ? 'is-revealed' : ''}`}>
          <div
            className={`grid grid-cols-1 ${
              leadershipMembers.length > 1 ? 'md:grid-cols-2' : 'max-w-md mx-auto'
            } gap-6 sm:gap-8 items-start`}
          >
            {leadershipMembers.map((leader, idx) => {
              // Gentle staggered elevation for dual leadership
              const stagger = idx === 0 ? 'md:-translate-y-2' : 'md:translate-y-2';
              return renderMemberCard(leader, true, stagger);
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. BOARD OF MANAGEMENT & COMMITTEE MEMBERS CARDS GRID    */}
      {/* ========================================================= */}
      {committeeMembers.length > 0 && (
        <div className={`max-w-6xl mx-auto px-4 sm:px-6 exec-reveal-up ${isRevealed ? 'is-revealed' : ''}`}>
          {/* Subheader if Leadership Spotlight is also present */}
          {leadershipMembers.length > 0 && (
            <div className="text-center mb-8 sm:mb-10">
              <div className="inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#136F4A] px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#136F4A]" />
                <span>Board of Management & Committee Members</span>
              </div>
            </div>
          )}

          {/* Staggered Rhythmic 3-Column Cards Grid (cf8fcafdb85cf4b93d0d2e2810562323.jpg rhythm) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-start">
            {visibleCommittee.map((member, idx) => {
              // Staggered rhythmic floating offsets on tablet and desktop
              let stagger = '';
              const col3 = idx % 3;
              if (col3 === 0) {
                stagger = 'lg:translate-y-0 sm:odd:-translate-y-1';
              } else if (col3 === 1) {
                stagger = 'lg:translate-y-6 sm:even:translate-y-2';
              } else {
                stagger = 'lg:translate-y-2 sm:odd:-translate-y-1';
              }

              return renderMemberCard(member, false, stagger);
            })}
          </div>

          {/* Navigation & Pagination Controls (View All / Collapse) */}
          {committeeMembers.length > 6 && (
            <div className="mt-12 sm:mt-14 flex flex-col items-center justify-center space-y-3">
              <button
                type="button"
                onClick={() => setShowAllCommittee((prev) => !prev)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-emerald-50 text-[#136F4A] border-2 border-emerald-600/30 font-bold text-xs uppercase tracking-wider shadow-xs hover:shadow-sm transition-all cursor-pointer"
              >
                <span>
                  {showAllCommittee
                    ? 'Show Less'
                    : `View All ${committeeMembers.length} Committee Members`}
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-300 ${
                    showAllCommittee ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <span className="text-xs text-slate-500">
                Showing {visibleCommittee.length} of {committeeMembers.length} Committee Members
              </span>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. FULL DOSSIER / DETAIL MODAL (ON CARD CLICK)            */}
      {/* ========================================================= */}
      {selectedMember && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/70 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="bg-white rounded-[28px] max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedMember(null)}
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Portrait Header */}
            <div className="relative h-64 sm:h-72 w-full bg-slate-100">
              {selectedMember.photoUrl ? (
                <img
                  src={selectedMember.photoUrl}
                  alt={selectedMember.fullName}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                  <span className="text-4xl font-serif font-bold">{getInitials(selectedMember.fullName)}</span>
                  <User className="w-8 h-8 mt-2 opacity-40" />
                </div>
              )}

              {/* Floating Role Pill Badge with Pointer Triangle */}
              <div className="absolute top-4 left-4 z-10 max-w-[calc(100%-4.5rem)]">
                <div className="relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#136F4A] text-white shadow-md border border-white/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse shrink-0" />
                  <span className="truncate">{selectedMember.position}</span>
                  <ArrowDownRight className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
                  <span
                    className="absolute -bottom-1.5 left-5 w-0 h-0 border-x-[5px] border-x-transparent border-t-[6px] border-t-[#136F4A]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Floating Term Badge */}
              {selectedMember.termPeriod && (
                <div className="absolute top-4 right-14 z-10">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/95 text-[#B45309] border border-amber-200 shadow-xs">
                    <Calendar className="w-3.5 h-3.5 text-[#B45309]" />
                    <span>{selectedMember.termPeriod}</span>
                  </span>
                </div>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-7 space-y-4">
              <div>
                <h3 className="text-2xl font-serif font-bold text-[#0F172A] tracking-tight">
                  {selectedMember.fullName}
                </h3>
                {selectedMember.qualification && (
                  <div className="text-sm font-semibold text-[#136F4A] mt-1 flex items-center space-x-1.5">
                    <Award className="w-4 h-4 text-[#136F4A] shrink-0" />
                    <span>{selectedMember.qualification}</span>
                  </div>
                )}
              </div>

              <div className="relative pl-4 border-l-3 border-[#136F4A] py-1 bg-slate-50 rounded-r-2xl">
                <Quote className="w-5 h-5 text-emerald-300 mb-1" />
                <p className="text-sm text-slate-700 italic leading-relaxed">
                  {selectedMember.messageOrBio
                    ? `"${selectedMember.messageOrBio}"`
                    : '"Devoted to preserving sacred Islamic knowledge, nurturing steadfast character, and serving the students and community with integrity and vision."'}
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="px-5 py-2 rounded-full bg-[#136F4A] hover:bg-[#0F5132] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default MadrasaPublicExecutive;
