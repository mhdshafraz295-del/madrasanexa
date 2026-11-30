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
    <section id="staff" className="scroll-mt-28 py-8 sm:py-12" aria-label="Staff & Faculty">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 px-4">
        <div className="inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#136F4A] mb-2.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-2xs">
          <Users className="w-3.5 h-3.5 text-[#136F4A]" />
          <span>Scholarly Faculty & Leadership</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-serif font-bold tracking-tight text-[#0F172A] mb-3">
          {staff.sectionTitle || 'Our Scholarly Faculty & Mentors'}
        </h2>
        <div className="w-16 h-1 bg-[#136F4A] mx-auto rounded-full mb-3" />
        <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {staff.sectionSubtitle ||
            'Dedicated scholars and educators guiding hearts and minds with classical wisdom, authentic character, and compassionate mentorship.'}
        </p>
      </div>

      {/* Balanced, Centered Individual Staff Cards (Stable, Straight rotate(0deg), Always Opacity-100) */}
      <div className="flex flex-wrap justify-center gap-6 sm:gap-7 items-start overflow-visible max-w-6xl mx-auto px-4">
        {staff.members.map((member: PublicStaffMember) => {
          const isExpanded = expandedId === member.id;
          const initials = member.fullName
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => w[0]?.toUpperCase())
            .join('');

          return (
            <div
              key={member.id}
              className={`group relative bg-white rounded-2xl border border-slate-200 transition-all duration-300 w-full sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.2rem)] max-w-sm flex flex-col shadow-xs hover:shadow-md opacity-100 visible transform-none ${
                isExpanded ? 'shadow-md ring-2 ring-[#136F4A]/25 border-[#136F4A]' : ''
              }`}
            >
              {/* 1. Optional Photograph Container */}
              {member.photoUrl ? (
                <div className="relative w-full aspect-[4/3] bg-slate-50 overflow-hidden border-b border-slate-100">
                  <img
                    src={member.photoUrl}
                    alt={member.fullName}
                    loading="lazy"
                    className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-103"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const fallback = e.currentTarget.parentElement?.querySelector('.staff-fallback-avatar');
                      if (fallback) (fallback as HTMLElement).style.display = 'flex';
                    }}
                  />
                  <div className="staff-fallback-avatar hidden w-full h-full flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                    <span className="text-3xl font-serif font-bold text-[#136F4A]">{initials}</span>
                    <Users className="w-6 h-6 mt-1 text-[#EAB308] opacity-50" />
                  </div>
                  <div className="absolute bottom-0 inset-x-0 h-0.5 bg-[#136F4A]" />
                </div>
              ) : (
                /* Emblem monogram if no photo */
                <div className="w-full p-6 pb-2 bg-gradient-to-b from-emerald-50/40 to-white flex items-center justify-start border-b border-slate-100">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100 text-[#136F4A] font-bold font-serif flex items-center justify-center shadow-2xs shrink-0 transition-transform duration-300 group-hover:scale-105">
                    <span className="text-lg tracking-wider text-[#136F4A]">
                      {initials || <Users className="w-6 h-6 text-[#136F4A]" />}
                    </span>
                  </div>
                </div>
              )}

              {/* 2. Core Identity */}
              <div className="p-5 sm:p-6 flex flex-col flex-1">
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

                {/* 3. Expandable Drawer: Clean, high-contrast, always populated details */}
                <div
                  className={`space-y-3 transition-all duration-300 ease-in-out ${
                    isExpanded
                      ? 'max-h-96 opacity-100 pt-3 border-t border-slate-100'
                      : 'max-h-0 overflow-hidden opacity-0'
                  }`}
                >
                  {member.qualification && (
                    <div className="flex items-start space-x-2 text-xs text-slate-700">
                      <Award className="w-3.5 h-3.5 text-[#136F4A] shrink-0 mt-0.5" />
                      <span className="font-semibold">{member.qualification}</span>
                    </div>
                  )}

                  {member.experienceYears && (
                    <div className="flex items-center space-x-2 text-xs text-slate-600">
                      <Clock className="w-3.5 h-3.5 text-[#EAB308] shrink-0" />
                      <span>{member.experienceYears} Years Academic Experience</span>
                    </div>
                  )}

                  <p className="text-xs text-slate-700 leading-relaxed font-normal pt-1 italic bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    {member.bio ||
                      'Dedicated scholar and educator guiding hearts and minds with classical wisdom and authentic mentorship.'}
                  </p>
                </div>

                {/* 4. View Full Profile Toggle Action */}
                <button
                  type="button"
                  onClick={() => toggleExpand(member.id)}
                  className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between w-full text-xs font-bold text-[#136F4A] hover:text-[#0F5132] cursor-pointer transition-colors"
                >
                  <span>{isExpanded ? 'Less Details' : 'View Full Profile'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#136F4A] transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default MadrasaPublicStaff;
