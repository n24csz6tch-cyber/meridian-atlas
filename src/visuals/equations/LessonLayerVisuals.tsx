import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { EquationMiniVisual, EquationVisualKind } from './EquationMiniVisual';

interface DerivationStepVisualProps {
  visualKinds: EquationVisualKind[];
  stepIndex: number;
  totalSteps?: number;
  stepTitle: string;
  accent: string;
  topicId?: string;
}

function CircleStepPill({
  x,
  y,
  text,
  toneVar,
  anchor = 'middle',
}: {
  x: number;
  y: number;
  text: string;
  toneVar: string;
  anchor?: 'start' | 'middle' | 'end';
}) {
  const fontSize = 18;
  const padX = 12;
  const estWidth = Math.max(54, text.length * fontSize * 0.58 + padX * 2);
  const boxH = 34;

  let rx = x - estWidth / 2;
  if (anchor === 'start') rx = x;
  if (anchor === 'end') rx = x - estWidth;
  const clampedRx = Math.max(12, Math.min(628 - estWidth, rx));
  const ry = Math.max(14, Math.min(406 - boxH, y - boxH / 2));
  const textX = clampedRx + estWidth / 2;
  const textY = ry + boxH / 2 + 0.5;

  return (
    <g>
      <rect
        x={clampedRx}
        y={ry}
        width={estWidth}
        height={boxH}
        rx={9}
        fill="var(--bg-void)"
        fillOpacity={0.92}
        stroke={toneVar}
        strokeOpacity={0.55}
        strokeWidth={1.5}
      />
      <text
        x={textX}
        y={textY}
        fill={toneVar}
        fontSize={fontSize}
        fontWeight={600}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="var(--font-mono)"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {text}
      </text>
    </g>
  );
}

