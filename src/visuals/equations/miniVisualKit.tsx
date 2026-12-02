import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';

export type EquationVisualKind =
  // Algebra 1
  | 'area-factor'
  | 'diff-squares'
  | 'perfect-square'
  | 'slope-triangle'
  | 'slope-intercept'
  | 'point-slope'
  | 'exponent-product'
  | 'rational-exponent'
  | 'radical-curve'
  | 'line-intersection'
  | 'linear-pencil'
  | 'parallel-lines'
  | 'half-plane'
  | 'feasible-wedge'
  | 'boundary-dashed'
  | 'abs-v-shift'
  | 'abs-distance'
  | 'piecewise-step'
  | 'exp-growth'
  | 'exp-decay'
  | 'exp-asymptote'
  | 'parabola-vertex'
  | 'parabola-discriminant'
  | 'parabola-standard'
  | 'scatter-regression'
  | 'residual-squares'
  | 'correlation-r'
  // Geometry
  | 'transversal-alt'
  | 'transversal-corr'
  | 'linear-pair'
  | 'triangle-congruence'
  | 'rigid-motion'
  | 'triangle-sum'
  | 'similar-triangles'
  | 'area-scale-k2'
  | 'side-splitter'
  | 'reflection-axis'
  | 'rotation-arc'
  | 'dilation-rays'
  | 'polygon-angles'
  | 'quad-diagonals'
  | 'quad-hierarchy'
  | 'pythagoras-squares'
  | 'right-trig-ratios'
  | 'special-triangle'
  | 'distance-norm'
  | 'midpoint-bisector'
  | 'perp-slopes'
  | 'inscribed-angle'
  | 'arc-length'
  | 'sector-area'
  | 'circle-sector'
  | 'chord-tangent'
  | 'central-inscribed'
  | 'inscribed-arc'
  | 'radar-sector'
  | 'circle-coord'
  | 'prism-net'
  | 'pyramid-slant'
  | 'cylinder-unroll'
  // Algebra 2
  | 'argand-vector'
  | 'complex-conjugate'
  | 'euler-circle'
  | 'nonlinear-2roots'
  | 'nonlinear-tangent'
  | 'quad-ineq-region'
  | 'composition-pipe'
  | 'inverse-mirror'
  | 'radical-extraneous'
  | 'log-reflection'
  | 'log-product'
  | 'log-quotient'
  | 'log-power'
  | 'poly-multiplicity'
  | 'poly-end-behavior'
  | 'factor-root'
  | 'matrix-warp'
  | 'neural-layer'
  | 'activation-relu'
  | 'pascal-binomial'
  | 'comb-vs-perm'
  | 'binomial-bars'
  | 'rational-pole'
  | 'rational-hole'
  | 'horizontal-asym'
  | 'normal-bell'
  | 'z-score-band'
  | 'expected-value'
  // Precalculus
  | 'unit-circle-proj'
  | 'sinusoid-wave'
  | 'trig-pythag-id'
  | 'trig-double-angle'
  | 'trig-sum-phase'
  | 'vector-parallelogram'
  | 'dot-product-angle'
  | 'matrix-det-area'
  | 'law-sines-circle'
  | 'law-cosines-tri'
  | 'oblique-area'
  | 'parametric-lissajous'
  | 'parametric-velocity'
  | 'projectile-arc'
  | 'polar-rose'
  | 'polar-coords'
  | 'polar-spiral'
  | 'ellipse-foci'
  | 'hyperbola-asym'
  | 'conic-eccentricity'
  | 'series-staircase'
  | 'series-square-split'
  | 'series-diverge'
  | 'secant-to-tangent'
  | 'limit-approach'
  | 'continuity-hole';

export const VIEW_W = 640;
export const VIEW_H = 320;

