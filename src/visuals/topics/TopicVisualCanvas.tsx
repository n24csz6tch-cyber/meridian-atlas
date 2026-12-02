import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { MathTex } from '../../components/MathTex';
import { COURSES } from '../../data/curriculumGraph';
import { ExtendedTopicId, renderExtendedTopic } from './extendedTopicRenderers';

export type TopicVisualId =
  | 'a1-expressions'
  | 'a1-linear'
  | 'a1-systems'
  | 'a1-inequalities'
  | 'a1-exponential'
  | 'g-triangles'
  | 'g-transformations'
  | 'g-right-trig'
  | 'g-circles'
  | 'g-coordinate'
  | 'a2-complex'
  | 'a2-polynomials'
  | 'a2-rational'
  | 'a2-probability'
  | 'pc-vectors'
  | 'pc-polar'
  | 'pc-conics'
  | 'pc-series'
  | 'pc-limits'
  | ExtendedTopicId;

export interface TopicVisualCanvasProps {
  topicId: TopicVisualId;
  compact?: boolean;
  heightClass?: string;
}

interface TopicMeta {
  badge: string;
  accent: string;
  p1Label: string;
  p1Min: number;
  p1Max: number;
  p1Step: number;
  p1Default: number;
  p2Label: string;
  p2Min: number;
  p2Max: number;
  p2Step: number;
  p2Default: number;
}

const TOPIC_META: Record<TopicVisualId, TopicMeta> = {
  'a1-expressions': {
    badge: 'Area Model Factorization · (x + p)(x + q)',
    accent: COURSES['algebra-1'].accent,
    p1Label: 'Term p',
    p1Min: 1,
    p1Max: 4,
    p1Step: 0.5,
    p1Default: 2,
    p2Label: 'Term q',
    p2Min: 1,
    p2Max: 4,
    p2Step: 0.5,
    p2Default: 3,
  },
  'a1-linear': {
    badge: 'Constant Slope & Secant Triangle · y = mx + b',
    accent: COURSES['algebra-1'].accent,
    p1Label: 'Slope m (Δy/Δx)',
    p1Min: -2.5,
    p1Max: 2.5,
    p1Step: 0.1,
    p1Default: 1.2,
    p2Label: 'Y-Intercept b',
    p2Min: -2.5,
    p2Max: 2.5,
    p2Step: 0.25,
    p2Default: -0.5,
  },
  'a1-systems': {
    badge: 'Simultaneous Linear System & Gaussian Pencil',
    accent: COURSES['algebra-1'].accent,
    p1Label: 'Line 1 Slope m₁',
    p1Min: 0.4,
    p1Max: 2.5,
    p1Step: 0.1,
    p1Default: 1.4,
    p2Label: 'Line 2 Slope m₂',
    p2Min: -2.5,
    p2Max: -0.3,
    p2Step: 0.1,
    p2Default: -0.8,
  },
  'a1-exponential': {
    badge: 'Exponential Cascade · f(x) = a · bˣ',
    accent: COURSES['algebra-1'].accent,
    p1Label: 'Initial Value a',
    p1Min: 0.5,
    p1Max: 2.5,
    p1Step: 0.1,
    p1Default: 1.0,
    p2Label: 'Growth Base b',
    p2Min: 0.45,
    p2Max: 2.4,
    p2Step: 0.05,
    p2Default: 1.75,
  },
  'g-triangles': {
    badge: 'Rigid-Motion Triangle Congruence (SAS / SSS)',
    accent: COURSES.geometry.accent,
    p1Label: 'Side a Scale',
    p1Min: 0.7,
    p1Max: 1.4,
    p1Step: 0.05,
    p1Default: 1.05,
    p2Label: 'Included Angle γ (deg)',
    p2Min: 35,
    p2Max: 115,
    p2Step: 5,
    p2Default: 65,
  },
  'g-right-trig': {
    badge: 'Pythagorean Visual Proof · a² + b² = c²',
    accent: COURSES.geometry.accent,
    p1Label: 'Leg a',
    p1Min: 2.0,
    p1Max: 5.5,
    p1Step: 0.25,
    p1Default: 3.0,
    p2Label: 'Leg b',
    p2Min: 2.0,
    p2Max: 5.5,
    p2Step: 0.25,
    p2Default: 4.0,
  },
  'g-circles': {
    badge: 'Inscribed Angle Invariance & Thales Semicircle Lab',
    accent: COURSES.geometry.accent,
    p1Label: 'Central Angle 2θ',
    p1Min: 40,
    p1Max: 260,
    p1Step: 1,
    p1Default: 110,
    p2Label: 'Vertex P Position',
    p2Min: -90,
    p2Max: 90,
    p2Step: 1,
    p2Default: 26,
  },
  'a2-complex': {
    badge: 'Complex Argand Plane & Euler Phase Rotation',
    accent: COURSES['algebra-2'].accent,
    p1Label: 'Real Axis Shift h',
    p1Min: -2.0,
    p1Max: 2.0,
    p1Step: 0.2,
    p1Default: 1.0,
    p2Label: 'Discriminant Δ',
    p2Min: -6.0,
    p2Max: 4.0,
    p2Step: 0.25,
    p2Default: -4.0,
  },
  'a2-polynomials': {
    badge: 'Polynomial Root Multiplicity & Inflection Morph',
    accent: COURSES['algebra-2'].accent,
    p1Label: 'Root r₂ Position',
    p1Min: -1.5,
    p1Max: 1.8,
    p1Step: 0.1,
    p1Default: 0.4,
    p2Label: 'Root r₂ Multiplicity m',
    p2Min: 1,
    p2Max: 3,
    p2Step: 1,
    p2Default: 2,
  },
  'a2-rational': {
    badge: 'Rational Poles & Asymptotic Limit Tracers',
    accent: COURSES['algebra-2'].accent,
    p1Label: 'Vertical Pole x = p',
    p1Min: -2.0,
    p1Max: 2.0,
    p1Step: 0.2,
    p1Default: 0.6,
    p2Label: 'Horizontal Asymptote y = c',
    p2Min: -2.0,
    p2Max: 2.0,
    p2Step: 0.2,
    p2Default: 0.8,
  },
  'pc-vectors': {
    badge: '2×2 Matrix Linear Transformation & Determinant Area',
    accent: COURSES.precalculus.accent,
    p1Label: 'Horizontal Shear b',
    p1Min: -1.5,
    p1Max: 1.5,
    p1Step: 0.1,
    p1Default: 0.7,
    p2Label: 'Vertical Scale d',
    p2Min: 0.5,
    p2Max: 1.8,
    p2Step: 0.1,
    p2Default: 1.2,
  },
  'pc-series': {
    badge: 'Infinite Geometric Series & Square Subdivision Limit',
    accent: COURSES.precalculus.accent,
    p1Label: 'Common Ratio r',
    p1Min: 0.2,
    p1Max: 0.85,
    p1Step: 0.05,
    p1Default: 0.5,
    p2Label: 'Initial Term a₁',
    p2Min: 0.5,
    p2Max: 2.0,
    p2Step: 0.1,
    p2Default: 1.0,
  },
  'a1-inequalities': {
    badge: 'Two-Variable Inequalities & Feasible Half-Plane Shading',
    accent: COURSES['algebra-1'].accent,
    p1Label: 'Lower Bound Slope m₁',
    p1Min: -1.5,
    p1Max: 1.8,
    p1Step: 0.1,
    p1Default: 0.6,
    p2Label: 'Upper Ceiling b₂',
    p2Min: 0.2,
    p2Max: 2.8,
    p2Step: 0.1,
    p2Default: 1.8,
  },
  'g-transformations': {
    badge: 'Rigid Rotation, Reflection & Dilation Symmetry Trail',
    accent: COURSES.geometry.accent,
    p1Label: 'Rotation Sweep (deg)',
    p1Min: 30,
    p1Max: 180,
    p1Step: 5,
    p1Default: 120,
    p2Label: 'Dilation Scale k',
    p2Min: 0.6,
    p2Max: 1.6,
    p2Step: 0.05,
    p2Default: 1.25,
  },
  'g-coordinate': {
    badge: 'Coordinate Distance Norm, Midpoint & Perpendicular Bisector',
    accent: COURSES.geometry.accent,
    p1Label: 'Point B Radius',
    p1Min: 1.4,
    p1Max: 3.4,
    p1Step: 0.1,
    p1Default: 2.5,
    p2Label: 'Anchor A Shift x₁',
    p2Min: -2.8,
    p2Max: 0.5,
    p2Step: 0.1,
    p2Default: -1.6,
  },
  'a2-probability': {
    badge: 'Gaussian Normal Bell Curve · 68-95-99.7 Empirical Bands',
    accent: COURSES['algebra-2'].accent,
    p1Label: 'Mean Center μ',
    p1Min: -1.5,
    p1Max: 1.5,
    p1Step: 0.1,
    p1Default: 0.0,
    p2Label: 'Std Deviation σ',
    p2Min: 0.55,
    p2Max: 1.8,
    p2Step: 0.05,
    p2Default: 1.0,
  },
  'pc-polar': {
    badge: 'Polar Coordinate Radar & Glowing Rose Petals r(θ) = a cos(nθ)',
    accent: COURSES.precalculus.accent,
    p1Label: 'Petal Frequency n',
    p1Min: 2,
    p1Max: 7,
    p1Step: 1,
    p1Default: 5,
    p2Label: 'Amplitude Scale a',
    p2Min: 1.2,
    p2Max: 2.8,
    p2Step: 0.1,
    p2Default: 2.3,
  },
  'pc-conics': {
    badge: 'Conic Sections · Ellipse Foci String (d₁ + d₂ = 2a) ↔ Hyperbola',
    accent: COURSES.precalculus.accent,
    p1Label: 'Eccentricity e',
    p1Min: 0.15,
    p1Max: 1.55,
    p1Step: 0.05,
    p1Default: 0.65,
    p2Label: 'Semi-Major Axis a',
    p2Min: 1.4,
    p2Max: 2.8,
    p2Step: 0.1,
    p2Default: 2.2,
  },
  'pc-limits': {
    badge: 'Differential Calculus Bridge · Secant → Instantaneous Tangent (h → 0)',
    accent: COURSES.precalculus.accent,
    p1Label: 'Anchor Point x₀',
    p1Min: -1.6,
    p1Max: 1.8,
    p1Step: 0.1,
    p1Default: 0.8,
    p2Label: 'Curvature Scale a',
    p2Min: 0.3,
    p2Max: 1.2,
    p2Step: 0.05,
    p2Default: 0.65,
  },
  'a1-abs-piecewise': {
    badge: 'Absolute Value V-Vertex & Distance Caliper · f(x) = a|x − h| + k',
    accent: COURSES['algebra-1'].accent,
    p1Label: 'Wing Slope a',
    p1Min: -2.2,
    p1Max: 2.2,
    p1Step: 0.1,
    p1Default: 1.2,
    p2Label: 'Horizontal Shift h',
    p2Min: -2.2,
    p2Max: 2.2,
    p2Step: 0.1,
    p2Default: 0.8,
  },
  'a1-radicals-exp': {
    badge: 'Radical Curve & Rational Exponents · y = a√(x − h)',
    accent: COURSES['algebra-1'].accent,
    p1Label: 'Vertical Stretch a',
    p1Min: 0.5,
    p1Max: 2.4,
    p1Step: 0.1,
    p1Default: 1.3,
    p2Label: 'Domain Wall h',
    p2Min: -2.4,
    p2Max: 1.4,
    p2Step: 0.1,
    p2Default: -1.2,
  },
  'a1-statistics': {
    badge: 'Least-Squares Linear Regression & Live Residual Error Squares',
    accent: COURSES['algebra-1'].accent,
    p1Label: 'Model Slope m',
    p1Min: 0.1,
    p1Max: 1.4,
    p1Step: 0.05,
    p1Default: 0.68,
    p2Label: 'Model Intercept b',
    p2Min: -1.0,
    p2Max: 1.6,
    p2Step: 0.05,
    p2Default: 0.45,
  },
  'g-parallel-angles': {
    badge: 'Parallel Rails Cut by Rotating Transversal · Angle Invariants',
    accent: COURSES.geometry.accent,
    p1Label: 'Transversal Base Angle (°)',
    p1Min: 35,
    p1Max: 145,
    p1Step: 1,
    p1Default: 62,
    p2Label: 'Parallel Spacing',
    p2Min: 0.8,
    p2Max: 1.4,
    p2Step: 0.1,
    p2Default: 1.0,
  },
  'g-similarity': {
    badge: 'Homothety Projection Rays · Perimeter (k) vs Area Scaling (k²)',
    accent: COURSES.geometry.accent,
    p1Label: 'Dilation Factor k',
    p1Min: 1.15,
    p1Max: 2.5,
    p1Step: 0.05,
    p1Default: 1.85,
    p2Label: 'Angle Preset',
    p2Min: 1,
    p2Max: 3,
    p2Step: 1,
    p2Default: 2,
  },
  'g-quadrilaterals': {
    badge: 'Quadrilateral Hierarchy Morph · Diagonals, Shear & 90° Symmetry',
    accent: COURSES.geometry.accent,
    p1Label: 'Parallelogram Shear',
    p1Min: 0,
    p1Max: 1.2,
    p1Step: 0.05,
    p1Default: 0.65,
    p2Label: 'Width Aspect Ratio',
    p2Min: 0.65,
    p2Max: 1.45,
    p2Step: 0.05,
    p2Default: 1.0,
  },
  'a2-quad-systems': {
    badge: 'Nonlinear System · Sweeping Secant/Tangent Intersections (Δ)',
    accent: COURSES['algebra-2'].accent,
    p1Label: 'Line Slope m',
    p1Min: -1.8,
    p1Max: 1.8,
    p1Step: 0.1,
    p1Default: 0.6,
    p2Label: 'Line Intercept b',
    p2Min: -2.2,
    p2Max: 1.8,
    p2Step: 0.1,
    p2Default: -0.2,
  },
  'a2-radicals': {
    badge: 'Function Composition & Inverse Reflection Mirror Across y = x',
    accent: COURSES['algebra-2'].accent,
    p1Label: 'Horizontal Shift h',
    p1Min: -1.4,
    p1Max: 1.2,
    p1Step: 0.1,
    p1Default: -0.4,
    p2Label: 'Vertical Shift k',
    p2Min: -1.4,
    p2Max: 1.2,
    p2Step: 0.1,
    p2Default: -0.6,
  },
  'a2-combinatorics': {
    badge: 'Pascal Binomial Lattice · Live Combinatorial Pathways C(n, k)',
    accent: COURSES['algebra-2'].accent,
    p1Label: 'Binomial Power n',
    p1Min: 4,
    p1Max: 7,
    p1Step: 1,
    p1Default: 6,
    p2Label: 'Target Column k',
    p2Min: 0,
    p2Max: 6,
    p2Step: 1,
    p2Default: 3,
  },
  'pc-trig-identities': {
    badge: 'Pythagorean Wave Conservation · sin²θ + cos²θ ≡ 1 Live Stack',
    accent: COURSES.precalculus.accent,
    p1Label: 'Harmonic Frequency',
    p1Min: 0.8,
    p1Max: 2.5,
    p1Step: 0.1,
    p1Default: 1.4,
    p2Label: 'Phase Offset φ',
    p2Min: 0,
    p2Max: 3.14,
    p2Step: 0.1,
    p2Default: 0.5,
  },
  'pc-law-sines': {
    badge: 'Oblique Triangle Circumcircle · Constant Diameter 2R = a / sin(A)',
    accent: COURSES.precalculus.accent,
    p1Label: 'Vertex A Sweep',
    p1Min: 0.5,
    p1Max: 2.5,
    p1Step: 0.1,
    p1Default: 1.5,
    p2Label: 'Vertex C Arc',
    p2Min: 0.8,
    p2Max: 2.2,
    p2Step: 0.1,
    p2Default: 1.5,
  },
  'pc-parametric': {
    badge: 'Parametric Lissajous Orbit & Instantaneous Velocity Vector v(t)',
    accent: COURSES.precalculus.accent,
    p1Label: 'X-Frequency a',
    p1Min: 1,
    p1Max: 5,
    p1Step: 1,
    p1Default: 3,
    p2Label: 'Y-Frequency b',
    p2Min: 1,
    p2Max: 5,
    p2Step: 1,
    p2Default: 2,
  },
};