function RadiusTickMark({
  x1,
  y1,
  x2,
  y2,
  color,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * 7.5;
  const ny = (dx / len) * 7.5;

  return (
    <line
      x1={mx - nx}
      y1={my - ny}
      x2={mx + nx}
      y2={my + ny}
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
    />
  );
}

function CirclesDerivationDiagram({
  stepIndex,
  stepTitle,
  replayCount,
}: {
  stepIndex: number;
  stepTitle: string;
  replayCount: number;
}) {
  const uid = useId().replace(/:/g, '');
  const gridId = `cstep-grid-${uid}`;
  const glowId = `cstep-glow-${uid}`;
  const reducedMotion = useReducedMotion();

  const cx = 310;
  const cy = 224;
  const r = 136;

  // 120 deg central angle: A at +60 deg CCW (upper-right), B at -60 deg CCW (lower-right)
  const rad60 = Math.PI / 3;
  const ax = cx + r * Math.cos(rad60);
  const ay = cy - r * Math.sin(rad60);
  const bx = cx + r * Math.cos(-rad60);
  const by = cy - r * Math.sin(-rad60);

  // P on major arc at 165 deg CCW (upper-left)
  const radP = (165 * Math.PI) / 180;
  const px = cx + r * Math.cos(radP);
  const py = cy - r * Math.sin(radP);

  // Central angle wedge & arc (radius 44)
  const cr = 44;
  const cax = cx + cr * Math.cos(rad60);
  const cay = cy - cr * Math.sin(rad60);
  const cbx = cx + cr * Math.cos(-rad60);
  const cby = cy - cr * Math.sin(-rad60);
  const centralWedgeD = `M ${cx},${cy} L ${cax.toFixed(1)},${cay.toFixed(1)} A ${cr},${cr} 0 0,1 ${cbx.toFixed(1)},${cby.toFixed(1)} Z`;
  const centralArcD = `M ${cax.toFixed(1)},${cay.toFixed(1)} A ${cr},${cr} 0 0,1 ${cbx.toFixed(1)},${cby.toFixed(1)}`;

  // Minor arc AB along circle circumference
  const minorArcD = `M ${ax.toFixed(1)},${ay.toFixed(1)} A ${r},${r} 0 0,1 ${bx.toFixed(1)},${by.toFixed(1)}`;

  // Inscribed angle at P (angle from PA to PB = 60 deg)
  const angPA = Math.atan2(ay - py, ax - px);
  const angPB = Math.atan2(by - py, bx - px);
  const ir = 48;
  const iax = px + ir * Math.cos(angPA);
  const iay = py + ir * Math.sin(angPA);
  const ibx = px + ir * Math.cos(angPB);
  const iby = py + ir * Math.sin(angPB);
  const inscrWedgeD = `M ${px.toFixed(1)},${py.toFixed(1)} L ${iax.toFixed(1)},${iay.toFixed(1)} A ${ir},${ir} 0 0,1 ${ibx.toFixed(1)},${iby.toFixed(1)} Z`;
  const inscrArcD = `M ${iax.toFixed(1)},${iay.toFixed(1)} A ${ir},${ir} 0 0,1 ${ibx.toFixed(1)},${iby.toFixed(1)}`;

  const step = Math.max(0, Math.min(2, stepIndex));
  const animTransition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div className="relative w-full h-[300px] sm:h-[380px] lg:h-[420px] rounded-xl bg-[var(--bg-void)] border border-[var(--border-hairline)] overflow-hidden flex items-center justify-center">
      <div className="pointer-events-none absolute top-2.5 inset-x-3 z-10 flex items-center justify-between gap-2">
        <span className="font-mono-data text-micro px-2.5 py-1 rounded-md bg-[var(--bg-surface)]/95 border border-[var(--border-hairline)] text-[var(--viz-focus)] truncate">
          {step === 0
            ? 'Step 1 · Central Angle ∠AOB = 120°'
            : step === 1
              ? 'Step 2 · Isosceles Radii OA = OB = OP = R'
              : 'Step 3 · Inscribed Angle ∠APB = ½(120°) = 60°'}
        </span>
        <span className="hidden sm:inline-flex font-mono-data text-micro px-2.5 py-1 rounded-md bg-[var(--bg-surface)]/95 border border-[var(--border-hairline)] text-[var(--ink-2)] shrink-0">
          2θ → θ Proof
        </span>
      </div>

      <svg
        key={`gcircles-step-${step}-${replayCount}`}
        viewBox="0 0 640 420"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full"
        role="img"
        aria-label={stepTitle}
      >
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
          <radialGradient id={glowId} cx="50%" cy="54%" r="58%">
            <stop offset="0%" stopColor="var(--viz-focus)" stopOpacity={0.09} />
            <stop offset="100%" stopColor="var(--bg-void)" stopOpacity={0} />
          </radialGradient>
        </defs>

        <rect x={0} y={0} width={640} height={420} fill={`url(#${glowId})`} />
        <rect x={0} y={0} width={640} height={420} fill={`url(#${gridId})`} />

        {/* Base circle & subtle crosshair axes */}
        <line
          x1={cx - r - 24}
          y1={cy}
          x2={cx + r + 24}
          y2={cy}
          stroke="var(--viz-structure)"
          strokeOpacity={0.28}
          strokeWidth={1.2}
          strokeDasharray="4 5"
        />
        <line
          x1={cx}
          y1={cy - r - 20}
          x2={cx}
          y2={cy + r + 20}
          stroke="var(--viz-structure)"
          strokeOpacity={0.28}
          strokeWidth={1.2}
          strokeDasharray="4 5"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="var(--viz-structure)"
          strokeWidth={2.4}
        />

        {/* Minor arc AB */}
        <motion.path
          d={minorArcD}
          fill="none"
          stroke={step === 0 ? 'var(--viz-focus)' : step === 1 ? 'var(--viz-focus)' : 'var(--viz-given)'}
          strokeWidth={step === 0 ? 6.5 : 4}
          strokeOpacity={step === 0 ? 1 : step === 1 ? 0.45 : 0.72}
          strokeLinecap="round"
          initial={reducedMotion ? false : { opacity: 0.25 }}
          animate={{ opacity: 1 }}
          transition={animTransition}
        />

        {/* Central angle wedge + arc at O */}
        <motion.g
          initial={reducedMotion ? false : { opacity: 0.2, scale: 0.94 }}
          animate={{ opacity: step === 1 ? 0.35 : 1, scale: 1 }}
          transition={animTransition}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        >
          <path
            d={centralWedgeD}
            fill={step === 0 ? 'var(--viz-focus)' : 'var(--viz-given)'}
            fillOpacity={step === 0 ? 0.24 : 0.14}
          />
          <path
            d={centralArcD}
            fill="none"
            stroke={step === 0 ? 'var(--viz-focus)' : step === 1 ? 'var(--viz-structure)' : 'var(--viz-given)'}
            strokeWidth={step === 0 ? 3.2 : 2.2}
            strokeLinecap="round"
          />
        </motion.g>

        {/* Radii OA and OB */}
        <line
          x1={cx}
          y1={cy}
          x2={ax}
          y2={ay}
          stroke={step === 0 ? 'var(--viz-focus)' : 'var(--viz-structure)'}
          strokeWidth={step === 0 ? 3.2 : 2.2}
          strokeOpacity={step === 0 ? 1 : 0.78}
          strokeLinecap="round"
        />
        <line
          x1={cx}
          y1={cy}
          x2={bx}
          y2={by}
          stroke={step === 0 ? 'var(--viz-focus)' : 'var(--viz-structure)'}
          strokeWidth={step === 0 ? 3.2 : 2.2}
          strokeOpacity={step === 0 ? 1 : 0.78}
          strokeLinecap="round"
        />

        {/* STEP 0: Central angle 120° callouts */}
        {step === 0 && (
          <motion.g
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={animTransition}
          >
            <line
              x1={cx + cr * 0.92}
              y1={cy - 10}
              x2={474}
              y2={176}
              stroke="var(--viz-focus)"
              strokeWidth={1.8}
              strokeDasharray="5 4"
            />
            <circle cx={cx + cr * 0.92} cy={cy - 10} r={3.5} fill="var(--viz-focus)" />
            <CircleStepPill x={476} y={176} text="∠AOB = 120°" toneVar="var(--viz-focus)" anchor="start" />

            <line
              x1={cx + r}
              y1={cy + 26}
              x2={474}
              y2={266}
              stroke="var(--viz-focus)"
              strokeWidth={1.8}
              strokeDasharray="5 4"
            />
            <circle cx={cx + r} cy={cy + 26} r={3.5} fill="var(--viz-focus)" />
            <CircleStepPill x={476} y={266} text="Arc AB = 120°" toneVar="var(--viz-focus)" anchor="start" />
          </motion.g>
        )}

        {/* STEP 1 & STEP 2: Vertex P, radius OP, chords PA & PB */}
        {step >= 1 && (
          <motion.g
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={animTransition}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
          >
            {/* Isosceles triangle fills in Step 1 */}
            {step === 1 && (
              <>
                <polygon
                  points={`${cx},${cy} ${ax},${ay} ${px},${py}`}
                  fill="var(--viz-given)"
                  fillOpacity={0.09}
                />
                <polygon
                  points={`${cx},${cy} ${bx},${by} ${px},${py}`}
                  fill="var(--viz-focus)"
                  fillOpacity={0.07}
                />
              </>
            )}

            {/* Radius OP */}
            <line
              x1={cx}
              y1={cy}
              x2={px}
              y2={py}
              stroke={step === 1 ? 'var(--viz-focus)' : 'var(--viz-structure)'}
              strokeWidth={step === 1 ? 3 : 1.8}
              strokeDasharray={step === 2 ? '6 5' : undefined}
              strokeLinecap="round"
            />

            {/* Equal radius tick marks OA = OB = OP in Step 1 */}
            {step === 1 && (
              <>
                <RadiusTickMark x1={cx} y1={cy} x2={ax} y2={ay} color="var(--viz-focus)" />
                <RadiusTickMark x1={cx} y1={cy} x2={bx} y2={by} color="var(--viz-focus)" />
                <RadiusTickMark x1={cx} y1={cy} x2={px} y2={py} color="var(--viz-focus)" />
              </>
            )}

            {/* Chords PA and PB */}
            <line
              x1={px}
              y1={py}
              x2={ax}
              y2={ay}
              stroke={step === 2 ? 'var(--viz-focus)' : 'var(--viz-given)'}
              strokeWidth={step === 2 ? 3.2 : 2.2}
              strokeDasharray={step === 1 ? '6 4' : undefined}
              strokeOpacity={step === 2 ? 1 : 0.85}
              strokeLinecap="round"
            />
            <line
              x1={px}
              y1={py}
              x2={bx}
              y2={by}
              stroke={step === 2 ? 'var(--viz-focus)' : 'var(--viz-given)'}
              strokeWidth={step === 2 ? 3.2 : 2.2}
              strokeDasharray={step === 1 ? '6 4' : undefined}
              strokeOpacity={step === 2 ? 1 : 0.85}
              strokeLinecap="round"
            />

            {/* Step 1 badge OA = OB = OP = R */}
            {step === 1 && (
              <>
                <line
                  x1={px}
                  y1={py}
                  x2={146}
                  y2={114}
                  stroke="var(--viz-focus)"
                  strokeWidth={1.8}
                  strokeDasharray="5 4"
                />
                <CircleStepPill x={18} y={92} text="OA = OB = OP = R" toneVar="var(--viz-focus)" anchor="start" />
                <CircleStepPill x={476} y={224} text="2 Isosceles △" toneVar="var(--viz-given)" anchor="start" />
              </>
            )}

            {/* Step 2: Inscribed angle ∠APB = 60° in gold + × ½ bridge */}
            {step === 2 && (
              <>
                <path d={inscrWedgeD} fill="var(--viz-focus)" fillOpacity={0.28} />
                <path
                  d={inscrArcD}
                  fill="none"
                  stroke="var(--viz-focus)"
                  strokeWidth={3.4}
                  strokeLinecap="round"
                />

                {/* Central 120° reference pill inside right open margin */}
                <line
                  x1={cx + cr}
                  y1={cy}
                  x2={474}
                  y2={224}
                  stroke="var(--viz-given)"
                  strokeWidth={1.8}
                  strokeDasharray="5 4"
                />
                <CircleStepPill x={476} y={224} text="∠AOB = 120°" toneVar="var(--viz-given)" anchor="start" />

                {/* Curved × ½ relationship bridge between central arc and inscribed arc */}
                <path
                  d={`M ${(cx + cr * 0.85).toFixed(1)},${(cy - 18).toFixed(1)} Q 284,132 ${(px + 42).toFixed(1)},${(py + 6).toFixed(1)}`}
                  fill="none"
                  stroke="var(--viz-focus)"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />
                <CircleStepPill x={284} y={142} text="× ½" toneVar="var(--viz-focus)" />

                {/* Hero callout outside upper-left of circle */}
                <line
                  x1={px + 22}
                  y1={py - 2}
                  x2={140}
                  y2={108}
                  stroke="var(--viz-focus)"
                  strokeWidth={1.8}
                  strokeDasharray="5 4"
                />
                <CircleStepPill
                  x={16}
                  y={90}
                  text="∠APB = ½(120°) = 60°"
                  toneVar="var(--viz-focus)"
                  anchor="start"
                />
              </>
            )}

            {/* Vertex P glowing halo + dot */}
            <circle cx={px} cy={py} r={14} fill="var(--viz-given)" fillOpacity={0.18} />
            <circle
              cx={px}
              cy={py}
              r={10}
              fill="none"
              stroke="var(--viz-given)"
              strokeOpacity={0.65}
              strokeWidth={1.6}
              strokeDasharray="3 3"
            />
            <circle
              cx={px}
              cy={py}
              r={6.5}
              fill="var(--viz-given)"
              stroke="var(--bg-void)"
              strokeWidth={2.2}
            />
            <text
              x={px - 18}
              y={py + 4}
              fill="var(--viz-given)"
              fontSize={20}
              fontWeight={700}
              textAnchor="end"
              dominantBaseline="central"
              fontFamily="var(--font-mono)"
            >
              P
            </text>
          </motion.g>
        )}

        {/* Vertices O, A, B + clear outer labels */}
        <circle cx={cx} cy={cy} r={5.5} fill="var(--viz-focus)" stroke="var(--bg-void)" strokeWidth={2} />
        <circle cx={ax} cy={ay} r={6} fill="var(--viz-focus)" stroke="var(--bg-void)" strokeWidth={2} />
        <circle cx={bx} cy={by} r={6} fill="var(--viz-focus)" stroke="var(--bg-void)" strokeWidth={2} />

        <text
          x={cx - 14}
          y={cy + 22}
          fill="var(--ink-1)"
          fontSize={19}
          fontWeight={600}
          textAnchor="end"
          fontFamily="var(--font-mono)"
        >
          O
        </text>
        <text
          x={ax + 12}
          y={ay - 10}
          fill="var(--viz-focus)"
          fontSize={20}
          fontWeight={700}
          textAnchor="start"
          fontFamily="var(--font-mono)"
        >
          A
        </text>
        <text
          x={bx + 12}
          y={by + 20}
          fill="var(--viz-focus)"
          fontSize={20}
          fontWeight={700}
          textAnchor="start"
          fontFamily="var(--font-mono)"
        >
          B
        </text>
      </svg>
    </div>
  );
}

