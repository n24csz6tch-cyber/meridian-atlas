import { ReactNode, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Menu, Orbit, Presentation, Trophy, X } from 'lucide-react';
import { COURSES, CURRICULUM_NODES } from '../data/curriculumGraph';
import { CourseId, FLDOE_SOURCES } from '../data/standards';
import { AmbientNeuralBackdrop } from '../visuals/bg/AmbientNeuralBackdrop';

interface AtlasShellProps {
  children: ReactNode;
  activeCourse?: CourseId;
}

const MASTERED_STORAGE_KEY = 'aurea_mastered_nodes_v1';
const TOTAL_NODES = CURRICULUM_NODES.length;

function inferCourseFromPath(pathname: string): CourseId | undefined {
  const path = pathname.toLowerCase();
  if (
    path.startsWith('/course/algebra-1') ||
    path.startsWith('/lesson/a1-') ||
    path.startsWith('/lesson/quadratics')
  ) {
    return 'algebra-1';
  }
  if (
    path.startsWith('/course/geometry') ||
    path.startsWith('/lesson/g-') ||
    path.startsWith('/lesson/solids-3d')
  ) {
    return 'geometry';
  }
  if (
    path.startsWith('/course/algebra-2') ||
    path.startsWith('/lesson/a2-') ||
    path.startsWith('/lesson/logarithms')
  ) {
    return 'algebra-2';
  }
  if (
    path.startsWith('/course/precalculus') ||
    path.startsWith('/lesson/pc-') ||
    path.startsWith('/lesson/unit-circle')
  ) {
    return 'precalculus';
  }
  return undefined;
}

function readMasteredCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(MASTERED_STORAGE_KEY);
    if (!raw) return 0;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return 0;
    const unique = new Set(
      parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0),
    );
    return Math.min(TOTAL_NODES, unique.size);
  } catch {
    return 0;
  }
}

interface NavItem {
  label: string;
  to: string;
  courseId?: CourseId;
  coreGold?: boolean;
  highlight?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Atlas', to: '/' },
  { label: 'Algebra 1', to: '/course/algebra-1', courseId: 'algebra-1', coreGold: true },
  { label: 'String 3D', to: '/frontier', highlight: true },
  { label: 'FL Book', to: '/textbook' },
  { label: 'Constellation', to: '/map' },
  { label: 'Geom', to: '/course/geometry', courseId: 'geometry' },
  { label: 'Alg 2', to: '/course/algebra-2', courseId: 'algebra-2' },
  { label: 'Precalc', to: '/course/precalculus', courseId: 'precalculus' },
  { label: '3D Labs', to: '/instruments' },
  { label: 'Spine', to: '/neural' },
  { label: 'Planner', to: '/planner' },
];

function isNavItemActive(
  item: NavItem,
  pathname: string,
  resolvedCourseId?: CourseId,
): boolean {
  const hasDirectNonCourseMatch = NAV_ITEMS.some(
    (n) => !n.courseId && (n.to === '/' ? pathname === '/' : pathname.startsWith(n.to)),
  );
  if (item.courseId) {
    return !hasDirectNonCourseMatch && resolvedCourseId === item.courseId;
  }
  return item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
}