function drawAxesWithTicks(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cx: number,
  cy: number,
  unit: number,
  showNumericTags = true,
  axisY = cy
) {
  ctx.strokeStyle = 'rgba(244, 196, 108, 0.24)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(0, axisY);
  ctx.lineTo(width, axisY);
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, height);
  ctx.stroke();

  ctx.font = '500 9.5px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(168, 178, 198, 0.56)';
  ctx.strokeStyle = 'rgba(244, 196, 108, 0.34)';
  ctx.lineWidth = 1;

  for (let k = -8; k <= 8; k++) {
    if (k === 0) continue;
    const tx = cx + k * unit;
    if (tx > 22 && tx < width - 22) {
      ctx.beginPath();
      ctx.moveTo(tx, axisY - 3.5);
      ctx.lineTo(tx, axisY + 3.5);
      ctx.stroke();
      if (showNumericTags) {
        ctx.textAlign = 'center';
        ctx.fillText(String(k), tx, axisY + 14);
      }
    }
    const ty = axisY - k * unit;
    if (ty > 22 && ty < height - 22) {
      ctx.beginPath();
      ctx.moveTo(cx - 3.5, ty);
      ctx.lineTo(cx + 3.5, ty);
      ctx.stroke();
      if (showNumericTags) {
        ctx.textAlign = 'right';
        ctx.fillText(String(k), cx - 7, ty + 3);
      }
    }
  }
  ctx.textAlign = 'left';
}

function clampCircleVertexOffset(centralDeg: number, offsetDeg: number): number {
  const limit = Math.min(90, Math.max(12, Math.floor(180 - centralDeg * 0.5 - 10)));
  return Math.max(-limit, Math.min(limit, offsetDeg));
}

function drawCirclePillBadge(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  borderColor: string,
  textColor: string
): { x: number; y: number; w: number; h: number } {
  ctx.save();
  ctx.font = '600 11.5px "JetBrains Mono", monospace';
  const metrics = ctx.measureText(text);
  const w = Math.ceil(metrics.width + 18);
  const h = 26;
  const r = 7;

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = 'rgba(5, 5, 8, 0.88)';
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.globalAlpha = 0.58;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w * 0.5, y + h * 0.5 + 0.5);
  ctx.restore();
  return { x, y, w, h };
}

function glowStroke(
  ctx: CanvasRenderingContext2D,
  color: string,
  lineWidth: number,
  blur: number,
  drawFn: () => void
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.beginPath();
  drawFn();
  ctx.stroke();
  ctx.restore();
}

