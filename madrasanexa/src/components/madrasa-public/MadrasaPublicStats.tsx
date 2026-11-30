import React, { useEffect, useRef, useState } from 'react';
import { GraduationCap, Users, BookOpen, Sparkles } from 'lucide-react';
import type { PublicStatsData, MadrasaThemeTokens } from '../../services/api';

interface MadrasaPublicStatsProps {
  stats: PublicStatsData;
  theme: MadrasaThemeTokens;
}

interface StatItemConfig {
  id: string;
  tag: string;
  label: string;
  description: string;
  value: number;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  pillLabel: string;
}

export const MadrasaPublicStats: React.FC<MadrasaPublicStatsProps> = ({ stats, theme: _theme }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [isFanned, setIsFanned] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayValues, setDisplayValues] = useState<{ [key: string]: number }>({
    students: 0,
    staff: 0,
    teachers: 0,
  });

  const statItems: StatItemConfig[] = [
    {
      id: 'students',
      tag: 'Active Enrollment',
      label: 'Enrolled Students',
      description: 'Active young scholars pursuing Islamic and classical education',
      value: stats.totalStudents,
      icon: GraduationCap,
      pillLabel: 'Official Enrollment',
    },
    {
      id: 'staff',
      tag: 'Campus Mentorship',
      label: 'Total Staff & Mentors',
      description: 'Dedicated team providing institutional and academic care',
      value: stats.totalStaff,
      icon: Users,
      pillLabel: 'Institutional Care',
    },
    {
      id: 'teachers',
      tag: 'Sacred Knowledge',
      label: 'Scholarly Faculty',
      description: 'Ustadhs and teachers guiding hearts and transmitting sacred knowledge',
      value: stats.totalTeachers,
      icon: BookOpen,
      pillLabel: 'Teaching Faculty',
    },
  ];

  useEffect(() => {
    // Check reduced motion preference
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setDisplayValues({
        students: stats.totalStudents,
        staff: stats.totalStaff,
        teachers: stats.totalTeachers,
      });
      setHasAnimated(true);
      setIsFanned(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          setIsFanned(true);
          const durationMs = 1500;
          const startTime = performance.now();

          const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / durationMs, 1);
            // Ease-out cubic curve: 1 - (1 - t)^3
            const easeOut = 1 - Math.pow(1 - progress, 3);

            setDisplayValues({
              students: Math.round(easeOut * stats.totalStudents),
              staff: Math.round(easeOut * stats.totalStaff),
              teachers: Math.round(easeOut * stats.totalTeachers),
            });

            if (progress < 1) {
              requestAnimationFrame(animate);
            }
          };

          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.2 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [stats, hasAnimated]);

  // If every stat is 0 or unavailable, omit gracefully without inventing placeholder figures
  const hasAnyData = stats.totalStudents > 0 || stats.totalStaff > 0 || stats.totalTeachers > 0;
  if (!hasAnyData) {
    return null;
  }

  // Calculate relative role ('center' | 'left' | 'right') for 3-card fanned composition
  const getCardRole = (itemIndex: number): 'center' | 'left' | 'right' => {
    if (itemIndex === activeIndex) return 'center';
    const diff = (itemIndex - activeIndex + 3) % 3;
    if (diff === 1) return 'right';
    return 'left';
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        // Swipe left -> advance forward
        setActiveIndex((prev) => (prev + 1) % 3);
      } else {
        // Swipe right -> advance backward
        setActiveIndex((prev) => (prev - 1 + 3) % 3);
      }
    }
  };

  return (
    <section
      ref={containerRef}
      className="scroll-mt-28 py-8 sm:py-12 overflow-x-clip"
      aria-label="Institutional Key Statistics"
    >
      <style>{`
        .card-fan-deck {
          perspective: 1200px;
        }
        .card-fan-card {
          position: absolute;
          top: 50%;
          left: 50%;
          will-change: transform;
          opacity: 1 !important;
          visibility: visible !important;
          transition: transform 650ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 400ms ease, border-color 300ms ease;
        }
        .card-fan-unfanned {
          transform: translate(-50%, -50%) rotate(0deg) scale(0.96);
          z-index: 20;
        }
        .card-fan-center {
          transform: translate(-50%, -50%) rotate(0deg) scale(1);
          z-index: 30;
        }
        .card-fan-left {
          transform: translate(calc(-50% - 24px), calc(-50% + 8px)) rotate(-4deg) scale(0.92);
          z-index: 10;
        }
        .card-fan-right {
          transform: translate(calc(-50% + 24px), calc(-50% + 8px)) rotate(4deg) scale(0.92);
          z-index: 10;
        }

        @media (min-width: 640px) {
          .card-fan-left {
            transform: translate(calc(-50% - 95px), calc(-50% + 12px)) rotate(-6deg) scale(0.93);
          }
          .card-fan-right {
            transform: translate(calc(-50% + 95px), calc(-50% + 12px)) rotate(6deg) scale(0.93);
          }
        }

        @media (min-width: 768px) {
          .card-fan-left {
            transform: translate(calc(-50% - 135px), calc(-50% + 14px)) rotate(-7deg) scale(0.94);
          }
          .card-fan-right {
            transform: translate(calc(-50% + 135px), calc(-50% + 14px)) rotate(7deg) scale(0.94);
          }
          .card-fan-left:hover {
            transform: translate(calc(-50% - 150px), calc(-50% + 10px)) rotate(-9deg) scale(0.96);
          }
          .card-fan-right:hover {
            transform: translate(calc(-50% + 150px), calc(-50% + 10px)) rotate(9deg) scale(0.96);
          }
        }

        @media (min-width: 1024px) {
          .card-fan-left {
            transform: translate(calc(-50% - 165px), calc(-50% + 16px)) rotate(-8deg) scale(0.94);
          }
          .card-fan-right {
            transform: translate(calc(-50% + 165px), calc(-50% + 16px)) rotate(8deg) scale(0.94);
          }
          .card-fan-left:hover {
            transform: translate(calc(-50% - 180px), calc(-50% + 10px)) rotate(-10deg) scale(0.96);
          }
          .card-fan-right:hover {
            transform: translate(calc(-50% + 180px), calc(-50% + 10px)) rotate(10deg) scale(0.96);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .card-fan-card {
            transition: none !important;
          }
        }
      `}</style>

      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8 px-4">
        <div className="inline-flex items-center space-x-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#136F4A] mb-2.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#136F4A]" />
          <span>Institution By Numbers</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-serif font-bold tracking-tight text-[#0F172A] mb-3">
          Our Living Academic Community
        </h2>
        <div className="w-16 h-1 bg-[#136F4A] mx-auto rounded-full mb-3" />
        <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
          Authentic institutional data reflecting our ongoing student enrollment and dedicated scholarly leadership.
        </p>
      </div>

      {/* 3-Card Fanned Floating Deck */}
      <div className="relative max-w-4xl mx-auto px-4">
        <div
          className="card-fan-deck relative w-full h-[380px] sm:h-[400px] md:h-[420px] flex items-center justify-center select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {statItems.map((item, idx) => {
            const Icon = item.icon;
            const count = displayValues[item.id] ?? 0;
            const role = getCardRole(idx);

            const roleClass = !isFanned
              ? 'card-fan-unfanned'
              : role === 'center'
              ? 'card-fan-center'
              : role === 'left'
              ? 'card-fan-left'
              : 'card-fan-right';

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                aria-label={`${item.label} statistic: ${count.toLocaleString()}`}
                onClick={() => {
                  if (role !== 'center') {
                    setActiveIndex(idx);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveIndex(idx);
                  }
                }}
                className={`card-fan-card ${roleClass} w-[86vw] max-w-[320px] sm:max-w-[350px] md:max-w-[370px] bg-white rounded-[28px] border-2 p-6 sm:p-7 flex flex-col justify-between text-left group transition-all ${
                  role === 'center'
                    ? 'border-emerald-200/90 shadow-[0_24px_50px_rgba(15,23,42,0.16)] ring-1 ring-[#136F4A]/10 cursor-default'
                    : 'border-slate-200/80 shadow-[0_12px_30px_rgba(15,23,42,0.08)] hover:border-emerald-300 hover:shadow-[0_18px_36px_rgba(15,23,42,0.12)] cursor-pointer'
                }`}
              >
                {/* Top Row: Tag/Badge and Dark Circular Icon Badge */}
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4 sm:mb-5">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-emerald-50 text-[#136F4A] border border-emerald-100/90 shadow-2xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#136F4A]" />
                      <span>{item.tag}</span>
                    </div>

                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#136F4A] text-white flex items-center justify-center shadow-md shrink-0 transition-transform duration-300 group-hover:scale-105">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                  </div>

                  {/* Number & Title Showcase */}
                  <div className="mb-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl sm:text-5xl font-mono font-extrabold tracking-tight text-[#0F172A]">
                        {count.toLocaleString()}
                      </span>
                      <span className="text-2xl sm:text-3xl font-bold text-[#136F4A]">
                        +
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-serif font-bold text-[#0F172A] tracking-tight mt-1 group-hover:text-[#136F4A] transition-colors">
                      {item.label}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2 sm:line-clamp-none">
                    {item.description}
                  </p>
                </div>

                {/* Bottom Forest-Green Pill / Bar Element */}
                <div className="mt-5 pt-3.5 border-t border-slate-100">
                  <div
                    className={`w-full py-2.5 px-4 rounded-full flex items-center justify-between text-xs font-semibold transition-all duration-300 ${
                      role === 'center'
                        ? 'bg-[#136F4A] text-white shadow-sm'
                        : 'bg-emerald-50/80 text-[#136F4A] group-hover:bg-[#136F4A] group-hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          role === 'center'
                            ? 'bg-emerald-300 animate-pulse'
                            : 'bg-[#136F4A] group-hover:bg-emerald-300'
                        }`}
                      />
                      <span>{item.pillLabel}</span>
                    </span>
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-medium opacity-90">
                      {role === 'center' ? 'Active Focus' : 'Tap to View'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Indicator Dots Switcher */}
        <div className="flex items-center justify-center gap-2 mt-4 sm:mt-6">
          {statItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`transition-all duration-300 rounded-full h-2 sm:h-2.5 ${
                activeIndex === idx
                  ? 'w-7 sm:w-8 bg-[#136F4A]'
                  : 'w-2 sm:w-2.5 bg-slate-300 hover:bg-slate-400'
              }`}
              aria-label={`View ${item.label}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
