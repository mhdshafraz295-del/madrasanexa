import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Award,
  MapPin,
  Search,
  CheckCircle2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  User,
} from 'lucide-react';
import type { MadrasaThemeTokens } from '../../services/api';
import {
  getPublicAlumni,
  type AlumniScholarItem,
} from '../../services/scholar-alumni.service';

interface MadrasaPublicAlumniProps {
  madrasaCode: string;
  madrasaName: string;
  theme: MadrasaThemeTokens;
}

export const MadrasaPublicAlumni: React.FC<MadrasaPublicAlumniProps> = ({
  madrasaCode,
  madrasaName,
  theme: _theme,
}) => {
  const [alumni, setAlumni] = useState<AlumniScholarItem[]>([]);
  const [batchYears, setBatchYears] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active filters
  const [selectedBatch, setSelectedBatch] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Expanding Deck active scholar
  const [activeScholarId, setActiveScholarId] = useState<string | null>(null);

  const loadAlumni = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getPublicAlumni(madrasaCode);
      setAlumni(data.alumni || []);
      setBatchYears(data.batchYears || []);
    } catch (err: any) {
      console.error('Failed to load public alumni directory:', err);
      setError('Unable to load the alumni directory at this moment.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (madrasaCode) {
      loadAlumni();
    }
  }, [madrasaCode]);

  // Client-side filtering
  const filteredAlumni = alumni.filter((item) => {
    if (selectedBatch !== 'ALL' && item.batchYear !== selectedBatch) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const inName = item.fullName.toLowerCase().includes(q);
      const inQual = item.qualification?.toLowerCase().includes(q);
      const inUni = item.university?.toLowerCase().includes(q);
      const inRole = item.currentRole?.toLowerCase().includes(q);
      const inLoc = item.cityCountry?.toLowerCase().includes(q);
      const inBatch = item.batchYear.toLowerCase().includes(q);
      const inQualList = item.qualificationsList?.some(
        (ql) => ql.degree.toLowerCase().includes(q) || ql.university.toLowerCase().includes(q)
      );
      return inName || inQual || inUni || inRole || inLoc || inBatch || inQualList;
    }
    return true;
  });

  // Default display: latest 10 added records when no search/filters are active.
  // When user enters a search query or selects specific filters, search/filter across the entire dataset.
  const isFilteringActive =
    Boolean(searchQuery.trim()) ||
    selectedBatch !== 'ALL';

  const displayedAlumni = isFilteringActive
    ? filteredAlumni
    : filteredAlumni.slice(0, 10);

  // Synchronize activeScholarId with displayed results
  useEffect(() => {
    if (displayedAlumni.length > 0) {
      if (!activeScholarId || !displayedAlumni.some((a) => a.id === activeScholarId)) {
        setActiveScholarId(displayedAlumni[0].id);
      }
    } else {
      setActiveScholarId(null);
    }
  }, [displayedAlumni, activeScholarId]);

  const activeScholarIdx = Math.max(
    0,
    displayedAlumni.findIndex((s) => s.id === activeScholarId)
  );
  const activeScholar = displayedAlumni[activeScholarIdx] || displayedAlumni[0] || null;

  const handlePrevScholar = () => {
    if (displayedAlumni.length <= 1) return;
    const prevIdx = (activeScholarIdx - 1 + displayedAlumni.length) % displayedAlumni.length;
    setActiveScholarId(displayedAlumni[prevIdx].id);
  };

  const handleNextScholar = () => {
    if (displayedAlumni.length <= 1) return;
    const nextIdx = (activeScholarIdx + 1) % displayedAlumni.length;
    setActiveScholarId(displayedAlumni[nextIdx].id);
  };

  // Window visible cards for persistent expanding track (max 5 around active)
  const getVisibleScholarCards = () => {
    const len = displayedAlumni.length;
    if (len <= 5) return displayedAlumni;
    const idx = activeScholarIdx;
    const windowedIndices = [
      (idx - 2 + len) % len,
      (idx - 1 + len) % len,
      idx,
      (idx + 1) % len,
      (idx + 2) % len,
    ];
    return windowedIndices.map((i) => displayedAlumni[i]);
  };

  const visibleScholarCards = getVisibleScholarCards();

  const getInitials = (name: string) =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('');

  return (
    <section
      id="alumni"
      className="scroll-mt-28 py-8 sm:py-12 overflow-x-clip w-full max-w-full"
      aria-label="Alumni & Scholars Showcase"
    >
      {/* Section Header */}
      <div className="mb-8 pb-6 border-b border-slate-200 text-center sm:text-left scroll-reveal-text">
        <div className="max-w-3xl">
          <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider mb-2.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-[#136F4A] shadow-2xs">
            <GraduationCap className="w-3.5 h-3.5 text-[#136F4A]" />
            <span>Undergraduate & Scholarly Alumni</span>
          </div>
          <h2
            className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold tracking-tight text-[#0F172A]"
          >
            Scholarly Alumni & Undergraduates
          </h2>
          <div className="w-16 h-1 bg-[#136F4A] mt-2.5 mb-2.5 rounded-full hidden sm:block" />
          <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
            Celebrating {madrasaName} graduates and undergraduates pursuing sacred knowledge, higher academic degrees, and community leadership worldwide.
          </p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. COMPACT STREAMLINED SEARCH & FILTER BAR                                */}
      {/* ========================================================================= */}
      <div className="scroll-reveal-text delay-100 max-w-4xl mx-auto mb-8 px-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 bg-white border border-slate-200 rounded-2xl p-2.5 sm:p-3 shadow-2xs">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-[#136F4A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search scholar by name, degree, university, role, or city..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-[#0F172A] placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#136F4A]/30 focus:bg-white transition-all"
            />
          </div>

          {/* Quick Batch Filter */}
          {batchYears.length > 0 && (
            <div className="w-full sm:w-auto">
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="w-full sm:w-36 h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 font-semibold focus:outline-hidden focus:bg-white"
              >
                <option value="ALL">All Batches</option>
                {batchYears.map((by) => (
                  <option key={by} value={by}>
                    Batch {by}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Showing counter */}
          <div className="text-xs font-semibold text-slate-500 whitespace-nowrap px-2">
            <span className="text-[#136F4A] font-bold">{displayedAlumni.length}</span> of {alumni.length}
            {!isFilteringActive && alumni.length > 10 && (
              <span className="text-[10px] text-slate-400 ml-1">(Top 10)</span>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. 4-SIDE EXPANDING ROYAL DOSSIER STAGE & EXPANDING DECK                  */}
      {/* ========================================================================= */}
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#136F4A] mb-3" />
          <p className="text-xs text-slate-600 font-medium">Loading scholarly alumni profiles...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-white border border-slate-200 rounded-3xl text-xs text-slate-600 max-w-2xl mx-auto shadow-sm">
          {error}
        </div>
      ) : displayedAlumni.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-3xl space-y-3 max-w-2xl mx-auto shadow-sm">
          <GraduationCap className="w-10 h-10 mx-auto text-[#136F4A]/50" />
          <h4 className="text-base font-serif font-bold text-[#0F172A]">No Profiles Match Selection</h4>
          <p className="text-xs text-slate-600 max-w-sm mx-auto">
            Try adjusting your search query or selecting a different batch/status filter above.
          </p>
        </div>
      ) : displayedAlumni.length === 1 && activeScholar ? (
        /* ========================================================================= */
        /* SINGLE SCHOLAR: CLEAN SPOTLIGHT CARD                                      */
        /* ========================================================================= */
        <div className="max-w-2xl mx-auto rounded-3xl bg-white border border-slate-200 shadow-md overflow-hidden relative">
          <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
            {/* Left Content Pane */}
            <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
              <div className="space-y-3">
                {/* Badges: Verified Scholar + Batch */}
                <div className="flex items-center flex-wrap gap-2">
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#136F4A] text-white shadow-2xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                    <span>Verified Scholar</span>
                  </span>
                  <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 border border-slate-200 text-slate-700">
                    <span>Batch {activeScholar.batchYear}</span>
                  </span>
                </div>

                {/* Scholar Full Name */}
                <div>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#0F172A] tracking-tight leading-snug">
                    {activeScholar.fullName}
                  </h3>
                  {activeScholar.currentRole && (
                    <p className="text-xs sm:text-sm font-semibold text-[#136F4A] mt-0.5 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-[#EAB308] shrink-0" />
                      <span>{activeScholar.currentRole}</span>
                    </p>
                  )}
                </div>

                {/* Scholar Quote / Bio */}
                <div className="relative pl-3 border-l-2 border-emerald-500 py-1">
                  <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed line-clamp-3">
                    {activeScholar.bio
                      ? `"${activeScholar.bio}"`
                      : '"Devoted to scholarly excellence, spiritual refinement, and dedicated service to community and faith."'}
                  </p>
                </div>
              </div>

              {/* Bottom Metadata */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600">
                <div className="flex items-center space-x-1.5 truncate">
                  <GraduationCap className="w-4 h-4 text-[#136F4A] shrink-0" />
                  <span className="truncate">{activeScholar.qualification || activeScholar.university || 'Alumni Scholar'}</span>
                </div>
                {activeScholar.cityCountry && (
                  <div className="flex items-center space-x-1 shrink-0 text-slate-500 text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{activeScholar.cityCountry}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Portrait Frame */}
            <div className="sm:col-span-5 p-4 flex items-center justify-center bg-slate-50">
              <div className="w-full aspect-[4/5] rounded-2xl overflow-hidden bg-white border border-slate-200 relative shadow-2xs">
                {activeScholar.photoUrl ? (
                  <>
                    <img
                      src={activeScholar.photoUrl}
                      alt={activeScholar.fullName}
                      className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                      loading="eager"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const fallback = e.currentTarget.parentElement?.querySelector('.scholar-single-fallback');
                        if (fallback) (fallback as HTMLElement).style.display = 'flex';
                      }}
                    />
                    <div className="scholar-single-fallback hidden w-full h-full flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                      <span className="text-4xl font-serif font-bold">{getInitials(activeScholar.fullName)}</span>
                      <User className="w-8 h-8 mt-2 opacity-40 text-[#EAB308]" />
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                    <span className="text-4xl font-serif font-bold">{getInitials(activeScholar.fullName)}</span>
                    <User className="w-8 h-8 mt-2 opacity-40 text-[#EAB308]" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* MULTIPLE SCHOLARS: 4-SIDE EXPANDING PERSISTENT-CARD DECK                  */
        /* ========================================================================= */
        <div className="w-full">
          {/* --------------------------------------------------------------------- */}
          {/* DESKTOP VIEW: PERSISTENT-CARD DECK (lg+)                              */}
          {/* --------------------------------------------------------------------- */}
          <div className="hidden lg:block">
            <div className="flex items-stretch justify-center gap-3 xl:gap-3.5 max-w-6xl mx-auto overflow-hidden py-3">
              {visibleScholarCards.map((scholar) => {
                const isCurrent = scholar.id === activeScholarId;

                return (
                  <div
                    key={scholar.id}
                    onClick={() => {
                      if (!isCurrent) {
                        setActiveScholarId(scholar.id);
                      }
                    }}
                    className={`h-[380px] overflow-hidden shrink-0 transition-[width,flex-basis,transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isCurrent
                        ? 'w-[560px] xl:w-[640px] rounded-3xl bg-white border border-slate-200 shadow-lg relative flex select-text'
                        : 'w-[115px] xl:w-[130px] rounded-2xl cursor-pointer relative group border border-slate-200 bg-slate-50 shadow-xs hover:shadow-md hover:-translate-y-1 select-none'
                    }`}
                    title={!isCurrent ? `View ${scholar.fullName} (Batch ${scholar.batchYear})` : undefined}
                  >
                    {isCurrent ? (
                      /* ACTIVE CARD: EXPANDED SPOTLIGHT STAGE */
                      <div className="w-full h-full flex items-stretch">
                        {/* Left Details Pane */}
                        <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between overflow-hidden relative z-10">
                          <div className="space-y-3">
                            {/* Badges: Verified Scholar + Batch */}
                            <div className="flex items-center flex-wrap gap-2">
                              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#136F4A] text-white shadow-2xs">
                                <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                                <span>Verified Scholar</span>
                              </span>
                              <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 border border-slate-200 text-slate-700">
                                <span>Batch {scholar.batchYear}</span>
                              </span>
                            </div>

                            {/* Scholar Full Name */}
                            <div>
                              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#0F172A] tracking-tight leading-snug">
                                {scholar.fullName}
                              </h3>
                              {scholar.currentRole && (
                                <p className="text-xs sm:text-sm font-semibold text-[#136F4A] mt-0.5 flex items-center gap-1.5">
                                  <Award className="w-3.5 h-3.5 text-[#EAB308] shrink-0" />
                                  <span>{scholar.currentRole}</span>
                                </p>
                              )}
                            </div>

                            {/* Scholar Quote / Bio */}
                            <div className="relative pl-3 border-l-2 border-emerald-500 py-1">
                              <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed line-clamp-3">
                                {scholar.bio
                                  ? `"${scholar.bio}"`
                                  : '"Devoted to scholarly excellence, spiritual refinement, and dedicated service to community and faith."'}
                              </p>
                            </div>
                          </div>

                          {/* Bottom Metadata: Degree / University / Location */}
                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600">
                            <div className="flex items-center space-x-1.5 truncate">
                              <GraduationCap className="w-4 h-4 text-[#136F4A] shrink-0" />
                              <span className="truncate">{scholar.qualification || scholar.university || 'Alumni Scholar'}</span>
                            </div>
                            {scholar.cityCountry && (
                              <div className="flex items-center space-x-1 shrink-0 text-slate-500 text-[11px]">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                <span>{scholar.cityCountry}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Right Portrait Frame */}
                        <div className="w-[220px] xl:w-[250px] shrink-0 p-3 flex items-center justify-center bg-slate-50">
                          <div className="w-full h-full rounded-2xl overflow-hidden bg-white border border-slate-200 relative shadow-2xs">
                            {scholar.photoUrl ? (
                              <>
                                <img
                                  src={scholar.photoUrl}
                                  alt={scholar.fullName}
                                  className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                                  loading="eager"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    const fallback = e.currentTarget.parentElement?.querySelector('.scholar-deck-fallback');
                                    if (fallback) (fallback as HTMLElement).style.display = 'flex';
                                  }}
                                />
                                <div className="scholar-deck-fallback hidden w-full h-full flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                                  <span className="text-3xl font-serif font-bold">{getInitials(scholar.fullName)}</span>
                                  <User className="w-6 h-6 mt-1.5 opacity-40 text-[#EAB308]" />
                                </div>
                              </>
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                                <span className="text-3xl font-serif font-bold">{getInitials(scholar.fullName)}</span>
                                <User className="w-6 h-6 mt-1.5 opacity-40 text-[#EAB308]" />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* COLLAPSED NARROW VERTICAL PORTRAIT STRIP */
                      <div className="w-full h-full relative">
                        {scholar.photoUrl ? (
                          <img
                            src={scholar.photoUrl}
                            alt={scholar.fullName}
                            className="w-full h-full object-cover object-top brightness-95 group-hover:brightness-100 group-hover:scale-105 transition-all duration-500"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              const fallback = e.currentTarget.parentElement?.querySelector('.scholar-thumb-fallback');
                              if (fallback) (fallback as HTMLElement).style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div className={`scholar-thumb-fallback w-full h-full flex flex-col items-center justify-center bg-emerald-50 text-[#136F4A] ${scholar.photoUrl ? 'hidden' : 'flex'}`}>
                          <span className="text-xl font-bold font-serif">{getInitials(scholar.fullName)}</span>
                          <User className="w-4 h-4 mt-1 opacity-50 text-[#EAB308]" />
                        </div>
                        {/* Bottom Dark Navy Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/30 to-transparent flex flex-col justify-end p-2.5 text-center">
                          <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-[#136F4A] text-white truncate max-w-full mb-1 font-mono">
                            Batch {scholar.batchYear}
                          </span>
                          <span className="text-xs font-bold text-white truncate">
                            {scholar.fullName.split(' ')[0]}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Navigation Bar (< Prev, Avatar Pills, Next >) */}
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                onClick={handlePrevScholar}
                className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#136F4A] transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95"
                title="Previous Scholar"
                aria-label="Previous Scholar"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5 max-w-[280px] overflow-x-auto no-scrollbar py-1">
                {displayedAlumni.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setActiveScholarId(s.id);
                    }}
                    className={`h-7 px-2.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center shrink-0 ${
                      s.id === activeScholarId
                        ? 'bg-[#136F4A] text-white ring-2 ring-[#EAB308] shadow-xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                    title={s.fullName}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleNextScholar}
                className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#136F4A] transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95"
                title="Next Scholar"
                aria-label="Next Scholar"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* --------------------------------------------------------------------- */}
          {/* MOBILE VIEW: SINGLE SPOTLIGHT CARD + CAROUSEL CONTROLS (< lg)          */}
          {/* --------------------------------------------------------------------- */}
          <div className="lg:hidden w-full max-w-lg mx-auto">
            {activeScholar && (
              <div className="rounded-3xl bg-white border border-slate-200 shadow-md overflow-hidden relative">
                {/* Portrait Frame */}
                <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-slate-50">
                  {activeScholar.photoUrl ? (
                    <img
                      src={activeScholar.photoUrl}
                      alt={activeScholar.fullName}
                      className="w-full h-full object-cover object-top"
                      loading="eager"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const fallback = e.currentTarget.parentElement?.querySelector('.scholar-mobile-fallback');
                        if (fallback) (fallback as HTMLElement).style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className={`scholar-mobile-fallback w-full h-full flex flex-col items-center justify-center bg-emerald-50 text-[#136F4A] ${activeScholar.photoUrl ? 'hidden' : 'flex'}`}>
                    <span className="text-4xl font-serif font-bold">{getInitials(activeScholar.fullName)}</span>
                    <User className="w-7 h-7 mt-1.5 opacity-40 text-[#EAB308]" />
                  </div>

                  {/* Batch Badge Floating Top-Left */}
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#0F172A]/85 text-white backdrop-blur-xs border border-white/20 font-mono shadow-xs">
                      Batch {activeScholar.batchYear}
                    </span>
                  </div>

                  {/* Verified Seal Floating Bottom-Left */}
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#136F4A] text-white shadow-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    <span>Verified Scholar</span>
                  </div>
                </div>

                {/* Details Body */}
                <div className="p-5 sm:p-6 space-y-3">
                  <div>
                    <h3 className="text-xl font-serif font-bold text-[#0F172A] tracking-tight">
                      {activeScholar.fullName}
                    </h3>
                    {activeScholar.currentRole && (
                      <p className="text-xs sm:text-sm font-semibold text-[#136F4A] mt-0.5 flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-[#EAB308] shrink-0" />
                        <span>{activeScholar.currentRole}</span>
                      </p>
                    )}
                  </div>

                  {/* Quote / Bio */}
                  <div className="relative pl-3 border-l-2 border-emerald-500 py-1">
                    <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed line-clamp-3">
                      {activeScholar.bio
                        ? `"${activeScholar.bio}"`
                        : '"Devoted to scholarly excellence, spiritual refinement, and dedicated service to community and faith."'}
                    </p>
                  </div>

                  {/* Bottom Metadata */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600">
                    <div className="flex items-center space-x-1.5 truncate">
                      <GraduationCap className="w-4 h-4 text-[#136F4A] shrink-0" />
                      <span className="truncate">{activeScholar.qualification || activeScholar.university || 'Alumni Scholar'}</span>
                    </div>
                    {activeScholar.cityCountry && (
                      <div className="flex items-center space-x-1 shrink-0 text-slate-500 text-[11px]">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{activeScholar.cityCountry}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Mobile Carousel Controls */}
            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={handlePrevScholar}
                className="p-2 rounded-xl border border-slate-200 bg-white text-[#136F4A] cursor-pointer shadow-2xs hover:bg-slate-50"
                aria-label="Previous Scholar"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-[200px] px-2 py-1">
                {displayedAlumni.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setActiveScholarId(s.id);
                    }}
                    className={`w-7 h-7 rounded-full text-xs font-bold transition-all shrink-0 flex items-center justify-center ${
                      s.id === activeScholarId
                        ? 'bg-[#136F4A] text-white ring-2 ring-[#EAB308]'
                        : 'bg-white text-slate-600 border border-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleNextScholar}
                className="p-2 rounded-xl border border-slate-200 bg-white text-[#136F4A] cursor-pointer shadow-2xs hover:bg-slate-50"
                aria-label="Next Scholar"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default MadrasaPublicAlumni;
