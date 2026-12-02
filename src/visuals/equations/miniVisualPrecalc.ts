import { EquationVisualKind, mapPt, plotPath, ptOnCircle } from './miniVisualKit';
import {
  MiniVisualSpec,
  paramCurveD,
  polyD,
  segD,
} from './miniVisualTypes';

type PrecalcKind =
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

export const PRECALC_VISUALS: Record<Extract<EquationVisualKind, PrecalcKind>, MiniVisualSpec> = {
  'unit-circle-proj': (() => {
    const cx = 190;
    const cy = 190;
    const r = 92;
    const [px, py] = ptOnCircle(cx, cy, r, 60);
    return {
      badge: 'P(60°) = (cos 60°, sin 60°) = (0.50, 0.87)',
      tag: 'Radius r = 1',
      ariaLabel: 'Unit circle projection at 60 degrees with horizontal leg 0.50 and vertical leg 0.87',
      lines: [
        { x1: 80, y1: cy, x2: 300, y2: cy, tone: 'structure', width: 1.8 },
        { x1: cx, y1: 82, x2: cx, y2: 298, tone: 'structure', width: 1.8 },
      ],
      circles: [{ cx, cy, r, tone: 'structure', strokeWidth: 2.4 }],
      curves: [
        { d: segD(cx, cy, px, cy), tone: 'given', width: 4 },
        { d: segD(px, cy, px, py), tone: 'ok', width: 4 },
        { d: segD(cx, cy, px, py), tone: 'focus', width: 4.2 },
      ],
      arcs: [{ cx, cy, r: 34, startDeg: 0, endDeg: 60, tone: 'focus', fillOpacity: 0.28 }],
      rightAngles: [{ vx: px, vy: cy, dir1Deg: 180, dir2Deg: 90, size: 14, tone: 'ok' }],
      dots: [{ x: px, y: py, tone: 'focus', r: 7.5 }],
      guides: [{ x1: px, y1: py, x2: 348, y2: 112, tone: 'focus' }],
      labels: [
        { x: 352, y: 112, text: '(0.50, 0.87)', tone: 'focus', fontSize: 22, anchor: 'start' },
        { x: 352, y: 176, text: 'sin 60° = 0.87', tone: 'ok', fontSize: 21, anchor: 'start' },
        { x: 352, y: 238, text: 'cos 60° = 0.50', tone: 'given', fontSize: 21, anchor: 'start' },
      ],
    };
  })(),

  'sinusoid-wave': (() => {
    const [ax0, ay0] = mapPt(Math.PI / 4, 0, 0, Math.PI * 2, -3.8, 3.8);
    const [ax1, ay1] = mapPt(Math.PI / 4, 3, 0, Math.PI * 2, -3.8, 3.8);
    const [p0x, p0y] = mapPt(0, -3.2, 0, Math.PI * 2, -3.8, 3.8);
    const [p1x] = mapPt(Math.PI, -3.2, 0, Math.PI * 2, -3.8, 3.8);
    return {
      badge: 'y = 3 sin(2x) ⇒ Amp A = 3, Period T = π',
      tag: '2 Cycles in 2π',
      ariaLabel: 'Sinusoid 3 sin(2x) showing amplitude 3 and period pi',
      axes: { xMin: 0, xMax: Math.PI * 2, yMin: -3.8, yMax: 3.8, xLabel: 'x', yLabel: 'y' },
      curves: [{ d: plotPath((x) => 3 * Math.sin(2 * x), 0, Math.PI * 2, -3.8, 3.8, 120), tone: 'focus', width: 4.2 }],
      vectors: [
        { x1: ax0, y1: ay0, x2: ax1, y2: ay1, tone: 'ok', width: 3.2, headSize: 10 },
        { x1: p0x, y1: p0y, x2: p1x, y2: p0y, tone: 'given', width: 3.2, headSize: 10 },
      ],
      dots: [{ x: ax1, y: ay1, tone: 'ok', r: 6.5 }],
      labels: [
        { x: ax1 + 18, y: ay1 + 14, text: 'A = 3', tone: 'ok', fontSize: 22, anchor: 'start' },
        { x: (p0x + p1x) / 2, y: p0y - 24, text: 'T = π', tone: 'given', fontSize: 22 },
      ],
    };
  })(),

  'trig-pythag-id': (() => {
    const [, y1] = mapPt(0, 1, 0, Math.PI * 2, -0.15, 1.32);
    return {
      badge: '0.6² + 0.8² = 0.36 + 0.64 = 1',
      tag: 'sin²θ + cos²θ ≡ 1',
      ariaLabel: 'Squared sine and squared cosine waves summing identically to constant 1',
      axes: { xMin: 0, xMax: Math.PI * 2, yMin: -0.15, yMax: 1.32, xLabel: 'θ', yLabel: 'y' },
      lines: [{ x1: 56, y1, x2: 584, y2: y1, tone: 'ok', width: 3.6 }],
      curves: [
        { d: plotPath((x) => Math.sin(x) ** 2, 0, Math.PI * 2, -0.15, 1.32, 100), tone: 'focus', width: 3.8 },
        { d: plotPath((x) => Math.cos(x) ** 2, 0, Math.PI * 2, -0.15, 1.32, 100), tone: 'given', width: 3.8 },
      ],
      labels: [
        { x: 472, y: y1 - 22, text: 'sum = 1.0', tone: 'ok', fontSize: 22 },
        { x: 184, y: 242, text: 'sin²θ', tone: 'focus', fontSize: 21 },
        { x: 320, y: 242, text: 'cos²θ', tone: 'given', fontSize: 21 },
      ],
    };
  })(),

  'trig-double-angle': (() => {
    const [, yTop] = mapPt(0, 1, 0, Math.PI * 2, -1.35, 1.35);
    const [, yBot] = mapPt(0, -1, 0, Math.PI * 2, -1.35, 1.35);
    return {
      badge: 'sin(2θ) = 2(0.6)(0.8) = 0.96 ≤ 1',
      tag: '2× Freq, Amp = 1',
      ariaLabel: 'Double-angle wave sin(2 theta) oscillating twice as fast while staying inside [-1, 1]',
      axes: { xMin: 0, xMax: Math.PI * 2, yMin: -1.35, yMax: 1.35, xLabel: 'θ', yLabel: 'y' },
      lines: [
        { x1: 56, y1: yTop, x2: 584, y2: yTop, tone: 'ok', width: 2.2, dashed: true },
        { x1: 56, y1: yBot, x2: 584, y2: yBot, tone: 'ok', width: 2.2, dashed: true },
      ],
      curves: [
        { d: plotPath((x) => Math.sin(x), 0, Math.PI * 2, -1.35, 1.35, 96), tone: 'given', width: 3, dashed: true },
        { d: plotPath((x) => Math.sin(2 * x), 0, Math.PI * 2, -1.35, 1.35, 120), tone: 'focus', width: 4.2 },
      ],
      labels: [
        { x: 492, y: yTop - 16, text: 'Max = 1', tone: 'ok', fontSize: 21 },
        { x: 204, y: 266, text: 'sin(2θ)', tone: 'focus', fontSize: 21 },
      ],
    };
  })(),

  'trig-sum-phase': (() => {
    const [p1x, p1y] = mapPt(Math.PI / 2, 1, 0, Math.PI * 2, -1.35, 1.35);
    const [p2x, p2y] = mapPt(0, 1, 0, Math.PI * 2, -1.35, 1.35);
    return {
      badge: 'sin(θ + π/2) = cos(θ)',
      tag: 'Phase Shift −π/2',
      ariaLabel: 'Sine wave shifted left by pi/2 aligning identically with cosine wave',
      axes: { xMin: 0, xMax: Math.PI * 2, yMin: -1.35, yMax: 1.35, xLabel: 'θ', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => Math.sin(x), 0, Math.PI * 2, -1.35, 1.35, 96), tone: 'given', width: 3.2, dashed: true },
        { d: plotPath((x) => Math.cos(x), 0, Math.PI * 2, -1.35, 1.35, 96), tone: 'focus', width: 4.2 },
      ],
      vectors: [{ x1: p1x, y1: p1y - 12, x2: p2x + 10, y2: p2y - 12, tone: 'ok', width: 3.2, headSize: 10 }],
      labels: [
        { x: 238, y: 88, text: 'shift ← π/2', tone: 'ok', fontSize: 21 },
        { x: 500, y: 124, text: 'cos θ', tone: 'focus', fontSize: 21 },
      ],
    };
  })(),

  'vector-parallelogram': (() => {
    const o = mapPt(0, 0, -0.5, 4.8, -0.5, 3.8);
    const u = mapPt(3, 1, -0.5, 4.8, -0.5, 3.8);
    const v = mapPt(1, 2, -0.5, 4.8, -0.5, 3.8);
    const r = mapPt(4, 3, -0.5, 4.8, -0.5, 3.8);
    return {
      badge: '⟨3, 1⟩ + ⟨1, 2⟩ = ⟨4, 3⟩ · ‖r‖ = 5',
      tag: 'Parallelogram Sum',
      ariaLabel: 'Parallelogram addition of u = (3, 1) and v = (1, 2) producing diagonal resultant (4, 3)',
      axes: { xMin: -0.5, xMax: 4.8, yMin: -0.5, yMax: 3.8, xLabel: 'x', yLabel: 'y' },
      areas: [{ d: polyD([o, u, r, v]), tone: 'ok', fillOpacity: 0.14 }],
      lines: [
        { x1: u[0], y1: u[1], x2: r[0], y2: r[1], tone: 'structure', width: 2.2, dashed: true },
        { x1: v[0], y1: v[1], x2: r[0], y2: r[1], tone: 'structure', width: 2.2, dashed: true },
      ],
      vectors: [
        { x1: o[0], y1: o[1], x2: u[0], y2: u[1], tone: 'given', width: 3.8 },
        { x1: o[0], y1: o[1], x2: v[0], y2: v[1], tone: 'ok', width: 3.8 },
        { x1: o[0], y1: o[1], x2: r[0], y2: r[1], tone: 'focus', width: 4.6 },
      ],
      labels: [
        { x: u[0] + 14, y: u[1] + 22, text: 'u⟨3,1⟩', tone: 'given', fontSize: 21, anchor: 'start' },
        { x: v[0] - 10, y: v[1] - 20, text: 'v⟨1,2⟩', tone: 'ok', fontSize: 21, anchor: 'end' },
        { x: r[0] + 14, y: r[1] - 12, text: 'r⟨4,3⟩', tone: 'focus', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'dot-product-angle': (() => {
    const o = [136, 250] as [number, number];
    const u = [500, 250] as [number, number];
    const v = [390, 102] as [number, number];
    const proj = [390, 250] as [number, number];
    return {
      badge: '⟨4, 0⟩ · ⟨3, 3⟩ = 12 (‖v‖cos45° = 3)',
      tag: 'Orthogonal Proj',
      ariaLabel: 'Dot product showing orthogonal projection of vector v onto vector u at 45 degrees',
      lines: [{ x1: v[0], y1: v[1], x2: proj[0], y2: proj[1], tone: 'structure', width: 2.4, dashed: true }],
      curves: [{ d: segD(o[0], o[1], proj[0], proj[1]), tone: 'ok', width: 6.5 }],
      vectors: [
        { x1: o[0], y1: o[1], x2: u[0], y2: u[1], tone: 'given', width: 3.6 },
        { x1: o[0], y1: o[1], x2: v[0], y2: v[1], tone: 'focus', width: 4.2 },
      ],
      arcs: [{ cx: o[0], cy: o[1], r: 54, startDeg: 0, endDeg: 30, tone: 'focus', fillOpacity: 0.28 }],
      rightAngles: [{ vx: proj[0], vy: proj[1], dir1Deg: 180, dir2Deg: 90, size: 16, tone: 'ok' }],
      degreeBadges: [{ x: 220, y: 222, value: '45°', tone: 'focus' }],
      labels: [
        { x: 264, y: 280, text: 'proj = 3', tone: 'ok', fontSize: 22 },
        { x: 406, y: 110, text: 'v⟨3,3⟩', tone: 'focus', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'matrix-det-area': (() => {
    const o = mapPt(0, 0, -0.5, 5.5, -0.5, 4.5);
    const c1 = mapPt(4, 1, -0.5, 5.5, -0.5, 4.5);
    const c2 = mapPt(1, 3, -0.5, 5.5, -0.5, 4.5);
    const sum = mapPt(5, 4, -0.5, 5.5, -0.5, 4.5);
    return {
      badge: 'det([4, 1; 1, 3]) = 4(3) − 1(1) = 11',
      tag: 'Area Scale 11×',
      ariaLabel: '2x2 matrix column vectors spanning a parallelogram of determinant area 11',
      axes: { xMin: -0.5, xMax: 5.5, yMin: -0.5, yMax: 4.5, xLabel: 'x', yLabel: 'y' },
      areas: [{ d: polyD([o, c1, sum, c2]), tone: 'ok', fillOpacity: 0.24, strokeTone: 'ok', strokeWidth: 2.4, dashed: true }],
      vectors: [
        { x1: o[0], y1: o[1], x2: c1[0], y2: c1[1], tone: 'focus', width: 4 },
        { x1: o[0], y1: o[1], x2: c2[0], y2: c2[1], tone: 'given', width: 4 },
      ],
      labels: [
        { x: 320, y: 174, text: 'det(M) = 11', tone: 'ok', fontSize: 23 },
        { x: c1[0] + 10, y: c1[1] + 20, text: '⟨4,1⟩', tone: 'focus', fontSize: 21 },
        { x: c2[0] - 12, y: c2[1] - 14, text: '⟨1,3⟩', tone: 'given', fontSize: 21, anchor: 'end' },
      ],
    };
  })(),

  'law-sines-circle': (() => {
    const cx = 290;
    const cy = 186;
    const r = 92;
    const a = ptOnCircle(cx, cy, r, 140);
    const b = ptOnCircle(cx, cy, r, -25);
    const c = ptOnCircle(cx, cy, r, -145);
    return {
      badge: 'a / sin(30°) = 10 / 0.5 = 2R = 20',
      tag: 'Circumcircle 2R',
      ariaLabel: 'Inscribed triangle in circumcircle with side a = 10 opposite 30 degree angle',
      circles: [{ cx, cy, r, tone: 'given', strokeWidth: 2.6, dashed: true }],
      lines: [{ x1: cx - r, y1: cy, x2: cx + r, y2: cy, tone: 'structure', width: 2, dashed: true }],
      areas: [{ d: polyD([a, b, c]), tone: 'focus', fillOpacity: 0.14, strokeTone: 'focus', strokeWidth: 3.2 }],
      curves: [{ d: segD(b[0], b[1], c[0], c[1]), tone: 'ok', width: 4.5 }],
      dots: [
        { x: cx, y: cy, tone: 'given', r: 5 },
        { x: a[0], y: a[1], tone: 'focus', r: 6.5 },
        { x: b[0], y: b[1], tone: 'ok', r: 6.5 },
        { x: c[0], y: c[1], tone: 'ok', r: 6.5 },
      ],
      labels: [
        { x: 290, y: 274, text: 'a = 10', tone: 'ok', fontSize: 22 },
        { x: 406, y: 132, text: '2R = 20', tone: 'given', fontSize: 22, anchor: 'start' },
        { x: 186, y: 108, text: '∠A=30°', tone: 'focus', fontSize: 21, anchor: 'end' },
      ],
    };
  })(),

  'law-cosines-tri': (() => {
    const aPt = [136, 256] as [number, number];
    const bPt = [424, 256] as [number, number];
    const cPt = [244, 110] as [number, number];
    return {
      badge: 'c² = 6² + 8² − 2(6)(8)cos60° = 52 ⇒ c ≈ 7.2',
      tag: 'SAS Cosines',
      ariaLabel: 'Oblique triangle with sides 6, 8, included angle 60 degrees, and opposite side c = 7.2',
      areas: [{ d: polyD([aPt, bPt, cPt]), tone: 'given', fillOpacity: 0.12 }],
      curves: [
        { d: segD(aPt[0], aPt[1], bPt[0], bPt[1]), tone: 'given', width: 3.8 },
        { d: segD(aPt[0], aPt[1], cPt[0], cPt[1]), tone: 'ok', width: 3.8 },
        { d: segD(cPt[0], cPt[1], bPt[0], bPt[1]), tone: 'focus', width: 4.5 },
      ],
      arcs: [{ cx: aPt[0], cy: aPt[1], r: 44, startDeg: 0, endDeg: 53, tone: 'ok', fillOpacity: 0.28 }],
      degreeBadges: [{ x: 204, y: 228, value: '60°', tone: 'ok', anchor: 'start' }],
      labels: [
        { x: 280, y: 284, text: 'b = 8', tone: 'given', fontSize: 22 },
        { x: 170, y: 170, text: 'a = 6', tone: 'ok', fontSize: 22, anchor: 'end' },
        { x: 356, y: 162, text: 'c ≈ 7.2', tone: 'focus', fontSize: 23, anchor: 'start' },
      ],
    };
  })(),

  'oblique-area': (() => {
    const p1 = [136, 256] as [number, number];
    const p2 = [456, 256] as [number, number];
    const p3 = [276, 126] as [number, number];
    const foot = [276, 256] as [number, number];
    return {
      badge: 'Area = ½(8)(10)sin30° = ½(8)(5) = 20',
      tag: 'h = 10 sin30° = 5',
      ariaLabel: 'Oblique triangle shaded for area 20 with dropped perpendicular altitude h = 5',
      areas: [{ d: polyD([p1, p2, p3]), tone: 'ok', fillOpacity: 0.22, strokeTone: 'given', strokeWidth: 3 }],
      lines: [{ x1: p3[0], y1: p3[1], x2: foot[0], y2: foot[1], tone: 'focus', width: 3.2, dashed: true }],
      arcs: [{ cx: p1[0], cy: p1[1], r: 48, startDeg: 0, endDeg: 43, tone: 'given', fillOpacity: 0.28 }],
      rightAngles: [{ vx: foot[0], vy: foot[1], dir1Deg: 0, dir2Deg: 90, size: 16, tone: 'focus' }],
      degreeBadges: [{ x: 214, y: 232, value: '30°', tone: 'given' }],
      labels: [
        { x: 324, y: 194, text: 'h = 5', tone: 'focus', fontSize: 22, anchor: 'start' },
        { x: 184, y: 170, text: 'b=10', tone: 'given', fontSize: 21, anchor: 'end' },
        { x: 344, y: 284, text: 'a = 8 (A = 20)', tone: 'ok', fontSize: 22 },
      ],
    };
  })(),

  'parametric-lissajous': {
    badge: 'x = sin(3t), y = sin(2t) (3:2 Knot)',
    tag: 'Harmonic Ratio',
    ariaLabel: '3:2 Lissajous parametric loop traced in 2D plane',
    axes: { xMin: -1.35, xMax: 1.35, yMin: -1.3, yMax: 1.3, xLabel: 'x(t)', yLabel: 'y(t)' },
    curves: [
      {
        d: paramCurveD(
          (t) => 320 + 216 * Math.sin(3 * t + 0.4),
          (t) => 184 - 96 * Math.sin(2 * t),
          0,
          Math.PI * 2,
          160,
          true
        ),
        tone: 'focus',
        width: 4,
      },
    ],
    dots: [{ x: 320 + 216 * Math.sin(0.4), y: 184, tone: 'ok', r: 8, ring: true }],
    labels: [
      { x: 320 + 216 * Math.sin(0.4) + 18, y: 184 + 26, text: 't = 0', tone: 'ok', fontSize: 21, anchor: 'start' },
    ],
  },

  'parametric-velocity': {
    badge: 'v(t) = ⟨6, 8⟩ ⇒ speed ‖v‖ = √(6² + 8²) = 10',
    tag: 'Tangent Velocity',
    ariaLabel: 'Parametric path with orthogonal velocity legs 6 and 8 and resultant tangent arrow 10',
    curves: [
      { d: 'M 86,268 Q 220,256 320,176 T 518,128', tone: 'given', width: 3.4 },
    ],
    lines: [
      { x1: 266, y1: 214, x2: 410, y2: 214, tone: 'given', width: 2.6, dashed: true },
      { x1: 410, y1: 214, x2: 410, y2: 112, tone: 'ok', width: 2.6, dashed: true },
    ],
    rightAngles: [{ vx: 410, vy: 214, dir1Deg: 180, dir2Deg: 90, size: 16, tone: 'ok' }],
    vectors: [{ x1: 266, y1: 214, x2: 410, y2: 112, tone: 'focus', width: 4.4 }],
    dots: [{ x: 266, y: 214, tone: 'focus', r: 7.5 }],
    labels: [
      { x: 338, y: 242, text: 'x′ = 6', tone: 'given', fontSize: 21 },
      { x: 424, y: 162, text: 'y′ = 8', tone: 'ok', fontSize: 21, anchor: 'start' },
      { x: 316, y: 132, text: '‖v‖=10', tone: 'focus', fontSize: 22, anchor: 'end' },
    ],
  },

  'projectile-arc': (() => {
    const [ax, ay] = mapPt(1.6, 12.8, 0, 3.6, -0.5, 15.5);
    const [bx, by] = mapPt(2, 12, 0, 3.6, -0.5, 15.5);
    const [ox, oy] = mapPt(0, 0, 0, 3.6, -0.5, 15.5);
    return {
      badge: 'x=12t, y=16t−5t² ⇒ y(2) = 12 m',
      tag: 'Apex 12.8 m',
      ariaLabel: 'Ballistic parabolic trajectory peaking at 12.8 m and passing through (2s, 12m)',
      axes: { xMin: 0, xMax: 3.6, yMin: -0.5, yMax: 15.5, xLabel: 't', yLabel: 'y' },
      curves: [
        { d: plotPath((t) => (t <= 3.25 ? 16 * t - 5 * t * t : null), 0, 3.6, -0.5, 15.5), tone: 'focus', width: 4.2 },
      ],
      vectors: [{ x1: ox, y1: oy, x2: ox + 54, y2: oy - 64, tone: 'given', width: 3.2, headSize: 10 }],
      dots: [
        { x: ax, y: ay, tone: 'ok', r: 7.5 },
        { x: bx, y: by, tone: 'given', r: 7 },
      ],
      labels: [
        { x: ax - 18, y: ay - 16, text: 'Apex 12.8', tone: 'ok', fontSize: 21, anchor: 'end' },
        { x: bx + 20, y: by + 16, text: 't=2: 12m', tone: 'given', fontSize: 21, anchor: 'start' },
      ],
    };
  })(),

  'polar-rose': (() => {
    const cx = 310;
    const cy = 186;
    const R = 98;
    const tips = [0, 120, 240].map((d) => ptOnCircle(cx, cy, R, d));
    return {
      badge: 'r = 4 cos(3θ) ⇒ 3 Petals (n = 3 odd)',
      tag: 'Max Radius r = 4',
      ariaLabel: 'Three petal polar rose curve r = 4 cos(3 theta)',
      polarGrid: { cx, cy, radii: [49, 98] },
      curves: [
        {
          d: paramCurveD(
            (t) => cx + R * Math.cos(3 * t) * Math.cos(t),
            (t) => cy - R * Math.cos(3 * t) * Math.sin(t),
            0,
            Math.PI,
            160,
            true
          ),
          tone: 'focus',
          width: 4,
        },
      ],
      dots: tips.map(([tx, ty]) => ({ x: tx, y: ty, tone: 'ok' as const, r: 6.5 })),
      labels: [
        { x: cx + R + 16, y: cy, text: 'r = 4', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'polar-coords': (() => {
    const cx = 270;
    const cy = 228;
    const scale = 28;
    const px = cx + 3 * scale;
    const py = cy - 4 * scale;
    return {
      badge: '(r = 5, 53°) ↔ (x = 3, y = 4)',
      tag: 'r² = 3² + 4²',
      ariaLabel: 'Polar point (5, 53 degrees) projecting onto Cartesian coordinates (3, 4)',
      polarGrid: { cx, cy, radii: [70, 140] },
      lines: [
        { x1: px, y1: py, x2: px, y2: cy, tone: 'ok', width: 2.6, dashed: true },
        { x1: cx, y1: cy, x2: px, y2: cy, tone: 'given', width: 2.6, dashed: true },
      ],
      vectors: [{ x1: cx, y1: cy, x2: px, y2: py, tone: 'focus', width: 4.2 }],
      arcs: [{ cx, cy, r: 44, startDeg: 0, endDeg: 53, tone: 'given', fillOpacity: 0.28 }],
      rightAngles: [{ vx: px, vy: cy, dir1Deg: 180, dir2Deg: 90, size: 15, tone: 'ok' }],
      dots: [{ x: px, y: py, tone: 'focus', r: 7.5 }],
      labels: [
        { x: px + 18, y: py - 8, text: 'r=5 (3,4)', tone: 'focus', fontSize: 22, anchor: 'start' },
        { x: (cx + px) / 2, y: cy + 28, text: 'x = 3', tone: 'given', fontSize: 21 },
        { x: px + 16, y: (cy + py) / 2, text: 'y = 4', tone: 'ok', fontSize: 21, anchor: 'start' },
      ],
    };
  })(),

  'polar-spiral': (() => {
    const cx = 290;
    const cy = 186;
    return {
      badge: 'r = 0.5 θ ⇒ Δr = π per 2π Turn',
      tag: 'Archimedean Spiral',
      ariaLabel: 'Archimedean spiral expanding uniformly outward at constant turn spacing pi',
      polarGrid: { cx, cy, radii: [34, 68, 102] },
      curves: [
        {
          d: paramCurveD(
            (t) => cx + (6 + t * 5.2) * Math.cos(t),
            (t) => cy - (6 + t * 5.2) * Math.sin(t),
            0,
            Math.PI * 5.5,
            200,
            false
          ),
          tone: 'focus',
          width: 3.8,
        },
      ],
      vectors: [{ x1: cx + 38, y1: cy, x2: cx + 72, y2: cy, tone: 'ok', width: 3.2, headSize: 10 }],
      dots: [{ x: cx, y: cy, tone: 'given', r: 6 }],
      labels: [
        { x: cx + 114, y: cy + 16, text: 'Δr = π/turn', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'ellipse-foci': {
    badge: 'a=5, b=3 ⇒ c=4',
    tag: 'd₁ + d₂ = 10',
    ariaLabel: 'Ellipse with foci at plus and minus 4 and focal sum string d1 + d2 = 10',
    axes: { xMin: -6, xMax: 6, yMin: -4, yMax: 4 },
    curves: [
      {
        d: paramCurveD((t) => 320 + 210 * Math.cos(t), (t) => 183 - 92 * Math.sin(t), 0, Math.PI * 2, 120, true),
        tone: 'focus',
        width: 4,
      },
      { d: segD(152, 183, 396, 98), tone: 'given', width: 3.2 },
      { d: segD(488, 183, 396, 98), tone: 'ok', width: 3.2 },
    ],
    dots: [
      { x: 152, y: 183, tone: 'given', r: 7.5 },
      { x: 488, y: 183, tone: 'ok', r: 7.5 },
      { x: 396, y: 98, tone: 'focus', r: 7 },
    ],
    labels: [
      { x: 152, y: 214, text: 'F₁(−4,0)', tone: 'given', fontSize: 20 },
      { x: 488, y: 214, text: 'F₂(4,0)', tone: 'ok', fontSize: 20 },
      { x: 320, y: 234, text: 'd₁ + d₂ = 10', tone: 'focus', fontSize: 22 },
    ],
  },

  'hyperbola-asym': (() => {
    const [f1x, f1y] = mapPt(-5, 0, -6, 6, -5, 5);
    const [f2x, f2y] = mapPt(5, 0, -6, 6, -5, 5);
    const [v1x, v1y] = mapPt(-3, 0, -6, 6, -5, 5);
    const [v2x, v2y] = mapPt(3, 0, -6, 6, -5, 5);
    return {
      badge: 'x²/9 − y²/16 = 1 ⇒ c=5',
      tag: 'y = ±4x/3',
      ariaLabel: 'Hyperbola with diagonal asymptotes y = plus or minus 4x/3, vertices at +/-3, and foci at +/-5',
      axes: { xMin: -6, xMax: 6, yMin: -5, yMax: 5 },
      curves: [
        { d: segD(...mapPt(-3.75, -5, -6, 6, -5, 5), ...mapPt(3.75, 5, -6, 6, -5, 5)), tone: 'given', width: 2.4, dashed: true },
        { d: segD(...mapPt(-3.75, 5, -6, 6, -5, 5), ...mapPt(3.75, -5, -6, 6, -5, 5)), tone: 'given', width: 2.4, dashed: true },
        {
          d: paramCurveD(
            (t) => mapPt(3 * Math.cosh(t), 4 * Math.sinh(t), -6, 6, -5, 5)[0],
            (t) => mapPt(3 * Math.cosh(t), 4 * Math.sinh(t), -6, 6, -5, 5)[1],
            -1.06,
            1.06,
            64
          ),
          tone: 'focus',
          width: 4,
        },
        {
          d: paramCurveD(
            (t) => mapPt(-3 * Math.cosh(t), 4 * Math.sinh(t), -6, 6, -5, 5)[0],
            (t) => mapPt(-3 * Math.cosh(t), 4 * Math.sinh(t), -6, 6, -5, 5)[1],
            -1.06,
            1.06,
            64
          ),
          tone: 'focus',
          width: 4,
        },
      ],
      dots: [
        { x: v1x, y: v1y, tone: 'focus', r: 6.5 },
        { x: v2x, y: v2y, tone: 'focus', r: 6.5 },
        { x: f1x, y: f1y, tone: 'ok', r: 7 },
        { x: f2x, y: f2y, tone: 'ok', r: 7 },
      ],
      labels: [
        { x: f2x + 12, y: f2y - 26, text: 'F(5,0)', tone: 'ok', fontSize: 21, anchor: 'start' },
        { x: f1x - 12, y: f1y - 26, text: 'F(−5,0)', tone: 'ok', fontSize: 21, anchor: 'end' },
      ],
    };
  })(),

  'conic-eccentricity': {
    badge: 'e=0 · e=0.6 · e=1.5',
    tag: 'e = c / a',
    ariaLabel: 'Comparing conic eccentricity e = 0 circle, e = 0.6 ellipse, and e = 1.5 open hyperbola',
    circles: [{ cx: 146, cy: 186, r: 68, tone: 'given', fillOpacity: 0.14, strokeWidth: 3.4 }],
    curves: [
      {
        d: paramCurveD((t) => 348 + 92 * Math.cos(t), (t) => 186 - 52 * Math.sin(t), 0, Math.PI * 2, 100, true),
        tone: 'focus',
        width: 3.8,
      },
      { d: 'M 556,102 Q 480,186 556,270', tone: 'ok', width: 4 },
    ],
    labels: [
      { x: 146, y: 280, text: 'e = 0', tone: 'given', fontSize: 22 },
      { x: 348, y: 280, text: 'e = 0.6', tone: 'focus', fontSize: 22 },
      { x: 520, y: 280, text: 'e = 1.5', tone: 'ok', fontSize: 22 },
    ],
  },

  'series-staircase': (() => {
    const terms = [2, 4, 6, 8, 10];
    const rects = [];
    const baseY = 266;
    const colW = 74;
    const x0 = 136;
    const hUnit = 14;
    for (let i = 0; i < terms.length; i++) {
      const h1 = terms[i] * hUnit;
      const h2 = (12 - terms[i]) * hUnit;
      rects.push({
        x: x0 + i * colW,
        y: baseY - h1,
        w: colW - 4,
        h: h1,
        tone: 'given' as const,
        fillOpacity: 0.28,
        strokeWidth: 2.2,
      });
      rects.push({
        x: x0 + i * colW,
        y: baseY - 12 * hUnit,
        w: colW - 4,
        h: h2,
        tone: 'focus' as const,
        fillOpacity: 0.16,
        strokeWidth: 2,
        dashed: true,
      });
    }
    return {
      badge: '2 + 4 + 6 + 8 + 10 = ½(5 × 12) = 30',
      tag: 'Gauss Pairing',
      ariaLabel: 'Rising staircase 2..10 paired with inverted complement forming 5 by 12 rectangle halved to 30',
      rects,
      labels: [
        { x: 320, y: 288, text: '5 cols × (2+10) ÷ 2 = 30', tone: 'ok', fontSize: 21 },
      ],
    };
  })(),

  'series-square-split': {
    badge: '½ + ¼ + ⅛ + 1/16 + … = 1',
    tag: '|r| = 0.5 < 1',
    ariaLabel: 'Unit square geometrically subdivided into halves, quarters, eighths, and sixteenths summing to 1',
    rects: [
      { x: 160, y: 90, w: 160, h: 196, tone: 'focus', fillOpacity: 0.24, strokeWidth: 2.8 },
      { x: 320, y: 90, w: 160, h: 98, tone: 'given', fillOpacity: 0.24, strokeWidth: 2.8 },
      { x: 320, y: 188, w: 80, h: 98, tone: 'ok', fillOpacity: 0.26, strokeWidth: 2.6 },
      { x: 400, y: 188, w: 80, h: 49, tone: 'focus', fillOpacity: 0.18, strokeWidth: 2.4 },
      { x: 400, y: 237, w: 40, h: 49, tone: 'given', fillOpacity: 0.18, strokeWidth: 2 },
      { x: 440, y: 237, w: 40, h: 49, tone: 'structure', fillOpacity: 0.12, strokeWidth: 2 },
    ],
    dots: [{ x: 480, y: 286, tone: 'ok', r: 6 }],
    labels: [
      { x: 240, y: 188, text: '½', tone: 'focus', fontSize: 25, pill: false },
      { x: 400, y: 139, text: '¼', tone: 'given', fontSize: 24, pill: false },
      { x: 360, y: 237, text: '⅛', tone: 'ok', fontSize: 22, pill: false },
      { x: 504, y: 268, text: '→ 1.0', tone: 'ok', fontSize: 22, anchor: 'start' },
    ],
  },

  'series-diverge': (() => {
    const vals = [1, 1.5, 2.25, 3.38, 5.06];
    const baseY = 268;
    return {
      badge: '1 + 1.5 + 2.25 + 3.38 + … → +∞',
      tag: '|r| = 1.5 ≥ 1 Diverges',
      ariaLabel: 'Diverging geometric terms growing exponentially upward toward positive infinity',
      lines: [{ x1: 80, y1: baseY, x2: 560, y2: baseY, tone: 'structure', width: 2.2 }],
      rects: vals.map((v, i) => ({
        x: 112 + i * 88,
        y: baseY - v * 34,
        w: 56,
        h: v * 34,
        rx: 6,
        tone: 'error' as const,
        fillOpacity: 0.24,
        strokeWidth: 2.6,
      })),
      vectors: [{ x1: 140, y1: 214, x2: 498, y2: 76, tone: 'error', width: 3.4 }],
      labels: [
        { x: 244, y: 122, text: 'r = 1.5 ≥ 1 → ∞', tone: 'error', fontSize: 22 },
      ],
    };
  })(),

  'secant-to-tangent': (() => {
    const [px, py] = mapPt(1.5, 1.125, -0.5, 3.6, -0.4, 5);
    const [qx, qy] = mapPt(2.8, 3.92, -0.5, 3.6, -0.4, 5);
    return {
      badge: 'f(x)=0.5x²: m_sec → m_tan = 1.5 as h → 0',
      tag: 'Secant → Tangent',
      ariaLabel: 'Secant line snapping onto tangent line at P as step h shrinks toward zero',
      axes: { xMin: -0.5, xMax: 3.6, yMin: -0.4, yMax: 5, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => 0.5 * x * x, -0.5, 3.6, -0.4, 5), tone: 'given', width: 4 },
        { d: plotPath((x) => (x >= 0.3 ? 1.5 * (x - 1.5) + 1.125 : null), -0.5, 3.6, -0.4, 5), tone: 'ok', width: 3.4, dashed: true },
        { d: plotPath((x) => (x >= 0.7 && x <= 3.2 ? 2.15 * (x - 1.5) + 1.125 : null), -0.5, 3.6, -0.4, 5), tone: 'focus', width: 3.8 },
      ],
      vectors: [{ x1: qx - 18, y1: qy - 12, x2: px + 14, y2: py - 24, tone: 'focus', width: 3, headSize: 10 }],
      dots: [
        { x: px, y: py, tone: 'ok', r: 7.5 },
        { x: qx, y: qy, tone: 'focus', r: 7.5 },
      ],
      labels: [
        { x: px + 18, y: py + 24, text: 'Tangent', tone: 'ok', fontSize: 21, anchor: 'start' },
        { x: qx - 22, y: qy - 6, text: 'h → 0', tone: 'focus', fontSize: 22, anchor: 'end' },
      ],
    };
  })(),

  'limit-approach': (() => {
    const [cx, cy] = mapPt(2, 3, -1, 4.5, 0, 5);
    const [lx, ly] = mapPt(0.9, 1.9, -1, 4.5, 0, 5);
    const [rx, ry] = mapPt(3.2, 4.2, -1, 4.5, 0, 5);
    return {
      badge: 'lim x→2⁻ (3) = lim x→2⁺ (3) = 3',
      tag: 'Two-Sided Limit',
      ariaLabel: 'Left and right paths converging along curve to target height L = 3 at x = 2',
      axes: { xMin: -1, xMax: 4.5, yMin: 0, yMax: 5, xLabel: 'x', yLabel: 'y' },
      lines: [
        { x1: 56, y1: cy, x2: cx, y2: cy, tone: 'ok', width: 2.2, dashed: true },
        { x1: cx, y1: cy, x2: cx, y2: 294, tone: 'structure', width: 2.2, dashed: true },
      ],
      curves: [{ d: plotPath((x) => (x >= -0.6 && x <= 3.8 ? 0.4 * (x - 2) * (x - 2) + (x - 2) + 3 : null), -1, 4.5, 0, 5), tone: 'focus', width: 4 }],
      vectors: [
        { x1: lx, y1: ly - 24, x2: cx - 18, y2: cy - 18, tone: 'given', width: 3.4, headSize: 10 },
        { x1: rx, y1: ry - 20, x2: cx + 18, y2: cy - 18, tone: 'ok', width: 3.4, headSize: 10 },
      ],
      dots: [{ x: cx, y: cy, tone: 'ok', r: 8, ring: true }],
      labels: [
        { x: cx - 22, y: cy - 42, text: 'x→2⁻', tone: 'given', fontSize: 21, anchor: 'end' },
        { x: cx + 22, y: cy - 42, text: 'x→2⁺', tone: 'ok', fontSize: 21, anchor: 'start' },
        { x: cx + 20, y: cy + 28, text: 'L = 3', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'continuity-hole': (() => {
    const [hx, hy] = mapPt(3, 6, 0, 5, 0, 8);
    const [dx, dy] = mapPt(3, 2, 0, 5, 0, 8);
    return {
      badge: 'lim x→3 = 6 ≠ f(3) = 2 (Discontinuous)',
      tag: 'Hole vs Value',
      ariaLabel: 'Removable hole at (3, 6) with displaced defined value dot at (3, 2)',
      axes: { xMin: 0, xMax: 5, yMin: 0, yMax: 8, xLabel: 'x', yLabel: 'y' },
      lines: [{ x1: hx, y1: hy + 9, x2: dx, y2: dy - 8, tone: 'error', width: 2.4, dashed: true }],
      curves: [
        { d: plotPath((x) => (x <= 2.82 ? x + 3 : null), 0, 5, 0, 8), tone: 'given', width: 4 },
        { d: plotPath((x) => (x >= 3.18 ? x + 3 : null), 0, 5, 0, 8), tone: 'given', width: 4 },
      ],
      dots: [
        { x: hx, y: hy, tone: 'error', r: 8.5, hollow: true },
        { x: dx, y: dy, tone: 'focus', r: 8 },
      ],
      labels: [
        { x: hx - 20, y: hy - 8, text: 'lim = 6', tone: 'error', fontSize: 21, anchor: 'end' },
        { x: dx + 20, y: dy, text: 'f(3) = 2', tone: 'focus', fontSize: 21, anchor: 'start' },
      ],
    };
  })(),
};
