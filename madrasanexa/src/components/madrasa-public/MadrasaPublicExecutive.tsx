import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Award,
  Calendar,
  User,
  Sparkles,
  ArrowDown,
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

  // Helper to identify Gold Leadership (President & Principal / Mudir)
  const isGoldLeadership = (pos: string) => {
    return isPresident(pos) || isPrincipal(pos);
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
          observer.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -40px 0px' }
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

  // Helper to render an individual card with HIGHER OUTSIDE position tag & INSIDE date badge
  const renderMemberCard = (
    member: ExecutiveMember,
    isLeadership = false,
    staggerClass = '',
    delayMs = 0
  ) => {
    const isGold = isGoldLeadership(member.position);

    return (
      <div
        key={member.id}
        className={`overflow-visible ${staggerClass}`}
      >
        <div
          className={`bg-white rounded-[26px] sm:rounded-[28px] border border-slate-200/90 shadow-xs hover:shadow-lg transition-all duration-500 flex flex-col overflow-visible group relative exec-card-drop ${
            isRevealed ? 'is-dropped' : ''
          }`}
          style={{
            transitionDelay: isRevealed ? `${delayMs}ms` : '0ms',
          }}
        >
          {/* Elevated Floating Position Pill Tag Placed Higher OUTSIDE the Card Frame (-top-11 sm:-top-12) with Detached Gap & Downward Pointer */}
          <div className="absolute -top-11 sm:-top-12 left-4 sm:left-6 z-20 overflow-visible max-w-[calc(100%-4.5rem)]">
            <div
              className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white shadow-md border border-white/30 overflow-visible ${
                isGold ? 'exec-gold-badge' : 'bg-[#136F4A] group-hover:bg-[#0F5132] transition-colors'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full animate-pulse shrink-0 ${
                  isGold ? 'bg-amber-200' : 'bg-emerald-300'
                }`}
              />
              <span className="truncate max-w-[170px] sm:max-w-[210px]">{member.position}</span>
              <ArrowDown
                className={`w-3.5 h-3.5 shrink-0 group-hover:translate-y-0.5 transition-transform ${
                  isGold ? 'text-amber-100' : 'text-emerald-200'
                }`}
              />

              {/* Sharp Pointed Callout Pointer Aiming Down Directly at Card */}
              <svg
                className="absolute -bottom-2.5 sm:-bottom-3 left-5 sm:left-6 w-3.5 sm:w-4 h-3 sm:h-3.5 overflow-visible pointer-events-none drop-shadow-xs"
                viewBox="0 0 14 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M0 0 L14 0 L7 12 Z"
                  className={
                    isGold
                      ? 'fill-[#B45309]'
                      : 'fill-[#136F4A] group-hover:fill-[#0F5132] transition-colors'
                  }
                />
              </svg>
            </div>
          </div>

          {/* Top Portrait Frame with Generous Height & Unclipped Framing */}
          <div className="relative h-80 sm:h-92 md:h-96 w-full overflow-hidden bg-slate-50 rounded-t-[25px] sm:rounded-t-[27px]">
            {/* Term / Tenure Badge Placed INSIDE the Card (Top-Right of Portrait) */}
            {member.termPeriod && (
              <div className="absolute top-3 right-3 z-10">
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold bg-white/95 text-[#B45309] border border-amber-200/90 shadow-xs backdrop-blur-xs">
                  <Calendar className="w-3 h-3 text-[#B45309] shrink-0" />
                  <span>{member.termPeriod}</span>
                </div>
              </div>
            )}

            {member.photoUrl ? (
              <>
                <img
                  src={member.photoUrl}
                  alt={member.fullName}
                  className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-103"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fb = e.currentTarget.parentElement?.querySelector('.exec-fallback-avatar');
                    if (fb) (fb as HTMLElement).style.display = 'flex';
                  }}
                />
                <div className="exec-fallback-avatar hidden w-full h-full flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                  <span className="text-5xl font-serif font-bold">{getInitials(member.fullName)}</span>
                  <User className="w-10 h-10 mt-3 opacity-40" />
                </div>
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                <span className="text-5xl font-serif font-bold">{getInitials(member.fullName)}</span>
                <User className="w-10 h-10 mt-3 opacity-40" />
              </div>
            )}
          </div>

          {/* Card Body */}
          <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 space-y-3.5 bg-white rounded-b-[25px] sm:rounded-b-[27px]">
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
        .exec-header-reveal {
          opacity: 0;
          transform: translateY(-24px);
          transition: opacity 650ms cubic-bezier(0.16, 1, 0.3, 1), transform 750ms cubic-bezier(0.34, 1.25, 0.64, 1);
        }
        .exec-header-reveal.is-revealed {
          opacity: 1 !important;
          transform: translateY(0) !important;
        }
        .exec-card-drop {
          opacity: 0;
          transform: translateY(-52px);
          transition: opacity 650ms cubic-bezier(0.16, 1, 0.3, 1), transform 850ms cubic-bezier(0.34, 1.28, 0.64, 1);
          will-change: transform, opacity;
        }
        .exec-card-drop.is-dropped {
          opacity: 1 !important;
          transform: translateY(0) !important;
        }
        .exec-card-drop.is-dropped:hover {
          transform: translateY(-8px) !important;
          box-shadow: 0 16px 32px -6px rgba(15, 23, 42, 0.12), 0 8px 16px -4px rgba(15, 23, 42, 0.08) !important;
        }
        @keyframes execGoldShine {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }
        .exec-gold-badge {
          background: linear-gradient(
            110deg,
            #78350F 0%,
            #B45309 20%,
            #D97706 40%,
            #FEF08A 50%,
            #F59E0B 60%,
            #B45309 80%,
            #78350F 100%
          );
          background-size: 250% 100%;
          animation: execGoldShine 3.5s ease-in-out infinite;
          box-shadow: 0 4px 14px rgba(180, 83, 9, 0.28);
        }
        @media (prefers-reduced-motion: reduce) {
          .exec-header-reveal {
            opacity: 1 !important;
            transform: none !important;
            transition: none !important;
          }
          .exec-card-drop {
            opacity: 1 !important;
            transform: none !important;
            transition: none !important;
          }
          .exec-card-drop.is-dropped:hover {
            transform: none !important;
          }
          .exec-gold-badge {
            animation: none !important;
          }
        }
      `}</style>

      {/* Section Header */}
      <div className={`text-center max-w-3xl mx-auto mb-10 sm:mb-14 px-4 exec-header-reveal ${isRevealed ? 'is-revealed' : ''}`}>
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
        <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-14 sm:mb-18 overflow-visible">
          <div
            className={`grid grid-cols-1 ${
              leadershipMembers.length > 1 ? 'md:grid-cols-2' : 'max-w-md mx-auto'
            } gap-6 sm:gap-8 gap-y-16 sm:gap-y-20 pt-12 sm:pt-16 items-start overflow-visible`}
          >
            {leadershipMembers.map((leader, idx) => {
              // Gentle staggered elevation for dual leadership
              const stagger = idx === 0 ? 'md:-translate-y-3' : 'md:translate-y-3';
              const delay = idx === 0 ? 100 : 220;
              return renderMemberCard(leader, true, stagger, delay);
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. BOARD OF MANAGEMENT & COMMITTEE MEMBERS CARDS GRID    */}
      {/* ========================================================= */}
      {committeeMembers.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 overflow-visible">
          {/* Subheader if Leadership Spotlight is also present */}
          {leadershipMembers.length > 0 && (
            <div className={`text-center mb-6 sm:mb-8 exec-header-reveal ${isRevealed ? 'is-revealed' : ''}`}>
              <div className="inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#136F4A] px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#136F4A]" />
                <span>Board of Management & Committee Members</span>
              </div>
            </div>
          )}

          {/* Staggered Rhythmic 3-Column Cards Grid with Outside Tag Clearance */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 gap-y-16 sm:gap-y-20 pt-12 sm:pt-16 items-start overflow-visible">
            {visibleCommittee.map((member, idx) => {
              // Staggered rhythmic floating offsets on tablet and desktop
              let stagger = '';
              const col3 = idx % 3;
              if (col3 === 0) {
                stagger = 'lg:translate-y-0 sm:odd:-translate-y-1.5';
              } else if (col3 === 1) {
                stagger = 'lg:translate-y-7 sm:even:translate-y-2.5';
              } else {
                stagger = 'lg:translate-y-3 sm:odd:-translate-y-1.5';
              }

              // Base cascading delay for committee cards
              const baseDelay = leadershipMembers.length > 0 ? 280 + idx * 80 : 100 + idx * 80;
              const delay = showAllCommittee && idx >= 6 ? 0 : baseDelay;

              return renderMemberCard(member, false, stagger, delay);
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
    </section>
  );
};

export default MadrasaPublicExecutive;
