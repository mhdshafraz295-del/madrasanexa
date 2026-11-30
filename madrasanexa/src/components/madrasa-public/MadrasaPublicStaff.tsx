import React, { useState } from 'react';
import { Users, Award, BookOpen, Clock, ChevronDown } from 'lucide-react';
import type { PublicStaffSection, PublicStaffMember, MadrasaThemeTokens } from '../../services/api';

interface MadrasaPublicStaffProps {
  staff: PublicStaffSection;
  theme: MadrasaThemeTokens;
}

export const MadrasaPublicStaff: React.FC<MadrasaPublicStaffProps> = ({ staff, theme: _theme }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!staff.isEnabled || !staff.members || staff.members.length === 0) {
    return null;
  }

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="staff" className="scroll-mt-28 py-6" aria-label="Staff & Faculty">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 px-4">
        <div className="scroll-reveal-text inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#136F4A] mb-2.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-2xs">
          <Users className="w-3.5 h-3.5 text-[#136F4A]" />
          <span>Scholarly Faculty & Leadership</span>
        </div>
        <h2 className="scroll-reveal-text delay-100 text-2xl sm:text-4xl font-serif font-bold tracking-tight text-[#0F172A] mb-3">
          {staff.sectionTitle || 'Our Scholarly Faculty & Mentors'}
        </h2>
        <div className="scroll-reveal-text delay-150 w-16 h-1 bg-[#136F4A] mx-auto rounded-full mb-3" />
        <p className="scroll-reveal-text delay-200 text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {staff.sectionSubtitle ||
            'Dedicated scholars and educators guiding hearts and minds with classical wisdom, authentic character, and compassionate mentorship.'}
        </p>
      </div>

      {/* Balanced, Centered Individual Staff Cards */}
      <div className="flex flex-wrap justify-center gap-7 items-start overflow-visible">
        {staff.members.map((member: PublicStaffMember, mIdx: number) => {
          const isExpanded = expandedId === member.id;
          const initials = member.fullName
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => w[0]?.toUpperCase())
            .join('');
          const isOdd = mIdx % 2 === 0;
          const motionClass = isOdd ? 'scroll-reveal-pinned-card-left' : 'scroll-reveal-pinned-card-right';
          const delayClass = mIdx === 0 ? 'delay-100' : mIdx === 1 ? 'delay-150' : 'delay-200';

          return (
            <div
              key={member.id}
              className={`${motionClass} ${delayClass} group relative bg-white rounded-2xl border border-slate-200 transition-all duration-300 w-full sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.2rem)] max-w-sm flex flex-col shadow-xs hover:shadow-md ${
                isExpanded ? 'shadow-md -translate-y-1.5 ring-2 ring-[#136F4A]/20 border-[#136F4A] pinned-card-active' : ''
              }`}
            >
              {/* Minimalist Pinned Clasp Cue */}
              <div className="pinned-card-cue" aria-hidden="true" />
              {/* 1. Optional Individual Photograph Container */}
              {member.photoUrl ? (
                <div className="staff-photo-container relative w-full aspect-[4/3] bg-slate-50 overflow-hidden border-b border-slate-100">
                  <img
                    src={member.photoUrl}
                    alt={member.fullName}
                    loading="lazy"
                    className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-103"
                    onError={(e) => {
                      const container = e.currentTarget.closest('.staff-photo-container');
                      if (container) (container as HTMLElement).style.display = 'none';
                      const fallback = e.currentTarget.closest('.group')?.querySelector('.staff-inline-emblem');
                      if (fallback) (fallback as HTMLElement).classList.remove('hidden');
                    }}
                  />
                  <div className="absolute bottom-0 inset-x-0 h-0.5 bg-[#136F4A]" />
                </div>
              ) : null}

              {/* 2. Core Identity */}
              <div className="p-6 pb-5 flex flex-col flex-1">
                {/* Fallback Emblem Monogram */}
                <div
                  className={`staff-inline-emblem w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100 text-[#136F4A] font-bold font-serif flex items-center justify-center shadow-2xs mb-4 shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                    member.photoUrl ? 'hidden' : ''
                  }`}
                >
                  <span className="text-lg tracking-wider text-[#136F4A]">{initials || <Users className="w-6 h-6 text-[#136F4A]" />}</span>
                </div>

                {/* Staff Full Name */}
                <h3 className="text-lg sm:text-xl font-serif font-bold tracking-tight mb-1 text-[#0F172A] group-hover:text-[#136F4A] transition-colors">
                  {member.fullName}
                </h3>

                {/* Designation / Role */}
                <p className="text-xs sm:text-sm font-semibold text-[#136F4A] mb-2.5">
                  {member.designation}
                </p>

                {/* Department / Subject Badge */}
                {member.department && (
                  <div className="inline-flex items-center space-x-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 w-fit mb-3 border border-slate-200">
                    <BookOpen className="w-3 h-3 shrink-0 text-[#136F4A]" />
                    <span>{member.department}</span>
                  </div>
                )}

                {/* Drawer */}
                <div
                  className={`space-y-3 transition-all duration-300 ease-in-out ${
                    isExpanded
                      ? 'max-h-96 opacity-100 pt-3 border-t border-slate-100'
                      : 'max-h-0 sm:max-h-0 sm:group-hover:max-h-96 overflow-hidden opacity-0 sm:group-hover:opacity-100 sm:group-hover:pt-3 sm:group-hover:border-t sm:group-hover:border-slate-100'
                  }`}
                >
                  {member.qualification && (
                    <div className="flex items-start space-x-2 text-xs text-slate-600">
                      <Award className="w-3.5 h-3.5 text-[#136F4A] shrink-0 mt-0.5" />
                      <span>{member.qualification}</span>
                    </div>
                  )}

                  {member.experienceYears && (
                    <div className="flex items-center space-x-2 text-xs text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{member.experienceYears} Years Academic Experience</span>
                    </div>
                  )}

                  {member.bio && (
                    <p className="text-xs text-slate-600 leading-relaxed font-normal pt-1">
                      {member.bio}
                    </p>
                  )}
                </div>

                {/* Mobile Tap Toggle Button */}
                {(member.bio || member.qualification) && (
                  <button
                    type="button"
                    onClick={() => toggleExpand(member.id)}
                    className="sm:hidden mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between w-full text-xs font-bold text-[#136F4A] cursor-pointer"
                  >
                    <span>{isExpanded ? 'Less Details' : 'View Full Profile'}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 text-[#136F4A]' : ''
                      }`}
                    />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default MadrasaPublicStaff;
