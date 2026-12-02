import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, GitBranch, Network, Orbit } from 'lucide-react';
import { AtlasShell } from '../components/AtlasShell';
import { CURRICULUM_NODES } from '../data/curriculumGraph';
import { getCompletedNodes, PROGRESS_CHANGE_EVENT } from '../data/studentGuidance';
import { NeuralAtlasMap } from '../visuals/map/NeuralAtlasMap';
import { PrerequisiteMap } from '../visuals/map/PrerequisiteMap';

export function MapPage() {
  const [viewMode, setViewMode] = useState<'neural' | 'chart'>('neural');
  const [completedIds, setCompletedIds] = useState<string[]>(() => getCompletedNodes());

  useEffect(() => {
    const syncProgress = () => setCompletedIds(getCompletedNodes());
    syncProgress();
    window.addEventListener(PROGRESS_CHANGE_EVENT, syncProgress);
    window.addEventListener('storage', syncProgress);
    return () => {
      window.removeEventListener(PROGRESS_CHANGE_EVENT, syncProgress);
      window.removeEventListener('storage', syncProgress);
    };
  }, []);

  const validNodeIds = useMemo(() => new Set(CURRICULUM_NODES.map((n) => n.id)), []);
  const completedCount = useMemo(
    () => completedIds.filter((id) => validNodeIds.has(id)).length,
    [completedIds, validNodeIds]
  );
  const masteryPct = Math.round((completedCount / Math.max(1, CURRICULUM_NODES.length)) * 100);

  return (
    <AtlasShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <header className="instrument-frame fiducial-frame p-6 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-[var(--gold-champagne)]">
                Observatory Constellation · 36 Interconnected Mathematical Nodes
              </span>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B0C12] border border-[var(--viz-ok)]/35 font-mono-data text-[11px] text-ink-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-viz-ok shrink-0" />
                <span>{completedCount} / 36 Atlas Units Mastered</span>
                <span className="w-12 h-1.5 rounded-full bg-white/[0.08] overflow-hidden hidden sm:inline-block">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-[var(--viz-ok)] to-[var(--gold-champagne)] transition-all duration-300"
                    style={{ width: `${masteryPct}%` }}
                  />
                </span>
              </span>
            </div>
            <h1 className="font-serif-editorial text-3xl sm:text-5xl text-ink-1">
              Mathematical <em className="italic text-[var(--gold-starlight)]">Constellation</em> Atlas
            </h1>
            <p className="text-xs sm:text-sm text-ink-2 max-w-2xl leading-relaxed">
              Every glowing symbol launches a full 7-layer visual module. Hover or click any node to
              trace its upstream prerequisites (champagne pulses) and unlocked higher math (cyan
              pulses) — click again or double-click to enter the lesson directly.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode('neural')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono-data border transition-all ${
                  viewMode === 'neural'
                    ? 'bg-[var(--viz-given)] text-[#060609] border-[var(--viz-given)] font-semibold shadow-[0_0_22px_-6px_var(--viz-given)]'
                    : 'bg-[#0B0C12] text-ink-2 border-[var(--border-hairline)] hover:text-ink-1 hover:border-[var(--border-strong)]'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                Constellation View (36)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('chart')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono-data border transition-all ${
                  viewMode === 'chart'
                    ? 'bg-[var(--gold-champagne)] text-[#060609] border-[var(--gold-champagne)] font-semibold shadow-[0_0_22px_-6px_var(--gold-champagne)]'
                    : 'bg-[#0B0C12] text-ink-2 border-[var(--border-hairline)] hover:text-ink-1 hover:border-[var(--border-strong)]'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                Prerequisite Flowchart
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-data">
              <Link
                to="/textbook"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--border-hairline)] bg-[#0B0C12] text-[var(--gold-starlight)] hover:border-[var(--border-strong)] transition-colors"
              >
                <BookOpen className="w-3 h-3 text-[var(--gold-champagne)]" /> FL Textbook (28 Ch.)
              </Link>
              <Link
                to="/frontier"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--border-hairline)] bg-[#0B0C12] text-[var(--gold-champagne)] hover:border-[var(--border-strong)] transition-colors"
              >
                <Orbit className="w-3 h-3" /> String Theory 3D
              </Link>
            </div>
          </div>
        </header>

        {viewMode === 'neural' ? (
          <NeuralAtlasMap heightClass="h-[560px] sm:h-[620px]" />
        ) : (
          <PrerequisiteMap />
        )}
      </div>
    </AtlasShell>
  );
}