export interface PlotRect {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

/**
 * Default plotting bounds inside 640x320 space, keeping y < 64 clear for top corner HTML badges.
 */
export const DEFAULT_PLOT: PlotRect = {
  xMin: 56,
  xMax: 584,
  yMin: 72,
  yMax: 294,
};

export type VizTone =
  | 'focus'
  | 'given'
  | 'ok'
  | 'error'
  | 'structure'
  | 'ink1'
  | 'ink2'
  | 'ink3';

export const VIZ_COLOR: Record<VizTone, string> = {
  focus: 'var(--viz-focus)',
  given: 'var(--viz-given)',
  ok: 'var(--viz-ok)',
  error: 'var(--viz-error)',
  structure: 'var(--viz-structure)',
  ink1: 'var(--ink-1)',
  ink2: 'var(--ink-2)',
  ink3: 'var(--ink-3)',
};

export function toneColor(tone: VizTone = 'focus'): string {
  return VIZ_COLOR[tone];
}

export function mapPt(
  x: number,
  y: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  rect: PlotRect = DEFAULT_PLOT
): [number, number] {
  const sx = rect.xMin + ((x - xMin) / (xMax - xMin)) * (rect.xMax - rect.xMin);
  const sy = rect.yMax - ((y - yMin) / (yMax - yMin)) * (rect.yMax - rect.yMin);
  return [sx, sy];
}

export function plotPath(
  fn: (x: number) => number | null,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  steps = 96,
  rect: PlotRect = DEFAULT_PLOT
): string {
  const parts: string[] = [];
  let penDown = false;
  const pad = (yMax - yMin) * 0.12;
  for (let i = 0; i <= steps; i++) {
    const x = xMin + (i / steps) * (xMax - xMin);
    const y = fn(x);
    if (y === null || !Number.isFinite(y) || y < yMin - pad || y > yMax + pad) {
      penDown = false;
      continue;
    }
    const [sx, sy] = mapPt(x, y, xMin, xMax, yMin, yMax, rect);
    parts.push(`${penDown ? 'L' : 'M'}${sx.toFixed(1)},${sy.toFixed(1)}`);
    penDown = true;
  }
  return parts.join(' ');
}

export function ptOnCircle(cx: number, cy: number, r: number, degCCW: number): [number, number] {
  const rad = (degCCW * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy - r * Math.sin(rad)];
}

export interface DrawAnimState {
  shouldAnimate: boolean;
  drawn: boolean;
  settled: boolean;
}

const VisualDrawContext = createContext<DrawAnimState>({
  shouldAnimate: false,
  drawn: true,
  settled: true,
});

export const VisualDrawProvider = VisualDrawContext.Provider;

/**
 * Triggers a single 400-600ms draw transition when the visual enters the viewport or replays,
 * locking into a clean settled state once the transition window finishes.
 */
export function useVisualDrawTrigger(
  containerRef: React.RefObject<HTMLDivElement | null>,
  shouldAnimate: boolean,
  replaySignature: string | number
): { drawn: boolean; settled: boolean } {
  const [hasEntered, setHasEntered] = useState(() => !shouldAnimate);
  const [drawn, setDrawn] = useState(() => !shouldAnimate);
  const [settled, setSettled] = useState(() => !shouldAnimate);
  const prevReplayRef = useRef(replaySignature);

  useEffect(() => {
    if (!shouldAnimate) {
      setHasEntered(true);
      setDrawn(true);
      setSettled(true);
      return;
    }
    const node = containerRef.current;
    if (!node) return;

    const checkInView = () => {
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      if (rect.width > 0 && rect.height > 0 && rect.top < vh + 48 && rect.bottom > -48) {
        setHasEntered(true);
        return true;
      }
      return false;
    };

    if (checkInView()) return;

    const onScroll = () => {
      if (checkInView()) {
        window.removeEventListener('scroll', onScroll, true);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setHasEntered(true);
            observer?.disconnect();
            window.removeEventListener('scroll', onScroll, true);
          }
        },
        { threshold: 0.05, rootMargin: '48px 0px' }
      );
      observer.observe(node);
    }

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [containerRef, shouldAnimate]);