export function AtlasShell({ children, activeCourse }: AtlasShellProps): JSX.Element {
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [masteredCount, setMasteredCount] = useState<number>(() => readMasteredCount());

  useEffect(() => {
    const syncProgress = () => {
      setMasteredCount(readMasteredCount());
    };
    syncProgress();
    window.addEventListener('aurea-progress-change', syncProgress);
    window.addEventListener('storage', syncProgress);
    return () => {
      window.removeEventListener('aurea-progress-change', syncProgress);
      window.removeEventListener('storage', syncProgress);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const resolvedCourseId: CourseId | undefined =
    activeCourse ?? inferCourseFromPath(location.pathname);
  const resolvedAccent = resolvedCourseId ? COURSES[resolvedCourseId].accent : '#F4C46C';
  const resolvedGlow = resolvedCourseId
    ? COURSES[resolvedCourseId].glow
    : 'rgba(244, 196, 108, 0.22)';
  const masteredPct = Math.round((masteredCount / Math.max(1, TOTAL_NODES)) * 100);

  return (
    <div
      data-course={resolvedCourseId ?? 'algebra-1'}
      className="relative min-h-screen flex flex-col bg-[#050508] text-[#F7F4EC] cartographic-grid overflow-x-clip"
      style={{
        ['--active-accent' as string]: resolvedAccent,
        ['--active-glow' as string]: resolvedGlow,
      }}
    >
      {/* Living global atmospheric aura + ambient golden neural filaments */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 observatory-aura"
      />
      <AmbientNeuralBackdrop accent={resolvedAccent} courseId={resolvedCourseId} />

      {/* AUREA Golden Command Bar */}
      <header className="sticky top-0 z-30 px-2.5 sm:px-5 pt-2.5 pb-2 pointer-events-none">
        <div className="pointer-events-auto max-w-[1380px] mx-auto obsidian-glass rounded-2xl px-3 sm:px-4 h-14 flex items-center justify-between gap-2 relative overflow-hidden">
          <div
            className="absolute top-0 left-0 right-0 h-[1.5px] opacity-90 pointer-events-none"
            style={{
              background: `linear-gradient(90deg, transparent 4%, #F4C46C 30%, ${resolvedAccent} 52%, var(--gold-starlight) 74%, transparent 96%)`,
            }}
          />

          {/* Brand Emblem */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <span
              className="w-8 h-8 rounded-xl border flex items-center justify-center transition-all group-hover:scale-105"
              style={{
                borderColor: 'rgba(244, 196, 108, 0.48)',
                background: 'radial-gradient(circle at 30% 30%, rgba(255, 226, 158, 0.25), rgba(244, 196, 108, 0.08))',
                boxShadow: `0 0 20px -5px ${resolvedAccent}99`,
              }}
            >
              <Orbit className="w-4 h-4 text-[var(--gold-starlight)]" />
            </span>
            <div className="leading-none">
              <span className="font-serif-editorial text-lg tracking-wide text-ink-1 block">
                AUREA
              </span>
              <span className="hidden 2xl:block font-mono-data text-micro uppercase tracking-[0.14em] text-[#F4C46C]/85">
                Florida B.E.S.T. Atlas
              </span>
            </div>
          </Link>

          {/* Scroll-Safe Interactive Pill Rail (never clips on mid-width viewports) */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex flex-1 min-w-0 items-center justify-start xl:justify-center gap-1 overflow-x-auto no-scrollbar px-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = isNavItemActive(item, location.pathname, resolvedCourseId);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative shrink-0 px-2.5 py-1.5 rounded-full text-micro font-medium whitespace-nowrap transition-all border ${
                    isActive
                      ? 'aurea-pill-active font-semibold'
                      : item.coreGold
                        ? 'border-[var(--border-hairline)] text-ink-1 bg-transparent hover:border-[var(--border-strong)] hover:bg-white/[0.04]'
                        : item.highlight
                          ? 'text-[#FFE29E]/95 border-[#F4C46C]/25 bg-[#F4C46C]/[0.06] hover:border-[#F4C46C]/50 hover:bg-[#F4C46C]/[0.12]'
                          : 'text-ink-2 border-transparent hover:text-ink-1 hover:bg-white/[0.04] hover:border-[#F4C46C]/22'
                  }`}
                >
                  {isActive && (
                    <span
                      className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle"
                      style={{
                        backgroundColor: resolvedAccent,
                        boxShadow: `0 0 8px ${resolvedAccent}`,
                      }}
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Progress Pill + Stage Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              to={resolvedCourseId ? `/course/${resolvedCourseId}` : '/map'}
              title={`View your mastery progress across all ${TOTAL_NODES} Atlas units`}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-micro font-mono-data font-medium border border-[var(--border-strong)] bg-[var(--bg-panel)]/90 text-ink-1 hover:border-[var(--gold-starlight)]/65 hover:bg-[#F4C46C]/15 transition-all shadow-[inset_0_1px_0_rgba(255,226,158,0.16)] whitespace-nowrap"
            >
              <Trophy className="w-3 h-3 text-[var(--gold-champagne)] shrink-0" />
              <span className="sm:hidden text-[var(--gold-starlight)]">
                {masteredCount}/{TOTAL_NODES} Atlas
              </span>
              <span className="hidden sm:inline text-[var(--gold-starlight)]">
                {masteredCount} / {TOTAL_NODES} Atlas Units
              </span>
            </Link>

            <Link
              to="/presentation"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-micro font-mono-data font-medium border transition-all hover:brightness-110"
              style={{
                borderColor: 'rgba(244, 196, 108, 0.55)',
                background: 'linear-gradient(135deg, rgba(244, 196, 108, 0.22), rgba(255, 226, 158, 0.1))',
                color: 'var(--gold-starlight)',
                boxShadow: '0 0 22px -6px rgba(244, 196, 108, 0.65)',
              }}
              title="Open Live Observatory Stage (Alt+P)"
            >
              <Presentation className="w-3.5 h-3.5 text-[#F4C46C]" />
              <span>Stage</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden p-2 rounded-xl border border-[#F4C46C]/28 bg-[#12121D]/85 text-ink-1 hover:border-[#F4C46C]/55 transition-colors"
            >
              {mobileOpen ? <X className="w-4 h-4 text-[#F4C46C]" /> : <Menu className="w-4 h-4 text-[#F4C46C]" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="pointer-events-auto md:hidden mt-2 max-w-[1380px] mx-auto obsidian-glass rounded-2xl p-3 space-y-2.5"
          >
            {/* Mobile Mastery Progress Card */}
            <Link
              to={resolvedCourseId ? `/course/${resolvedCourseId}` : '/map'}
              onClick={() => setMobileOpen(false)}
              className="block p-3 rounded-xl border border-[var(--border-strong)] bg-gradient-to-r from-[var(--bg-panel)] via-[var(--bg-panel)] to-[#F4C46C]/[0.1] space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-data text-micro font-semibold text-ink-1">
                  <Trophy className="w-3.5 h-3.5 text-[var(--gold-champagne)] shrink-0" />
                  <span className="text-[var(--gold-starlight)]">
                    Atlas Mastery · {masteredCount} / {TOTAL_NODES} Units
                  </span>
                </span>
                <span className="font-mono-data text-micro text-[var(--gold-champagne)] whitespace-nowrap">
                  {resolvedCourseId ? `${COURSES[resolvedCourseId].shortTitle} Hub →` : 'Atlas Map →'}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--bg-void)] border border-[var(--border-hairline)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${masteredPct}%`,
                    background: 'linear-gradient(90deg, #B88938, #F4C46C, var(--gold-starlight))',
                  }}
                />
              </div>
            </Link>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive = isNavItemActive(item, location.pathname, resolvedCourseId);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 border transition-colors ${
                      isActive
                        ? 'aurea-pill-active font-semibold'
                        : item.coreGold
                          ? 'border-[var(--border-hairline)] text-ink-1 bg-transparent hover:border-[var(--border-strong)] hover:bg-white/[0.04]'
                          : 'text-ink-2 bg-[#12121D]/70 border-[#F4C46C]/14 hover:text-ink-1'
                    }`}
                  >
                    {isActive && (
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: resolvedAccent }}
                      />
                    )}
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <Link
              to="/presentation"
              onClick={() => setMobileOpen(false)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono-data font-semibold inline-flex items-center justify-center gap-2 border border-[#F4C46C]/50 bg-[#F4C46C]/15 text-[var(--gold-starlight)]"
            >
              <Presentation className="w-3.5 h-3.5 text-[#F4C46C]" />
              Launch Observatory Stage Mode
            </Link>
          </nav>
        )}
      </header>

      <main className="relative z-10 flex-1 min-w-0 overflow-x-clip">
        <motion.div
          key={location.pathname}
          className="min-w-0 w-full"
          initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.994 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }
          }
        >
          {children}
        </motion.div>
      </main>

      {/* Clean AUREA Observatory Footer (Zero Watermarks) */}
      <footer className="relative z-10 border-t border-[#F4C46C]/16 bg-[#050508]/94 backdrop-blur-md py-10 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 text-xs text-ink-3">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2">
              <Orbit className="w-4 h-4 text-[#F4C46C]" />
              <p className="font-serif-editorial text-lg text-ink-1 tracking-wide">
                AUREA — Living Atlas of Mathematics &amp; String Geometry
              </p>
            </div>
            <p className="leading-relaxed text-ink-2">
              36 interactive 7-layer visual modules, 28 Florida B.E.S.T. textbook chapters, and
              3D manifold labs aligned with{' '}
              <a
                href={FLDOE_SOURCES.bestIndex.url}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--gold-starlight)] underline underline-offset-2 hover:text-ink-1"
              >
                Florida B.E.S.T. Standards (FLDOE / CPALMS)
              </a>{' '}
              · Consulted Nov 22, 2026.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono-data text-micro">
            <Link to="/presentation" className="text-[var(--gold-starlight)] hover:opacity-85 inline-flex items-center gap-1">
              <Presentation className="w-3 h-3 text-[#F4C46C]" /> Stage
            </Link>
            <Link to="/frontier" className="text-[#F4C46C] hover:opacity-85">
              String 3D
            </Link>
            <Link to="/textbook" className="text-[var(--gold-starlight)] hover:opacity-85 inline-flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-[#F4C46C]" /> FL Book
            </Link>
            <Link to="/map" className="text-ink-2 hover:text-ink-1">
              Constellation
            </Link>
            <Link to="/neural" className="text-[#46D6E8] hover:opacity-80">
              Harmonic Spine
            </Link>
            <Link to="/course/algebra-1" className="text-[var(--course-algebra-1)] hover:opacity-80">
              Algebra 1
            </Link>
            <Link to="/course/geometry" className="text-[var(--course-geometry)] hover:opacity-80">
              Geom
            </Link>
            <Link to="/course/algebra-2" className="text-[var(--course-algebra-2)] hover:opacity-80">
              Alg 2
            </Link>
            <Link to="/course/precalculus" className="text-[var(--course-precalculus)] hover:opacity-80">
              Precalc
            </Link>
            <Link to="/instruments" className="text-ink-2 hover:text-ink-1">
              3D Labs
            </Link>
            <Link to="/planner" className="text-ink-2 hover:text-ink-1">
              Planner
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
