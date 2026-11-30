import React, { useState } from 'react';
import {
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  Award,
  Layers,
  Sparkles,
  BookMarked,
  GraduationCap,
  Clock,
  Compass,
} from 'lucide-react';
import type {
  MadrasaThemeTokens,
  CurriculumPayload,
  CurriculumProgramme,
  CurriculumLevel,
} from '../../services/api';

interface MadrasaPublicCurriculumProps {
  syllabusInfo?: string | null;
  rulesAndRegulations?: string | null;
  curriculum?: CurriculumPayload | null;
  theme: MadrasaThemeTokens;
}

export const MadrasaPublicCurriculum: React.FC<MadrasaPublicCurriculumProps> = ({
  syllabusInfo,
  rulesAndRegulations,
  curriculum,
  theme,
}) => {
  // Published programmes only
  const publishedProgrammes = (curriculum?.programmes || []).filter((p) => p.isPublished);
  const categories = curriculum?.categories || [];

  // Filter & Selected State
  const [selectedCatId, setSelectedCatId] = useState<string>('all');
  const [selectedProgId, setSelectedProgId] = useState<string | null>(() => {
    return publishedProgrammes[0]?.id || null;
  });
  const [selectedLevelId, setSelectedLevelId] = useState<string | null>(null);

  // Filtered programmes by category
  const filteredProgrammes =
    selectedCatId === 'all'
      ? publishedProgrammes
      : publishedProgrammes.filter((p) => p.categoryId === selectedCatId);

  // Active programme
  const activeProgramme: CurriculumProgramme | null =
    filteredProgrammes.find((p) => p.id === selectedProgId) ||
    filteredProgrammes[0] ||
    null;

  // Active Level (defaults to first level of active programme)
  const activeLevel: CurriculumLevel | null =
    activeProgramme?.levels.find((lvl) => lvl.id === selectedLevelId) ||
    activeProgramme?.levels[0] ||
    null;

  const hasStructuredCurriculum = publishedProgrammes.length > 0;

  return (
    <section
      id="curriculum"
      className="scroll-mt-28 space-y-12 py-8 sm:py-12 overflow-x-clip w-full max-w-full"
      aria-label="Educational Pathways & Syllabus"
    >
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10 px-4">
        <div className="scroll-reveal-text inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#136F4A] mb-2.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-2xs">
          <BookOpen className="w-3.5 h-3.5 text-[#136F4A]" />
          <span>Curriculum & Academic Standards</span>
        </div>
        <h2 className="scroll-reveal-text delay-100 text-2xl sm:text-4xl font-serif font-bold tracking-tight text-[#0F172A] mb-3">
          Educational Pathways & Syllabus
        </h2>
        <div className="scroll-reveal-text delay-150 w-16 h-1 bg-[#136F4A] mx-auto rounded-full mb-3" />
        <p className="scroll-reveal-text delay-200 text-xs sm:text-sm md:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Comprehensive, structured Islamic education combining sacred classical sciences, Quranic mastery, and recognized academic curricula.
        </p>
      </div>

      {/* 1. Legacy Syllabus Briefing (Rendered as institutional intro if present) */}
      {syllabusInfo && (
        <div className="scroll-reveal-text bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 relative overflow-hidden max-w-5xl mx-auto shadow-xs">
          <div className="flex items-center space-x-2 text-[11px] font-bold text-[#136F4A] uppercase tracking-wider mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-[#EAB308]" />
            <span>Academic Framework & Overview</span>
          </div>
          <div
            className="text-xs sm:text-sm md:text-base leading-relaxed whitespace-pre-line text-slate-700 font-normal"
            style={{ color: theme.bodyTextColor || undefined }}
          >
            {syllabusInfo}
          </div>
        </div>
      )}

      {/* 2. Structured Curriculum Explorer */}
      {hasStructuredCurriculum ? (
        <div className="space-y-8 max-w-6xl mx-auto px-4">
          {/* Category Filter Pills (if multiple categories exist) */}
          {categories.length > 1 && (
            <div className="scroll-reveal-text flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCatId('all');
                  const firstInAll = publishedProgrammes[0];
                  if (firstInAll) {
                    setSelectedProgId(firstInAll.id);
                    setSelectedLevelId(firstInAll.levels[0]?.id || null);
                  }
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                  selectedCatId === 'all'
                    ? 'bg-[#136F4A] text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-[#136F4A]'
                }`}
              >
                All Disciplines ({publishedProgrammes.length})
              </button>

              {categories.map((cat) => {
                const count = publishedProgrammes.filter((p) => p.categoryId === cat.id).length;
                if (count === 0) return null;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCatId(cat.id);
                      const firstInCat = publishedProgrammes.find((p) => p.categoryId === cat.id);
                      if (firstInCat) {
                        setSelectedProgId(firstInCat.id);
                        setSelectedLevelId(firstInCat.levels[0]?.id || null);
                      }
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 flex items-center space-x-1.5 cursor-pointer ${
                      selectedCatId === cat.id
                        ? 'bg-[#136F4A] text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-[#136F4A]'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/10">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Programme Selector Cards (Pinned / Angled Layout with Connector Cues) */}
          <div className="relative">
            {filteredProgrammes.length > 1 && (
              <div className="pinned-connector-line hidden lg:block" aria-hidden="true" />
            )}

            <div
              className={`w-full relative z-10 ${
                filteredProgrammes.length === 1
                  ? 'max-w-xl mx-auto'
                  : filteredProgrammes.length === 2
                  ? 'max-w-3xl mx-auto flex flex-col sm:flex-row gap-4'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6'
              }`}
            >
              {filteredProgrammes.map((prog, pIdx) => {
                const isSelected = activeProgramme?.id === prog.id;
                const totalSubjects = prog.levels.reduce((acc, l) => acc + l.subjects.length, 0);
                const isSingle = filteredProgrammes.length === 1;
                const isOdd = pIdx % 2 === 0;
                const motionClass = isSingle
                  ? 'scroll-reveal-pinned-card-center'
                  : isOdd
                  ? 'scroll-reveal-pinned-card-left'
                  : 'scroll-reveal-pinned-card-right';
                const delayClass = pIdx === 0 ? 'delay-100' : pIdx === 1 ? 'delay-150' : 'delay-200';

                return (
                  <div
                    key={prog.id}
                    onClick={() => {
                      setSelectedProgId(prog.id);
                      setSelectedLevelId(prog.levels[0]?.id || null);
                    }}
                    className={`${motionClass} ${delayClass} group relative rounded-2xl cursor-pointer transition-all duration-300 ease-out flex flex-col justify-between border ${
                      isSelected
                        ? 'bg-white -translate-y-1.5 shadow-md border-[#136F4A] ring-2 ring-[#136F4A]/20 pinned-card-active'
                        : 'bg-white hover:-translate-y-1.5 shadow-xs hover:shadow-md border-slate-200'
                    }`}
                  >
                    {/* Minimalist Pinned Card Clasp Cue */}
                    <div className="pinned-card-cue" aria-hidden="true" />

                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                      <div>
                        {/* Top Row: Code & Duration Badge */}
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          {prog.code ? (
                            <span
                              className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                                isSelected
                                  ? 'bg-emerald-50 text-[#136F4A] border-emerald-200'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              {prog.code}
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#136F4A]">
                              Academic Programme
                            </span>
                          )}

                          {/* Warm Golden-Amber Duration Pill Badge */}
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-50 text-[#B45309] border border-amber-200/60">
                            <Clock className="w-3 h-3 text-[#EAB308]" />
                            <span>{prog.durationYears || 'Flexible'}</span>
                          </span>
                        </div>

                        {/* Programme Name */}
                        <h3 className="text-base sm:text-lg font-serif font-bold text-[#0F172A] leading-snug">
                          {prog.name}
                        </h3>

                        {/* Programme Description */}
                        {prog.description && (
                          <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                            {prog.description}
                          </p>
                        )}
                      </div>

                      {/* Academic Stat Pills */}
                      <div className="mt-4 pt-3 flex items-center justify-between text-xs font-semibold text-slate-600 border-t border-slate-100">
                        <span className="flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-[#136F4A]" />
                          <span>{prog.levels.length} Levels</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-[#136F4A]" />
                          <span>{totalSubjects} Subjects</span>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Programme Explorer Workspace */}
          {activeProgramme && activeProgramme.levels.length > 0 && (
            <div className="scroll-reveal-frame-expand bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-8 relative overflow-hidden shadow-xs">

              {/* Programme Details Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
                <div>
                  <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#136F4A]">
                    <span>{categories.find((c) => c.id === activeProgramme.categoryId)?.label || 'Discipline'}</span>
                    <span>•</span>
                    <span className="text-slate-600">Duration: {activeProgramme.durationYears || 'Flexible'}</span>
                  </div>
                  <h3
                    className="text-xl sm:text-2xl font-serif font-bold mt-1 text-[#0F172A]"
                  >
                    {activeProgramme.name}
                  </h3>
                  {activeProgramme.description && (
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed font-normal">
                      {activeProgramme.description}
                    </p>
                  )}
                </div>

                {activeProgramme.admissionRequirements && (
                  <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3.5 max-w-xs text-xs">
                    <span className="font-bold text-[#0F172A] mb-0.5 flex items-center gap-1">
                      <Compass className="w-3.5 h-3.5 text-[#136F4A]" />
                      Admission Criteria
                    </span>
                    <span className="text-slate-600 leading-relaxed block font-normal">
                      {activeProgramme.admissionRequirements}
                    </span>
                  </div>
                )}
              </div>

              {/* Connected Year / Level Stepper Track */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-[#0F172A] uppercase tracking-wider block">
                  Academic Progression Stepper
                </span>

                {/* Horizontal Stepper Track with Connected Line */}
                <div className="w-full overflow-x-auto no-scrollbar py-2">
                  <div className="inline-flex items-center gap-2 sm:gap-3 min-w-max p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                    {activeProgramme.levels.map((lvl, lvlIdx) => {
                      const isLvlSelected = activeLevel?.id === lvl.id;
                      const levelNumber = String(lvlIdx + 1).padStart(2, '0');

                      return (
                        <React.Fragment key={lvl.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedLevelId(lvl.id)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                              isLvlSelected
                                ? 'bg-[#136F4A] text-white shadow-xs -translate-y-0.5'
                                : 'bg-white border border-slate-200 hover:border-emerald-300 text-slate-700 shadow-2xs hover:-translate-y-0.5'
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-mono font-bold ${
                                isLvlSelected
                                  ? 'bg-white text-[#136F4A]'
                                  : 'bg-emerald-50 text-[#136F4A]'
                              }`}
                            >
                              {levelNumber}
                            </span>
                            <span>{lvl.levelLabel}</span>
                            {lvl.streamName && (
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                  isLvlSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {lvl.streamName}
                              </span>
                            )}
                          </button>

                          {/* Connecting track dotted line */}
                          {lvlIdx < activeProgramme.levels.length - 1 && (
                            <div className="w-4 sm:w-6 border-t-2 border-dotted border-emerald-400/50 shrink-0" aria-hidden="true" />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Active Level's Classical Arabic Kitab & Subject Cards */}
              {activeLevel && (
                <div className="space-y-4 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center space-x-2 min-w-0">
                      <GraduationCap className="w-4 h-4 shrink-0 text-[#136F4A]" />
                      <h4 className="text-sm font-bold text-[#0F172A]">
                        {activeLevel.levelLabel} {activeLevel.streamName ? `(${activeLevel.streamName})` : ''} Syllabus
                      </h4>
                    </div>
                    <span className="text-xs font-semibold text-[#136F4A]">
                      {activeLevel.subjects.length} Subjects Offered
                    </span>
                  </div>

                  {activeLevel.subjects.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200">
                      <p className="text-xs text-slate-600">
                        No subject records currently published for this academic level.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeLevel.subjects.map((sub, subIdx) => (
                        <div
                          key={sub.id}
                          className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 transition-all duration-200 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-emerald-200 relative group"
                        >
                          {/* Minimalist Pinned Card Clasp Cue */}
                          <div className="pinned-card-cue" aria-hidden="true" />

                          <div>
                            {/* Card Top: Numbered Milestone Emblem, Subject Name with dir="auto", and Compulsory Badge */}
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                {/* Numbered Milestone Emblem */}
                                <div className="w-7 h-7 rounded-xl bg-emerald-50 text-[#136F4A] font-mono font-bold text-xs flex items-center justify-center shrink-0 border border-emerald-100 shadow-2xs mt-0.5">
                                  {String(subIdx + 1).padStart(2, '0')}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <h5
                                    dir="auto"
                                    className="text-sm sm:text-base font-serif font-bold text-[#0F172A] leading-snug"
                                  >
                                    {sub.name}
                                  </h5>
                                  {sub.code && (
                                    <span className="text-[10px] font-mono font-bold text-[#136F4A]">
                                      {sub.code}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Compulsory / Elective Badge */}
                              <span
                                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 border ${
                                  sub.isOptional
                                    ? 'bg-amber-50 text-[#B45309] border-amber-200'
                                    : 'bg-emerald-50 text-[#136F4A] border-emerald-100'
                                }`}
                              >
                                {sub.isOptional ? 'Elective' : 'Compulsory'}
                              </span>
                            </div>

                            {/* Subject Description with dir="auto" */}
                            {sub.description && (
                              <p dir="auto" className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                                {sub.description}
                              </p>
                            )}

                            {/* Prescribed Kitabs & Textbooks Multi-Book Drawer */}
                            {sub.books.length > 0 && (
                              <div className="mt-4 pt-3 space-y-2">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1.5">
                                  <BookMarked className="w-3.5 h-3.5 text-[#136F4A]" />
                                  <span>Prescribed Kitabs & Textbooks ({sub.books.length})</span>
                                </span>

                                <div className="space-y-1.5">
                                  {sub.books.map((bk) => (
                                    <div
                                      key={bk.id}
                                      className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs"
                                    >
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span dir="auto" className="font-bold text-[#0F172A] min-w-0 break-words">
                                          {bk.title}
                                        </span>
                                        {bk.completionNotes && (
                                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                            {bk.completionNotes}
                                          </span>
                                        )}
                                      </div>
                                      {bk.author && (
                                        <span className="text-[11px] text-slate-600 block mt-0.5">
                                          Author / Muallif: <strong className="text-[#0F172A]">{bk.author}</strong>
                                        </span>
                                      )}
                                      {bk.description && (
                                        <p dir="auto" className="text-[11px] text-slate-500 mt-1">
                                          {bk.description}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Learning Outcomes */}
                            {sub.learningOutcomes && sub.learningOutcomes.length > 0 && (
                              <div className="mt-3 pt-2 text-[11px] text-slate-600 space-y-1">
                                {sub.learningOutcomes.map((out, idx) => (
                                  <div key={idx} className="flex items-start space-x-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#136F4A] shrink-0 mt-0.5" />
                                    <span>{out}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}

      {/* 3. Rules & Regulations Card */}
      <div id="rules" className="scroll-reveal-frame-expand bg-white rounded-2xl border border-slate-200 p-6 sm:p-9 scroll-mt-28 max-w-5xl mx-auto shadow-xs relative overflow-hidden">
        <div className="inline-flex items-center space-x-2 text-[11px] font-bold text-[#136F4A] uppercase tracking-wider mb-3 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
          <ShieldCheck className="w-3.5 h-3.5 text-[#136F4A]" />
          <span>Institutional Conduct & Ethos</span>
        </div>

        <h3
          className="text-xl sm:text-2xl font-serif font-bold mb-3 tracking-tight text-[#0F172A]"
        >
          Rules & Code of Conduct
        </h3>

        <div
          className="text-xs sm:text-sm md:text-base leading-relaxed whitespace-pre-line flex-1 mb-6 text-slate-700 font-normal"
        >
          {rulesAndRegulations ||
            'Students must observe strict punctuality, dignified Islamic attire, respectful etiquette toward teachers and fellow peers, and active participation in daily congregational prayers and assemblies.'}
        </div>

        <div className="pt-4 flex items-center space-x-2 text-xs font-semibold text-slate-600 border-t border-slate-100">
          <Award className="w-4 h-4 text-[#136F4A]" />
          <span>Dedicated to nurturing discipline, reverence, and academic excellence</span>
        </div>
      </div>
    </section>
  );
};

export default MadrasaPublicCurriculum;
