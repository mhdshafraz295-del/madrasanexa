import React from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';
import type { MadrasaThemeTokens } from '../../services/api';

interface MadrasaPublicContactProps {
  madrasaName?: string;
  address?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  theme: MadrasaThemeTokens;
}

export const MadrasaPublicContact: React.FC<MadrasaPublicContactProps> = ({
  address,
  contactPhone,
  contactEmail,
}) => {
  return (
    <section
      id="contact"
      className="scroll-mt-28 bg-white rounded-3xl p-6 sm:p-10 lg:p-12 border border-slate-200 shadow-xs relative overflow-hidden"
    >
      {/* Section Header */}
      <div className="max-w-2xl mb-8 sm:mb-10 scroll-reveal-text">
        <div className="inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-2.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-[#136F4A] shadow-2xs">
          <Phone className="w-3.5 h-3.5 text-[#136F4A]" />
          <span>Institutional Directory</span>
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold tracking-tight mb-2 text-[#0F172A]">
          Contact & Campus Location
        </h2>
        <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed">
          Official communication channels for parents, guardians, and prospective applicants.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7 relative">
        {/* Subtle Horizontal Connector Bar */}
        <div className="pinned-connector-line hidden md:block" aria-hidden="true" />

        {/* Campus Address */}
        <div className="scroll-reveal-pinned-card-left delay-100 flex items-start space-x-4 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs transition-all duration-300 hover:border-emerald-200 hover:shadow-md relative group">
          <div className="pinned-card-cue" aria-hidden="true" />
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] shrink-0 shadow-2xs transition-transform duration-300 group-hover:scale-105">
            <MapPin className="w-5 h-5 text-[#136F4A]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase text-[#136F4A] tracking-wider mb-1">
              Campus Address
            </p>
            <p className="text-xs sm:text-sm text-[#0F172A] font-semibold leading-relaxed break-words">
              {address || 'Official campus address available upon inquiry.'}
            </p>
          </div>
        </div>

        {/* Official Telephone */}
        <div className="scroll-reveal-pinned-card-center delay-150 flex items-start space-x-4 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs transition-all duration-300 hover:border-amber-200 hover:shadow-md relative group">
          <div className="pinned-card-cue" aria-hidden="true" />
          <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#B45309] shrink-0 shadow-2xs transition-transform duration-300 group-hover:scale-105">
            <Phone className="w-5 h-5 text-[#B45309]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase text-[#B45309] tracking-wider mb-1">
              Telephone Inquiries
            </p>
            {contactPhone ? (
              <a
                href={`tel:${contactPhone.replace(/\s+/g, '')}`}
                className="text-xs sm:text-sm font-bold text-[#B45309] hover:underline transition-colors block break-words"
              >
                {contactPhone}
              </a>
            ) : (
              <p className="text-xs sm:text-sm text-[#0F172A] font-semibold">Available via Admissions Desk</p>
            )}
            <p className="text-[11px] text-slate-500 mt-0.5">Administrative Office Hours</p>
          </div>
        </div>

        {/* Official Email */}
        <div className="scroll-reveal-pinned-card-right delay-200 flex items-start space-x-4 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs transition-all duration-300 hover:border-emerald-200 hover:shadow-md relative group">
          <div className="pinned-card-cue" aria-hidden="true" />
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#136F4A] shrink-0 shadow-2xs transition-transform duration-300 group-hover:scale-105">
            <Mail className="w-5 h-5 text-[#136F4A]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase text-[#136F4A] tracking-wider mb-1">
              Electronic Mail
            </p>
            {contactEmail ? (
              <a
                href={`mailto:${contactEmail}`}
                className="text-xs sm:text-sm font-bold text-[#136F4A] hover:underline transition-colors block break-all"
              >
                {contactEmail}
              </a>
            ) : (
              <p className="text-xs sm:text-sm text-[#0F172A] font-semibold">Available via Inquiry Desk</p>
            )}
            <p className="text-[11px] text-slate-500 mt-0.5">Official Institutional Desk</p>
          </div>
        </div>

      </div>
    </section>
  );
};

export default MadrasaPublicContact;