  useEffect(() => {
    if (!shouldAnimate) {
      setDrawn(true);
      setSettled(true);
      return;
    }
    if (!hasEntered) {
      setDrawn(false);
      setSettled(false);
      return;
    }

    const isReplayChange = prevReplayRef.current !== replaySignature;
    prevReplayRef.current = replaySignature;
    if (isReplayChange) {
      setDrawn(false);
      setSettled(false);
    }

    const startTimer = window.setTimeout(() => {
      setDrawn(true);
    }, 24);
    const settleTimer = window.setTimeout(() => {
      setSettled(true);
    }, 620);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(settleTimer);
    };
  }, [hasEntered, replaySignature, shouldAnimate]);

  return shouldAnimate ? { drawn, settled } : { drawn: true, settled: true };
}

const EASE_CURVE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function fadeStyle(anim: DrawAnimState, delayMs = 80): React.CSSProperties | undefined {
  if (!anim.shouldAnimate || anim.settled) return undefined;
  return {
    opacity: anim.drawn ? 1 : 0,
    transition: `opacity 440ms ${EASE_CURVE} ${delayMs}ms`,
  };
}

export function Grid() {
  const uid = useId().replace(/:/g, '');
  const gridId = `mv-grid-${uid}`;
  const glowId = `mv-glow-${uid}`;

  return (
    <g aria-hidden="true">
      <defs>
        <pattern id={gridId} width="32" height="32" patternUnits="userSpaceOnUse">
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke="var(--viz-focus)"
            strokeOpacity={0.07}
            strokeWidth="1"
          />
        </pattern>
        <radialGradient id={glowId} cx="50%" cy="54%" r="62%">
          <stop offset="0%" stopColor="var(--viz-focus)" stopOpacity={0.08} />
          <stop offset="100%" stopColor="var(--bg-void)" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={VIEW_W} height={VIEW_H} fill={`url(#${glowId})`} />
      <rect x={0} y={0} width={VIEW_W} height={VIEW_H} fill={`url(#${gridId})`} />
    </g>
  );
}

export interface AxesProps {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xLabel?: string;
  yLabel?: string;
  rect?: PlotRect;
}

export function Axes({
  xMin,
  xMax,
  yMin,
  yMax,
  xLabel,
  yLabel,
  rect = DEFAULT_PLOT,
}: AxesProps) {
  const [zx, zy] = mapPt(0, 0, xMin, xMax, yMin, yMax, rect);
  const showY = zx >= rect.xMin - 8 && zx <= rect.xMax + 8;
  const showX = zy >= rect.yMin - 8 && zy <= rect.yMax + 8;

  return (
    <g aria-hidden="true">
      {showY && (
        <>
          <line
            x1={zx}
            y1={rect.yMin - 6}
            x2={zx}
            y2={rect.yMax + 6}
            stroke="var(--viz-structure)"
            strokeWidth={1.6}
          />
          {[0.2, 0.4, 0.6, 0.8].map((f, i) => {
            const ty = rect.yMin + f * (rect.yMax - rect.yMin);
            return (
              <line
                key={`yt-${i}`}
                x1={zx - 4}
                y1={ty}
                x2={zx + 4}
                y2={ty}
                stroke="var(--viz-structure)"
                strokeWidth={1.3}
              />
            );
          })}
          {yLabel && (
            <text
              x={zx + 10}
              y={rect.yMin + 12}
              fill="var(--ink-3)"
              fontSize={20}
              fontFamily="var(--font-mono)"
            >
              {yLabel}
            </text>
          )}
        </>
      )}
      {showX && (
        <>
          <line
            x1={rect.xMin - 8}
            y1={zy}
            x2={rect.xMax + 8}
            y2={zy}
            stroke="var(--viz-structure)"
            strokeWidth={1.6}
          />
          {[0.2, 0.4, 0.6, 0.8].map((f, i) => {
            const tx = rect.xMin + f * (rect.xMax - rect.xMin);
            return (
              <line
                key={`xt-${i}`}
                x1={tx}
                y1={zy - 4}
                x2={tx}
                y2={zy + 4}
                stroke="var(--viz-structure)"
                strokeWidth={1.3}
              />
            );
          })}
          {xLabel && (
            <text
              x={rect.xMax + 4}
              y={zy - 10}
              fill="var(--ink-3)"
              fontSize={20}
              textAnchor="end"
              fontFamily="var(--font-mono)"
            >
              {xLabel}
            </text>
          )}
        </>
      )}
    </g>
  );
}

