import React, { useState, useEffect, useRef } from 'react';
import {
  GraduationCap,
  Award,
  MapPin,
  Search,
  CheckCircle2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  User,
  X,
  ExternalLink,
  Eye,
  BookOpen,
  Building2,
  Mail,
  Phone,
  Link2,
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

  // Desktop Full Details Modal state
  const [detailScholar, setDetailScholar] = useState<AlumniScholarItem | null>(null);

  // Mobile inline full profile expansion state
  const [isMobileExpanded, setIsMobileExpanded] = useState<boolean>(false);

  // Horizontal track references for smooth auto-centering on desktop
  const trackRef = useRef<HTMLDivElement>(null);
  const activeCardRef = useRef<HTMLDivElement>(null);

  // Mobile touch gesture tracking (strict separation between horizontal swipe and tap)
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const isSwipeGestureRef = useRef<boolean>(false);
  const modalOpenedAtRef = useRef<number>(0);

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

  // Reset mobile expansion when active scholar changes
  useEffect(() => {
    setIsMobileExpanded(false);
  }, [activeScholarId]);

  // Track modal open time to prevent instant synthetic tap dismissal on desktop/dialog
  useEffect(() => {
    if (detailScholar) {
      modalOpenedAtRef.current = Date.now();
    }
  }, [detailScholar]);

  // Modal keyboard listener (Escape to close) and body scroll lock
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDetailScholar(null);
      }
    };
    if (detailScholar) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [detailScholar]);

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

  // Default display: strictly latest 10 added records when no search/filters are active.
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

  // Smoothly center the active card in the horizontal track when activeScholarId changes
  useEffect(() => {
    if (trackRef.current && activeCardRef.current) {
      const container = trackRef.current;
      const card = activeCardRef.current;
      const targetScrollLeft = card.offsetLeft - (container.clientWidth - card.clientWidth) / 2;
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      container.scrollTo({
        left: Math.max(0, targetScrollLeft),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [activeScholarId]);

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

  // Mobile Touch Swipe Handlers (Strictly > 40px horizontal threshold required for swiping)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    isSwipeGestureRef.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const diffX = Math.abs(e.touches[0].clientX - touchStartXRef.current);
    const diffY = Math.abs(e.touches[0].clientY - touchStartYRef.current);

    // If horizontal motion exceeds 15px and is greater than vertical motion, mark as swipe
    if (diffX > 15 && diffX > diffY) {
      isSwipeGestureRef.current = true;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const distance = touchStartXRef.current - touchEndX;
    const minSwipeDistance = 40; // Strictly > 40px required for horizontal swipe

    if (isSwipeGestureRef.current && Math.abs(distance) >= minSwipeDistance) {
      // Genuine horizontal touch swipe: cycle scholar card cleanly
      if (distance > 0) {
        handleNextScholar();
      } else {
        handlePrevScholar();
      }
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
    setTimeout(() => {
      isSwipeGestureRef.current = false;
    }, 120);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target !== e.currentTarget) return;
    if (Date.now() - modalOpenedAtRef.current < 250) return;
    setDetailScholar(null);
  };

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
      {/* 2. SPOTLIGHT SHOWCASE STAGE & HORIZONTAL EXPANDING DECK                    */}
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
            Try adjusting your search query or selecting a different batch filter above.
          </p>
        </div>
      ) : displayedAlumni.length === 1 && activeScholar ? (
        /* ========================================================================= */
        /* SINGLE SCHOLAR: CLEAN SPOTLIGHT CARD                                      */
        /* ========================================================================= */
        <div
          className="max-w-2xl mx-auto rounded-3xl bg-white border border-slate-200 shadow-md overflow-hidden relative cursor-pointer group opacity-100 visible"
          onClick={() => setDetailScholar(activeScholar)}
        >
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

              {/* Bottom Metadata & Trigger */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600">
                <div className="flex items-center space-x-1.5 truncate min-w-0 flex-1">
                  <GraduationCap className="w-4 h-4 text-[#136F4A] shrink-0" />
                  <span className="truncate">{activeScholar.qualification || activeScholar.university || 'Alumni Scholar'}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDetailScholar(activeScholar);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#136F4A] hover:bg-[#0F5132] text-white text-xs font-bold transition shadow-2xs hover:shadow-sm cursor-pointer shrink-0"
                >
                  <Eye className="w-3.5 h-3.5 text-[#EAB308]" />
                  <span>Full Details</span>
                </button>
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
        /* MULTIPLE SCHOLARS: EXPANDING CARD TRACK (Matching image_53ddc6.png)       */
        /* ========================================================================= */
        <div className="w-full">
          {/* --------------------------------------------------------------------- */}
          {/* DESKTOP EXPANDING DECK TRACK (lg+)                                    */}
          {/* --------------------------------------------------------------------- */}
          <div className="hidden lg:block max-w-6xl mx-auto px-4">
            <div
              ref={trackRef}
              className="flex items-center justify-start lg:justify-center gap-3.5 xl:gap-4 py-3 overflow-x-auto no-scrollbar scroll-smooth"
            >
              {displayedAlumni.map((scholar) => {
                const isCurrent = scholar.id === activeScholarId;

                return (
                  <div
                    key={scholar.id}
                    ref={isCurrent ? activeCardRef : undefined}
                    onClick={() => {
                      if (isCurrent) {
                        setDetailScholar(scholar);
                      } else {
                        setActiveScholarId(scholar.id);
                      }
                    }}
                    className={`h-[370px] overflow-hidden shrink-0 transition-[width,transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isCurrent
                        ? 'w-[560px] xl:w-[620px] rounded-3xl bg-white border border-slate-200 shadow-md relative flex cursor-pointer select-text'
                        : 'w-[110px] xl:w-[125px] rounded-2xl cursor-pointer relative group border border-slate-200 bg-slate-50 shadow-2xs hover:shadow-md hover:-translate-y-1 motion-reduce:hover:translate-none select-none'
                    }`}
                    title={isCurrent ? 'Click to view full dossier' : `View ${scholar.fullName} (Batch ${scholar.batchYear})`}
                  >
                    {isCurrent ? (
                      /* ACTIVE CARD: EXPANDED SPOTLIGHT STAGE */
                      <div className="w-full h-full flex items-stretch">
                        {/* Left Content Pane */}
                        <div className="flex-1 p-6 flex flex-col justify-between overflow-hidden relative z-10 min-w-0">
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
                              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#0F172A] tracking-tight leading-snug truncate">
                                {scholar.fullName}
                              </h3>
                              {scholar.currentRole && (
                                <p className="text-xs sm:text-sm font-semibold text-[#136F4A] mt-0.5 flex items-center gap-1.5 truncate">
                                  <Award className="w-3.5 h-3.5 text-[#EAB308] shrink-0" />
                                  <span className="truncate">{scholar.currentRole}</span>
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

                          {/* Bottom Metadata & Full Details Trigger Button */}
                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600">
                            <div className="flex items-center space-x-1.5 truncate min-w-0 flex-1">
                              <GraduationCap className="w-4 h-4 text-[#136F4A] shrink-0" />
                              <span className="truncate">{scholar.qualification || scholar.university || 'Alumni Scholar'}</span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDetailScholar(scholar);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#136F4A] hover:bg-[#0F5132] text-white text-xs font-bold transition shadow-2xs hover:shadow-sm cursor-pointer shrink-0"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#EAB308]" />
                              <span>Full Details</span>
                            </button>
                          </div>
                        </div>

                        {/* Right Portrait Frame */}
                        <div className="w-[210px] xl:w-[230px] shrink-0 p-3.5 flex items-center justify-center bg-slate-50">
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

            {/* Desktop Navigation Bar (< Prev, Avatar/Number Pills, Next >) */}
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
          {/* MOBILE VIEW: SINGLE SPOTLIGHT CARD + INLINE EXPAND + SWIPE (< lg)     */}
          {/* --------------------------------------------------------------------- */}
          <div className="lg:hidden w-full max-w-lg mx-auto px-4 opacity-100 visible">
            {activeScholar && (
              <div
                className="rounded-3xl bg-white border border-slate-200 shadow-md overflow-hidden relative opacity-100 visible select-text transition-all duration-300"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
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
                <div className="p-5 sm:p-6 space-y-3.5">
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

                  {/* Degree & Location Summary Row */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600">
                    <div className="flex items-center space-x-1.5 truncate min-w-0 flex-1">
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

                  {/* Toggle Button for Full Profile (No empty blank area!) */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsMobileExpanded((prev) => !prev);
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#136F4A] hover:bg-[#0F5132] text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-98"
                    >
                      <Eye className="w-4 h-4 text-[#EAB308]" />
                      <span>{isMobileExpanded ? 'Collapse Profile' : 'View Full Profile'}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-300 ${isMobileExpanded ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </div>

                  {/* Inline Expanded Full Details (Immediate, rich details with zero blank space) */}
                  {isMobileExpanded && (
                    <div className="pt-3 border-t border-slate-200/80 space-y-3.5 animate-in fade-in duration-300">
                      {/* Academic Status / Custom Label */}
                      {(activeScholar.customStatusLabel || activeScholar.academicStatus) && (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Status:</span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-[#136F4A] border border-emerald-200">
                            {activeScholar.customStatusLabel || activeScholar.academicStatus.replace(/_/g, ' ')}
                          </span>
                        </div>
                      )}

                      {/* Complete Bio / Scholarly Statement */}
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#136F4A] block">
                          Scholarly Statement & Bio
                        </span>
                        <p className="text-xs text-slate-800 leading-relaxed italic">
                          {activeScholar.bio
                            ? `"${activeScholar.bio}"`
                            : '"Devoted to scholarly excellence, spiritual refinement, and dedicated service to community and faith."'}
                        </p>
                      </div>

                      {/* Full Academic & Theological Qualifications */}
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-[#136F4A]" />
                          <span>Academic Qualifications</span>
                        </h4>
                        <div className="space-y-2">
                          <div className="flex items-start gap-2.5">
                            <BookOpen className="w-4 h-4 text-[#136F4A] shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs sm:text-sm font-bold text-[#0F172A]">
                                {activeScholar.qualification || 'Islamic Studies Graduate'}
                              </p>
                              <p className="text-xs text-slate-600 flex items-center flex-wrap gap-1 mt-0.5">
                                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>{activeScholar.university || 'Jamia Naleemia'}</span>
                                {activeScholar.facultyOrDepartment && (
                                  <span className="text-slate-400">• {activeScholar.facultyOrDepartment}</span>
                                )}
                              </p>
                            </div>
                          </div>

                          {/* Multi-qualifications if present */}
                          {activeScholar.qualificationsList && activeScholar.qualificationsList.length > 0 && (
                            <div className="pt-2 border-t border-slate-200 space-y-1.5">
                              {activeScholar.qualificationsList.map((ql, qIdx) => (
                                <div key={qIdx} className="flex items-start gap-2 text-xs text-slate-700">
                                  <Award className="w-3.5 h-3.5 text-[#EAB308] shrink-0 mt-0.5" />
                                  <div>
                                    <span className="font-semibold text-slate-800">{ql.degree}</span>
                                    <span className="text-slate-500"> — {ql.university}</span>
                                    {ql.year && <span className="text-slate-400"> ({ql.year})</span>}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Mentorship Badge */}
                      {activeScholar.availableForMentorship && (
                        <div className="flex items-center gap-2 p-3 rounded-xl border border-emerald-200 bg-emerald-50 text-xs text-[#0F5132]">
                          <CheckCircle2 className="w-4 h-4 text-[#136F4A] shrink-0" />
                          <span className="font-semibold">Open to Mentorship & Academic Guidance</span>
                        </div>
                      )}

                      {/* Public Contact Links */}
                      {activeScholar.showContactPublicly && (activeScholar.email || activeScholar.phone || activeScholar.linkedinUrl) && (
                        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                          {activeScholar.linkedinUrl && (
                            <a
                              href={activeScholar.linkedinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
                            >
                              <Link2 className="w-3.5 h-3.5 text-[#136F4A]" />
                              <span>LinkedIn</span>
                              <ExternalLink className="w-3 h-3 text-slate-400" />
                            </a>
                          )}
                          {activeScholar.email && (
                            <a
                              href={`mailto:${activeScholar.email}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
                            >
                              <Mail className="w-3.5 h-3.5 text-[#136F4A]" />
                              <span>{activeScholar.email}</span>
                            </a>
                          )}
                          {activeScholar.phone && (
                            <a
                              href={`tel:${activeScholar.phone}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
                            >
                              <Phone className="w-3.5 h-3.5 text-[#136F4A]" />
                              <span>{activeScholar.phone}</span>
                            </a>
                          )}
                        </div>
                      )}

                      {/* Bottom Quick Collapse Button */}
                      <div className="pt-2 flex justify-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsMobileExpanded(false);
                          }}
                          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer flex items-center gap-1.5 active:scale-95"
                        >
                          <ChevronUp className="w-4 h-4 text-slate-500" />
                          <span>Collapse Profile</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Mobile Swipe Cue */}
            <div className="text-[11px] text-slate-400 text-center mt-2.5">
              <span>Swipe left / right to browse • Tap "View Full Profile" for full details</span>
            </div>

            {/* Mobile Carousel Controls */}
            <div className="flex items-center justify-between pt-3">
              <button
                type="button"
                onClick={handlePrevScholar}
                className="p-2 rounded-xl border border-slate-200 bg-white text-[#136F4A] cursor-pointer shadow-2xs hover:bg-slate-50 active:scale-95 transition"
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
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleNextScholar}
                className="p-2 rounded-xl border border-slate-200 bg-white text-[#136F4A] cursor-pointer shadow-2xs hover:bg-slate-50 active:scale-95 transition"
                aria-label="Next Scholar"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. WORKING FULL DETAILS MODAL VIEW (For Desktop / Dialog)                  */}
      {/* ========================================================================= */}
      {detailScholar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs transition-opacity overflow-y-auto"
          onClick={handleBackdropClick}
          role="dialog"
          aria-modal="true"
          aria-labelledby="scholar-modal-title"
        >
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Emerald Header Banner */}
            <div className="bg-gradient-to-r from-[#136F4A] to-[#0F5132] p-5 sm:p-6 text-white relative shrink-0">
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setDetailScholar(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
                aria-label="Close profile"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                {/* Portrait */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-white border-2 border-white/40 shadow-md shrink-0 relative">
                  {detailScholar.photoUrl ? (
                    <>
                      <img
                        src={detailScholar.photoUrl}
                        alt={detailScholar.fullName}
                        className="w-full h-full object-cover object-top"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const fallback = e.currentTarget.parentElement?.querySelector('.modal-fallback');
                          if (fallback) (fallback as HTMLElement).style.display = 'flex';
                        }}
                      />
                      <div className="modal-fallback hidden w-full h-full flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                        <span className="text-3xl font-serif font-bold">{getInitials(detailScholar.fullName)}</span>
                        <User className="w-6 h-6 mt-1 opacity-40 text-[#EAB308]" />
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50 text-[#136F4A]">
                      <span className="text-3xl font-serif font-bold">{getInitials(detailScholar.fullName)}</span>
                      <User className="w-6 h-6 mt-1 opacity-40 text-[#EAB308]" />
                    </div>
                  )}
                </div>

                {/* Header Info */}
                <div className="flex-1 text-center sm:text-left min-w-0">
                  <div className="flex items-center justify-center sm:justify-start flex-wrap gap-2 mb-2">
                    <span className="inline-flex items-center space-x-1.5 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 text-white backdrop-blur-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                      <span>Verified Scholar</span>
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-white/95">
                      Batch {detailScholar.batchYear}
                    </span>
                    {(detailScholar.customStatusLabel || detailScholar.academicStatus) && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-400/20 text-amber-200 border border-amber-300/30">
                        {detailScholar.customStatusLabel || detailScholar.academicStatus.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>

                  <h3 id="scholar-modal-title" className="text-xl sm:text-2xl font-serif font-bold text-white tracking-tight truncate">
                    {detailScholar.fullName}
                  </h3>

                  {detailScholar.currentRole && (
                    <p className="text-xs sm:text-sm font-semibold text-amber-300 mt-1 flex items-center justify-center sm:justify-start gap-1.5 truncate">
                      <Award className="w-4 h-4 text-[#EAB308] shrink-0" />
                      <span className="truncate">{detailScholar.currentRole}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 min-h-0 p-5 sm:p-6 space-y-4 overflow-y-auto">
              {/* Bio / Quote Callout */}
              <div className="relative pl-4 border-l-4 border-[#136F4A] bg-emerald-50/60 p-4 rounded-r-2xl">
                <p className="text-xs sm:text-sm text-slate-800 italic leading-relaxed">
                  {detailScholar.bio
                    ? `"${detailScholar.bio}"`
                    : '"Devoted to scholarly excellence, spiritual refinement, and dedicated service to community and faith."'}
                </p>
              </div>

              {/* Academic & Theological Qualifications */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#136F4A]" />
                  <span>Academic Qualifications & Disciplines</span>
                </h4>
                <div className="space-y-2">
                  <div className="flex items-start gap-2.5">
                    <BookOpen className="w-4 h-4 text-[#136F4A] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">{detailScholar.qualification || 'Islamic Studies Graduate'}</p>
                      <p className="text-xs text-slate-600 flex items-center flex-wrap gap-1 mt-0.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{detailScholar.university || 'Jamia Naleemia'}</span>
                        {detailScholar.facultyOrDepartment && (
                          <span className="text-slate-400">• {detailScholar.facultyOrDepartment}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Multi-qualifications list if present */}
                  {detailScholar.qualificationsList && detailScholar.qualificationsList.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/80 space-y-2">
                      {detailScholar.qualificationsList.map((ql, qIdx) => (
                        <div key={qIdx} className="flex items-start gap-2.5 text-xs text-slate-700">
                          <Award className="w-3.5 h-3.5 text-[#EAB308] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-slate-800">{ql.degree}</span>
                            <span className="text-slate-500"> — {ql.university}</span>
                            {ql.year && <span className="text-slate-400"> ({ql.year})</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Location & Mentorship Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {detailScholar.cityCountry && (
                  <div className="flex items-center gap-2.5 p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700">
                    <MapPin className="w-4 h-4 text-[#136F4A] shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Location</span>
                      <span className="font-semibold">{detailScholar.cityCountry}</span>
                    </div>
                  </div>
                )}
                {detailScholar.availableForMentorship && (
                  <div className="flex items-center gap-2.5 p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/70 text-xs text-[#0F5132]">
                    <CheckCircle2 className="w-4 h-4 text-[#136F4A] shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#136F4A] block">Mentorship</span>
                      <span className="font-semibold">Open to Mentorship & Guidance</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Contact / Professional Links (only if showContactPublicly is true) */}
              {detailScholar.showContactPublicly && (detailScholar.email || detailScholar.phone || detailScholar.linkedinUrl) && (
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                  {detailScholar.linkedinUrl && (
                    <a
                      href={detailScholar.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
                    >
                      <Link2 className="w-3.5 h-3.5 text-[#136F4A]" />
                      <span>LinkedIn Profile</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  )}
                  {detailScholar.email && (
                    <a
                      href={`mailto:${detailScholar.email}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#136F4A]" />
                      <span>{detailScholar.email}</span>
                    </a>
                  )}
                  {detailScholar.phone && (
                    <a
                      href={`tel:${detailScholar.phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#136F4A]" />
                      <span>{detailScholar.phone}</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end shrink-0">
              <button
                type="button"
                onClick={() => setDetailScholar(null)}
                className="px-5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition shadow-2xs cursor-pointer active:scale-95"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default MadrasaPublicAlumni;