export function TopicVisualCanvas({
  topicId,
  compact = false,
  heightClass,
}: TopicVisualCanvasProps) {
  const meta = TOPIC_META[topicId];
  const isCircles = topicId === 'g-circles';
  const resolvedHeightClass =
    heightClass ?? (isCircles ? 'h-[360px] sm:h-[420px]' : 'h-[340px] sm:h-[390px]');

  const [p1, setP1] = useState(meta.p1Default);
  const [p2, setP2] = useState(meta.p2Default);
  const [p1Draft, setP1Draft] = useState(String(meta.p1Default));
  const [p2Draft, setP2Draft] = useState(String(meta.p2Default));
  const [playing, setPlaying] = useState(true);
  const [draggingP, setDraggingP] = useState(false);

  useEffect(() => {
    const m = TOPIC_META[topicId];
    setP1(m.p1Default);
    setP2(m.p2Default);
    setP1Draft(String(m.p1Default));
    setP2Draft(String(m.p2Default));
    setDraggingP(false);
  }, [topicId]);

  useEffect(() => {
    setP1Draft(String(Math.round(p1)));
  }, [p1]);

  useEffect(() => {
    setP2Draft(String(Math.round(p2)));
  }, [p2]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ width: 720, height: 360, dpr: 1 });
  const visibleRef = useRef(true);
  const timeRef = useRef(0);
  const isDraggingPRef = useRef(false);
  const circleGeomRef = useRef({
    cx: 360,
    cy: 190,
    r: 120,
    px: 250,
    py: 190,
    geomLimit: 90,
  });
  const stateRef = useRef({ topicId, p1, p2, playing });
  stateRef.current = { topicId, p1, p2, playing };

  const drawFrame = useCallback((advance: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = sizeRef.current;
    if (width < 50 || height < 50) return;

    if (advance) {
      timeRef.current += 0.018;
    }
    const t = timeRef.current;
    const { topicId: id, p1: v1, p2: v2 } = stateRef.current;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Harmonized AUREA obsidian radial backdrop (#05060A with subtle warm core)
    const cx = width * 0.5;
    const cy = height * 0.52;
    const bgGrad = ctx.createRadialGradient(
      cx,
      cy,
      10,
      cx,
      cy,
      Math.max(width, height) * 0.68
    );
    bgGrad.addColorStop(0, '#0C0E16');
    bgGrad.addColorStop(0.55, '#07080E');
    bgGrad.addColorStop(1, '#05060A');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    if (renderExtendedTopic({ ctx, topicId: id, width, height, cx, cy, p1: v1, p2: v2, t })) {
      ctx.restore();
      return;
    }
    const unit = Math.min(width, height) * 0.095;

    // Fine cartographic golden grid
    ctx.strokeStyle = 'rgba(244, 196, 108, 0.055)';
    ctx.lineWidth = 1;
    for (let g = -12; g <= 12; g++) {
      const gx = cx + g * unit;
      const gy = cy - g * unit;
      if (gx >= 0 && gx <= width) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      if (gy >= 0 && gy <= height) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }
    }

    // Smooth oscillation parameter u in [0, 1]
    const u = 0.5 - 0.5 * Math.cos(t * 1.45);

    // -------------------------------------------------------------------------
    // 1. A1-EXPRESSIONS: GEOMETRIC AREA MODEL (x + p)(x + q)
    // -------------------------------------------------------------------------
    if (id === 'a1-expressions') {
      const xLen = 3.2;
      const pLen = v1;
      const qLen = v2;
      const sc = Math.min(width, height) * 0.056;
      const gap = (1 - u) * 28;
      const totalW = (xLen + pLen) * sc + gap;
      const totalH = (xLen + qLen) * sc + gap;
      const ox = cx - totalW * 0.5;
      const oy = cy - totalH * 0.5;

      const wX = xLen * sc;
      const wP = pLen * sc;
      const hX = xLen * sc;
      const hQ = qLen * sc;

      const drawBlock = (
        bx: number,
        by: number,
        bw: number,
        bh: number,
        color: string,
        label: string
      ) => {
        ctx.save();
        ctx.fillStyle = `${color}26`;
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#F7F4EC';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, bx + bw * 0.5, by + bh * 0.5);
      };

      drawBlock(ox, oy, wX, hX, '#F4C46C', 'x²');
      drawBlock(ox + wX + gap, oy, wP, hX, '#46D6E8', `${pLen}x`);
      drawBlock(ox, oy + hX + gap, wX, hQ, '#45E6A6', `${qLen}x`);
      drawBlock(ox + wX + gap, oy + hX + gap, wP, hQ, '#FF8563', `${(pLen * qLen).toFixed(1)}`);

      ctx.fillStyle = '#A8B2C6';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(`x + ${pLen}`, ox + (wX + gap + wP) * 0.5, oy - 12);
      ctx.fillText(`x + ${qLen}`, ox - 28, oy + (hX + gap + hQ) * 0.5);
    }

    // -------------------------------------------------------------------------
    // 2. A1-LINEAR: CONSTANT SLOPE & SECANT TRIANGLE
    // -------------------------------------------------------------------------
    if (id === 'a1-linear') {
      drawAxesWithTicks(ctx, width, height, cx, cy, unit);

      const m = v1;
      const b = v2;
      const toPx = (x: number, y: number): [number, number] => [cx + x * unit, cy - y * unit];

      const [x1, y1] = toPx(-6, m * -6 + b);
      const [x2, y2] = toPx(6, m * 6 + b);
      glowStroke(ctx, '#F4C46C', 2.6, 14, () => {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      });

      const tx = -2.2 + u * 3.0;
      const ty = m * tx + b;
      const dx = 1.5;
      const dy = m * dx;
      const [pA0, pA1] = toPx(tx, ty);
      const [pB0, pB1] = toPx(tx + dx, ty);
      const [pC0, pC1] = toPx(tx + dx, ty + dy);

      ctx.fillStyle = 'rgba(70, 214, 232, 0.16)';
      ctx.beginPath();
      ctx.moveTo(pA0, pA1);
      ctx.lineTo(pB0, pB1);
      ctx.lineTo(pC0, pC1);
      ctx.closePath();
      ctx.fill();

      glowStroke(ctx, '#46D6E8', 2.1, 8, () => {
        ctx.moveTo(pA0, pA1);
        ctx.lineTo(pB0, pB1);
      });
      glowStroke(ctx, '#45E6A6', 2.1, 8, () => {
        ctx.moveTo(pB0, pB1);
        ctx.lineTo(pC0, pC1);
      });

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#46D6E8';
      ctx.fillText(`Δx = ${dx.toFixed(1)}`, (pA0 + pB0) * 0.5 - 18, pA1 + 14);
      ctx.fillStyle = '#45E6A6';
      ctx.fillText(`Δy = ${dy.toFixed(2)}`, pB0 + 8, (pB1 + pC1) * 0.5);

      const [ix, iy] = toPx(0, b);
      ctx.fillStyle = '#FF8563';
      ctx.beginPath();
      ctx.arc(ix, iy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // -------------------------------------------------------------------------
    // 3. A1-SYSTEMS: LINEAR SYSTEMS & GAUSSIAN ELIMINATION PENCIL
    // -------------------------------------------------------------------------
    if (id === 'a1-systems') {
      drawAxesWithTicks(ctx, width, height, cx, cy, unit);

      const m1 = v1;
      const b1 = -0.8;
      const m2 = v2;
      const b2 = 1.4;
      const xStar = (b2 - b1) / (m1 - m2);
      const yStar = m1 * xStar + b1;
      const toPx = (x: number, y: number): [number, number] => [cx + x * unit, cy - y * unit];

      const drawLine = (m: number, b: number, color: string, widthPx = 2.4, dashed = false) => {
        ctx.save();
        if (dashed) ctx.setLineDash([6, 4]);
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = dashed ? 6 : 12;
        ctx.lineWidth = widthPx;
        const [lx1, ly1] = toPx(-6, m * -6 + b);
        const [lx2, ly2] = toPx(6, m * 6 + b);
        ctx.beginPath();
        ctx.moveTo(lx1, ly1);
        ctx.lineTo(lx2, ly2);
        ctx.stroke();
        ctx.restore();
      };

      drawLine(m1, b1, '#F4C46C');
      drawLine(m2, b2, '#46D6E8');

      const mComb = (1 - u) * m1 + u * 0;
      const bComb = yStar - mComb * xStar;
      drawLine(mComb, bComb, '#45E6A6', 1.8, true);

      const [sx, sy] = toPx(xStar, yStar);
      const halo = ctx.createRadialGradient(sx, sy, 1, sx, sy, 20);
      halo.addColorStop(0, '#FFE29E');
      halo.addColorStop(0.4, '#45E6A6');
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sx, sy, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#45E6A6';
      ctx.fillText(`(${xStar.toFixed(2)}, ${yStar.toFixed(2)})`, sx + 12, sy - 10);
    }

    // -------------------------------------------------------------------------
    // 4. A1-EXPONENTIAL: EXPONENTIAL GROWTH & VELOCITY VECTOR
    // -------------------------------------------------------------------------
    if (id === 'a1-exponential') {
      const baseY = height * 0.78;
      const toPx = (x: number, y: number): [number, number] => [cx + x * unit, baseY - y * unit * 0.75];

      drawAxesWithTicks(ctx, width, height, cx, cy, unit, true, baseY);

      const a = v1;
      const b = v2;
      glowStroke(ctx, '#F4C46C', 2.7, 15, () => {
        for (let i = 0; i <= 140; i++) {
          const x = -3.8 + (i / 140) * 7.2;
          const y = a * Math.pow(b, x);
          const [px, py] = toPx(x, y);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      });

      for (let k = -2; k <= 2; k++) {
        const yk = a * Math.pow(b, k);
        const [bx, by] = toPx(k, yk);
        ctx.strokeStyle = 'rgba(70, 214, 232, 0.42)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx, baseY);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }

      const tx = -2.2 + u * 4.2;
      const ty = a * Math.pow(b, tx);
      const [px, py] = toPx(tx, ty);
      const glow = ctx.createRadialGradient(px, py, 1, px, py, 18);
      glow.addColorStop(0, '#FFE29E');
      glow.addColorStop(0.45, '#F4C46C');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // -------------------------------------------------------------------------
    // 5. G-TRIANGLES: RIGID MOTION CONGRUENCE (TRANSLATION + ROTATION)
    // -------------------------------------------------------------------------
    if (id === 'g-triangles') {
      const scaleT = v1 * unit * 1.35;
      const angRad = (v2 * Math.PI) / 180;
      const localPts: [number, number][] = [
        [0, 0],
        [1.8, 0],
        [1.3 * Math.cos(angRad), 1.3 * Math.sin(angRad)],
      ];

      const drawTri = (
        ox: number,
        oy: number,
        rot: number,
        color: string,
        labelPrefix: string
      ) => {
        const c = Math.cos(rot);
        const s = Math.sin(rot);
        const pts = localPts.map(([lx, ly]) => [
          ox + (lx * c - ly * s) * scaleT,
          oy - (lx * s + ly * c) * scaleT,
        ]);

        ctx.save();
        ctx.fillStyle = `${color}22`;
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 11;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        ctx.lineTo(pts[1][0], pts[1][1]);
        ctx.lineTo(pts[2][0], pts[2][1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = color;
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ['A', 'B', 'C'].forEach((ch, idx) => {
          ctx.fillText(`${ch}${labelPrefix}`, pts[idx][0] + 6, pts[idx][1] - 6);
        });
      };

      const targetX = cx + 45;
      const targetY = cy + 45;
      drawTri(targetX, targetY, 0.12, '#F4C46C', '');

      const startX = cx - 155;
      const startY = cy + 65;
      const curX = startX + (targetX - startX) * u;
      const curY = startY + (targetY - startY) * u;
      const curRot = -0.65 * (1 - u) + 0.12 * u;
      drawTri(curX, curY, curRot, '#46D6E8', '′');
    }

    // -------------------------------------------------------------------------
    // 6. G-RIGHT-TRIG: PYTHAGOREAN SLIDING-TILE VISUAL PROOF (a² + b² = c²)
    // -------------------------------------------------------------------------
    if (id === 'g-right-trig') {
      const a = v1;
      const b = v2;
      const c = Math.hypot(a, b);
      const total = a + b;
      const boxPx = Math.min(width * 0.44, height * 0.72);
      const sc = boxPx / total;
      const ox = (width < 520 ? cx : width * 0.34) - boxPx * 0.5;
      const oy = cy - boxPx * 0.5;

      ctx.fillStyle = 'rgba(244, 196, 108, 0.12)';
      ctx.strokeStyle = 'rgba(244, 196, 108, 0.42)';
      ctx.lineWidth = 2;
      ctx.strokeRect(ox, oy, boxPx, boxPx);
      ctx.fillRect(ox, oy, boxPx, boxPx);

      if (u > 0.72) {
        const alpha = ((u - 0.72) / 0.28) * 0.35;
        ctx.fillStyle = `rgba(70, 214, 232, ${alpha.toFixed(2)})`;
        ctx.fillRect(ox + b * sc, oy, a * sc, a * sc);
        ctx.fillStyle = `rgba(69, 230, 166, ${alpha.toFixed(2)})`;
        ctx.fillRect(ox, oy + a * sc, b * sc, b * sc);
      }

      const drawRightTri = (pts: [number, number][]) => {
        ctx.save();
        ctx.fillStyle = 'rgba(13, 16, 26, 0.92)';
        ctx.strokeStyle = '#46D6E8';
        ctx.shadowColor = '#46D6E8';
        ctx.shadowBlur = 8;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ox + pts[0][0] * sc, oy + pts[0][1] * sc);
        ctx.lineTo(ox + pts[1][0] * sc, oy + pts[1][1] * sc);
        ctx.lineTo(ox + pts[2][0] * sc, oy + pts[2][1] * sc);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };

      const lerpPts = (p0: [number, number][], p1: [number, number][]): [number, number][] =>
        p0.map((pt, i) => [pt[0] + (p1[i][0] - pt[0]) * u, pt[1] + (p1[i][1] - pt[1]) * u]);

      drawRightTri([
        [0, 0],
        [a, 0],
        [0, b],
      ]);
      drawRightTri(
        lerpPts(
          [
            [a + b, a],
            [a + b, a + b],
            [b, a + b],
          ],
          [
            [a, 0],
            [a, b],
            [0, b],
          ]
        )
      );
      drawRightTri(
        lerpPts(
          [
            [a, 0],
            [a + b, 0],
            [a + b, a],
          ],
          [
            [a, b],
            [a + b, b],
            [a + b, a + b],
          ]
        )
      );
      drawRightTri(
        lerpPts(
          [
            [0, b],
            [b, a + b],
            [0, a + b],
          ],
          [
            [a, b],
            [a + b, a + b],
            [a, a + b],
          ]
        )
      );

      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (u < 0.35) {
        ctx.fillStyle = '#FFE29E';
        ctx.fillText(`c² = ${(c * c).toFixed(1)}`, ox + boxPx * 0.5, oy + boxPx * 0.5);
      } else if (u > 0.65) {
        ctx.fillStyle = '#45E6A6';
        ctx.fillText(`b²=${(b * b).toFixed(1)}`, ox + (a + b * 0.5) * sc, oy + b * 0.5 * sc);
        ctx.fillStyle = '#FFE29E';
        ctx.fillText(`a²=${(a * a).toFixed(1)}`, ox + a * 0.5 * sc, oy + (b + a * 0.5) * sc);
      }

      if (width >= 520) {
        const rx = width * 0.72;
        const thetaDeg = ((Math.atan2(b, a) * 180) / Math.PI).toFixed(1);
        ctx.textAlign = 'left';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillStyle = '#F4C46C';
        ctx.fillText(`Hypotenuse c = ${c.toFixed(2)}`, rx - 70, cy - 45);
        ctx.fillStyle = '#46D6E8';
        ctx.fillText(`sin(${thetaDeg}°) = ${(b / c).toFixed(3)}`, rx - 70, cy - 15);
        ctx.fillStyle = '#45E6A6';
        ctx.fillText(`cos(${thetaDeg}°) = ${(a / c).toFixed(3)}`, rx - 70, cy + 15);
        ctx.fillStyle = '#FF8563';
        ctx.fillText(`tan(${thetaDeg}°) = ${(b / a).toFixed(3)}`, rx - 70, cy + 45);
      }
    }

    // -------------------------------------------------------------------------
    // 7. G-CIRCLES: INSCRIBED ANGLE INVARIANCE & THALES SEMICIRCLE LAB
    // -------------------------------------------------------------------------
    if (id === 'g-circles') {
      const cs = containerRef.current ? getComputedStyle(containerRef.current) : null;
      const readToken = (name: string, fallback: string) =>
        cs?.getPropertyValue(name).trim() || fallback;
      const vizFocus = readToken('--viz-focus', '#F4C46C');
      const vizGiven = readToken('--viz-given', '#46D6E8');
      const vizOk = readToken('--viz-ok', '#45E6A6');
      const vizStructure = readToken('--viz-structure', 'rgba(247, 244, 236, 0.35)');
      const ink1 = readToken('--ink-1', '#F7F4EC');
      const bgVoid = readToken('--bg-void', '#050508');

      const cCx = width * 0.5;
      const cCy = height * 0.465;
      const rPx = Math.min(width, height) * 0.34;
      const centralDeg = Math.max(40, Math.min(260, v1));
      const centralRad = (centralDeg * Math.PI) / 180;
      const a1 = -centralRad * 0.5;
      const a2 = centralRad * 0.5;
      const pOffsetDeg = clampCircleVertexOffset(centralDeg, v2);
      const pAng = Math.PI + (pOffsetDeg * Math.PI) / 180;
      const isThales = Math.abs(centralDeg - 180) < 0.5;

      const ax = cCx + rPx * Math.cos(a1);
      const ay = cCy + rPx * Math.sin(a1);
      const bx = cCx + rPx * Math.cos(a2);
      const by = cCy + rPx * Math.sin(a2);
      const px = cCx + rPx * Math.cos(pAng);
      const py = cCy + rPx * Math.sin(pAng);

      const geomLimit = Math.min(90, Math.max(12, Math.floor(180 - centralDeg * 0.5 - 10)));
      circleGeomRef.current = { cx: cCx, cy: cCy, r: rPx, px, py, geomLimit };

      // Faint structural crosshairs & base circle
      ctx.save();
      ctx.strokeStyle = vizStructure;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(cCx - rPx - 14, cCy);
      ctx.lineTo(cCx + rPx + 14, cCy);
      ctx.moveTo(cCx, cCy - rPx - 12);
      ctx.lineTo(cCx, cCy + rPx + 12);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cCx, cCy, rPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Central sector wedge & central arc 2θ in --viz-focus gold
      const rCentArc = Math.min(40, rPx * 0.29);
      ctx.save();
      ctx.fillStyle = vizFocus;
      ctx.globalAlpha = 0.11;
      ctx.beginPath();
      ctx.moveTo(cCx, cCy);
      ctx.arc(cCx, cCy, rPx, a1, a2);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.moveTo(cCx, cCy);
      ctx.arc(cCx, cCy, rCentArc, a1, a2);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = vizFocus;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cCx, cCy, rCentArc, a1, a2);
      ctx.stroke();
      ctx.restore();

      // Intercepted arc AB + radii OA, OB in --viz-focus gold
      glowStroke(ctx, vizFocus, 4.2, 14, () => {
        ctx.arc(cCx, cCy, rPx, a1, a2);
      });
      glowStroke(ctx, vizFocus, 2.2, 8, () => {
        ctx.moveTo(ax, ay);
        ctx.lineTo(cCx, cCy);
        ctx.lineTo(bx, by);
      });

      // 5–6 fading ghost vertex positions & chord fans showing invariance
      const ghostFracs = [-0.86, -0.52, -0.17, 0.17, 0.52, 0.86];
      ghostFracs.forEach((frac, idx) => {
        const gOffsetDeg = frac * geomLimit;
        if (Math.abs(gOffsetDeg - pOffsetDeg) < 8) return;
        const gAng = Math.PI + (gOffsetDeg * Math.PI) / 180;
        const gx = cCx + rPx * Math.cos(gAng);
        const gy = cCy + rPx * Math.sin(gAng);
        const pulse = stateRef.current.playing ? 0.5 + 0.5 * Math.sin(t * 2.0 - idx * 0.85) : 0.45;

        ctx.save();
        ctx.strokeStyle = vizGiven;
        ctx.globalAlpha = 0.11 + 0.1 * pulse;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(gx, gy);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.setLineDash([]);

        const gAngA = Math.atan2(ay - gy, ax - gx);
        const gAngB = Math.atan2(by - gy, bx - gx);
        const gDelta = Math.atan2(Math.sin(gAngB - gAngA), Math.cos(gAngB - gAngA));
        ctx.globalAlpha = 0.16 + 0.1 * pulse;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(gx, gy, 20, gAngA, gAngA + gDelta, gDelta < 0);
        ctx.stroke();

        ctx.fillStyle = vizGiven;
        ctx.globalAlpha = 0.38 + 0.32 * pulse;
        ctx.beginPath();
        ctx.arc(gx, gy, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Active inscribed angle chords PA, PB in --viz-given cyan
      glowStroke(ctx, vizGiven, 2.8, 12, () => {
        ctx.moveTo(ax, ay);
        ctx.lineTo(px, py);
        ctx.lineTo(bx, by);
      });

      // Inscribed angle arc & wedge at P in --viz-given cyan (or RightAngleMark 90° for Thales)
      const angPA = Math.atan2(ay - py, ax - px);
      const angPB = Math.atan2(by - py, bx - px);
      const inscrDelta = Math.atan2(Math.sin(angPB - angPA), Math.cos(angPB - angPA));
      const rInscrArc = isThales ? Math.min(46, rPx * 0.32) : Math.min(36, rPx * 0.27);

      ctx.save();
      ctx.fillStyle = vizGiven;
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.arc(px, py, rInscrArc, angPA, angPA + inscrDelta, inscrDelta < 0);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = vizGiven;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(px, py, rInscrArc, angPA, angPA + inscrDelta, inscrDelta < 0);
      ctx.stroke();
      ctx.restore();

      if (isThales) {
        const lenPA = Math.hypot(ax - px, ay - py) || 1;
        const lenPB = Math.hypot(bx - px, by - py) || 1;
        const u1x = (ax - px) / lenPA;
        const u1y = (ay - py) / lenPA;
        const u2x = (bx - px) / lenPB;
        const u2y = (by - py) / lenPB;
        const sq = 14;
        const m1x = px + sq * u1x;
        const m1y = py + sq * u1y;
        const m2x = px + sq * (u1x + u2x);
        const m2y = py + sq * (u1y + u2y);
        const m3x = px + sq * u2x;
        const m3y = py + sq * u2y;

        ctx.save();
        ctx.fillStyle = vizOk;
        ctx.globalAlpha = 0.24;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(m1x, m1y);
        ctx.lineTo(m2x, m2y);
        ctx.lineTo(m3x, m3y);
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.strokeStyle = vizOk;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(m1x, m1y);
        ctx.lineTo(m2x, m2y);
        ctx.lineTo(m3x, m3y);
        ctx.stroke();

        const bxSum = u1x + u2x;
        const bySum = u1y + u2y;
        const bLen = Math.hypot(bxSum, bySum) || 1;
        const labelR = Math.min(31, rInscrArc - 13);
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = vizOk;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('90°', px + (bxSum / bLen) * labelR, py + (bySum / bLen) * labelR);
        ctx.restore();
      }

      // Explicit × ½ relationship indicator between central arc and inscribed arc
      const centMidX = cCx + rCentArc * 0.9;
      const centMidY = cCy;
      const inscrMidAng = angPA + inscrDelta * 0.5;
      const inscrMidX = px + rInscrArc * Math.cos(inscrMidAng);
      const inscrMidY = py + rInscrArc * Math.sin(inscrMidAng);
      const midBridgeX = (centMidX + inscrMidX) * 0.5;
      const midBridgeY = (centMidY + inscrMidY) * 0.5;
      const ctrlY = midBridgeY + (py <= cCy ? -22 : 22);
      const badgeX = 0.25 * centMidX + 0.5 * midBridgeX + 0.25 * inscrMidX;
      const badgeY = 0.25 * centMidY + 0.5 * ctrlY + 0.25 * inscrMidY;

      ctx.save();
      ctx.strokeStyle = vizFocus;
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(centMidX, centMidY);
      ctx.quadraticCurveTo(midBridgeX, ctrlY, inscrMidX, inscrMidY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      drawCirclePillBadge(ctx, '× ½', badgeX - 22, badgeY - 13, vizFocus, vizFocus);

      // Luminous vertex ring halo on P + vertex dots O, A, B
      const haloPulse = stateRef.current.playing ? Math.sin(t * 3.2) * 2.2 : 0;
      ctx.save();
      ctx.fillStyle = vizGiven;
      ctx.globalAlpha = 0.18;
      ctx.beginPath();
      ctx.arc(px, py, 17 + haloPulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = vizGiven;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(px, py, 12.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.globalAlpha = 1;
      ctx.fillStyle = vizGiven;
      ctx.strokeStyle = bgVoid;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(px, py, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      for (const [vx, vy, vr] of [
        [ax, ay, 5],
        [bx, by, 5],
        [cCx, cCy, 4.5],
      ] as [number, number, number][]) {
        ctx.fillStyle = vizFocus;
        ctx.strokeStyle = bgVoid;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(vx, vy, vr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Radial point labels outside geometry (P offset tangentially away from leader & halo ring)
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = vizFocus;
      ctx.fillText('A', cCx + (rPx + 15) * Math.cos(a1), cCy + (rPx + 15) * Math.sin(a1));
      ctx.fillText('B', cCx + (rPx + 15) * Math.cos(a2), cCy + (rPx + 15) * Math.sin(a2));
      ctx.fillStyle = ink1;
      ctx.fillText('O', cCx - 14, cCy + 14);
      ctx.fillStyle = vizGiven;
      const pLabelAng = pAng + (pOffsetDeg >= 0 ? -0.17 : 0.17);
      ctx.fillText('P', cCx + (rPx + 22) * Math.cos(pLabelAng), cCy + (rPx + 22) * Math.sin(pLabelAng));
      ctx.restore();

      // External pill badges Central 2θ & Inscribed θ positioned OUTSIDE chords/radii
      const inscrLabel = `Inscribed θ = ${(centralDeg * 0.5).toFixed(1)}°`;
      const centralLabel = `Central 2θ = ${centralDeg.toFixed(0)}°`;

      ctx.save();
      ctx.font = '600 11.5px "JetBrains Mono", monospace';
      const inscrW = Math.ceil(ctx.measureText(inscrLabel).width + 18);
      const centralW = Math.ceil(ctx.measureText(centralLabel).width + 18);
      ctx.restore();

      const sideMargin = cCx - rPx;
      const pOuterX = px + 13 * Math.cos(pAng);
      const pOuterY = py + 13 * Math.sin(pAng);
      const centSectorX = cCx + rCentArc * 0.95;
      const centSectorY = cCy;

      if (sideMargin >= Math.max(inscrW, centralW) + 22) {
        const inscrX = 12;
        const inscrY = Math.max(14, Math.min(height - 86, py - 13));
        const inscrBox = drawCirclePillBadge(ctx, inscrLabel, inscrX, inscrY, vizGiven, vizGiven);

        const centralX = width - centralW - 12;
        const centralY = Math.max(14, Math.min(height - 86, cCy - 13));
        const centralBox = drawCirclePillBadge(
          ctx,
          centralLabel,
          centralX,
          centralY,
          vizFocus,
          vizFocus
        );

        const gutterL = cCx - rPx - 10;
        const gutterR = cCx + rPx + 10;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.4;

        ctx.strokeStyle = vizGiven;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(inscrBox.x + inscrBox.w, inscrBox.y + inscrBox.h * 0.5);
        ctx.lineTo(gutterL, inscrBox.y + inscrBox.h * 0.5);
        ctx.lineTo(pOuterX, pOuterY);
        ctx.stroke();

        ctx.strokeStyle = vizFocus;
        ctx.beginPath();
        ctx.moveTo(centralBox.x, centralBox.y + centralBox.h * 0.5);
        ctx.lineTo(gutterR, cCy);
        ctx.lineTo(centSectorX, centSectorY);
        ctx.stroke();
        ctx.restore();
      } else {
        const inscrBox = drawCirclePillBadge(ctx, inscrLabel, 10, 8, vizGiven, vizGiven);
        const centralBox = drawCirclePillBadge(
          ctx,
          centralLabel,
          Math.max(inscrBox.x + inscrBox.w + 8, width - centralW - 10),
          8,
          vizFocus,
          vizFocus
        );

        const gutterL = Math.max(10, cCx - rPx - 10);
        const gutterR = Math.min(width - 10, cCx + rPx + 10);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.4;

        ctx.strokeStyle = vizGiven;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(inscrBox.x + inscrBox.w * 0.5, inscrBox.y + inscrBox.h);
        ctx.lineTo(gutterL, pOuterY);
        ctx.lineTo(pOuterX, pOuterY);
        ctx.stroke();

        ctx.strokeStyle = vizFocus;
        ctx.beginPath();
        ctx.moveTo(centralBox.x + centralBox.w * 0.5, centralBox.y + centralBox.h);
        ctx.lineTo(gutterR, cCy);
        ctx.lineTo(centSectorX, centSectorY);
        ctx.stroke();
        ctx.restore();
      }
    }

    // -------------------------------------------------------------------------
    // 8. A2-COMPLEX: COMPLEX ARGAND PLANE & EULER PHASE ROTATION
    // -------------------------------------------------------------------------
    if (id === 'a2-complex') {
      drawAxesWithTicks(ctx, width, height, cx, cy, unit);

      const h = v1;
      const delta = v2;
      const toPx = (re: number, im: number): [number, number] => [cx + re * unit, cy - im * unit];

      ctx.strokeStyle = 'rgba(69, 230, 166, 0.24)';
      ctx.beginPath();
      ctx.arc(cx, cy, unit * 2, 0, Math.PI * 2);
      ctx.stroke();

      const [ex, ey] = toPx(2 * Math.cos(t * 1.4), 2 * Math.sin(t * 1.4));
      glowStroke(ctx, '#46D6E8', 2.1, 10, () => {
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
      });

      const rootOffset = Math.sqrt(Math.abs(delta)) * 0.5;
      const r1: [number, number] = delta >= 0 ? [h + rootOffset, 0] : [h, rootOffset];
      const r2: [number, number] = delta >= 0 ? [h - rootOffset, 0] : [h, -rootOffset];

      for (const [re, im] of [r1, r2]) {
        const [rx, ry] = toPx(re, im);
        const col = delta >= 0 ? '#F4C46C' : '#FF8563';
        glowStroke(ctx, col, 2.2, 10, () => {
          ctx.moveTo(cx, cy);
          ctx.lineTo(rx, ry);
        });

        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(rx, ry, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // -------------------------------------------------------------------------
    // 9. A2-POLYNOMIALS: ROOT MULTIPLICITY & INFLECTION MORPH
    // -------------------------------------------------------------------------
    if (id === 'a2-polynomials') {
      drawAxesWithTicks(ctx, width, height, cx, cy, unit);

      const r1 = -2.0;
      const r2 = v1;
      const mult = Math.round(v2);
      const evalP = (x: number) => 0.28 * (x - r1) * Math.pow(x - r2, mult);
      const toPx = (x: number, y: number): [number, number] => [cx + x * unit, cy - y * unit];

      glowStroke(ctx, '#45E6A6', 2.8, 15, () => {
        for (let i = 0; i <= 180; i++) {
          const x = -3.6 + (i / 180) * 7.2;
          const y = evalP(x);
          const [px, py] = toPx(x, Math.max(-6, Math.min(6, y)));
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      });

      const sxVal = -2.4 + u * 4.6;
      const syVal = evalP(sxVal);
      const [spx, spy] = toPx(sxVal, syVal);
      ctx.fillStyle = '#FFE29E';
      ctx.beginPath();
      ctx.arc(spx, spy, 6, 0, Math.PI * 2);
      ctx.fill();

      for (const [r, label] of [
        [r1, 'r₁ (m=1 cross)'],
        [r2, `r₂ (m=${mult})`],
      ] as [number, string][]) {
        const [rx, ry] = toPx(r, 0);
        ctx.fillStyle = '#46D6E8';
        ctx.beginPath();
        ctx.arc(rx, ry, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(label, rx - 24, ry + 18);
      }
    }

    // -------------------------------------------------------------------------
    // 10. A2-RATIONAL: POLES, ASYMPTOTES & LIMIT TRACERS
    // -------------------------------------------------------------------------
    if (id === 'a2-rational') {
      const p = v1;
      const c = v2;
      const toPx = (x: number, y: number): [number, number] => [cx + x * unit, cy - y * unit];

      drawAxesWithTicks(ctx, width, height, cx, cy, unit);

      const [pxAsym] = toPx(p, 0);
      const [, pyAsym] = toPx(0, c);
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#FF8563';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pxAsym, 0);
      ctx.lineTo(pxAsym, height);
      ctx.stroke();

      ctx.strokeStyle = '#46D6E8';
      ctx.beginPath();
      ctx.moveTo(0, pyAsym);
      ctx.lineTo(width, pyAsym);
      ctx.stroke();
      ctx.setLineDash([]);

      const drawBranch = (xStart: number, xEnd: number) => {
        glowStroke(ctx, '#45E6A6', 2.6, 13, () => {
          for (let i = 0; i <= 90; i++) {
            const x = xStart + (i / 90) * (xEnd - xStart);
            const y = 1 / (x - p) + c;
            const [sx, sy] = toPx(x, Math.max(-8, Math.min(8, y)));
            if (i === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
        });
      };
      drawBranch(p - 5, p - 0.18);
      drawBranch(p + 0.18, p + 5);

      const dist = 2.6 - u * 2.35;
      for (const sgn of [-1, 1]) {
        const lx = p + sgn * dist;
        const ly = 1 / (lx - p) + c;
        const [tx, ty] = toPx(lx, ly);
        ctx.fillStyle = '#F4C46C';
        ctx.beginPath();
        ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // -------------------------------------------------------------------------
    // 11. PC-VECTORS: 2x2 MATRIX LINEAR TRANSFORMATION & DETERMINANT AREA
    // -------------------------------------------------------------------------
    if (id === 'pc-vectors') {
      const m00 = 1.1;
      const m01 = v1 * u;
      const m10 = 0.25 * u;
      const m11 = 1 + (v2 - 1) * u;

      const toPx = (x: number, y: number): [number, number] => [
        cx + (m00 * x + m01 * y) * unit,
        cy - (m10 * x + m11 * y) * unit,
      ];

      ctx.strokeStyle = 'rgba(255, 133, 99, 0.2)';
      ctx.lineWidth = 1;
      for (let g = -4; g <= 4; g++) {
        const [x1, y1] = toPx(g, -4);
        const [x2, y2] = toPx(g, 4);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        const [hx1, hy1] = toPx(-4, g);
        const [hx2, hy2] = toPx(4, g);
        ctx.beginPath();
        ctx.moveTo(hx1, hy1);
        ctx.lineTo(hx2, hy2);
        ctx.stroke();
      }

      const [o0, o1] = toPx(0, 0);
      const [i0, i1] = toPx(1, 0);
      const [j0, j1] = toPx(0, 1);
      const [ij0, ij1] = toPx(1, 1);

      ctx.fillStyle = 'rgba(69, 230, 166, 0.24)';
      ctx.beginPath();
      ctx.moveTo(o0, o1);
      ctx.lineTo(i0, i1);
      ctx.lineTo(ij0, ij1);
      ctx.lineTo(j0, j1);
      ctx.closePath();
      ctx.fill();

      glowStroke(ctx, '#46D6E8', 3, 10, () => {
        ctx.moveTo(o0, o1);
        ctx.lineTo(i0, i1);
      });

      glowStroke(ctx, '#F4C46C', 3, 10, () => {
        ctx.moveTo(o0, o1);
        ctx.lineTo(j0, j1);
      });
    }

    // -------------------------------------------------------------------------
    // 12. PC-SERIES: INFINITE GEOMETRIC SERIES & SQUARE SUBDIVISION
    // -------------------------------------------------------------------------
    if (id === 'pc-series') {
      const r = v1;
      const a1 = v2;
      const limit = a1 / (1 - r);
      const activeTerms = 2 + Math.floor(u * 10);

      const leftX = 36;
      const plotW = width * 0.5 - 56;
      const baseY = height - 42;
      const maxH = height - 84;

      const limitY = baseY - Math.min(1, limit / 6) * maxH;
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#45E6A6';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(leftX, limitY);
      ctx.lineTo(leftX + plotW, limitY);
      ctx.stroke();
      ctx.setLineDash([]);

      let sum = 0;
      const barW = Math.max(10, plotW / 12 - 4);
      for (let n = 1; n <= 11; n++) {
        sum += a1 * Math.pow(r, n - 1);
        const bh = Math.min(1, sum / 6) * maxH;
        const bx = leftX + (n - 1) * (barW + 4);
        const by = baseY - bh;
        ctx.fillStyle = n <= activeTerms ? '#FF8563' : 'rgba(255, 133, 99, 0.22)';
        ctx.fillRect(bx, by, barW, bh);
      }

      const sqSize = Math.min(width * 0.36, height * 0.68);
      const sqX = width * 0.56;
      const sqY = cy - sqSize * 0.5;
      ctx.strokeStyle = 'rgba(244, 196, 108, 0.38)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(sqX, sqY, sqSize, sqSize);

      let rx = sqX;
      let ry = sqY;
      let rw = sqSize;
      let rh = sqSize;
      const colors = ['#FF8563', '#F4C46C', '#45E6A6', '#46D6E8'];
      for (let k = 0; k < Math.min(activeTerms, 8); k++) {
        ctx.fillStyle = `${colors[k % 4]}40`;
        ctx.strokeStyle = colors[k % 4];
        ctx.lineWidth = 1.4;
        if (k % 2 === 0) {
          const halfW = rw * 0.5;
          ctx.fillRect(rx, ry, halfW, rh);
          ctx.strokeRect(rx, ry, halfW, rh);
          if (halfW > 26) {
            ctx.fillStyle = '#F7F4EC';
            ctx.font = '10px "JetBrains Mono", monospace';
            ctx.fillText(`1/${Math.pow(2, k + 1)}`, rx + 6, ry + 16);
          }
          rx += halfW;
          rw = halfW;
        } else {
          const halfH = rh * 0.5;
          ctx.fillRect(rx, ry, rw, halfH);
          ctx.strokeRect(rx, ry, rw, halfH);
          if (halfH > 22) {
            ctx.fillStyle = '#F7F4EC';
            ctx.font = '10px "JetBrains Mono", monospace';
            ctx.fillText(`1/${Math.pow(2, k + 1)}`, rx + 6, ry + 14);
          }
          ry += halfH;
          rh = halfH;
        }
      }
    }

    // -------------------------------------------------------------------------
    // 13. A1-INEQUALITIES: FEASIBLE HALF-PLANE POLYGON & LIVE TEST PROBE
    // -------------------------------------------------------------------------
    if (id === 'a1-inequalities') {
      const toPx = (x: number, y: number): [number, number] => [cx + x * unit, cy - y * unit];
      drawAxesWithTicks(ctx, width, height, cx, cy, unit);

      const m1 = v1;
      const b1 = -0.8;
      const m2 = -0.45;
      const b2 = v2;

      const xInter = (b2 - b1) / (m1 - m2 || 0.01);
      const yInter = m1 * xInter + b1;
      ctx.fillStyle = 'rgba(69, 230, 166, 0.16)';
      ctx.beginPath();
      const [ix, iy] = toPx(xInter, yInter);
      const leftX = -6.5;
      const [lx1, ly1] = toPx(leftX, m1 * leftX + b1);
      const [lx2, ly2] = toPx(leftX, m2 * leftX + b2);
      ctx.moveTo(ix, iy);
      ctx.lineTo(lx1, ly1);
      ctx.lineTo(lx2, ly2);
      ctx.closePath();
      ctx.fill();

      const [a1x, a1y] = toPx(-6, m1 * -6 + b1);
      const [a2x, a2y] = toPx(6, m1 * 6 + b1);
      glowStroke(ctx, '#F4C46C', 2.4, 11, () => {
        ctx.moveTo(a1x, a1y);
        ctx.lineTo(a2x, a2y);
      });

      ctx.setLineDash([7, 5]);
      ctx.strokeStyle = '#46D6E8';
      ctx.lineWidth = 2.2;
      const [b1x, b1y] = toPx(-6, m2 * -6 + b2);
      const [b2x, b2y] = toPx(6, m2 * 6 + b2);
      ctx.beginPath();
      ctx.moveTo(b1x, b1y);
      ctx.lineTo(b2x, b2y);
      ctx.stroke();
      ctx.setLineDash([]);

      const pxMath = -1.2 + 2.4 * Math.cos(t * 0.9);
      const pyMath = 0.3 + 1.8 * Math.sin(t * 1.15);
      const valid = pyMath >= m1 * pxMath + b1 && pyMath < m2 * pxMath + b2;
      const [psx, psy] = toPx(pxMath, pyMath);
      const pCol = valid ? '#45E6A6' : '#FF8563';

      const halo = ctx.createRadialGradient(psx, psy, 2, psx, psy, 20);
      halo.addColorStop(0, pCol);
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(psx, psy, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F7F4EC';
      ctx.beginPath();
      ctx.arc(psx, psy, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = pCol;
      ctx.fillText(
        `Probe (${pxMath.toFixed(1)}, ${pyMath.toFixed(1)}) · ${valid ? 'FEASIBLE ✓' : 'OUTSIDE ✕'}`,
        psx + 12,
        psy - 8
      );
    }

    // -------------------------------------------------------------------------
    // 14. G-TRANSFORMATIONS: RIGID ROTATION, REFLECTION & DILATION TRAIL
    // -------------------------------------------------------------------------
    if (id === 'g-transformations') {
      const toPx = (x: number, y: number): [number, number] => [cx + x * unit, cy - y * unit];
      drawAxesWithTicks(ctx, width, height, cx, cy, unit);

      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(244, 196, 108, 0.48)';
      ctx.beginPath();
      const [m1x, m1y] = toPx(-4, -4);
      const [m2x, m2y] = toPx(4, 4);
      ctx.moveTo(m1x, m1y);
      ctx.lineTo(m2x, m2y);
      ctx.stroke();
      ctx.setLineDash([]);

      const shape: [number, number][] = [
        [0.8, 0.4],
        [2.3, 0.5],
        [1.6, 1.8],
        [0.6, 1.2],
      ];

      const drawPoly = (pts: [number, number][], stroke: string, fill: string, lw = 2, glow = false) => {
        ctx.save();
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        if (glow) {
          ctx.shadowColor = stroke;
          ctx.shadowBlur = 11;
        }
        ctx.lineWidth = lw;
        ctx.beginPath();
        pts.forEach(([x, y], idx) => {
          const [sx, sy] = toPx(x, y);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };

      drawPoly(shape, '#F4C46C', 'rgba(244, 196, 108, 0.14)', 2.2, true);

      const reflected = shape.map(([x, y]): [number, number] => [y, x]);
      drawPoly(reflected, 'rgba(69, 230, 166, 0.72)', 'rgba(69, 230, 166, 0.1)', 1.5);

      const maxAng = (v1 * Math.PI) / 180;
      for (let g = 1; g <= 5; g++) {
        const frac = (g / 5) * u;
        const ang = maxAng * frac;
        const kCur = 1 + (v2 - 1) * frac;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        const transformed = shape.map(([x, y]): [number, number] => [
          kCur * (x * c - y * s),
          kCur * (x * s + y * c),
        ]);
        drawPoly(
          transformed,
          g === 5 ? '#46D6E8' : `rgba(70, 214, 232, ${(0.08 + g * 0.08).toFixed(2)})`,
          g === 5 ? 'rgba(70, 214, 232, 0.22)' : 'transparent',
          g === 5 ? 2.4 : 1.1,
          g === 5
        );
      }
    }

    // -------------------------------------------------------------------------
    // 15. G-COORDINATE: DISTANCE NORM, MIDPOINT & PERPENDICULAR BISECTOR
    // -------------------------------------------------------------------------
    if (id === 'g-coordinate') {
      const toPx = (x: number, y: number): [number, number] => [cx + x * unit, cy - y * unit];
      drawAxesWithTicks(ctx, width, height, cx, cy, unit);

      const ax = v2;
      const ay = -0.9;
      const bx = v1 * Math.cos(t * 0.75);
      const by = v1 * Math.sin(t * 0.75);
      const mx = (ax + bx) * 0.5;
      const my = (ay + by) * 0.5;
      const dx = bx - ax;
      const dy = by - ay;
      const dist = Math.hypot(dx, dy);

      const [sax, say] = toPx(ax, ay);
      const [sbx, sby] = toPx(bx, by);
      const [scx, scy] = toPx(bx, ay);
      const [smx, smy] = toPx(mx, my);

      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#F4C46C';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sax, say);
      ctx.lineTo(scx, scy);
      ctx.lineTo(sbx, sby);
      ctx.stroke();
      ctx.setLineDash([]);

      const len = Math.max(0.01, dist);
      const nx = -dy / len;
      const ny = dx / len;
      const [p1x, p1y] = toPx(mx - nx * 4, my - ny * 4);
      const [p2x, p2y] = toPx(mx + nx * 4, my + ny * 4);
      ctx.strokeStyle = 'rgba(69, 230, 166, 0.58)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.stroke();

      glowStroke(ctx, '#46D6E8', 2.6, 12, () => {
        ctx.moveTo(sax, say);
        ctx.lineTo(sbx, sby);
      });

      for (const [px, py, col, lbl] of [
        [sax, say, '#F4C46C', `A(${ax.toFixed(1)}, ${ay.toFixed(1)})`],
        [sbx, sby, '#46D6E8', `B(${bx.toFixed(1)}, ${by.toFixed(1)})`],
        [smx, smy, '#45E6A6', `M(${mx.toFixed(1)}, ${my.toFixed(1)})`],
      ] as [number, number, string, string][]) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(lbl, px + 8, py - 8);
      }
    }

    // -------------------------------------------------------------------------
    // 16. A2-PROBABILITY: NORMAL BELL CURVE, EMPIRICAL BANDS & GALTON BINS
    // -------------------------------------------------------------------------
    if (id === 'a2-probability') {
      const mu = v1;
      const sigma = v2;
      const baseY = height - 52;
      const maxH = height - 108;
      const xScale = width * 0.11;
      const toPx = (x: number, pdf: number): [number, number] => [
        cx + x * xScale,
        baseY - Math.min(1, pdf / 0.78) * maxH,
      ];
      const gauss = (x: number) =>
        (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * ((x - mu) / sigma) ** 2);

      const zSweep = 0.6 + u * 2.4;
      const fillBand = (zMax: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        const xLeft = mu - zMax * sigma;
        const xRight = mu + zMax * sigma;
        const [slx] = toPx(xLeft, 0);
        ctx.moveTo(slx, baseY);
        for (let i = 0; i <= 70; i++) {
          const x = xLeft + (i / 70) * (xRight - xLeft);
          const [sx, sy] = toPx(x, gauss(x));
          ctx.lineTo(sx, sy);
        }
        const [srx] = toPx(xRight, 0);
        ctx.lineTo(srx, baseY);
        ctx.closePath();
        ctx.fill();
      };

      fillBand(Math.min(zSweep, 3), 'rgba(70, 214, 232, 0.14)');
      fillBand(Math.min(zSweep, 2), 'rgba(69, 230, 166, 0.18)');
      fillBand(Math.min(zSweep, 1), 'rgba(244, 196, 108, 0.24)');

      for (let b = -14; b <= 14; b++) {
        const bxMath = b * 0.32;
        const jitter = 0.88 + 0.16 * Math.sin(t * 2.4 + b * 1.7);
        const pdfVal = gauss(bxMath) * jitter;
        const [sx, sy] = toPx(bxMath, pdfVal);
        ctx.fillStyle = 'rgba(69, 230, 166, 0.26)';
        ctx.fillRect(sx - 5, sy, 10, baseY - sy);
      }

      glowStroke(ctx, '#45E6A6', 2.8, 14, () => {
        for (let i = 0; i <= 160; i++) {
          const x = -4.5 + (i / 160) * 9.0;
          const [sx, sy] = toPx(x, gauss(x));
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
      });

      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#FFE29E';
      ctx.textAlign = 'center';
      ctx.fillText(`±1σ: 68.3% · ±2σ: 95.4% · ±3σ: 99.7%`, cx, 24);
    }

    // -------------------------------------------------------------------------
    // 17. PC-POLAR: POLAR RADAR ARM & MULTI-PASS BLOOM ROSE CURVES
    // -------------------------------------------------------------------------
    if (id === 'pc-polar') {
      const n = Math.round(v1);
      const amp = v2;
      const rUnit = Math.min(width, height) * 0.145;

      ctx.strokeStyle = 'rgba(244, 196, 108, 0.11)';
      ctx.lineWidth = 1;
      for (let k = 1; k <= 3; k++) {
        ctx.beginPath();
        ctx.arc(cx, cy, k * rUnit, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let s = 0; s < 12; s++) {
        const ang = (s / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * rUnit * 3.1, cy - Math.sin(ang) * rUnit * 3.1);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(255, 133, 99, 0.22)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i <= 360; i++) {
        const th = (i / 360) * Math.PI * 2;
        const r = amp * Math.cos(n * th) * rUnit;
        const px = cx + r * Math.cos(th);
        const py = cy - r * Math.sin(th);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const sweepMax = (t * 0.85) % (Math.PI * 2);
      const steps = Math.max(12, Math.floor((sweepMax / (Math.PI * 2)) * 320));
      let tipX = cx;
      let tipY = cy;
      glowStroke(ctx, '#FF8563', 2.5, 14, () => {
        for (let i = 0; i <= steps; i++) {
          const th = (i / steps) * sweepMax;
          const r = amp * Math.cos(n * th) * rUnit;
          const px = cx + r * Math.cos(th);
          const py = cy - r * Math.sin(th);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
          tipX = px;
          tipY = py;
        }
      });

      glowStroke(ctx, '#F4C46C', 1.8, 8, () => {
        ctx.moveTo(cx, cy);
        ctx.lineTo(tipX, tipY);
      });

      const glow = ctx.createRadialGradient(tipX, tipY, 1, tipX, tipY, 18);
      glow.addColorStop(0, '#FFE29E');
      glow.addColorStop(0.45, '#FF8563');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // -------------------------------------------------------------------------
    // 18. PC-CONICS: ELLIPSE FOCI STRING (d1 + d2 = 2a) <-> HYPERBOLA
    // -------------------------------------------------------------------------
    if (id === 'pc-conics') {
      const e = v1;
      const a = v2;
      const cFocus = a * e;
      const toPx = (x: number, y: number): [number, number] => [cx + x * unit, cy - y * unit];

      drawAxesWithTicks(ctx, width, height, cx, cy, unit);

      const [f1x, f1y] = toPx(-cFocus, 0);
      const [f2x, f2y] = toPx(cFocus, 0);

      if (e < 0.98) {
        const b = a * Math.sqrt(Math.max(0.04, 1 - e * e));
        glowStroke(ctx, '#FF8563', 2.6, 14, () => {
          ctx.ellipse(cx, cy, a * unit, b * unit, 0, 0, Math.PI * 2);
        });

        const px = a * Math.cos(t * 1.05);
        const py = b * Math.sin(t * 1.05);
        const [spx, spy] = toPx(px, py);

        glowStroke(ctx, '#46D6E8', 2, 8, () => {
          ctx.moveTo(f1x, f1y);
          ctx.lineTo(spx, spy);
        });
        glowStroke(ctx, '#F4C46C', 2, 8, () => {
          ctx.moveTo(f2x, f2y);
          ctx.lineTo(spx, spy);
        });

        ctx.fillStyle = '#FFE29E';
        ctx.beginPath();
        ctx.arc(spx, spy, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const b = a * Math.sqrt(Math.max(0.08, e * e - 1));
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = 'rgba(70, 214, 232, 0.45)';
        ctx.lineWidth = 1.4;
        for (const sgn of [-1, 1]) {
          const [ax1, ay1] = toPx(-5, sgn * (b / a) * -5);
          const [ax2, ay2] = toPx(5, sgn * (b / a) * 5);
          ctx.beginPath();
          ctx.moveTo(ax1, ay1);
          ctx.lineTo(ax2, ay2);
          ctx.stroke();
        }
        ctx.setLineDash([]);

        for (const branch of [-1, 1]) {
          glowStroke(ctx, '#FF8563', 2.6, 14, () => {
            for (let i = 0; i <= 80; i++) {
              const tau = -1.6 + (i / 80) * 3.2;
              const x = branch * a * Math.cosh(tau);
              const y = b * Math.sinh(tau);
              const [sx, sy] = toPx(x, y);
              if (i === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            }
          });
        }
      }

      for (const [fx, fy, lbl] of [
        [f1x, f1y, 'F₁'],
        [f2x, f2y, 'F₂'],
      ] as [number, number, string][]) {
        ctx.fillStyle = '#45E6A6';
        ctx.beginPath();
        ctx.arc(fx, fy, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(lbl, fx - 5, fy + 16);
      }
    }

    // -------------------------------------------------------------------------
    // 19. PC-LIMITS: SECANT -> INSTANTANEOUS TANGENT DERIVATIVE (h -> 0)
    // -------------------------------------------------------------------------
    if (id === 'pc-limits') {
      const x0 = v1;
      const a = v2;
      const fn = (x: number) => a * x * x - 1.2;
      const dfn = (x: number) => 2 * a * x;
      const toPx = (x: number, y: number): [number, number] => [cx + x * unit, cy - y * unit];

      drawAxesWithTicks(ctx, width, height, cx, cy, unit);

      glowStroke(ctx, '#46D6E8', 2.6, 14, () => {
        for (let i = 0; i <= 140; i++) {
          const x = -3.8 + (i / 140) * 7.6;
          const [sx, sy] = toPx(x, fn(x));
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
      });

      const y0 = fn(x0);
      const mTan = dfn(x0);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(69, 230, 166, 0.58)';
      ctx.lineWidth = 1.6;
      const [t1x, t1y] = toPx(x0 - 3, y0 - 3 * mTan);
      const [t2x, t2y] = toPx(x0 + 3, y0 + 3 * mTan);
      ctx.beginPath();
      ctx.moveTo(t1x, t1y);
      ctx.lineTo(t2x, t2y);
      ctx.stroke();
      ctx.setLineDash([]);

      const hStep = 0.04 + (1 - u) * 2.15;
      const x1 = x0 + hStep;
      const y1 = fn(x1);
      const mSec = (y1 - y0) / hStep;

      const [s1x, s1y] = toPx(x0 - 2.6, y0 - 2.6 * mSec);
      const [s2x, s2y] = toPx(x0 + 3.2, y0 + 3.2 * mSec);
      glowStroke(ctx, '#FF8563', 2.4, 12, () => {
        ctx.moveTo(s1x, s1y);
        ctx.lineTo(s2x, s2y);
      });

      const [p0x, p0y] = toPx(x0, y0);
      const [p1x, p1y] = toPx(x1, y1);
      ctx.fillStyle = '#45E6A6';
      ctx.beginPath();
      ctx.arc(p0x, p0y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F4C46C';
      ctx.beginPath();
      ctx.arc(p1x, p1y, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#FFE29E';
      ctx.fillText(`h = ${hStep.toFixed(2)} · Secant m = ${mSec.toFixed(2)} → f′(${x0.toFixed(1)}) = ${mTan.toFixed(2)}`, 16, 24);
    }

    ctx.restore();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(240, container.clientWidth || Math.round(rect.width));
      const height = Math.max(200, container.clientHeight || Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      sizeRef.current = { width, height, dpr };
      drawFrame(false);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, [drawFrame]);

  useEffect(() => {
    drawFrame(false);
  }, [topicId, p1, p2, drawFrame]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (visibleRef.current && !document.hidden && stateRef.current.playing) {
        drawFrame(true);
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [drawFrame]);

  const formulaTex = (() => {
    switch (topicId) {
      case 'a1-expressions':
        return `(x + ${p1})(x + ${p2}) = x^2 + ${(p1 + p2).toFixed(1)}x + ${(p1 * p2).toFixed(1)}`;
      case 'a1-linear':
        return `y = ${p1.toFixed(2)}x ${p2 >= 0 ? '+' : '-'} ${Math.abs(p2).toFixed(2)}`;
      case 'a1-systems':
        return `L_1: y = ${p1.toFixed(1)}x - 0.8, \\quad L_2: y = ${p2.toFixed(1)}x + 1.4`;
      case 'a1-exponential':
        return `f(x) = ${p1.toFixed(1)} \\cdot (${p2.toFixed(2)})^x`;
      case 'g-triangles':
        return `\\triangle ABC \\cong \\triangle A'B'C' \\quad (\\text{SAS}: \\gamma = ${p2.toFixed(0)}^\\circ)`;
      case 'g-right-trig':
        return `${p1.toFixed(2)}^2 + ${p2.toFixed(2)}^2 = ${(p1 * p1 + p2 * p2).toFixed(2)} = c^2`;
      case 'g-circles':
        return `\\theta_{\\text{inscribed}} = \\tfrac{1}{2}(${p1.toFixed(0)}^\\circ) = ${(p1 * 0.5).toFixed(1)}^\\circ`;
      case 'a2-complex':
        return `\\Delta = ${p2.toFixed(2)} \\implies r_{1,2} = ${p1.toFixed(1)} \\pm ${(Math.sqrt(Math.abs(p2)) * 0.5).toFixed(2)}${p2 < 0 ? 'i' : ''}`;
      case 'a2-polynomials':
        return `P(x) = 0.28(x + 2)(x - ${p1.toFixed(1)})^${Math.round(p2)}`;
      case 'a2-rational':
        return `f(x) = \\dfrac{1}{x - ${p1.toFixed(1)}} + ${p2.toFixed(1)}`;
      case 'pc-vectors':
        return `\\det(M) = (1.1)(${p2.toFixed(1)}) - (0.25)(${p1.toFixed(1)}) = ${(1.1 * p2 - 0.25 * p1).toFixed(2)}`;
      case 'pc-series':
        return `S_\\infty = \\sum_{n=1}^{\\infty} ${p2.toFixed(1)}(${p1.toFixed(2)})^{n-1} = \\dfrac{${p2.toFixed(1)}}{1 - ${p1.toFixed(2)}} = ${(p2 / (1 - p1)).toFixed(2)}`;
      case 'a1-inequalities':
        return `y \\ge ${p1.toFixed(1)}x - 0.8 \\;\\land\\; y < -0.45x + ${p2.toFixed(1)}`;
      case 'g-transformations':
        return `T(x,y) = ${p2.toFixed(2)}\\,R_{${p1.toFixed(0)}^\\circ}(x, y)`;
      case 'g-coordinate':
        return `d(A,B) = \\sqrt{(x_2 - ${p2.toFixed(1)})^2 + (y_2 + 0.9)^2}`;
      case 'a2-probability':
        return `X \\sim \\mathcal{N}(\\mu = ${p1.toFixed(1)},\\; \\sigma = ${p2.toFixed(2)})`;
      case 'pc-polar':
        return `r(\\theta) = ${p2.toFixed(1)}\\cos(${Math.round(p1)}\\theta) \\;\\cdot\\; ${Math.round(p1) % 2 === 1 ? Math.round(p1) : Math.round(p1) * 2}\\text{ petals}`;
      case 'pc-conics':
        return p1 < 0.98
          ? `\\text{Ellipse } (e=${p1.toFixed(2)}):\\; d_1 + d_2 = 2a = ${(2 * p2).toFixed(1)}`
          : `\\text{Hyperbola } (e=${p1.toFixed(2)}):\\; |d_1 - d_2| = ${(2 * p2).toFixed(1)}`;
      case 'pc-limits':
        return `f'(${p1.toFixed(1)}) = \\lim_{h \\to 0}\\dfrac{f(${p1.toFixed(1)}+h)-f(${p1.toFixed(1)})}{h} = ${(2 * p2 * p1).toFixed(2)}`;
      case 'a1-abs-piecewise':
        return `f(x) = ${p1.toFixed(1)}|x ${p2 >= 0 ? '-' : '+'} ${Math.abs(p2).toFixed(1)}| + k`;
      case 'a1-radicals-exp':
        return `f(x) = ${p1.toFixed(1)}\\sqrt{x ${p2 >= 0 ? '-' : '+'} ${Math.abs(p2).toFixed(1)}} \\quad (x \\ge ${p2.toFixed(1)})`;
      case 'a1-statistics':
        return `\\hat{y} = ${p1.toFixed(2)}x ${p2 >= 0 ? '+' : '-'} ${Math.abs(p2).toFixed(2)}, \\quad e_i = y_i - \\hat{y}_i`;
      case 'g-parallel-angles':
        return `\\ell_1 \\parallel \\ell_2 \\implies \\alpha \\cong \\alpha', \\quad \\alpha + \\beta = 180^\\circ`;
      case 'g-similarity':
        return `\\triangle ABC \\sim \\triangle A'B'C' \\implies \\dfrac{\\text{Area}'}{\\text{Area}} = (${p1.toFixed(2)})^2 = ${(p1 * p1).toFixed(2)}`;
      case 'g-quadrilaterals':
        return `\\Sigma\\angle = (4 - 2)\\cdot 180^\\circ = 360^\\circ, \\quad \\text{shear} = ${p1.toFixed(2)}`;
      case 'a2-quad-systems':
        return `y = 0.55x^2 - 1.6 \\;\\cap\\; y = ${p1.toFixed(1)}x ${p2 >= 0 ? '+' : '-'} ${Math.abs(p2).toFixed(1)}`;
      case 'a2-radicals':
        return `(f \\circ f^{-1})(x) = x \\quad \\text{across mirror } y = x`;
      case 'a2-combinatorics':
        return `(a + b)^{${Math.round(p1)}} = \\sum_{k=0}^{${Math.round(p1)}} \\binom{${Math.round(p1)}}{k} a^{${Math.round(p1)}-k} b^k`;
      case 'pc-trig-identities':
        return `\\sin^2(${p1.toFixed(1)}\\theta + ${p2.toFixed(1)}) + \\cos^2(${p1.toFixed(1)}\\theta + ${p2.toFixed(1)}) \\equiv 1`;
      case 'pc-law-sines':
        return `\\dfrac{a}{\\sin A} = \\dfrac{b}{\\sin B} = \\dfrac{c}{\\sin C} = 2R`;
      case 'pc-parametric':
        return `x(t) = A\\sin(${Math.round(p1)}t + \\delta),\\quad y(t) = B\\sin(${Math.round(p2)}t)`;
    }
  })();

  const applyCirclesCentralAngle = (nextAngle: number) => {
    const clampedAngle = Math.max(meta.p1Min, Math.min(meta.p1Max, Math.round(nextAngle)));
    setP1(clampedAngle);
    setP2((prev) => clampCircleVertexOffset(clampedAngle, prev));
  };

  const updatePFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    const { cx, cy } = circleGeomRef.current;
    const rawDeg = (Math.atan2(-(ly - cy), -(lx - cx)) * 180) / Math.PI;
    const clamped = Math.round(clampCircleVertexOffset(stateRef.current.p1, rawDeg));
    setP2(clamped);
  };

  const effectivePOffset = isCircles ? clampCircleVertexOffset(p1, p2) : p2;
  const inscribedDeg = p1 * 0.5;
  const isThalesMode = isCircles && Math.abs(p1 - 180) < 0.5;
  const interceptedRad = (p1 * Math.PI) / 180;

  return (
    <div className="instrument-frame fiducial-frame overflow-hidden bg-[#0B0C12] border border-[rgba(244,196,108,0.17)]">
      <div className="px-4 py-2.5 border-b border-[rgba(244,196,108,0.17)] bg-[#0B0C12]/95 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: meta.accent, boxShadow: `0 0 10px ${meta.accent}` }}
          />
          <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-ink-2">
            {meta.badge}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause animation' : 'Play animation'}
            className="p-1.5 rounded-md border border-[rgba(244,196,108,0.2)] bg-[#11131C] text-[#F7F4EC] hover:border-[#F4C46C]/50 transition-colors"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setP1(meta.p1Default);
              setP2(meta.p2Default);
              timeRef.current = 0;
            }}
            aria-label="Reset parameters"
            className="p-1.5 rounded-md border border-[rgba(244,196,108,0.2)] bg-[#11131C] text-[#A8B2C6] hover:text-[#FFE29E] hover:border-[#F4C46C]/50 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className={isCircles && !compact ? 'grid grid-cols-1 lg:grid-cols-12' : ''}>
        <div
          ref={containerRef}
          className={`relative w-full ${resolvedHeightClass} bg-[#05060A] ${
            isCircles && !compact ? 'lg:col-span-8' : ''
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              if (!isCircles) return;
              isDraggingPRef.current = true;
              setDraggingP(true);
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Ignore synthetic pointer capture errors
              }
              updatePFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!isCircles || !isDraggingPRef.current) return;
              updatePFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (!isCircles) return;
              isDraggingPRef.current = false;
              setDraggingP(false);
              try {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              } catch {
                // Ignore synthetic pointer capture errors
              }
            }}
            onPointerCancel={() => {
              isDraggingPRef.current = false;
              setDraggingP(false);
            }}
            style={isCircles ? { touchAction: 'none' } : undefined}
            data-central-angle={isCircles ? p1.toFixed(0) : undefined}
            data-inscribed-angle={isCircles ? inscribedDeg.toFixed(1) : undefined}
            data-p-offset={isCircles ? effectivePOffset.toFixed(0) : undefined}
            className={`block w-full h-full ${
              isCircles ? (draggingP ? 'cursor-grabbing' : 'cursor-grab') : ''
            }`}
          />
          <div
            className={`pointer-events-none absolute bottom-2.5 obsidian-glass rounded-lg px-3 py-1.5 border border-[rgba(244,196,108,0.24)] ${
              isCircles
                ? 'left-1/2 -translate-x-1/2 max-w-[calc(100%-24px)] text-[13px] sm:text-[14px]'
                : 'left-3 text-xs'
            }`}
          >
            <MathTex tex={formulaTex} className="text-[#F7F4EC] whitespace-nowrap" />
          </div>
        </div>

        {isCircles && !compact && (
          <aside
            aria-label="Live circle telemetry readouts"
            className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[rgba(244,196,108,0.17)] bg-[#080A10]/95 p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-ink-3">
                  Live Telemetry
                </span>
                <span className="font-mono-data text-micro text-viz-given">
                  Drag P on Arc
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                <div className="instrument-panel px-3 py-2 flex items-center justify-between gap-2">
                  <span className="font-mono-data text-micro text-ink-2">Central 2θ</span>
                  <span className="font-mono-data text-sm font-semibold text-viz-focus">
                    {p1.toFixed(0)}°
                  </span>
                </div>

                <div className="instrument-panel px-3 py-2 flex items-center justify-between gap-2 border-[color-mix(in_srgb,var(--viz-given)_35%,transparent)]">
                  <span className="font-mono-data text-micro text-ink-2">Inscribed θ</span>
                  <span className="font-mono-data text-sm font-semibold text-viz-given">
                    {inscribedDeg.toFixed(1)}°
                  </span>
                </div>

                <div className="instrument-panel px-3 py-2 flex items-center justify-between gap-2">
                  <span className="font-mono-data text-micro text-ink-2">Intercepted Arc</span>
                  <span className="font-mono-data text-xs font-semibold text-ink-1">
                    {p1.toFixed(0)}° ({interceptedRad.toFixed(2)} rad)
                  </span>
                </div>

                <div className="instrument-panel px-3 py-2 flex items-center justify-between gap-2">
                  <span className="font-mono-data text-micro text-ink-2">Invariance Ratio ½</span>
                  <span className="font-mono-data text-xs font-semibold text-viz-focus">
                    θ / 2θ = 0.500
                  </span>
                </div>
              </div>
            </div>

            <div
              className={`instrument-panel px-3 py-2.5 space-y-1 border ${
                isThalesMode
                  ? 'border-[color-mix(in_srgb,var(--viz-ok)_55%,transparent)] bg-[color-mix(in_srgb,var(--viz-ok)_10%,transparent)]'
                  : 'border-[var(--border-hairline)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-data text-micro text-ink-2">Thales Mode</span>
                <span
                  className={`font-mono-data text-micro font-semibold px-2 py-0.5 rounded-full ${
                    isThalesMode
                      ? 'bg-[color-mix(in_srgb,var(--viz-ok)_20%,transparent)] text-viz-ok'
                      : 'bg-[var(--bg-surface)] text-ink-3'
                  }`}
                >
                  {isThalesMode ? 'ACTIVE · 90.0°' : 'Standby'}
                </span>
              </div>
              <p className="text-micro text-ink-2 leading-snug">
                {isThalesMode
                  ? 'Diameter AB subtends a locked 90.0° right angle anywhere along the semicircle.'
                  : `P at ${effectivePOffset >= 0 ? '+' : ''}${effectivePOffset.toFixed(0)}° · Set 2θ = 180° for Thales 90°.`}
              </p>
            </div>
          </aside>
        )}
      </div>

      {!compact && isCircles && (
        <div className="border-t border-[rgba(244,196,108,0.17)] bg-[#0B0C12]/95 px-4 py-3 space-y-3">
          {/* Presets bar */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-data text-micro uppercase tracking-[0.12em] text-ink-3 mr-1">
              Presets:
            </span>
            {[
              { label: '40°', value: 40 },
              { label: '90°', value: 90 },
              { label: '110° (Default)', value: 110 },
              { label: '180° (Thales → 90°)', value: 180 },
            ].map((preset) => {
              const active = Math.round(p1) === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => applyCirclesCentralAngle(preset.value)}
                  className={`px-3 py-1 rounded-full font-mono-data text-micro border transition-colors ${
                    active
                      ? 'border-[var(--viz-focus)] bg-[color-mix(in_srgb,var(--viz-focus)_18%,transparent)] text-[var(--viz-focus)] font-semibold'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-ink-2 hover:text-ink-1 hover:border-[var(--border-strong)]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Upgraded parameter sliders with min/max/ticks/unit + two-way numeric inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="instrument-panel p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="gcircles-p1-slider" className="font-mono-data text-micro text-ink-2">
                  {meta.p1Label}
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    aria-label="Central Angle 2θ numeric input"
                    min={meta.p1Min}
                    max={meta.p1Max}
                    step={meta.p1Step}
                    value={p1Draft}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setP1Draft(raw);
                      const num = Number(raw);
                      if (raw.trim() !== '' && Number.isFinite(num) && num >= meta.p1Min && num <= meta.p1Max) {
                        applyCirclesCentralAngle(num);
                      }
                    }}
                    onBlur={() => {
                      const num = Number(p1Draft);
                      if (!Number.isFinite(num) || p1Draft.trim() === '') {
                        setP1Draft(String(Math.round(p1)));
                      } else {
                        const clamped = Math.max(meta.p1Min, Math.min(meta.p1Max, Math.round(num)));
                        applyCirclesCentralAngle(clamped);
                        setP1Draft(String(clamped));
                      }
                    }}
                    className="w-16 px-2 py-1 rounded-md bg-[#05060A] border border-[var(--border-hairline)] font-mono-data text-xs text-right text-viz-focus focus:border-[var(--viz-focus)] focus:outline-none"
                  />
                  <span className="font-mono-data text-micro text-ink-3">°</span>
                </div>
              </div>
              <input
                id="gcircles-p1-slider"
                type="range"
                min={meta.p1Min}
                max={meta.p1Max}
                step={meta.p1Step}
                value={p1}
                onChange={(e) => applyCirclesCentralAngle(Number(e.target.value))}
                className="meridian-slider"
                style={{ ['--slider-accent' as string]: 'var(--viz-focus)' }}
              />
              <div className="flex items-center justify-between font-mono-data text-micro text-ink-3">
                <span>40°</span>
                <span>110°</span>
                <span>180°</span>
                <span>260°</span>
              </div>
            </div>

            <div className="instrument-panel p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="gcircles-p2-slider" className="font-mono-data text-micro text-ink-2">
                  {meta.p2Label}
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    aria-label="Vertex P Position numeric input"
                    min={meta.p2Min}
                    max={meta.p2Max}
                    step={meta.p2Step}
                    value={p2Draft}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setP2Draft(raw);
                      const num = Number(raw);
                      if (raw.trim() !== '' && Number.isFinite(num) && num >= meta.p2Min && num <= meta.p2Max) {
                        setP2(clampCircleVertexOffset(p1, Math.round(num)));
                      }
                    }}
                    onBlur={() => {
                      const num = Number(p2Draft);
                      if (!Number.isFinite(num) || p2Draft.trim() === '') {
                        setP2Draft(String(Math.round(effectivePOffset)));
                      } else {
                        const clamped = clampCircleVertexOffset(
                          p1,
                          Math.max(meta.p2Min, Math.min(meta.p2Max, Math.round(num)))
                        );
                        setP2(clamped);
                        setP2Draft(String(clamped));
                      }
                    }}
                    className="w-16 px-2 py-1 rounded-md bg-[#05060A] border border-[var(--border-hairline)] font-mono-data text-xs text-right text-viz-given focus:border-[var(--viz-given)] focus:outline-none"
                  />
                  <span className="font-mono-data text-micro text-ink-3">°</span>
                </div>
              </div>
              <input
                id="gcircles-p2-slider"
                type="range"
                min={meta.p2Min}
                max={meta.p2Max}
                step={meta.p2Step}
                value={effectivePOffset}
                onChange={(e) => setP2(clampCircleVertexOffset(p1, Number(e.target.value)))}
                className="meridian-slider"
                style={{ ['--slider-accent' as string]: 'var(--viz-given)' }}
              />
              <div className="flex items-center justify-between font-mono-data text-micro text-ink-3">
                <span>−90°</span>
                <span>−45°</span>
                <span>0°</span>
                <span>+45°</span>
                <span>+90°</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {!compact && !isCircles && (
        <div className="px-4 py-3 border-t border-[rgba(244,196,108,0.17)] bg-[#0B0C12]/95 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1">
            <span className="flex justify-between font-mono-data text-micro text-ink-2">
              <span>{meta.p1Label}</span>
              <span style={{ color: meta.accent }}>{p1.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={meta.p1Min}
              max={meta.p1Max}
              step={meta.p1Step}
              value={p1}
              onChange={(e) => setP1(Number(e.target.value))}
              className="meridian-slider"
              style={{ ['--slider-accent' as string]: meta.accent }}
            />
          </label>

          <label className="space-y-1">
            <span className="flex justify-between font-mono-data text-micro text-ink-2">
              <span>{meta.p2Label}</span>
              <span className="text-viz-given">{p2.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={meta.p2Min}
              max={meta.p2Max}
              step={meta.p2Step}
              value={p2}
              onChange={(e) => setP2(Number(e.target.value))}
              className="meridian-slider"
              style={{ ['--slider-accent' as string]: '#46D6E8' }}
            />
          </label>
        </div>
      )}
    </div>
  );
}