export interface GlowCurveProps {
  d: string;
  tone?: VizTone;
  width?: number;
  dashed?: boolean;
  opacity?: number;
}

export function GlowCurve({
  d,
  tone = 'focus',
  width = 3.8,
  dashed = false,
  opacity = 1,
}: GlowCurveProps) {
  const anim = useContext(VisualDrawContext);
  const color = toneColor(tone);

  if (dashed) {
    return (
      <g style={fadeStyle(anim, 40)}>
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={width + 7}
          strokeOpacity={0.14 * opacity}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={width}
          strokeOpacity={opacity}
          strokeDasharray="10 8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  const dashProps =
    anim.shouldAnimate && !anim.settled
      ? {
          pathLength: 1,
          strokeDasharray: '1.05 1.05',
          strokeDashoffset: anim.drawn ? 0 : 1.05,
          style: {
            transition: `stroke-dashoffset 520ms ${EASE_CURVE}, opacity 420ms ${EASE_CURVE}`,
          },
        }
      : {};

  return (
    <g opacity={opacity}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width + 8}
        strokeOpacity={anim.shouldAnimate && !anim.settled && !anim.drawn ? 0 : 0.19}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...dashProps}
      />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeOpacity={anim.shouldAnimate && !anim.settled && !anim.drawn ? 0.2 : 1}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...dashProps}
      />
    </g>
  );
}

export interface DotProps {
  x: number;
  y: number;
  tone?: VizTone;
  r?: number;
  hollow?: boolean;
  ring?: boolean;
}

export function Dot({
  x,
  y,
  tone = 'focus',
  r = 7,
  hollow = false,
  ring = false,
}: DotProps) {
  const anim = useContext(VisualDrawContext);
  const color = toneColor(tone);

  return (
    <g style={fadeStyle(anim, 140)}>
      <circle
        cx={x}
        cy={y}
        r={r + 7}
        fill={color}
        fillOpacity={hollow ? 0.14 : 0.22}
      />
      {ring && (
        <circle
          cx={x}
          cy={y}
          r={r + 12}
          fill="none"
          stroke={color}
          strokeOpacity={0.42}
          strokeWidth={1.8}
          strokeDasharray="4 3"
        />
      )}
      {hollow ? (
        <circle
          cx={x}
          cy={y}
          r={r + 1}
          fill="var(--bg-void)"
          stroke={color}
          strokeWidth={3.2}
        />
      ) : (
        <circle
          cx={x}
          cy={y}
          r={r}
          fill={color}
          stroke="var(--bg-void)"
          strokeWidth={2.4}
        />
      )}
    </g>
  );
}

export interface AngleArcProps {
  cx: number;
  cy: number;
  r: number;
  startDeg: number;
  endDeg: number;
  tone?: VizTone;
  fillOpacity?: number;
  wedge?: boolean;
  strokeWidth?: number;
  ticks?: number;
}