/**
 * Step-matched visual companion for Layer 3 Guided Step-by-Step Derivations.
 * Renders the geometric/graphical visual matched to the active derivation step
 * with AUREA Golden Observatory telemetry, animated draw-in, and step-progress reticle.
 */
export function DerivationStepVisual({
  visualKinds,
  stepIndex,
  totalSteps,
  stepTitle,
  accent,
  topicId,
}: DerivationStepVisualProps) {
  const reducedMotion = useReducedMotion();
  const [replayCount, setReplayCount] = useState(0);
  const activeKind = visualKinds[Math.min(stepIndex, visualKinds.length - 1)] ?? visualKinds[0];
  const count = Math.max(1, totalSteps ?? visualKinds.length);
  const progressPct = Math.min(100, Math.round(((stepIndex + 1) / count) * 100));
  const isCirclesPilot = topicId === 'g-circles';

  return (
    <div className="space-y-2.5">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <span
            className="font-mono-data text-micro uppercase tracking-wider sm:tracking-widest flex items-center gap-1.5 whitespace-nowrap shrink-0"
            style={{ color: accent }}
          >
            <span
              className="w-2 h-2 rounded-full inline-block shrink-0"
              style={{ backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }}
            />
            Guided Step · 0{stepIndex + 1} / 0{count}
          </span>
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-mono-data text-micro text-ink-2 truncate max-w-[175px] sm:max-w-[220px]">
              {stepTitle.replace(/^Step \d+ · /, '')}
            </span>
            {isCirclesPilot && (
              <button
                type="button"
                onClick={() => setReplayCount((c) => c + 1)}
                aria-label="Replay step construction"
                title="Replay construction"
                className="p-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--ink-2)] hover:text-[var(--viz-focus)] hover:border-[var(--border-strong)] transition-colors shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        <div className="h-1 w-full rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }}
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 28 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={isCirclesPilot ? `g-circles-${stepIndex}` : `${activeKind}-${stepIndex}`}
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        >
          {isCirclesPilot ? (
            <CirclesDerivationDiagram
              stepIndex={stepIndex}
              stepTitle={stepTitle}
              replayCount={replayCount}
            />
          ) : (
            <EquationMiniVisual
              kind={activeKind}
              accent={accent}
              replayKey={`${activeKind}-${stepIndex}`}
              heightClass="h-[195px]"
              caption={stepTitle}
              showReplay
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export type MisconceptionPlotKind =
  | 'area-wings'
  | 'slope-invert'
  | 'exp-add-vs-mult'
  | 'parallel-no-cross'
  | 'dashed-boundary'
  | 'abs-shift-sign'
  | 'exp-vs-linear'
  | 'regression-outlier'
  | 'transversal-supp-vs-eq'
  | 'ssa-not-congruent'
  | 'scale-k-vs-k2'
  | 'reflect-order'
  | 'polygon-n-vs-n2'
  | 'pythag-hyp-vs-sum'
  | 'distance-sign-error'
  | 'inscribed-vs-central'
  | 'complex-i2-sign'
  | 'nonlinear-single-root'
  | 'radical-extraneous-branch'
  | 'poly-divide-zero'
  | 'comb-vs-perm-overcount'
  | 'rational-cancel-sum'
  | 'normal-skew-vs-sym'
  | 'trig-double-vs-amp'
  | 'vector-norm-vs-sum'
  | 'cosines-missing-term'
  | 'parametric-speed-vs-path'
  | 'polar-neg-radius'
  | 'conic-plus-vs-minus'
  | 'series-diverge-r1'
  | 'limit-hole-vs-value';

interface MisconceptionVisualProps {
  kind: MisconceptionPlotKind;
  falseLabel?: string;
  trueLabel?: string;
}

const MW = 360;
const MH = 156;

function plot(fn: (x: number) => number | null, x0: number, x1: number, y0: number, y1: number) {
  const parts: string[] = [];
  let down = false;
  for (let i = 0; i <= 72; i++) {
    const x = x0 + (i / 72) * (x1 - x0);
    const y = fn(x);
    if (y === null || !Number.isFinite(y) || y < y0 - 1 || y > y1 + 1) {
      down = false;
      continue;
    }
    const sx = 24 + ((x - x0) / (x1 - x0)) * (MW - 48);
    const sy = MH - 20 - ((y - y0) / (y1 - y0)) * (MH - 38);
    parts.push(`${down ? 'L' : 'M'}${sx.toFixed(1)},${sy.toFixed(1)}`);
    down = true;
  }
  return parts.join(' ');
}

function PulseBeacon({ cx, cy, color }: { cx: number; cy: number; color: string }) {
  const reducedMotion = useReducedMotion();
  if (reducedMotion) {
    return (
      <g>
        <circle cx={cx} cy={cy} r={7} fill={color} fillOpacity={0.22} />
        <circle cx={cx} cy={cy} r={3.8} fill={color} stroke="#06070B" strokeWidth={1.2} />
      </g>
    );
  }
  return (
    <g>
      <motion.circle
        cx={cx}
        cy={cy}
        r={7}
        fill={color}
        animate={{ scale: [1, 1.55, 1], opacity: [0.28, 0.06, 0.28] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
      />
      <circle cx={cx} cy={cy} r={3.8} fill={color} stroke="#06070B" strokeWidth={1.2} />
    </g>
  );
}

/**
 * Dedicated Amber-Coral (FALSE) vs Jade (TRUE) geometric proof plot for Layer 5.
 * Visually proves WHY a classic student error fails rather than merely stating it in text.
 */
export function MisconceptionVisual({
  kind,
  falseLabel = 'Common Error (FALSE)',
  trueLabel = 'Verified Law (TRUE)',
}: MisconceptionVisualProps) {
  const uid = useId().replace(/:/g, '');
  const gridId = `mgrid-${kind}-${uid}`;
  const glowId = `mglow-${kind}-${uid}`;
  const clipId = `mclip-${kind}-${uid}`;
  const reducedMotion = useReducedMotion();
  const [localReplay, setLocalReplay] = useState(0);

  const coral = '#FF8563';
  const emerald = '#45E6A6';
  const gold = '#F4C46C';
  const starGold = '#FFE29E';
  const cyan = '#46D6E8';
  const axisStroke = 'rgba(244, 196, 108, 0.22)';

  const renderGraphic = () => {
    switch (kind) {
      case 'area-wings':
        return (
          <g>
            {/* Left: False x² + 9 */}
            <rect x={42} y={32} width={52} height={52} fill={`${coral}26`} stroke={coral} strokeWidth={1.6} />
            <rect x={94} y={84} width={28} height={28} fill={`${coral}26`} stroke={coral} strokeWidth={1.6} />
            <rect x={94} y={32} width={28} height={52} fill="none" stroke={coral} strokeDasharray="3 3" opacity={0.55} />
            <rect x={42} y={84} width={52} height={28} fill="none" stroke={coral} strokeDasharray="3 3" opacity={0.55} />
            <text x={82} y={132} fill={coral} fontSize={9.5} textAnchor="middle" fontFamily="JetBrains Mono">Missing 6x wings!</text>
            {/* Right: True (x+3)² */}
            <rect x={218} y={32} width={52} height={52} fill={`${emerald}26`} stroke={emerald} strokeWidth={1.6} />
            <rect x={270} y={32} width={28} height={52} fill={`${gold}30`} stroke={gold} strokeWidth={1.5} />
            <rect x={218} y={84} width={52} height={28} fill={`${gold}30`} stroke={gold} strokeWidth={1.5} />
            <rect x={270} y={84} width={28} height={28} fill={`${emerald}32`} stroke={emerald} strokeWidth={1.6} />
            <PulseBeacon cx={270} cy={84} color={starGold} />
            <text x={244} y={62} fill={emerald} fontSize={10} textAnchor="middle" fontFamily="JetBrains Mono">x²</text>
            <text x={284} y={62} fill={starGold} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono">3x</text>
            <text x={244} y={102} fill={starGold} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono">3x</text>
            <text x={284} y={102} fill={emerald} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono">9</text>
            <text x={258} y={132} fill={emerald} fontSize={9.5} textAnchor="middle" fontFamily="JetBrains Mono">Full Area = x² + 6x + 9</text>
          </g>
        );

      case 'slope-invert':
        return (
          <g>
            <line x1={28} y1={126} x2={332} y2={126} stroke={axisStroke} />
            <line x1={70} y1={18} x2={70} y2={136} stroke={axisStroke} />
            <path d={plot((x) => 2.5 * x, -0.5, 4, -0.5, 5)} fill="none" stroke={emerald} strokeWidth={2.3} />
            <path d={plot((x) => 0.4 * x, -0.5, 4, -0.5, 5)} fill="none" stroke={coral} strokeWidth={2.1} strokeDasharray="5 3" />
            <text x={156} y={42} fill={emerald} fontSize={9.5} fontFamily="JetBrains Mono">TRUE m = Δy/Δx = 2.5</text>
            <text x={216} y={96} fill={coral} fontSize={9.5} fontFamily="JetBrains Mono">FALSE Δx/Δy = 0.4</text>
          </g>
        );

      case 'exp-add-vs-mult':
        return (
          <g>
            <line x1={28} y1={124} x2={332} y2={124} stroke={axisStroke} />
            <path d={plot((x) => Math.pow(2, x + 2), 0, 3, 0, 32)} fill="none" stroke={emerald} strokeWidth={2.3} />
            <path d={plot((x) => Math.pow(2, 2 * x), 0, 3, 0, 32)} fill="none" stroke={coral} strokeWidth={2} strokeDasharray="5 3" />
            <text x={182} y={92} fill={emerald} fontSize={9.5} fontFamily="JetBrains Mono">2ˣ · 2² = 2^(x+2)</text>
            <text x={144} y={36} fill={coral} fontSize={9.5} fontFamily="JetBrains Mono">FALSE: 2^(2x) explodes!</text>
          </g>
        );

      case 'parallel-no-cross':
        return (
          <g>
            <line x1={28} y1={120} x2={332} y2={120} stroke={axisStroke} />
            <path d={plot((x) => 0.65 * x + 1.2, -3, 4, -1, 5)} fill="none" stroke={emerald} strokeWidth={2.3} />
            <path d={plot((x) => 0.65 * x - 0.3, -3, 4, -1, 5)} fill="none" stroke={cyan} strokeWidth={2.1} />
            <text x={180} y={42} fill={emerald} fontSize={9.5} textAnchor="middle" fontFamily="JetBrains Mono">Equal slopes m₁ = m₂ → Parallel (∅ solutions)</text>
            <text x={180} y={136} fill={coral} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono">Trap: forcing an intersection where lines never meet</text>
          </g>
        );

      case 'abs-shift-sign':
        return (
          <g>
            <line x1={28} y1={118} x2={332} y2={118} stroke={axisStroke} />
            <line x1={180} y1={18} x2={180} y2={136} stroke={axisStroke} />
            <path d={plot((x) => Math.abs(x - 2), -4, 4, -0.4, 4)} fill="none" stroke={emerald} strokeWidth={2.3} />
            <path d={plot((x) => Math.abs(x + 2), -4, 4, -0.4, 4)} fill="none" stroke={coral} strokeWidth={2} strokeDasharray="5 3" />
            <PulseBeacon cx={256} cy={109} color={emerald} />
            <text x={256} y={134} fill={emerald} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono">|x−2| RIGHT (+2)</text>
            <text x={102} y={134} fill={coral} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono">Trap: shifted LEFT</text>
          </g>
        );

      case 'exp-vs-linear':
        return (
          <g>
            <line x1={28} y1={126} x2={332} y2={126} stroke={axisStroke} />
            <path d={plot((x) => Math.pow(2, x), 0, 4, 0, 16)} fill="none" stroke={emerald} strokeWidth={2.3} />
            <path d={plot((x) => 2 * x + 1, 0, 4, 0, 16)} fill="none" stroke={coral} strokeWidth={2} strokeDasharray="5 3" />
            <text x={210} y={40} fill={emerald} fontSize={9.5} fontFamily="JetBrains Mono">2ˣ explodes to 16</text>
            <text x={218} y={96} fill={coral} fontSize={9.5} fontFamily="JetBrains Mono">Linear 2x+1 = 9</text>
          </g>
        );

      case 'scale-k-vs-k2':
        return (
          <g>
            <rect x={46} y={66} width={36} height={36} fill={`${cyan}28`} stroke={cyan} strokeWidth={1.6} />
            <text x={64} y={88} fill={cyan} fontSize={9.5} textAnchor="middle" fontFamily="JetBrains Mono">1×1</text>
            <rect x={128} y={48} width={72} height={36} fill={`${coral}22`} stroke={coral} strokeDasharray="4 3" strokeWidth={1.5} />
            <text x={164} y={102} fill={coral} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono">Trap: 2× Area</text>
            <g>
              <rect x={242} y={32} width={36} height={36} fill={`${emerald}26`} stroke={emerald} />
              <rect x={278} y={32} width={36} height={36} fill={`${emerald}26`} stroke={emerald} />
              <rect x={242} y={68} width={36} height={36} fill={`${emerald}26`} stroke={emerald} />
              <rect x={278} y={68} width={36} height={36} fill={`${emerald}26`} stroke={emerald} />
              <text x={278} y={124} fill={emerald} fontSize={9.5} textAnchor="middle" fontFamily="JetBrains Mono">TRUE: k² = 4× Area</text>
            </g>
          </g>
        );

      case 'pythag-hyp-vs-sum':
        return (
          <g>
            <polygon points="62,118 220,118 220,38" fill={`${emerald}1A`} stroke={emerald} strokeWidth={2} />
            <line x1={62} y1={118} x2={220} y2={118} stroke={coral} strokeWidth={2.2} strokeDasharray="4 3" />
            <line x1={220} y1={118} x2={220} y2={38} stroke={coral} strokeWidth={2.2} strokeDasharray="4 3" />
            <text x={126} y={68} fill={emerald} fontSize={10} fontFamily="JetBrains Mono">c = √(3²+4²) = 5</text>
            <text x={232} y={84} fill={coral} fontSize={9.5} fontFamily="JetBrains Mono">a + b = 7 ≠ 5</text>
          </g>
        );

      case 'inscribed-vs-central':
        return (
          <g>
            <circle cx={180} cy={78} r={54} fill="none" stroke="rgba(244,196,108,0.24)" />
            <line x1={180} y1={78} x2={228} y2={102} stroke={coral} strokeWidth={1.8} />
            <line x1={180} y1={78} x2={216} y2={38} stroke={coral} strokeWidth={1.8} />
            <line x1={128} y1={66} x2={228} y2={102} stroke={emerald} strokeWidth={1.8} />
            <line x1={128} y1={66} x2={216} y2={38} stroke={emerald} strokeWidth={1.8} />
            <PulseBeacon cx={180} cy={78} color={coral} />
            <PulseBeacon cx={128} cy={66} color={emerald} />
            <text x={242} y={76} fill={coral} fontSize={9.5} fontFamily="JetBrains Mono">Central 2θ = 80°</text>
            <text x={26} y={72} fill={emerald} fontSize={9.5} fontFamily="JetBrains Mono">Inscribed θ = 40°</text>
          </g>
        );

      case 'poly-divide-zero':
        return (
          <g>
            <line x1={24} y1={84} x2={336} y2={84} stroke={axisStroke} />
            <path d={plot((x) => 0.35 * (x * x * x - 4 * x), -2.6, 2.6, -3.5, 3.5)} fill="none" stroke={emerald} strokeWidth={2.2} />
            <circle cx={180} cy={84} r={7} fill={`${coral}33`} stroke={coral} strokeWidth={2} />
            <PulseBeacon cx={104} cy={84} color={emerald} />
            <PulseBeacon cx={256} cy={84} color={emerald} />
            <text x={180} y={114} fill={coral} fontSize={9.5} textAnchor="middle" fontFamily="JetBrains Mono">Dividing by x erases x = 0!</text>
          </g>
        );

      case 'trig-double-vs-amp':
        return (
          <g>
            <line x1={24} y1={78} x2={336} y2={78} stroke={axisStroke} />
            <path d={plot((x) => Math.sin(2 * x), 0, 6.28, -2.3, 2.3)} fill="none" stroke={emerald} strokeWidth={2.2} />
            <path d={plot((x) => 2 * Math.sin(x), 0, 6.28, -2.3, 2.3)} fill="none" stroke={coral} strokeWidth={1.9} strokeDasharray="5 3" />
            <text x={228} y={32} fill={coral} fontSize={9} fontFamily="JetBrains Mono">2·sin(x): taller</text>
            <text x={228} y={134} fill={emerald} fontSize={9} fontFamily="JetBrains Mono">sin(2x): 2× faster</text>
          </g>
        );

      case 'cosines-missing-term':
        return (
          <g>
            <polygon points="74,116 202,116 254,42" fill={`${emerald}1A`} stroke={emerald} strokeWidth={2} />
            <polygon points="74,116 202,116 202,42" fill="none" stroke={coral} strokeDasharray="4 3" strokeWidth={1.6} />
            <text x={180} y={134} fill={emerald} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono">Obtuse C &gt; 90° → −2ab cos C ADDS length!</text>
          </g>
        );

      case 'series-diverge-r1':
        return (
          <g>
            <line x1={24} y1={126} x2={336} y2={126} stroke={axisStroke} />
            <path d={plot((x) => 2 * (1 - Math.pow(0.5, x)), 0, 6, 0, 4.5)} fill="none" stroke={emerald} strokeWidth={2.3} />
            <path d={plot((x) => 0.45 * Math.pow(1.45, x), 0, 6, 0, 4.5)} fill="none" stroke={coral} strokeWidth={2} strokeDasharray="5 3" />
            <line x1={24} y1={72} x2={336} y2={72} stroke={gold} strokeDasharray="3 3" strokeWidth={1.2} />
            <text x={218} y={66} fill={emerald} fontSize={9} fontFamily="JetBrains Mono">|r| &lt; 1 converges</text>
            <text x={216} y={30} fill={coral} fontSize={9} fontFamily="JetBrains Mono">|r| ≥ 1 explodes!</text>
          </g>
        );

      case 'limit-hole-vs-value':
        return (
          <g>
            <line x1={24} y1={124} x2={336} y2={124} stroke={axisStroke} />
            <path d={plot((x) => 0.7 * x + 1.2, -1, 4, 0, 4.5)} fill="none" stroke={emerald} strokeWidth={2.2} />
            <circle cx={196} cy={68} r={5.5} fill="#06070B" stroke={emerald} strokeWidth={2.2} />
            <PulseBeacon cx={196} cy={108} color={coral} />
            <text x={208} y={68} fill={emerald} fontSize={9.5} fontFamily="JetBrains Mono">Limit L exists (open hole)</text>
            <text x={208} y={112} fill={coral} fontSize={9.5} fontFamily="JetBrains Mono">Point jump f(a) ≠ L</text>
          </g>
        );

      case 'radical-extraneous-branch':
        return (
          <g>
            <line x1={24} y1={90} x2={336} y2={90} stroke={axisStroke} />
            <line x1={88} y1={16} x2={88} y2={140} stroke={axisStroke} />
            <path d={plot((x) => (x >= -1 ? Math.sqrt(x + 1) : null), -2, 5, -2.5, 3)} fill="none" stroke={emerald} strokeWidth={2.3} />
            <path d={plot((x) => (x >= -1 ? -Math.sqrt(x + 1) : null), -2, 5, -2.5, 3)} fill="none" stroke={coral} strokeWidth={1.8} strokeDasharray="4 3" />
            <PulseBeacon cx={132} cy={90} color={starGold} />
            <text x={200} y={42} fill={emerald} fontSize={9.5} fontFamily="JetBrains Mono">+√(x+1) principal branch</text>
            <text x={182} y={132} fill={coral} fontSize={9} fontFamily="JetBrains Mono">Ghost −√ branch (extraneous!)</text>
          </g>
        );

      case 'rational-cancel-sum':
        return (
          <g>
            <line x1={24} y1={122} x2={336} y2={122} stroke={axisStroke} />
            <path d={plot((x) => (x > 0.4 ? 1 + 5 / x : null), 0, 8, 0, 8)} fill="none" stroke={emerald} strokeWidth={2.3} />
            <path d={plot(() => 6, 0, 8, 0, 8)} fill="none" stroke={coral} strokeWidth={2} strokeDasharray="5 3" />
            <text x={208} y={48} fill={coral} fontSize={9.5} fontFamily="JetBrains Mono">FALSE constant y = 6</text>
            <text x={196} y={96} fill={emerald} fontSize={9.5} fontFamily="JetBrains Mono">TRUE hyperbola 1 + 5/x</text>
          </g>
        );

      case 'transversal-supp-vs-eq':
        return (
          <g>
            <line x1={28} y1={52} x2={332} y2={52} stroke={cyan} strokeWidth={1.8} />
            <line x1={28} y1={108} x2={332} y2={108} stroke={cyan} strokeWidth={1.8} />
            <line x1={120} y1={18} x2={228} y2={140} stroke={gold} strokeWidth={2} />
            <path d="M150,52 A20,20 0 0,1 163,66" fill={`${emerald}33`} stroke={emerald} strokeWidth={1.7} />
            <path d="M198,108 A20,20 0 0,0 185,94" fill={`${coral}33`} stroke={coral} strokeWidth={1.7} />
            <text x={235} y={44} fill={emerald} fontSize={9} fontFamily="JetBrains Mono">Same-side interior:</text>
            <text x={235} y={58} fill={starGold} fontSize={9} fontFamily="JetBrains Mono">α + β = 180° (NOT α=β)</text>
          </g>
        );

      case 'vector-norm-vs-sum':
        return (
          <g>
            <line x1={62} y1={116} x2={200} y2={116} stroke={coral} strokeWidth={2.2} strokeDasharray="4 3" />
            <line x1={200} y1={116} x2={252} y2={42} stroke={coral} strokeWidth={2.2} strokeDasharray="4 3" />
            <line x1={62} y1={116} x2={252} y2={42} stroke={emerald} strokeWidth={2.5} />
            <PulseBeacon cx={252} cy={42} color={emerald} />
            <text x={118} y={66} fill={emerald} fontSize={9.5} fontFamily="JetBrains Mono">‖u+v‖ ≤ ‖u‖ + ‖v‖</text>
            <text x={180} y={134} fill={coral} fontSize={9} fontFamily="JetBrains Mono">Detour ‖u‖ + ‖v‖ is longer</text>
          </g>
        );

      case 'conic-plus-vs-minus':
        return (
          <g>
            <ellipse cx={102} cy={78} rx={58} ry={34} fill="none" stroke={emerald} strokeWidth={2} />
            <text x={102} y={132} fill={emerald} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono">(+) Closed Ellipse</text>
            <path d="M236,34 Q264,78 236,122" fill="none" stroke={coral} strokeWidth={2} />
            <path d="M312,34 Q284,78 312,122" fill="none" stroke={coral} strokeWidth={2} />
            <text x={274} y={132} fill={coral} fontSize={9} textAnchor="middle" fontFamily="JetBrains Mono">(−) Open Hyperbola</text>
          </g>
        );

      case 'dashed-boundary':
        return (
          <g>
            <polygon points="36,118 320,38 320,18 36,18" fill={`${emerald}22`} />
            <line x1={36} y1={118} x2={320} y2={38} stroke={emerald} strokeWidth={2.2} strokeDasharray="6 4" />
            <circle cx={180} cy={78} r={5.5} fill="#06070B" stroke={coral} strokeWidth={2} />
            <text x={194} y={88} fill={coral} fontSize={9.5} fontFamily="JetBrains Mono">Strict &gt; excludes boundary line!</text>
          </g>
        );

      default: {
        const trueCurve = plot((x) => 0.36 * x * x + 0.55 * x + 0.3, -3, 3.2, -2, 5);
        const falseCurve = plot((x) => 0.36 * x * x - 0.85, -3, 3.2, -2, 5);
        return (
          <g>
            <line x1={24} y1={116} x2={336} y2={116} stroke={axisStroke} />
            <line x1={180} y1={16} x2={180} y2={136} stroke={axisStroke} />
            <path d={trueCurve} fill="none" stroke={emerald} strokeWidth={2.3} />
            <path d={falseCurve} fill="none" stroke={coral} strokeWidth={2.1} strokeDasharray="5 3" />
            <line x1={264} y1={42} x2={264} y2={84} stroke={gold} strokeWidth={1.8} />
            <PulseBeacon cx={264} cy={42} color={emerald} />
            <PulseBeacon cx={264} cy={84} color={coral} />
            <text x={272} y={66} fill={starGold} fontSize={9.5} fontFamily="JetBrains Mono">Δ Gap</text>
            <text x={36} y={32} fill={emerald} fontSize={9} fontFamily="JetBrains Mono">TRUE LAW</text>
            <text x={36} y={46} fill={coral} fontSize={9} fontFamily="JetBrains Mono">FALLACY</text>
          </g>
        );
      }
    }
  };

  return (
    <div className="rounded-xl bg-[#06070B] border border-[rgba(244,196,108,0.17)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-[rgba(244,196,108,0.14)] bg-[var(--bg-surface)]">
        <span className="font-mono-data text-micro uppercase tracking-wider text-ink-1">
          Geometric Discrepancy Proof
        </span>
        <div className="flex flex-wrap items-center gap-3 font-mono-data text-micro">
          <span className="flex items-center gap-1 text-viz-error">
            <span className="w-2.5 h-0.5 bg-viz-error inline-block" /> {falseLabel}
          </span>
          <span className="flex items-center gap-1 text-viz-ok">
            <span className="w-2.5 h-0.5 bg-viz-ok inline-block" /> {trueLabel}
          </span>
          <button
            type="button"
            onClick={() => setLocalReplay((n) => n + 1)}
            aria-label="Replay misconception proof animation"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-panel)] border border-[rgba(244,196,108,0.2)] text-ink-2 hover:text-[var(--gold-starlight)] hover:border-[color-mix(in_srgb,var(--gold-champagne)_50%,transparent)] transition-colors"
          >
            <RotateCcw className="w-2.5 h-2.5" /> Replay Proof
          </button>
        </div>
      </div>
      <svg viewBox={`0 0 ${MW} ${MH}`} className="w-full h-[155px]" role="img" aria-label="Visual misconception comparison">
        <defs>
          <pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(244, 196, 108, 0.055)" strokeWidth="1" />
          </pattern>
          <radialGradient id={glowId} cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="rgba(244, 196, 108, 0.07)" />
            <stop offset="100%" stopColor="rgba(6, 7, 11, 0)" />
          </radialGradient>
          <clipPath id={clipId}>
            <motion.rect
              key={`clip-${localReplay}`}
              x={0}
              y={0}
              height={MH}
              initial={reducedMotion ? { width: MW } : { width: 0 }}
              animate={{ width: MW }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </clipPath>
        </defs>
        <rect x={0} y={0} width={MW} height={MH} fill={`url(#${glowId})`} />
        <rect x={0} y={0} width={MW} height={MH} fill={`url(#${gridId})`} />
        <motion.g
          key={localReplay}
          clipPath={`url(#${clipId})`}
          initial={reducedMotion ? false : { opacity: 0.35 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55 }}
        >
          {renderGraphic()}
        </motion.g>
        {!reducedMotion && (
          <motion.line
            key={`scan-${localReplay}`}
            y1={8}
            y2={MH - 8}
            stroke={gold}
            strokeWidth={1.5}
            strokeOpacity={0.65}
            initial={{ x1: 0, x2: 0, opacity: 0.9 }}
            animate={{ x1: MW, x2: MW, opacity: 0 }}
            transition={{ duration: 0.92, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </svg>
    </div>
  );
}

interface ApplicationVisualProps {
  kind: EquationVisualKind;
  accent: string;
  domainTag: string;
}

export function ApplicationVisual({ kind, accent, domainTag }: ApplicationVisualProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <span className="font-mono-data text-micro uppercase tracking-widest" style={{ color: accent }}>
          Applied Telemetry Schematic
        </span>
        <span className="font-mono-data text-micro text-ink-2">{domainTag}</span>
      </div>
      <EquationMiniVisual kind={kind} accent={accent} heightClass="h-[168px]" caption={domainTag} />
    </div>
  );
}
