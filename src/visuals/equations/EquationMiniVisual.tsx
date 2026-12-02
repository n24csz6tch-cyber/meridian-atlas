import { useId, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { FALLBACK_VISUAL_SPEC, MINI_VISUAL_CONFIGS } from './miniVisualConfigs';
import {
  AngleArc,
  AreaFill,
  Axes,
  DegreeBadge,
  Dot,
  EquationVisualKind,
  GlowCurve,
  Grid,
  GuideLine,
  Label,
  RightAngleMark,
  VIEW_H,
  VIEW_W,
  VectorArrow,
  VisualDrawProvider,
  toneColor,
  useVisualDrawTrigger,
} from './miniVisualKit';

export type { EquationVisualKind } from './miniVisualKit';

export interface EquationMiniVisualProps {
  kind: EquationVisualKind;
  accent?: string;
  heightClass?: string;
  caption?: string;
  replayKey?: string | number;
  animated?: boolean;
  showReplay?: boolean;
}

/**
 * Declarative 2:1 (640x320) mathematical diagram component with IntersectionObserver draw-in,
 * semantic CSS token palette, non-overlapping HTML corner badges, and outward SVG callouts.
 */
export function EquationMiniVisual({
  kind,
  accent,
  heightClass,
  caption,
  replayKey,
  animated = true,
  showReplay = false,
}: EquationMiniVisualProps) {
  const uid = useId().replace(/:/g, '');
  const clipId = `mv-clip-${uid}`;
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [localReplay, setLocalReplay] = useState(0);

  const shouldAnimate = animated && !reducedMotion;
  const replaySignature = `${kind}-${replayKey ?? 'base'}-${localReplay}`;
  const { drawn, settled } = useVisualDrawTrigger(containerRef, shouldAnimate, replaySignature);

  const spec = useMemo(() => {
    return MINI_VISUAL_CONFIGS[kind] ?? FALLBACK_VISUAL_SPEC;
  }, [kind]);

  const drawState = useMemo(
    () => ({ shouldAnimate, drawn, settled }),
    [shouldAnimate, drawn, settled]
  );

  const sizeClass = heightClass ? heightClass : 'aspect-[2/1]';
  const wrapperStyle = accent
    ? { borderColor: `color-mix(in srgb, ${accent} 24%, transparent)` }
    : undefined;

  return (
    <VisualDrawProvider value={drawState}>
      <div
        ref={containerRef}
        style={wrapperStyle}
        className={`relative w-full ${sizeClass} rounded-xl bg-[var(--bg-void)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] transition-colors overflow-hidden flex items-center justify-center group`}
      >
        {/* Non-overlapping top HUD corner badges */}
        <div className="pointer-events-none absolute top-1.5 inset-x-2 z-10 flex items-start justify-between gap-2">
          <span className="font-mono-data text-micro leading-[14px] px-2 py-0.5 rounded-md bg-[var(--bg-surface)]/90 border border-[var(--border-hairline)] text-[var(--ink-1)] truncate min-w-0">
            {spec.badge}
          </span>
          {(spec.tag || showReplay) && (
            <div className="flex items-center gap-1.5 shrink-0">
              {spec.tag && (
                <span className="hidden sm:inline-flex font-mono-data text-micro leading-[14px] px-2 py-0.5 rounded-md bg-[var(--bg-surface)]/90 border border-[var(--border-hairline)] text-[var(--ink-2)]">
                  {spec.tag}
                </span>
              )}
              {showReplay && (
                <button
                  type="button"
                  onClick={() => setLocalReplay((n) => n + 1)}
                  aria-label="Replay equation drawing animation"
                  title="Replay animation"
                  className="pointer-events-auto p-1 rounded-md bg-[var(--bg-surface)]/90 border border-[var(--border-hairline)] text-[var(--ink-2)] hover:text-[var(--viz-focus)] hover:border-[var(--border-strong)] transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>

        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full"
          role="img"
          aria-label={caption ?? spec.ariaLabel}
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={32} y={64} width={VIEW_W - 64} height={VIEW_H - 70} rx={6} />
            </clipPath>
          </defs>

          <Grid />

          {(() => {
            const pg = spec.polarGrid;
            if (!pg) return null;
            const maxR = Math.max(...pg.radii);
            return (
              <g aria-hidden="true">
                <line
                  x1={pg.cx - maxR - 18}
                  y1={pg.cy}
                  x2={pg.cx + maxR + 18}
                  y2={pg.cy}
                  stroke="var(--viz-structure)"
                  strokeWidth={1.4}
                />
                <line
                  x1={pg.cx}
                  y1={pg.cy - maxR - 14}
                  x2={pg.cx}
                  y2={pg.cy + maxR + 14}
                  stroke="var(--viz-structure)"
                  strokeWidth={1.4}
                />
                {pg.radii.map((r, i) => (
                  <circle
                    key={`pr-${i}`}
                    cx={pg.cx}
                    cy={pg.cy}
                    r={r}
                    fill="none"
                    stroke="var(--viz-structure)"
                    strokeOpacity={0.55}
                    strokeWidth={1.3}
                    strokeDasharray="4 4"
                  />
                ))}
              </g>
            );
          })()}

          {spec.axes && <Axes {...spec.axes} />}

          {spec.areas?.map((area, i) => (
            <AreaFill key={`area-${i}`} {...area} />
          ))}

          <g
            style={
              shouldAnimate && !settled
                ? {
                    opacity: drawn ? 1 : 0.12,
                    transition: 'opacity 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }
                : undefined
            }
          >
            {spec.rects?.map((rc, i) => {
              const color = toneColor(rc.tone ?? 'focus');
              return (
                <rect
                  key={`rect-${i}`}
                  x={rc.x}
                  y={rc.y}
                  width={rc.w}
                  height={rc.h}
                  rx={rc.rx ?? 0}
                  fill={color}
                  fillOpacity={rc.fillOpacity ?? 0.2}
                  stroke={rc.strokeWidth === 0 ? 'none' : color}
                  strokeWidth={rc.strokeWidth ?? 2.4}
                  strokeDasharray={rc.dashed ? '6 5' : undefined}
                />
              );
            })}

            {spec.circles?.map((cir, i) => {
              const color = toneColor(cir.tone ?? 'structure');
              return (
                <circle
                  key={`cir-${i}`}
                  cx={cir.cx}
                  cy={cir.cy}
                  r={cir.r}
                  fill={cir.fillOpacity ? color : 'none'}
                  fillOpacity={cir.fillOpacity ?? 0}
                  stroke={color}
                  strokeWidth={cir.strokeWidth ?? 2.4}
                  strokeDasharray={cir.dashed ? '7 5' : undefined}
                />
              );
            })}

            {spec.lines?.map((ln, i) => (
              <line
                key={`ln-${i}`}
                x1={ln.x1}
                y1={ln.y1}
                x2={ln.x2}
                y2={ln.y2}
                stroke={toneColor(ln.tone ?? 'structure')}
                strokeWidth={ln.width ?? 2.2}
                strokeOpacity={ln.opacity ?? 1}
                strokeDasharray={ln.dashed ? '7 5' : undefined}
                strokeLinecap="round"
              />
            ))}
          </g>

          {spec.arcs?.map((arc, i) => (
            <AngleArc key={`arc-${i}`} {...arc} />
          ))}

          {spec.rightAngles?.map((ra, i) => (
            <RightAngleMark key={`ra-${i}`} {...ra} />
          ))}

          <g clipPath={spec.axes ? `url(#${clipId})` : undefined}>
            {spec.curves?.map((c, i) => (
              <GlowCurve key={`cur-${i}`} {...c} />
            ))}
          </g>

          {spec.vectors?.map((vec, i) => (
            <VectorArrow key={`vec-${i}`} {...vec} />
          ))}

          {spec.dots?.map((dot, i) => (
            <Dot key={`dot-${i}`} {...dot} />
          ))}

          {spec.guides?.map((g, i) => (
            <GuideLine key={`guide-${i}`} {...g} />
          ))}

          {spec.labels?.map((lbl, i) => (
            <Label key={`lbl-${i}`} {...lbl} />
          ))}

          {spec.degreeBadges?.map((db, i) => (
            <DegreeBadge key={`db-${i}`} {...db} />
          ))}
        </svg>
      </div>
    </VisualDrawProvider>
  );
}