export function AngleArc({
  cx,
  cy,
  r,
  startDeg,
  endDeg,
  tone = 'given',
  fillOpacity = 0.2,
  wedge = true,
  strokeWidth = 3,
  ticks = 0,
}: AngleArcProps) {
  const anim = useContext(VisualDrawContext);
  const color = toneColor(tone);
  const delta = endDeg - startDeg;
  const largeArc = Math.abs(delta) > 180 ? 1 : 0;
  const sweep = delta >= 0 ? 0 : 1;
  const [sx, sy] = ptOnCircle(cx, cy, r, startDeg);
  const [ex, ey] = ptOnCircle(cx, cy, r, endDeg);

  const arcD = `M ${sx.toFixed(1)},${sy.toFixed(1)} A ${r},${r} 0 ${largeArc},${sweep} ${ex.toFixed(1)},${ey.toFixed(1)}`;
  const wedgeD = `M ${cx.toFixed(1)},${cy.toFixed(1)} L ${sx.toFixed(1)},${sy.toFixed(1)} A ${r},${r} 0 ${largeArc},${sweep} ${ex.toFixed(1)},${ey.toFixed(1)} Z`;

  const midDeg = (startDeg + endDeg) / 2;

  return (
    <g style={fadeStyle(anim, 110)}>
      {wedge && (
        <path d={wedgeD} fill={color} fillOpacity={fillOpacity} stroke="none" />
      )}
      <path
        d={arcD}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {ticks > 0 &&
        Array.from({ length: ticks }, (_, idx) => {
          const offset = (idx - (ticks - 1) / 2) * 7;
          const [p1x, p1y] = ptOnCircle(cx, cy, r - 6, midDeg + offset);
          const [p2x, p2y] = ptOnCircle(cx, cy, r + 6, midDeg + offset);
          return (
            <line
              key={idx}
              x1={p1x}
              y1={p1y}
              x2={p2x}
              y2={p2y}
              stroke={color}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          );
        })}
    </g>
  );
}

export interface AreaFillProps {
  d: string;
  tone?: VizTone;
  fillOpacity?: number;
  strokeTone?: VizTone;
  strokeWidth?: number;
  dashed?: boolean;
}

export function AreaFill({
  d,
  tone = 'given',
  fillOpacity = 0.2,
  strokeTone,
  strokeWidth = 0,
  dashed = false,
}: AreaFillProps) {
  const anim = useContext(VisualDrawContext);
  const fill = toneColor(tone);
  const stroke = strokeTone ? toneColor(strokeTone) : fill;

  return (
    <path
      d={d}
      fill={fill}
      fillOpacity={fillOpacity}
      stroke={strokeWidth > 0 ? stroke : 'none'}
      strokeWidth={strokeWidth}
      strokeDasharray={dashed ? '8 6' : undefined}
      strokeLinejoin="round"
      style={fadeStyle(anim, 60)}
    />
  );
}

export interface RightAngleMarkProps {
  vx: number;
  vy: number;
  dir1Deg: number;
  dir2Deg: number;
  size?: number;
  tone?: VizTone;
}

export function RightAngleMark({
  vx,
  vy,
  dir1Deg,
  dir2Deg,
  size = 18,
  tone = 'ok',
}: RightAngleMarkProps) {
  const anim = useContext(VisualDrawContext);
  const color = toneColor(tone);
  const r1 = (dir1Deg * Math.PI) / 180;
  const r2 = (dir2Deg * Math.PI) / 180;
  const u1x = Math.cos(r1);
  const u1y = -Math.sin(r1);
  const u2x = Math.cos(r2);
  const u2y = -Math.sin(r2);

  const p1x = vx + size * u1x;
  const p1y = vy + size * u1y;
  const p2x = vx + size * (u1x + u2x);
  const p2y = vy + size * (u1y + u2y);
  const p3x = vx + size * u2x;
  const p3y = vy + size * u2y;

  const d = `M ${p1x.toFixed(1)},${p1y.toFixed(1)} L ${p2x.toFixed(1)},${p2y.toFixed(1)} L ${p3x.toFixed(1)},${p3y.toFixed(1)}`;

  return (
    <g style={fadeStyle(anim, 130)}>
      <polygon
        points={`${vx},${vy} ${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y}`}
        fill={color}
        fillOpacity={0.18}
      />
      <path d={d} fill="none" stroke={color} strokeWidth={2.4} strokeLinejoin="round" />
    </g>
  );
}

export interface GuideLineProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone?: VizTone;
  dashed?: boolean;
}

