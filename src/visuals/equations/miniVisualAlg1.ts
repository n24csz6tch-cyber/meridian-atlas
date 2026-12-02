import { EquationVisualKind, mapPt, plotPath } from './miniVisualKit';
import { MiniVisualSpec, bandBetweenCurvesD, polyD, segD } from './miniVisualTypes';

type Alg1Kind =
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
  | 'correlation-r';

export const ALG1_VISUALS: Record<Extract<EquationVisualKind, Alg1Kind>, MiniVisualSpec> = {
  'area-factor': {
    badge: '(x + 2)(x + 3) = x² + 5x + 6',
    tag: '2+3=5 · 2×3=6',
    ariaLabel: 'Area factorization rectangle for (x + 2)(x + 3) = x squared plus 5x plus 6',
    rects: [
      { x: 186, y: 112, w: 164, h: 104, tone: 'focus', fillOpacity: 0.22, strokeWidth: 2.8 },
      { x: 350, y: 112, w: 120, h: 104, tone: 'given', fillOpacity: 0.2, strokeWidth: 2.6 },
      { x: 186, y: 216, w: 164, h: 70, tone: 'ok', fillOpacity: 0.2, strokeWidth: 2.6 },
      { x: 350, y: 216, w: 120, h: 70, tone: 'focus', fillOpacity: 0.14, strokeWidth: 2.6 },
    ],
    dots: [{ x: 350, y: 216, tone: 'focus', r: 6 }],
    labels: [
      { x: 268, y: 86, text: 'x', tone: 'ink1', fontSize: 22, pill: false },
      { x: 410, y: 86, text: '+ 3', tone: 'given', fontSize: 22, pill: false },
      { x: 152, y: 164, text: 'x', tone: 'ink1', fontSize: 22, anchor: 'end', pill: false },
      { x: 152, y: 251, text: '+2', tone: 'ok', fontSize: 22, anchor: 'end', pill: false },
      { x: 268, y: 164, text: 'x²', tone: 'focus', fontSize: 24 },
      { x: 410, y: 164, text: '3x', tone: 'given', fontSize: 24 },
      { x: 268, y: 251, text: '2x', tone: 'ok', fontSize: 24 },
      { x: 410, y: 251, text: '6', tone: 'focus', fontSize: 24 },
    ],
  },

  'diff-squares': {
    badge: '7² − 3² = (7 − 3)(7 + 3) = 40',
    tag: 'a = 7, b = 3',
    ariaLabel: 'Difference of squares 7 squared minus 3 squared equals 4 times 10',
    rects: [
      { x: 74, y: 112, w: 148, h: 148, tone: 'focus', fillOpacity: 0.2, strokeWidth: 2.8 },
      { x: 158, y: 112, w: 64, h: 64, tone: 'error', fillOpacity: 0.22, strokeWidth: 2.4, dashed: true },
      { x: 344, y: 140, w: 220, h: 88, tone: 'given', fillOpacity: 0.22, strokeWidth: 2.8 },
    ],
    vectors: [{ x1: 244, y1: 186, x2: 322, y2: 186, tone: 'ok', width: 3.6 }],
    labels: [
      { x: 118, y: 204, text: '7²−3²', tone: 'focus', fontSize: 22 },
      { x: 190, y: 144, text: '−9', tone: 'error', fontSize: 21 },
      { x: 454, y: 112, text: '7 + 3 = 10', tone: 'given', fontSize: 22 },
      { x: 454, y: 184, text: '4 · 10 = 40', tone: 'ink1', fontSize: 23 },
      { x: 454, y: 258, text: 'height 7−3 = 4', tone: 'ok', fontSize: 21 },
    ],
  },

  'perfect-square': {
    badge: '(x + 3)² = x² + 6x + 9',
    tag: '2 wings = 6x',
    ariaLabel: 'Perfect square trinomial (x + 3) squared equals x squared plus 6x plus 9',
    rects: [
      { x: 118, y: 102, w: 124, h: 124, tone: 'focus', fillOpacity: 0.22, strokeWidth: 2.8 },
      { x: 242, y: 102, w: 70, h: 124, tone: 'given', fillOpacity: 0.22, strokeWidth: 2.6 },
      { x: 118, y: 226, w: 124, h: 70, tone: 'given', fillOpacity: 0.22, strokeWidth: 2.6 },
      { x: 242, y: 226, w: 70, h: 70, tone: 'ok', fillOpacity: 0.28, strokeWidth: 2.8 },
    ],
    dots: [{ x: 242, y: 226, tone: 'focus', r: 6 }],
    guides: [
      { x1: 312, y1: 164, x2: 374, y2: 146, tone: 'given' },
      { x1: 312, y1: 261, x2: 374, y2: 248, tone: 'ok' },
    ],
    labels: [
      { x: 180, y: 164, text: 'x²', tone: 'focus', fontSize: 24 },
      { x: 277, y: 164, text: '3x', tone: 'given', fontSize: 22 },
      { x: 180, y: 261, text: '3x', tone: 'given', fontSize: 22 },
      { x: 277, y: 261, text: '9', tone: 'ok', fontSize: 23 },
      { x: 378, y: 144, text: '2·(3x) = 6x', tone: 'given', fontSize: 22, anchor: 'start' },
      { x: 378, y: 248, text: '3² = 9 corner', tone: 'ok', fontSize: 22, anchor: 'start' },
    ],
  },

  'slope-triangle': (() => {
    const [x1, y1] = mapPt(1, 1, -1, 5, -1, 5);
    const [x2, y2] = mapPt(3, 4, -1, 5, -1, 5);
    return {
      badge: 'm = 3 / 2 = 1.5',
      tag: 'Δx=2, Δy=3',
      ariaLabel: 'Slope triangle from (1, 1) to (3, 4) with run 2 and rise 3',
      axes: { xMin: -1, xMax: 5, yMin: -1, yMax: 5, xLabel: 'x', yLabel: 'y' },
      areas: [{ d: polyD([[x1, y1], [x2, y1], [x2, y2]]), tone: 'given', fillOpacity: 0.16 }],
      curves: [
        { d: plotPath((x) => 1.5 * x - 0.5, -1, 5, -1, 5), tone: 'focus', width: 4 },
        { d: segD(x1, y1, x2, y1), tone: 'given', width: 3.2, dashed: true },
        { d: segD(x2, y1, x2, y2), tone: 'ok', width: 3.4 },
      ],
      rightAngles: [{ vx: x2, vy: y1, dir1Deg: 180, dir2Deg: 90, size: 16, tone: 'ok' }],
      dots: [
        { x: x1, y: y1, tone: 'given' },
        { x: x2, y: y2, tone: 'focus' },
      ],
      labels: [
        { x: (x1 + x2) / 2, y: y1 + 26, text: 'Δx = 2', tone: 'given', fontSize: 22 },
        { x: x2 + 16, y: (y1 + y2) / 2, text: 'Δy = 3', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'slope-intercept': (() => {
    const [x0, y0] = mapPt(0, 0, -3, 4, -1, 4.5);
    const [bx, by] = mapPt(0, 2, -3, 4, -1, 4.5);
    const [px, py] = mapPt(2, 3, -3, 4, -1, 4.5);
    return {
      badge: 'y = 0.5x + 2',
      tag: 'b = 2 at (0, 2)',
      ariaLabel: 'Line y equals 0.5x plus 2 crossing y-axis at (0, 2)',
      axes: { xMin: -3, xMax: 4, yMin: -1, yMax: 4.5, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => 0.5 * x + 2, -3, 4, -1, 4.5), tone: 'focus', width: 4 },
        { d: segD(x0, y0, bx, by), tone: 'ok', width: 4 },
      ],
      dots: [
        { x: bx, y: by, tone: 'ok', r: 8, ring: true },
        { x: px, y: py, tone: 'given', r: 6 },
      ],
      guides: [{ x1: bx, y1: by, x2: bx - 44, y2: by - 22, tone: 'ok' }],
      labels: [
        { x: bx - 48, y: by - 26, text: '(0, 2) b=2', tone: 'ok', fontSize: 22, anchor: 'end' },
        { x: px + 14, y: py + 24, text: 'm = +0.5', tone: 'given', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'point-slope': (() => {
    const [ax, ay] = mapPt(2, 3, -1, 5, -1, 5);
    const [xx, xy] = mapPt(2, 0, -1, 5, -1, 5);
    const [yx, yy] = mapPt(0, 3, -1, 5, -1, 5);
    return {
      badge: 'y − 3 = 0.8(x − 2)',
      tag: 'Anchor (2, 3)',
      ariaLabel: 'Point-slope line anchored at (2, 3) with slope 0.8',
      axes: { xMin: -1, xMax: 5, yMin: -1, yMax: 5, xLabel: 'x', yLabel: 'y' },
      lines: [
        { x1: ax, y1: ay, x2: xx, y2: xy, tone: 'given', width: 2.2, dashed: true },
        { x1: ax, y1: ay, x2: yx, y2: yy, tone: 'given', width: 2.2, dashed: true },
      ],
      curves: [{ d: plotPath((x) => 0.8 * (x - 2) + 3, -1, 5, -1, 5), tone: 'focus', width: 4 }],
      dots: [{ x: ax, y: ay, tone: 'ok', r: 8, ring: true }],
      guides: [{ x1: ax, y1: ay, x2: ax + 46, y2: ay - 26, tone: 'ok' }],
      labels: [
        { x: ax + 50, y: ay - 28, text: 'Anchor (2, 3)', tone: 'ok', fontSize: 22, anchor: 'start' },
        { x: xx, y: xy + 24, text: 'x₀=2', tone: 'given', fontSize: 21 },
      ],
    };
  })(),

  'exponent-product': {
    badge: '2³ · 2² = 2^(3+2) = 2⁵ = 32',
    tag: '3 + 2 = 5',
    ariaLabel: 'Exponent product rule 2 cubed times 2 squared equals 2 to the fifth equals 32',
    rects: [
      { x: 74, y: 104, w: 56, h: 48, rx: 10, tone: 'focus', fillOpacity: 0.22, strokeWidth: 2.6 },
      { x: 138, y: 104, w: 56, h: 48, rx: 10, tone: 'focus', fillOpacity: 0.22, strokeWidth: 2.6 },
      { x: 202, y: 104, w: 56, h: 48, rx: 10, tone: 'focus', fillOpacity: 0.22, strokeWidth: 2.6 },
      { x: 334, y: 104, w: 56, h: 48, rx: 10, tone: 'given', fillOpacity: 0.22, strokeWidth: 2.6 },
      { x: 398, y: 104, w: 56, h: 48, rx: 10, tone: 'given', fillOpacity: 0.22, strokeWidth: 2.6 },
      { x: 96, y: 222, w: 360, h: 56, rx: 12, tone: 'ok', fillOpacity: 0.2, strokeWidth: 2.8 },
    ],
    vectors: [
      { x1: 166, y1: 162, x2: 230, y2: 214, tone: 'focus', width: 3 },
      { x1: 394, y1: 162, x2: 330, y2: 214, tone: 'given', width: 3 },
    ],
    labels: [
      { x: 102, y: 128, text: '2', tone: 'focus', fontSize: 22, pill: false },
      { x: 166, y: 128, text: '2', tone: 'focus', fontSize: 22, pill: false },
      { x: 230, y: 128, text: '2', tone: 'focus', fontSize: 22, pill: false },
      { x: 296, y: 128, text: '·', tone: 'ink1', fontSize: 26, pill: false },
      { x: 362, y: 128, text: '2', tone: 'given', fontSize: 22, pill: false },
      { x: 426, y: 128, text: '2', tone: 'given', fontSize: 22, pill: false },
      { x: 528, y: 128, text: '3 + 2', tone: 'ink2', fontSize: 22 },
      { x: 276, y: 250, text: '2·2·2·2·2 = 2⁵ = 32', tone: 'ok', fontSize: 23, pill: false },
    ],
  },

  'rational-exponent': {
    badge: '8^(2/3) = (³√8)² = 2² = 4',
    tag: '÷3 root · ^2 pow',
    ariaLabel: 'Rational exponent pipeline 8 to the two-thirds equals cube root of 8 squared equals 4',
    rects: [
      { x: 56, y: 168, w: 108, h: 68, rx: 14, tone: 'ink1', fillOpacity: 0.08, strokeWidth: 2.6 },
      { x: 266, y: 168, w: 108, h: 68, rx: 14, tone: 'given', fillOpacity: 0.2, strokeWidth: 2.8 },
      { x: 476, y: 168, w: 108, h: 68, rx: 14, tone: 'ok', fillOpacity: 0.22, strokeWidth: 2.8 },
    ],
    vectors: [
      { x1: 170, y1: 202, x2: 260, y2: 202, tone: 'given', width: 3.6 },
      { x1: 380, y1: 202, x2: 470, y2: 202, tone: 'ok', width: 3.6 },
    ],
    labels: [
      { x: 110, y: 202, text: '8', tone: 'ink1', fontSize: 26, pill: false },
      { x: 320, y: 202, text: '2', tone: 'given', fontSize: 26, pill: false },
      { x: 530, y: 202, text: '4', tone: 'ok', fontSize: 26, pill: false },
      { x: 215, y: 132, text: '³√ (1/3)', tone: 'given', fontSize: 22 },
      { x: 425, y: 132, text: '( )² (×2)', tone: 'focus', fontSize: 22 },
      { x: 320, y: 274, text: 'Denom = Root · Num = Power', tone: 'ink2', fontSize: 21 },
    ],
  },

  'radical-curve': (() => {
    const [hx, hy] = mapPt(-1, 0, -3, 5, -1, 5);
    const [px, py] = mapPt(3, 4, -3, 5, -1, 5);
    return {
      badge: 'f(x) = 2√(x + 1) ⇒ x ≥ −1',
      tag: 'Domain x ≥ −1',
      ariaLabel: 'Radical curve f(x) = 2 square root of x plus 1 starting at (-1, 0)',
      axes: { xMin: -3, xMax: 5, yMin: -1, yMax: 5, xLabel: 'x', yLabel: 'y' },
      rects: [{ x: 56, y: 72, w: hx - 56, h: 222, tone: 'error', fillOpacity: 0.12, strokeWidth: 0 }],
      lines: [{ x1: hx, y1: 72, x2: hx, y2: 294, tone: 'error', width: 2.6, dashed: true }],
      curves: [{ d: plotPath((x) => (x >= -1 ? 2 * Math.sqrt(x + 1) : null), -3, 5, -1, 5), tone: 'focus', width: 4 }],
      dots: [
        { x: hx, y: hy, tone: 'ok', r: 8, ring: true },
        { x: px, y: py, tone: 'given', r: 7 },
      ],
      labels: [
        { x: 120, y: 142, text: 'x < −1 ∉ ℝ', tone: 'error', fontSize: 21 },
        { x: hx + 16, y: hy + 28, text: '(−1, 0)', tone: 'ok', fontSize: 22, anchor: 'start' },
        { x: px, y: py + 30, text: '(3, 4)', tone: 'given', fontSize: 22 },
      ],
    };
  })(),

  'line-intersection': (() => {
    const [ix, iy] = mapPt(2, 3, -1, 5, -1, 5);
    const [xx, xy] = mapPt(2, 0, -1, 5, -1, 5);
    const [yx, yy] = mapPt(0, 3, -1, 5, -1, 5);
    return {
      badge: 'x + 1 = −x + 5 ⇒ (2, 3)',
      tag: 'Unique Crossing',
      ariaLabel: 'Lines y = x + 1 and y = -x + 5 intersecting at (2, 3)',
      axes: { xMin: -1, xMax: 5, yMin: -1, yMax: 5, xLabel: 'x', yLabel: 'y' },
      lines: [
        { x1: ix, y1: iy, x2: xx, y2: xy, tone: 'structure', width: 2.2, dashed: true },
        { x1: ix, y1: iy, x2: yx, y2: yy, tone: 'structure', width: 2.2, dashed: true },
      ],
      curves: [
        { d: plotPath((x) => x + 1, -1, 5, -1, 5), tone: 'focus', width: 4 },
        { d: plotPath((x) => -x + 5, -1, 5, -1, 5), tone: 'given', width: 4 },
      ],
      dots: [{ x: ix, y: iy, tone: 'ok', r: 8, ring: true }],
      guides: [{ x1: ix, y1: iy, x2: ix + 56, y2: iy - 28, tone: 'ok' }],
      labels: [
        { x: ix + 60, y: iy - 30, text: '(2, 3)', tone: 'ok', fontSize: 23, anchor: 'start' },
      ],
    };
  })(),

  'linear-pencil': (() => {
    const [px, py] = mapPt(3, 1, -1, 5, -1, 4.5);
    const [vxTop, vyTop] = mapPt(3, 4.5, -1, 5, -1, 4.5);
    const [vxBot, vyBot] = mapPt(3, -1, -1, 5, -1, 4.5);
    return {
      badge: 'L₁ + λL₂ pivots at (3, 1)',
      tag: 'x = 3 Eliminated',
      ariaLabel: 'Pencil of linear combinations rotating through pivot (3, 1)',
      axes: { xMin: -1, xMax: 5, yMin: -1, yMax: 4.5, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => -2 * x + 7, -1, 5, -1, 4.5), tone: 'focus', width: 3.4 },
        { d: plotPath((x) => x - 2, -1, 5, -1, 4.5), tone: 'given', width: 3.4 },
        { d: plotPath((x) => 0.25 * x + 0.25, -1, 5, -1, 4.5), tone: 'structure', width: 2.6, dashed: true },
        { d: segD(vxBot, vyBot, vxTop, vyTop), tone: 'ok', width: 4 },
      ],
      arcs: [{ cx: px, cy: py, r: 46, startDeg: 25, endDeg: 90, tone: 'ok', fillOpacity: 0.16 }],
      dots: [{ x: px, y: py, tone: 'focus', r: 8, ring: true }],
      labels: [
        { x: px + 24, y: py - 38, text: 'x = 3', tone: 'ok', fontSize: 22, anchor: 'start' },
        { x: px - 26, y: py + 34, text: 'Pivot (3, 1)', tone: 'focus', fontSize: 22, anchor: 'end' },
      ],
    };
  })(),

  'parallel-lines': (() => {
    const [ax, ay1] = mapPt(1, 0.1, -2, 4, -2, 4);
    const [, ay2] = mapPt(1, 2.6, -2, 4, -2, 4);
    return {
      badge: 'm₁ = m₂ = 0.6, b₁ ≠ b₂ ⇒ ∅',
      tag: 'Gap Δb = 2.5',
      ariaLabel: 'Two parallel lines with equal slope 0.6 and gap 2.5 that never intersect',
      axes: { xMin: -2, xMax: 4, yMin: -2, yMax: 4, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => 0.6 * x + 2.0, -2, 4, -2, 4), tone: 'focus', width: 4 },
        { d: plotPath((x) => 0.6 * x - 0.5, -2, 4, -2, 4), tone: 'given', width: 4 },
      ],
      vectors: [
        { x1: ax, y1: ay1, x2: ax, y2: ay2, tone: 'error', width: 2.8, headSize: 10 },
        { x1: ax, y1: ay2, x2: ax, y2: ay1, tone: 'error', width: 2.8, headSize: 10 },
      ],
      labels: [
        { x: ax + 18, y: (ay1 + ay2) / 2, text: 'Δb = 2.5 (∅)', tone: 'error', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'half-plane': (() => {
    const [ax, ay] = mapPt(-2, -0.7, -2, 4, -1, 4);
    const [bx, by] = mapPt(4, 2.9, -2, 4, -1, 4);
    const [tx, ty] = mapPt(0, 2, -2, 4, -1, 4);
    const [ox, oy] = mapPt(0, 0, -2, 4, -1, 4);
    return {
      badge: 'y ≥ 0.6x + 0.5 · Test (0, 2) ✓',
      tag: 'Solid Boundary',
      ariaLabel: 'Shaded upper half-plane for y greater than or equal to 0.6x plus 0.5',
      axes: { xMin: -2, xMax: 4, yMin: -1, yMax: 4, xLabel: 'x', yLabel: 'y' },
      areas: [{ d: polyD([[ax, ay], [bx, by], [bx, 72], [ax, 72]]), tone: 'given', fillOpacity: 0.2 }],
      curves: [{ d: segD(ax, ay, bx, by), tone: 'focus', width: 4.2 }],
      dots: [
        { x: tx, y: ty, tone: 'ok', r: 7.5 },
        { x: ox, y: oy, tone: 'error', r: 7 },
      ],
      labels: [
        { x: tx + 16, y: ty - 14, text: '(0,2) ≥ ✓', tone: 'ok', fontSize: 22, anchor: 'start' },
        { x: ox + 16, y: oy + 20, text: '(0,0) ✗', tone: 'error', fontSize: 21, anchor: 'start' },
      ],
    };
  })(),

  'feasible-wedge': (() => {
    const [xV, yV] = mapPt(3, 1.5, -1, 5, -1, 4.5);
    const [xB, yB] = mapPt(0, 3.6, -1, 5, -1, 4.5);
    const [fx, fy] = mapPt(1, 1.8, -1, 5, -1, 4.5);
    return {
      badge: 'y ≥ 0.5x ∧ y ≤ −0.7x + 3.6',
      tag: 'Corner (3, 1.5)',
      ariaLabel: 'Feasible wedge enclosed between two inequality rays meeting at (3, 1.5)',
      axes: { xMin: -1, xMax: 5, yMin: -1, yMax: 4.5, xLabel: 'x', yLabel: 'y' },
      areas: [{ d: polyD([[56, 260], [xV, yV], [56, 72]]), tone: 'ok', fillOpacity: 0.22 }],
      curves: [
        { d: plotPath((x) => 0.5 * x, -1, 5, -1, 4.5), tone: 'given', width: 3.6 },
        { d: plotPath((x) => -0.7 * x + 3.6, -1, 5, -1, 4.5), tone: 'focus', width: 3.6 },
      ],
      dots: [
        { x: xV, y: yV, tone: 'focus', r: 7.5, ring: true },
        { x: fx, y: fy, tone: 'ok', r: 7 },
      ],
      labels: [
        { x: fx - 24, y: fy, text: 'Feasible ✓', tone: 'ok', fontSize: 22, anchor: 'end' },
        { x: xV + 14, y: yV - 22, text: '(3, 1.5)', tone: 'focus', fontSize: 22, anchor: 'start' },
        { x: xB + 22, y: yB - 14, text: 'upper', tone: 'ink3', fontSize: 18, pill: false },
      ],
    };
  })(),

  'boundary-dashed': (() => {
    const [ax, ay] = mapPt(-2, -0.8, -2, 4, -1, 4);
    const [bx, by] = mapPt(4, 2.8, -2, 4, -1, 4);
    const [hx, hy] = mapPt(2, 1.6, -2, 4, -1, 4);
    return {
      badge: 'y > 0.6x + 0.4 ⇒ (2, 1.6) ∉',
      tag: 'Strict Dashed >',
      ariaLabel: 'Dashed boundary inequality y > 0.6x + 0.4 excluding point (2, 1.6) on the line',
      axes: { xMin: -2, xMax: 4, yMin: -1, yMax: 4, xLabel: 'x', yLabel: 'y' },
      areas: [{ d: polyD([[ax, ay], [bx, by], [bx, 72], [ax, 72]]), tone: 'given', fillOpacity: 0.16 }],
      curves: [{ d: segD(ax, ay, bx, by), tone: 'error', width: 4.2, dashed: true }],
      dots: [{ x: hx, y: hy, tone: 'error', r: 8, hollow: true }],
      guides: [{ x1: hx, y1: hy, x2: hx + 28, y2: hy + 42, tone: 'error' }],
      labels: [
        { x: hx + 32, y: hy + 46, text: '1.6 > 1.6 ✗', tone: 'error', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'abs-v-shift': (() => {
    const [ox, oy] = mapPt(0, 0, -2, 5, -1, 4.5);
    const [mx, my] = mapPt(2, 0, -2, 5, -1, 4.5);
    const [vx, vy] = mapPt(2, 1, -2, 5, -1, 4.5);
    return {
      badge: 'f(x) = |x − 2| + 1 ⇒ V(2, 1)',
      tag: 'Right 2, Up 1',
      ariaLabel: 'Absolute value graph shifted right 2 and up 1 to vertex (2, 1)',
      axes: { xMin: -2, xMax: 5, yMin: -1, yMax: 4.5, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => Math.abs(x), -2, 5, -1, 4.5), tone: 'structure', width: 2.4, dashed: true },
        { d: plotPath((x) => Math.abs(x - 2) + 1, -2, 5, -1, 4.5), tone: 'focus', width: 4.2 },
      ],
      vectors: [
        { x1: ox, y1: oy, x2: mx, y2: my, tone: 'given', width: 3 },
        { x1: mx, y1: my, x2: vx, y2: vy, tone: 'ok', width: 3 },
      ],
      dots: [{ x: vx, y: vy, tone: 'ok', r: 8, ring: true }],
      labels: [
        { x: (ox + mx) / 2, y: oy + 26, text: '+2', tone: 'given', fontSize: 22 },
        { x: vx + 20, y: vy + 18, text: 'V(2, 1)', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'abs-distance': {
    badge: '|x − 4| = 2 ⇒ x ∈ {2, 6}',
    tag: 'Distance d = 2',
    ariaLabel: '1D number line showing x = 2 and x = 6 at distance 2 from center 4',
    lines: [
      { x1: 72, y1: 228, x2: 568, y2: 228, tone: 'structure', width: 3 },
      { x1: 112, y1: 218, x2: 112, y2: 238, tone: 'structure', width: 2 },
      { x1: 216, y1: 216, x2: 216, y2: 240, tone: 'given', width: 2.8 },
      { x1: 320, y1: 212, x2: 320, y2: 244, tone: 'focus', width: 3 },
      { x1: 424, y1: 216, x2: 424, y2: 240, tone: 'ok', width: 2.8 },
      { x1: 528, y1: 218, x2: 528, y2: 238, tone: 'structure', width: 2 },
    ],
    curves: [
      { d: 'M 320,214 Q 268,142 216,214', tone: 'given', width: 3.8 },
      { d: 'M 320,214 Q 372,142 424,214', tone: 'ok', width: 3.8 },
    ],
    dots: [
      { x: 216, y: 228, tone: 'given', r: 8 },
      { x: 320, y: 228, tone: 'focus', r: 8, ring: true },
      { x: 424, y: 228, tone: 'ok', r: 8 },
    ],
    labels: [
      { x: 256, y: 140, text: '−2', tone: 'given', fontSize: 22 },
      { x: 384, y: 140, text: '+2', tone: 'ok', fontSize: 22 },
      { x: 216, y: 274, text: '2', tone: 'given', fontSize: 23 },
      { x: 320, y: 274, text: 'center 4', tone: 'focus', fontSize: 22 },
      { x: 424, y: 274, text: '6', tone: 'ok', fontSize: 23 },
    ],
  },

  'piecewise-step': (() => {
    const [ox, oy] = mapPt(1, 3, -2, 4, -1, 4.5);
    const [cx, cy] = mapPt(1, 0.5, -2, 4, -1, 4.5);
    return {
      badge: 'x < 1: x+2 · x ≥ 1: 0.5x²',
      tag: 'Jump at x = 1',
      ariaLabel: 'Piecewise graph jumping from open circle (1, 3) to solid dot (1, 0.5)',
      axes: { xMin: -2, xMax: 4, yMin: -1, yMax: 4.5, xLabel: 'x', yLabel: 'y' },
      lines: [{ x1: ox, y1: 72, x2: ox, y2: 294, tone: 'structure', width: 2.2, dashed: true }],
      curves: [
        { d: plotPath((x) => (x < 0.96 ? x + 2 : null), -2, 4, -1, 4.5), tone: 'given', width: 4 },
        { d: plotPath((x) => (x >= 1 && x <= 3.1 ? 0.5 * x * x : null), -2, 4, -1, 4.5), tone: 'focus', width: 4 },
      ],
      dots: [
        { x: ox, y: oy, tone: 'error', r: 8, hollow: true },
        { x: cx, y: cy, tone: 'ok', r: 8 },
      ],
      labels: [
        { x: ox - 18, y: oy - 10, text: 'x<1 (open)', tone: 'error', fontSize: 21, anchor: 'end' },
        { x: cx + 18, y: cy + 8, text: 'x≥1 (solid)', tone: 'ok', fontSize: 21, anchor: 'start' },
      ],
    };
  })(),

  'exp-growth': (() => {
    const pts = [0, 1, 2].map((x) => ({ x, y: Math.pow(2, x), ...{ pt: mapPt(x, Math.pow(2, x), -1.2, 2.8, -0.2, 5) } }));
    const basePts = [0, 1, 2].map((x) => mapPt(x, 0, -1.2, 2.8, -0.2, 5));
    return {
      badge: 'f(x) = 1 · 2ˣ → 1, 2, 4',
      tag: '×2 Every Step',
      ariaLabel: 'Exponential growth curve 2 to the x doubling from 1 to 2 to 4',
      axes: { xMin: -1.2, xMax: 2.8, yMin: -0.2, yMax: 5, xLabel: 'x', yLabel: 'y' },
      rects: pts.map((p, i) => ({
        x: p.pt[0] - 18,
        y: p.pt[1],
        w: 36,
        h: basePts[i][1] - p.pt[1],
        tone: 'ok',
        fillOpacity: 0.18,
        strokeWidth: 2,
      })),
      curves: [{ d: plotPath((x) => Math.pow(2, x), -1.2, 2.8, -0.2, 5), tone: 'focus', width: 4.2 }],
      dots: pts.map((p) => ({ x: p.pt[0], y: p.pt[1], tone: 'ok', r: 7 })),
      labels: [
        { x: pts[0].pt[0] - 24, y: pts[0].pt[1] - 16, text: '1', tone: 'ok', fontSize: 22, anchor: 'end' },
        { x: pts[1].pt[0] - 24, y: pts[1].pt[1] - 16, text: '2 (×2)', tone: 'ok', fontSize: 22, anchor: 'end' },
        { x: pts[2].pt[0] - 24, y: pts[2].pt[1], text: '4 (×2)', tone: 'focus', fontSize: 22, anchor: 'end' },
      ],
    };
  })(),

  'exp-decay': (() => {
    const pts = [0, 1, 2, 3].map((x) => ({ x, y: 4 * Math.pow(0.5, x), pt: mapPt(x, 4 * Math.pow(0.5, x), -0.4, 3.6, -0.2, 4.6) }));
    const basePts = [0, 1, 2, 3].map((x) => mapPt(x, 0, -0.4, 3.6, -0.2, 4.6));
    return {
      badge: 'f(x) = 4·(0.5)ˣ → 4, 2, 1, 0.5',
      tag: 'Half-Life ×½',
      ariaLabel: 'Exponential decay halving from 4 to 2 to 1 to 0.5',
      axes: { xMin: -0.4, xMax: 3.6, yMin: -0.2, yMax: 4.6, xLabel: 't', yLabel: 'y' },
      rects: pts.map((p, i) => ({
        x: p.pt[0] - 16,
        y: p.pt[1],
        w: 32,
        h: basePts[i][1] - p.pt[1],
        tone: 'given',
        fillOpacity: 0.18,
        strokeWidth: 2,
      })),
      curves: [{ d: plotPath((x) => 4 * Math.pow(0.5, x), -0.4, 3.6, -0.2, 4.6), tone: 'given', width: 4.2 }],
      dots: pts.map((p) => ({ x: p.pt[0], y: p.pt[1], tone: 'focus', r: 7 })),
      labels: [
        { x: pts[0].pt[0] + 24, y: pts[0].pt[1], text: '4', tone: 'focus', fontSize: 22, anchor: 'start' },
        { x: pts[1].pt[0] + 22, y: pts[1].pt[1] - 14, text: '2 (×½)', tone: 'given', fontSize: 22, anchor: 'start' },
        { x: pts[2].pt[0] + 20, y: pts[2].pt[1] - 18, text: '1', tone: 'given', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'exp-asymptote': (() => {
    const [, ay] = mapPt(0, 1, -3.5, 2.5, -0.5, 4.8);
    const [yx, yy] = mapPt(0, 2, -3.5, 2.5, -0.5, 4.8);
    return {
      badge: 'y = 2ˣ + 1 ⇒ y → 1 as x → −∞',
      tag: 'Asymptote y = 1',
      ariaLabel: 'Exponential curve y = 2^x + 1 approaching horizontal asymptote y = 1',
      axes: { xMin: -3.5, xMax: 2.5, yMin: -0.5, yMax: 4.8, xLabel: 'x', yLabel: 'y' },
      rects: [{ x: 56, y: ay, w: 528, h: 294 - ay, tone: 'error', fillOpacity: 0.1, strokeWidth: 0 }],
      lines: [{ x1: 56, y1: ay, x2: 584, y2: ay, tone: 'error', width: 3, dashed: true }],
      curves: [{ d: plotPath((x) => Math.pow(2, x) + 1, -3.5, 2.5, -0.5, 4.8), tone: 'focus', width: 4.2 }],
      dots: [{ x: yx, y: yy, tone: 'ok', r: 7.5 }],
      labels: [
        { x: 146, y: ay + 24, text: 'Asymptote y = 1', tone: 'error', fontSize: 22 },
        { x: yx + 18, y: yy - 14, text: '(0, 2)', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'parabola-vertex': (() => {
    const [vx, vy] = mapPt(2, -1, -1, 5, -2, 4.2);
    const [lx, ly] = mapPt(0.5, 1.25, -1, 5, -2, 4.2);
    const [rx, ry] = mapPt(3.5, 1.25, -1, 5, -2, 4.2);
    return {
      badge: 'f(x) = (x − 2)² − 1 ⇒ V(2, −1)',
      tag: 'Symmetry x = 2',
      ariaLabel: 'Parabola vertex form (x - 2) squared minus 1 with vertex at (2, -1)',
      axes: { xMin: -1, xMax: 5, yMin: -2, yMax: 4.2, xLabel: 'x', yLabel: 'y' },
      lines: [
        { x1: vx, y1: 72, x2: vx, y2: 294, tone: 'given', width: 2.6, dashed: true },
        { x1: lx, y1: ly, x2: rx, y2: ry, tone: 'structure', width: 2.2, dashed: true },
      ],
      curves: [{ d: plotPath((x) => (x - 2) * (x - 2) - 1, -1, 5, -2, 4.2), tone: 'focus', width: 4.2 }],
      dots: [
        { x: vx, y: vy, tone: 'ok', r: 8, ring: true },
        { x: lx, y: ly, tone: 'given', r: 6 },
        { x: rx, y: ry, tone: 'given', r: 6 },
      ],
      labels: [
        { x: vx + 18, y: vy + 6, text: 'V(2, −1)', tone: 'ok', fontSize: 22, anchor: 'start' },
        { x: vx + 14, y: 94, text: 'x = 2', tone: 'given', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'parabola-discriminant': (() => {
    const [r1x, r1y] = mapPt(0.5 - Math.sqrt(3), 0, -2.5, 4.5, -2.2, 4);
    const [r2x, r2y] = mapPt(0.5 + Math.sqrt(3), 0, -2.5, 4.5, -2.2, 4);
    const [tx, ty] = mapPt(0.5, 0, -2.5, 4.5, -2.2, 4);
    return {
      badge: 'Δ = 8 (2 roots) · Δ = 0 (1) · Δ = −4 (0)',
      tag: 'b² − 4ac',
      ariaLabel: 'Three parabolas illustrating positive, zero, and negative discriminant cases',
      axes: { xMin: -2.5, xMax: 4.5, yMin: -2.2, yMax: 4, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => 0.5 * (x - 0.5) ** 2 - 1.5, -2.5, 4.5, -2.2, 4), tone: 'ok', width: 3.6 },
        { d: plotPath((x) => 0.5 * (x - 0.5) ** 2, -2.5, 4.5, -2.2, 4), tone: 'focus', width: 3.6 },
        { d: plotPath((x) => 0.5 * (x - 0.5) ** 2 + 1.4, -2.5, 4.5, -2.2, 4), tone: 'error', width: 3.6 },
      ],
      dots: [
        { x: r1x, y: r1y, tone: 'ok', r: 6.5 },
        { x: r2x, y: r2y, tone: 'ok', r: 6.5 },
        { x: tx, y: ty, tone: 'focus', r: 7 },
      ],
      labels: [
        { x: 540, y: 102, text: 'Δ < 0 (0)', tone: 'error', fontSize: 21, anchor: 'end' },
        { x: 540, y: 162, text: 'Δ = 0 (1)', tone: 'focus', fontSize: 21, anchor: 'end' },
        { x: 540, y: 248, text: 'Δ > 0 (2)', tone: 'ok', fontSize: 21, anchor: 'end' },
      ],
    };
  })(),

  'parabola-standard': (() => {
    const [yx, yy] = mapPt(0, -1, -1.5, 3.5, -2.8, 3.2);
    const [vx, vy] = mapPt(1, -2, -1.5, 3.5, -2.8, 3.2);
    return {
      badge: 'f(x) = x² − 2x − 1 ⇒ c = −1, h = 1',
      tag: 'h = −b/2a = 1',
      ariaLabel: 'Standard form parabola highlighting y-intercept (0, -1) and symmetry axis h = 1',
      axes: { xMin: -1.5, xMax: 3.5, yMin: -2.8, yMax: 3.2, xLabel: 'x', yLabel: 'y' },
      lines: [{ x1: vx, y1: 72, x2: vx, y2: 294, tone: 'ok', width: 2.2, dashed: true }],
      curves: [{ d: plotPath((x) => x * x - 2 * x - 1, -1.5, 3.5, -2.8, 3.2), tone: 'focus', width: 4.2 }],
      vectors: [{ x1: yx, y1: 186, x2: vx, y2: 186, tone: 'ok', width: 2.8, headSize: 10 }],
      dots: [
        { x: yx, y: yy, tone: 'given', r: 8, ring: true },
        { x: vx, y: vy, tone: 'ok', r: 7 },
      ],
      labels: [
        { x: yx - 16, y: yy + 10, text: '(0, −1)', tone: 'given', fontSize: 22, anchor: 'end' },
        { x: vx + 16, y: vy + 14, text: 'h = 1', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'scatter-regression': (() => {
    const data: [number, number][] = [[0.6, 1.3], [1.3, 2.1], [2.0, 2.2], [2.7, 3.1], [3.3, 3.0], [4.6, 4.3]];
    const [px, py] = mapPt(4, 3.8, 0, 5, 0, 5);
    const [bx, by] = mapPt(4, 0, 0, 5, 0, 5);
    return {
      badge: 'ŷ = 0.7x + 1 ⇒ ŷ(4) = 3.8',
      tag: 'Linear Predictor',
      ariaLabel: 'Scatter plot with regression line predicting y-hat = 3.8 at x = 4',
      axes: { xMin: 0, xMax: 5, yMin: 0, yMax: 5, xLabel: 'x', yLabel: 'ŷ' },
      lines: [{ x1: px, y1: py, x2: bx, y2: by, tone: 'ok', width: 2.4, dashed: true }],
      curves: [{ d: plotPath((x) => 0.7 * x + 1, 0, 5, 0, 5), tone: 'focus', width: 4 }],
      dots: [
        ...data.map(([dx, dy]) => {
          const [sx, sy] = mapPt(dx, dy, 0, 5, 0, 5);
          return { x: sx, y: sy, tone: 'given' as const, r: 6.5 };
        }),
        { x: px, y: py, tone: 'ok', r: 8, ring: true },
      ],
      labels: [
        { x: px - 18, y: py - 24, text: 'ŷ(4) = 3.8', tone: 'ok', fontSize: 22, anchor: 'end' },
      ],
    };
  })(),

  'residual-squares': (() => {
    const pts: [number, number, string][] = [
      [1.0, 2.9, 'e₁²'],
      [2.4, 1.2, 'e₂²'],
      [3.8, 4.7, 'e₃²'],
    ];
    const rects = pts.map(([px, py]) => {
      const [sx, sy] = mapPt(px, py, 0, 5, 0, 5);
      const [, ly] = mapPt(px, 0.7 * px + 1, 0, 5, 0, 5);
      const side = Math.abs(sy - ly);
      return {
        x: sx,
        y: Math.min(sy, ly),
        w: side,
        h: side,
        tone: 'error' as const,
        fillOpacity: 0.24,
        strokeWidth: 2.4,
      };
    });
    return {
      badge: 'SSE = 1.2² + (−1.5)² + 1.0² = 4.69',
      tag: 'Minimize Σ eᵢ²',
      ariaLabel: 'Least-squares regression showing squared residual areas off the trend line',
      axes: { xMin: 0, xMax: 5, yMin: 0, yMax: 5, xLabel: 'x', yLabel: 'y' },
      rects,
      curves: [{ d: plotPath((x) => 0.7 * x + 1, 0, 5, 0, 5), tone: 'focus', width: 4 }],
      dots: pts.map(([px, py]) => {
        const [sx, sy] = mapPt(px, py, 0, 5, 0, 5);
        return { x: sx, y: sy, tone: 'given' as const, r: 7 };
      }),
      labels: pts.map(([px, py, name], i) => {
        const [sx, sy] = mapPt(px, py, 0, 5, 0, 5);
        const [, ly] = mapPt(px, 0.7 * px + 1, 0, 5, 0, 5);
        const side = Math.abs(sy - ly);
        return {
          x: sx + side / 2,
          y: i === 1 ? Math.max(sy, ly) + 24 : Math.min(sy, ly) + side / 2,
          text: name,
          tone: 'error' as const,
          fontSize: 21,
          pill: i === 1,
        };
      }),
    };
  })(),

  'correlation-r': (() => {
    const pts: [number, number][] = [
      [0.5, 1.3], [1.1, 1.85], [1.7, 2.1], [2.3, 2.65], [2.9, 2.95], [3.5, 3.55], [4.2, 3.85],
    ];
    return {
      badge: 'r = +0.96 ⇒ R² = 0.92 (92%)',
      tag: 'Tight Band',
      ariaLabel: 'Strong positive correlation r = +0.96 inside tight linear band',
      axes: { xMin: 0, xMax: 5, yMin: 0, yMax: 5, xLabel: 'x', yLabel: 'y' },
      areas: [
        {
          d: bandBetweenCurvesD(
            (x) => 0.7 * x + 1.35,
            (x) => 0.7 * x + 0.65,
            0.2,
            4.8,
            0,
            5,
            0,
            5
          ),
          tone: 'ok',
          fillOpacity: 0.2,
        },
      ],
      curves: [
        { d: plotPath((x) => (x >= 0.2 && x <= 4.8 ? 0.7 * x + 1 : null), 0, 5, 0, 5), tone: 'focus', width: 4 },
        { d: plotPath((x) => (x >= 0.2 && x <= 4.8 ? 0.7 * x + 1.35 : null), 0, 5, 0, 5), tone: 'ok', width: 2, dashed: true },
        { d: plotPath((x) => (x >= 0.2 && x <= 4.8 ? 0.7 * x + 0.65 : null), 0, 5, 0, 5), tone: 'ok', width: 2, dashed: true },
      ],
      dots: pts.map(([px, py]) => {
        const [sx, sy] = mapPt(px, py, 0, 5, 0, 5);
        return { x: sx, y: sy, tone: 'given' as const, r: 6 };
      }),
      labels: [{ x: 420, y: 248, text: 'R² = 92%', tone: 'ok', fontSize: 22 }],
    };
  })(),
};
