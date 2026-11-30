import React, { useState } from 'react';
import { BellRing, Calendar, AlertCircle, ArrowRight, X, FileText, CheckCircle2 } from 'lucide-react';
import type { MadrasaProfileNotice, MadrasaThemeTokens } from '../../services/api';

interface MadrasaPublicNoticesProps {
  notices: MadrasaProfileNotice[];
  theme: MadrasaThemeTokens;
  madrasaName?: string;
}

export const MadrasaPublicNotices: React.FC<MadrasaPublicNoticesProps> = ({
  notices,
  madrasaName = 'Our Madrasa',
}) => {
  const [selectedNotice, setSelectedNotice] = useState<MadrasaProfileNotice | null>(null);

  // Strictly return null if no notices exist in the database for this tenant — zero fake notices
  if (!notices || notices.length === 0) {
    return null;
  }

  return (
    <section id="notices" className="scroll-mt-28 py-6">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 px-4">
        <div className="scroll-reveal-text inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#136F4A] mb-2.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-2xs">
          <BellRing className="w-3.5 h-3.5 text-[#136F4A]" />
          <span>Official Announcements</span>
        </div>
        <h2 className="scroll-reveal-text delay-100 text-2xl sm:text-4xl font-serif font-bold tracking-tight text-[#0F172A] mb-3">
          Institutional Circulars & Notices
        </h2>
        <div className="scroll-reveal-text delay-150 w-16 h-1 bg-[#136F4A] mx-auto rounded-full mb-3" />
        <p className="scroll-reveal-text delay-200 text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
          Official communiqués, academic bulletins, and administrative notices published by {madrasaName}.
        </p>
      </div>

      {/* Editorial Notices Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch">
        {notices.map((notice, nIdx) => {
          const isUrgent = notice.priority === 'URGENT';
          const isOdd = nIdx % 2 === 0;
          const motionClass = isOdd ? 'scroll-reveal-pinned-card-left' : 'scroll-reveal-pinned-card-right';
          const delayClass = nIdx === 0 ? 'delay-100' : nIdx === 1 ? 'delay-150' : 'delay-200';

          return (
            <div
              key={notice.id}
              className={`${motionClass} ${delayClass} bg-white rounded-2xl shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group relative border border-slate-200 ${
                isUrgent ? 'bg-amber-50/20 ring-1 ring-amber-400/40' : ''
              }`}
            >
              {/* Minimalist Pinned Bulletin Clasp Cue */}
              <div className="pinned-card-cue" aria-hidden="true" />

              <div>
                {/* Full-width Image Poster at Top with Badge & Date Over the Image */}
                {notice.posterUrl ? (
                  <div className="relative w-full aspect-[16/9] sm:aspect-[16/10] overflow-hidden bg-slate-50 border-0 group/poster">
                    <img
                      src={notice.posterUrl}
                      alt={notice.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                      loading="lazy"
                      onError={(e) => {
                        const parent = e.currentTarget.parentElement;
                        if (parent) parent.style.display = 'none';
                      }}
                    />

                    {/* Badge + Date Over Image */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 z-10 pointer-events-none">
                      {isUrgent ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500 text-white backdrop-blur-md shadow-xs pointer-events-auto">
                          <AlertCircle className="w-3.5 h-3.5 text-white" />
                          <span>Urgent Notice</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#0F172A]/85 text-white backdrop-blur-md shadow-xs pointer-events-auto">
                          <FileText className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Official Bulletin</span>
                        </span>
                      )}

                      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/60 text-white backdrop-blur-md shadow-xs pointer-events-auto">
                        <Calendar className="w-3 h-3 text-emerald-400" />
                        <span>{notice.postedAt}</span>
                      </span>
                    </div>
                  </div>
                ) : null}

                {/* Content Container Below Image */}
                <div className="p-6 sm:p-7 pb-3">
                  {!notice.posterUrl && (
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      {isUrgent ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border-0">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
                          <span>Urgent Notice</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#136F4A] border border-emerald-100 shadow-2xs">
                          <FileText className="w-3.5 h-3.5 text-[#136F4A]" />
                          <span>Official Bulletin</span>
                        </span>
                      )}

                      <span className="text-xs text-slate-500 font-medium flex items-center space-x-1.5 shrink-0">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{notice.postedAt}</span>
                      </span>
                    </div>
                  )}

                  {/* Notice Title */}
                  <h3 className="text-base sm:text-lg font-serif font-bold text-[#0F172A] group-hover:text-[#136F4A] transition-colors mb-2.5 leading-snug line-clamp-2">
                    {notice.title}
                  </h3>

                  {/* Notice Content Snippet */}
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal whitespace-pre-line line-clamp-4">
                    {notice.content}
                  </p>
                </div>
              </div>

              {/* Read Full Circular Trigger */}
              <div className="px-6 sm:px-7 pb-6 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedNotice(notice)}
                  className="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-[#136F4A] hover:text-[#0F5132] transition-colors pt-3 border-t border-slate-100 w-full text-left cursor-pointer"
                >
                  <span>Read Full Circular</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Notice Reading Modal */}
      {selectedNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedNotice(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200 relative text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedNotice(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 border-0 flex items-center justify-center text-slate-600 hover:text-[#0F172A] transition-colors cursor-pointer"
              aria-label="Close Notice"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center space-x-2.5 mb-3">
              {selectedNotice.priority === 'URGENT' ? (
                <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border-0">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
                  <span>Urgent Notice</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-[#136F4A] border border-emerald-100">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#136F4A]" />
                  <span>Official Circular</span>
                </span>
              )}
              <span className="text-xs text-slate-500 font-medium">
                Posted on {selectedNotice.postedAt}
              </span>
            </div>

            <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#0F172A] mb-4 leading-tight">
              {selectedNotice.title}
            </h2>

            {/* Poster if present */}
            {selectedNotice.posterUrl ? (
              <div className="w-full rounded-xl overflow-hidden border border-slate-200 shadow-xs mb-5 bg-slate-50">
                <img
                  src={selectedNotice.posterUrl}
                  alt={selectedNotice.title}
                  className="w-full h-auto max-h-96 object-contain"
                  onError={(e) => {
                    const parent = e.currentTarget.parentElement;
                    if (parent) parent.style.display = 'none';
                  }}
                />
              </div>
            ) : null}

            {/* Notice Body */}
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal whitespace-pre-line border-t border-slate-100 pt-4">
              {selectedNotice.content}
            </div>

            {/* Modal Footer */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>{madrasaName} Official Administration</span>
              <button
                type="button"
                onClick={() => setSelectedNotice(null)}
                className="px-5 py-2 rounded-full bg-[#136F4A] hover:bg-[#0F5132] text-white font-bold uppercase tracking-wider text-[11px] shadow-xs cursor-pointer transition-all"
              >
                Close Notice
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default MadrasaPublicNotices;