export function GuideLine({
  x1,
  y1,
  x2,
  y2,
  tone = 'structure',
  dashed = true,
}: GuideLineProps) {
  const anim = useContext(VisualDrawContext);
  const color = toneColor(tone);
  return (
    <g style={fadeStyle(anim, 100)}>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={2}
        strokeDasharray={dashed ? '5 4' : undefined}
        strokeLinecap="round"
      />
      <circle cx={x1} cy={y1} r={3.2} fill={color} />
    </g>
  );
}

export interface LabelProps {
  x: number;
  y: number;
  text: string;
  tone?: VizTone;
  fontSize?: number;
  anchor?: 'start' | 'middle' | 'end';
  pill?: boolean;
}

export function Label({
  x,
  y,
  text,
  tone = 'ink1',
  fontSize = 23,
  anchor = 'middle',
  pill = true,
}: LabelProps) {
  const anim = useContext(VisualDrawContext);
  const color = toneColor(tone);
  const padX = 12;
  const estWidth = Math.max(44, text.length * fontSize * 0.62 + padX * 2);
  const boxH = fontSize + 14;

  let rx = x - estWidth / 2;
  if (anchor === 'start') rx = x - padX;
  if (anchor === 'end') rx = x - estWidth + padX;

  // Keep label pills safely below the top HUD zone and inside horizontal margins
  const clampedRx = Math.max(10, Math.min(VIEW_W - estWidth - 10, rx));
  const clampedCy = Math.max(70 + boxH / 2, Math.min(VIEW_H - boxH / 2 - 6, y));
  const ry = clampedCy - boxH / 2;

  let textX = clampedRx + estWidth / 2;
  if (anchor === 'start') textX = clampedRx + padX;
  if (anchor === 'end') textX = clampedRx + estWidth - padX;

  return (
    <g style={fadeStyle(anim, 150)}>
      {pill && (
        <rect
          x={clampedRx}
          y={ry}
          width={estWidth}
          height={boxH}
          rx={10}
          fill="var(--bg-void)"
          fillOpacity={0.9}
          stroke={color}
          strokeOpacity={0.42}
          strokeWidth={1.5}
        />
      )}
      <text
        x={textX}
        y={clampedCy + 1}
        fill={color}
        fontSize={fontSize}
        fontWeight={600}
        textAnchor={anchor}
        dominantBaseline="central"
        fontFamily="var(--font-mono)"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {text}
      </text>
    </g>
  );
}

export interface DegreeBadgeProps {
  x: number;
  y: number;
  value: string;
  tone?: VizTone;
  anchor?: 'start' | 'middle' | 'end';
}

export function DegreeBadge({
  x,
  y,
  value,
  tone = 'focus',
  anchor = 'middle',
}: DegreeBadgeProps) {
  return <Label x={x} y={y} text={value} tone={tone} fontSize={23} anchor={anchor} pill />;
}

export interface VectorArrowProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone?: VizTone;
  width?: number;
  dashed?: boolean;
  headSize?: number;
}

export function VectorArrow({
  x1,
  y1,
  x2,
  y2,
  tone = 'focus',
  width = 3.6,
  dashed = false,
  headSize = 13,
}: VectorArrowProps) {
  const anim = useContext(VisualDrawContext);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;

  const baseX = x2 - ux * headSize;
  const baseY = y2 - uy * headSize;
  const wing = headSize * 0.46;
  const pts = `${x2.toFixed(1)},${y2.toFixed(1)} ${(baseX + px * wing).toFixed(1)},${(baseY + py * wing).toFixed(1)} ${(baseX - px * wing).toFixed(1)},${(baseY - py * wing).toFixed(1)}`;
  const lineD = `M ${x1.toFixed(1)},${y1.toFixed(1)} L ${baseX.toFixed(1)},${baseY.toFixed(1)}`;

  return (
    <g>
      <GlowCurve d={lineD} tone={tone} width={width} dashed={dashed} />
      <polygon
        points={pts}
        fill={toneColor(tone)}
        style={fadeStyle(anim, 140)}
      />
    </g>
  );
}
