import { EquationVisualKind, mapPt, plotPath, ptOnCircle } from './miniVisualKit';
import {
  MiniVisualSpec,
  bandBetweenCurvesD,
  bandUnderCurveD,
  polyD,
  segD,
} from './miniVisualTypes';

type Alg2Kind =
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
  | 'expected-value';

export const ALG2_VISUALS: Record<Extract<EquationVisualKind, Alg2Kind>, MiniVisualSpec> = {
  'argand-vector': (() => {
    const [ox, oy] = mapPt(0, 0, -1, 5, -1, 5);
    const [zx, zy] = mapPt(3, 4, -1, 5, -1, 5);
    const [rx, ry] = mapPt(3, 0, -1, 5, -1, 5);
    return {
      badge: '|3 + 4i| = 5',
      tag: '√(3² + 4²)',
      ariaLabel: 'Argand plane vector z = 3 + 4i of length 5 with legs 3 and 4',
      axes: { xMin: -1, xMax: 5, yMin: -1, yMax: 5, xLabel: 'Re', yLabel: 'Im' },
      lines: [
        { x1: ox, y1: oy, x2: rx, y2: ry, tone: 'given', width: 2.8, dashed: true },
        { x1: rx, y1: ry, x2: zx, y2: zy, tone: 'ok', width: 2.8, dashed: true },
      ],
      rightAngles: [{ vx: rx, vy: ry, dir1Deg: 180, dir2Deg: 90, size: 15, tone: 'ok' }],
      vectors: [{ x1: ox, y1: oy, x2: zx, y2: zy, tone: 'focus', width: 4.2 }],
      dots: [{ x: zx, y: zy, tone: 'focus', r: 7.5 }],
      labels: [
        { x: (ox + rx) / 2, y: ry + 26, text: 'Re = 3', tone: 'given', fontSize: 21 },
        { x: rx + 18, y: (ry + zy) / 2, text: '4i', tone: 'ok', fontSize: 21, anchor: 'start' },
        { x: zx - 32, y: zy - 14, text: '|z|=5', tone: 'focus', fontSize: 22, anchor: 'end' },
      ],
    };
  })(),

  'complex-conjugate': (() => {
    const [ox, oy] = mapPt(0, 0, -1, 4, -4, 4);
    const [px, py] = mapPt(2, 3, -1, 4, -4, 4);
    const [qx, qy] = mapPt(2, -3, -1, 4, -4, 4);
    const [mx, my] = mapPt(2, 0, -1, 4, -4, 4);
    return {
      badge: '(2+3i)(2−3i) = 13',
      tag: '2² + 3² = 13',
      ariaLabel: 'Complex conjugate pair 2 + 3i and 2 - 3i mirrored across the real axis',
      axes: { xMin: -1, xMax: 4, yMin: -4, yMax: 4, xLabel: 'Re', yLabel: 'Im' },
      lines: [{ x1: px, y1: py, x2: qx, y2: qy, tone: 'structure', width: 2.4, dashed: true }],
      rightAngles: [{ vx: mx, vy: my, dir1Deg: 180, dir2Deg: 90, size: 14, tone: 'ok' }],
      vectors: [
        { x1: ox, y1: oy, x2: px, y2: py, tone: 'ok', width: 4 },
        { x1: ox, y1: oy, x2: qx, y2: qy, tone: 'given', width: 4 },
      ],
      dots: [
        { x: px, y: py, tone: 'ok', r: 7 },
        { x: qx, y: qy, tone: 'given', r: 7 },
      ],
      labels: [
        { x: px + 18, y: py + 6, text: '2 + 3i', tone: 'ok', fontSize: 22, anchor: 'start' },
        { x: qx + 18, y: qy - 6, text: '2 − 3i', tone: 'given', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'euler-circle': (() => {
    const cx = 290;
    const cy = 190;
    const r = 92;
    const [px, py] = ptOnCircle(cx, cy, r, 60);
    const [gx] = ptOnCircle(cx, cy, r, 60);
    return {
      badge: 'e^(iπ/3) = 0.5 + 0.87i',
      tag: '|z| = 1',
      ariaLabel: 'Unit circle in complex plane showing Euler phasor at 60 degrees',
      lines: [
        { x1: 158, y1: cy, x2: 432, y2: cy, tone: 'structure', width: 1.8 },
        { x1: cx, y1: 82, x2: cx, y2: 294, tone: 'structure', width: 1.8 },
        { x1: px, y1: py, x2: gx, y2: cy, tone: 'ok', width: 2.6, dashed: true },
      ],
      circles: [{ cx, cy, r, tone: 'structure', strokeWidth: 2.4, dashed: true }],
      arcs: [{ cx, cy, r: 36, startDeg: 0, endDeg: 60, tone: 'given', fillOpacity: 0.28 }],
      vectors: [{ x1: cx, y1: cy, x2: px, y2: py, tone: 'focus', width: 4.2 }],
      rightAngles: [{ vx: gx, vy: cy, dir1Deg: 180, dir2Deg: 90, size: 14, tone: 'ok' }],
      dots: [
        { x: px, y: py, tone: 'focus', r: 7.5 },
        { x: cx + r, y: cy, tone: 'given', r: 5 },
      ],
      guides: [{ x1: px, y1: py, x2: 416, y2: 112, tone: 'focus' }],
      labels: [
        { x: 420, y: 112, text: '0.5 + 0.87i', tone: 'focus', fontSize: 22, anchor: 'start' },
        { x: 174, y: 176, text: 'π/3 = 60°', tone: 'given', fontSize: 21, anchor: 'end' },
      ],
    };
  })(),

  'nonlinear-2roots': (() => {
    const [x1, y1] = mapPt(-1, -1, -2.5, 3.5, -2.5, 4);
    const [x2, y2] = mapPt(2, 2, -2.5, 3.5, -2.5, 4);
    return {
      badge: 'x² − 2 = x ⇒ (−1, −1) & (2, 2)',
      tag: 'Δ = 9 (2 Secant)',
      ariaLabel: 'Parabola x squared minus 2 intersected by line y = x at (-1, -1) and (2, 2)',
      axes: { xMin: -2.5, xMax: 3.5, yMin: -2.5, yMax: 4, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => x * x - 2, -2.5, 3.5, -2.5, 4), tone: 'given', width: 4 },
        { d: plotPath((x) => x, -2.5, 3.5, -2.5, 4), tone: 'focus', width: 3.8 },
      ],
      dots: [
        { x: x1, y: y1, tone: 'ok', r: 8, ring: true },
        { x: x2, y: y2, tone: 'ok', r: 8, ring: true },
      ],
      labels: [
        { x: x1 - 18, y: y1 - 24, text: '(−1, −1)', tone: 'ok', fontSize: 21, anchor: 'end' },
        { x: x2 + 18, y: y2 + 12, text: '(2, 2)', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'nonlinear-tangent': (() => {
    const [tx, ty] = mapPt(1, 1, -1.5, 3, -1, 4.2);
    return {
      badge: 'x² = 2x − 1 ⇒ Tangent (1, 1)',
      tag: 'Δ = 0 (1 Root)',
      ariaLabel: 'Line y = 2x - 1 tangent to parabola y = x squared at single point (1, 1)',
      axes: { xMin: -1.5, xMax: 3, yMin: -1, yMax: 4.2, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => x * x, -1.5, 3, -1, 4.2), tone: 'given', width: 4 },
        { d: plotPath((x) => (x >= -0.3 && x <= 2.6 ? 2 * x - 1 : null), -1.5, 3, -1, 4.2), tone: 'focus', width: 3.8 },
      ],
      dots: [{ x: tx, y: ty, tone: 'ok', r: 8.5, ring: true }],
      guides: [{ x1: tx, y1: ty, x2: tx + 52, y2: ty - 22, tone: 'ok' }],
      labels: [
        { x: tx + 56, y: ty - 22, text: 'Grazes (1, 1)', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'quad-ineq-region': (() => {
    const [lx, ly] = mapPt(-2, 2, -3, 3, -2.5, 3.2);
    const [rx, ry] = mapPt(2, 2, -3, 3, -2.5, 3.2);
    return {
      badge: 'x² − 2 ≤ y ≤ 2 ⇒ −2 ≤ x ≤ 2',
      tag: 'Feasible Bowl',
      ariaLabel: 'Shaded parabolic inequality bowl between y = x squared - 2 and y = 2',
      axes: { xMin: -3, xMax: 3, yMin: -2.5, yMax: 3.2, xLabel: 'x', yLabel: 'y' },
      areas: [
        {
          d: bandBetweenCurvesD(() => 2, (x) => x * x - 2, -2, 2, -3, 3, -2.5, 3.2),
          tone: 'ok',
          fillOpacity: 0.24,
        },
      ],
      curves: [
        { d: plotPath((x) => x * x - 2, -3, 3, -2.5, 3.2), tone: 'focus', width: 4 },
        { d: segD(lx - 44, ly, rx + 44, ry), tone: 'given', width: 3.2, dashed: true },
      ],
      dots: [
        { x: lx, y: ly, tone: 'given', r: 6.5 },
        { x: rx, y: ry, tone: 'given', r: 6.5 },
      ],
      labels: [
        { x: 320, y: 170, text: 'x²−2 ≤ y ≤ 2', tone: 'ok', fontSize: 21 },
      ],
    };
  })(),

  'composition-pipe': {
    badge: 'x = 3 → g(3)=9 → f(9) = 2(9)+1 = 19',
    tag: 'f(g(x)) Pipeline',
    ariaLabel: 'Function composition pipeline sending x = 3 through g(x)=x squared to 9 then f(u)=2u+1 to 19',
    rects: [
      { x: 42, y: 162, w: 96, h: 64, rx: 12, tone: 'ink1', fillOpacity: 0.08, strokeWidth: 2.6 },
      { x: 204, y: 152, w: 144, h: 84, rx: 14, tone: 'given', fillOpacity: 0.2, strokeWidth: 2.8 },
      { x: 414, y: 152, w: 184, h: 84, rx: 14, tone: 'ok', fillOpacity: 0.22, strokeWidth: 2.8 },
    ],
    vectors: [
      { x1: 142, y1: 194, x2: 198, y2: 194, tone: 'given', width: 3.4 },
      { x1: 352, y1: 194, x2: 408, y2: 194, tone: 'ok', width: 3.4 },
    ],
    labels: [
      { x: 90, y: 194, text: 'x = 3', tone: 'ink1', fontSize: 22, pill: false },
      { x: 276, y: 194, text: 'g(3)=9', tone: 'given', fontSize: 22, pill: false },
      { x: 506, y: 194, text: 'f(9)=19', tone: 'ok', fontSize: 22, pill: false },
      { x: 276, y: 112, text: 'inner: x²', tone: 'given', fontSize: 21 },
      { x: 506, y: 112, text: 'outer: 2u+1', tone: 'ok', fontSize: 21 },
    ],
  },

  'inverse-mirror': (() => {
    const [ax, ay] = mapPt(2, 1, 0, 4.5, 0, 4.5);
    const [bx, by] = mapPt(1, 2, 0, 4.5, 0, 4.5);
    return {
      badge: 'f(2) = 1 ↔ f⁻¹(1) = 2 across y = x',
      tag: 'Swap (x, y)',
      ariaLabel: 'Inverse functions mirrored across diagonal y = x swapping (2, 1) and (1, 2)',
      axes: { xMin: 0, xMax: 4.5, yMin: 0, yMax: 4.5, xLabel: 'x', yLabel: 'y' },
      lines: [{ x1: ax, y1: ay, x2: bx, y2: by, tone: 'structure', width: 2.2, dashed: true }],
      curves: [
        { d: segD(...mapPt(0, 0, 0, 4.5, 0, 4.5), ...mapPt(4.4, 4.4, 0, 4.5, 0, 4.5)), tone: 'structure', width: 2.6, dashed: true },
        { d: plotPath((x) => (x >= 0 ? 0.25 * x * x : null), 0, 4.5, 0, 4.5), tone: 'focus', width: 4 },
        { d: plotPath((x) => (x >= 0 ? 2 * Math.sqrt(x) : null), 0, 4.5, 0, 4.5), tone: 'ok', width: 4 },
      ],
      dots: [
        { x: ax, y: ay, tone: 'focus', r: 7 },
        { x: bx, y: by, tone: 'ok', r: 7 },
      ],
      labels: [
        { x: ax + 18, y: ay + 16, text: '(2, 1) f', tone: 'focus', fontSize: 21, anchor: 'start' },
        { x: bx - 18, y: by - 16, text: '(1, 2) f⁻¹', tone: 'ok', fontSize: 21, anchor: 'end' },
      ],
    };
  })(),

  'radical-extraneous': (() => {
    const [vx, vy] = mapPt(2, 3, -7.5, 4, -3.5, 4);
    const [gx, gy] = mapPt(-3, -2, -7.5, 4, -3.5, 4);
    return {
      badge: '√(x+7) = x+1 ⇒ x = 2 ✓ · x = −3 ✗',
      tag: 'Ghost −√ Branch',
      ariaLabel: 'Principal square root hitting (2, 3) while dashed negative ghost branch hits extraneous (-3, -2)',
      axes: { xMin: -7.5, xMax: 4, yMin: -3.5, yMax: 4, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => (x >= -7 ? Math.sqrt(x + 7) : null), -7.5, 4, -3.5, 4), tone: 'ok', width: 4 },
        { d: plotPath((x) => (x >= -7 ? -Math.sqrt(x + 7) : null), -7.5, 4, -3.5, 4), tone: 'error', width: 3.2, dashed: true },
        { d: plotPath((x) => x + 1, -7.5, 4, -3.5, 4), tone: 'focus', width: 3.6 },
      ],
      dots: [
        { x: vx, y: vy, tone: 'ok', r: 8 },
        { x: gx, y: gy, tone: 'error', r: 8, hollow: true },
      ],
      labels: [
        { x: vx + 16, y: vy - 12, text: 'x=2 ✓', tone: 'ok', fontSize: 22, anchor: 'start' },
        { x: gx - 16, y: gy + 16, text: '−3 ✗ ghost', tone: 'error', fontSize: 21, anchor: 'end' },
      ],
    };
  })(),

  'log-reflection': (() => {
    const [ex, ey] = mapPt(2, 4, -2, 5, -2, 5);
    const [lx, ly] = mapPt(4, 2, -2, 5, -2, 5);
    return {
      badge: '2² = 4 ⇔ log₂(4) = 2',
      tag: '(2, 4) ↔ (4, 2)',
      ariaLabel: 'Exponential 2^x and logarithm log base 2 mirrored across y = x',
      axes: { xMin: -2, xMax: 5, yMin: -2, yMax: 5, xLabel: 'x', yLabel: 'y' },
      lines: [{ x1: ex, y1: ey, x2: lx, y2: ly, tone: 'structure', width: 2.2, dashed: true }],
      curves: [
        { d: segD(...mapPt(-2, -2, -2, 5, -2, 5), ...mapPt(4.8, 4.8, -2, 5, -2, 5)), tone: 'structure', width: 2.4, dashed: true },
        { d: plotPath((x) => Math.pow(2, x), -2, 5, -2, 5), tone: 'focus', width: 4 },
        { d: plotPath((x) => (x > 0.2 ? Math.log2(x) : null), -2, 5, -2, 5), tone: 'given', width: 4 },
      ],
      dots: [
        { x: ex, y: ey, tone: 'focus', r: 7 },
        { x: lx, y: ly, tone: 'given', r: 7 },
      ],
      labels: [
        { x: ex - 16, y: ey, text: '(2, 4)', tone: 'focus', fontSize: 21, anchor: 'end' },
        { x: lx + 14, y: ly + 22, text: '(4, 2)', tone: 'given', fontSize: 21, anchor: 'start' },
      ],
    };
  })(),

  'log-product': {
    badge: 'log₂(4 · 8) = 2 + 3 = 5',
    tag: 'Mult → Add',
    ariaLabel: 'Logarithm product law bar joining log2(4)=2 and log2(8)=3 into 5',
    rects: [
      { x: 76, y: 120, w: 192, h: 52, rx: 10, tone: 'given', fillOpacity: 0.24, strokeWidth: 2.8 },
      { x: 274, y: 120, w: 288, h: 52, rx: 10, tone: 'ok', fillOpacity: 0.24, strokeWidth: 2.8 },
      { x: 76, y: 212, w: 486, h: 56, rx: 10, tone: 'focus', fillOpacity: 0.2, strokeWidth: 2.8 },
    ],
    labels: [
      { x: 172, y: 146, text: 'log₂(4) = 2', tone: 'given', fontSize: 21, pill: false },
      { x: 418, y: 146, text: 'log₂(8) = 3', tone: 'ok', fontSize: 21, pill: false },
      { x: 319, y: 240, text: 'log₂(4·8) = log₂(32) = 5', tone: 'focus', fontSize: 22, pill: false },
    ],
  },

  'log-quotient': {
    badge: 'log₂(16 / 4) = 4 − 2 = 2',
    tag: 'Div → Subtract',
    ariaLabel: 'Logarithm quotient law subtracting log2(4)=2 from log2(16)=4 to yield 2',
    rects: [
      { x: 88, y: 120, w: 464, h: 52, rx: 10, tone: 'focus', fillOpacity: 0.2, strokeWidth: 2.8 },
      { x: 88, y: 212, w: 232, h: 52, rx: 10, tone: 'ok', fillOpacity: 0.24, strokeWidth: 2.8 },
      { x: 320, y: 212, w: 232, h: 52, rx: 10, tone: 'given', fillOpacity: 0.14, strokeWidth: 2.4, dashed: true },
    ],
    vectors: [{ x1: 544, y1: 192, x2: 332, y2: 192, tone: 'given', width: 3.4 }],
    labels: [
      { x: 320, y: 146, text: 'log₂(16) = 4', tone: 'focus', fontSize: 22, pill: false },
      { x: 204, y: 238, text: 'Result = 2', tone: 'ok', fontSize: 21, pill: false },
      { x: 436, y: 238, text: '− log₂(4)', tone: 'given', fontSize: 21, pill: false },
    ],
  },

  'log-power': {
    badge: 'log₂(4³) = 3 · log₂(4) = 3 · 2 = 6',
    tag: 'Power → Scale',
    ariaLabel: 'Logarithm power law stacking 3 copies of log2(4)=2 to equal 6',
    rects: [
      { x: 76, y: 120, w: 156, h: 52, rx: 10, tone: 'given', fillOpacity: 0.22, strokeWidth: 2.6 },
      { x: 242, y: 120, w: 156, h: 52, rx: 10, tone: 'given', fillOpacity: 0.22, strokeWidth: 2.6 },
      { x: 408, y: 120, w: 156, h: 52, rx: 10, tone: 'given', fillOpacity: 0.22, strokeWidth: 2.6 },
      { x: 76, y: 212, w: 488, h: 56, rx: 10, tone: 'focus', fillOpacity: 0.2, strokeWidth: 2.8 },
    ],
    labels: [
      { x: 154, y: 146, text: 'log₂4=2', tone: 'given', fontSize: 20, pill: false },
      { x: 320, y: 146, text: 'log₂4=2', tone: 'given', fontSize: 20, pill: false },
      { x: 486, y: 146, text: 'log₂4=2', tone: 'given', fontSize: 20, pill: false },
      { x: 320, y: 240, text: '3 × log₂(4) = 6', tone: 'focus', fontSize: 23, pill: false },
    ],
  },

  'poly-multiplicity': (() => {
    const [r1x, r1y] = mapPt(-2, 0, -3, 3, -2, 3.5);
    const [r2x, r2y] = mapPt(1, 0, -3, 3, -2, 3.5);
    return {
      badge: '0.25(x + 2)¹(x − 1)²: −2 (cross), 1 (bounce)',
      tag: 'Odd vs Even',
      ariaLabel: 'Cubic polynomial crossing x-axis at -2 with m=1 and bouncing tangentially at 1 with m=2',
      axes: { xMin: -3, xMax: 3, yMin: -2, yMax: 3.5, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => 0.25 * (x + 2) * (x - 1) * (x - 1), -3, 3, -2, 3.5), tone: 'focus', width: 4.2 },
      ],
      dots: [
        { x: r1x, y: r1y, tone: 'given', r: 7.5 },
        { x: r2x, y: r2y, tone: 'ok', r: 7.5 },
      ],
      labels: [
        { x: r1x + 12, y: r1y - 32, text: 'm=1 cross', tone: 'given', fontSize: 21 },
        { x: r2x + 10, y: r2y + 34, text: 'm=2 bounce', tone: 'ok', fontSize: 21 },
      ],
    };
  })(),

  'poly-end-behavior': (() => {
    const [lx, ly] = mapPt(-2.45, -2.5, -3, 3, -3.5, 2.5);
    const [rx, ry] = mapPt(2.45, -2.5, -3, 3, -3.5, 2.5);
    return {
      badge: 'P(x) = −0.25x⁴ + x² ⇒ both tails → −∞',
      tag: 'Even deg, a < 0',
      ariaLabel: 'Degree 4 polynomial with negative leading term falling left and right toward negative infinity',
      axes: { xMin: -3, xMax: 3, yMin: -3.5, yMax: 2.5, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => -0.25 * Math.pow(x, 4) + x * x, -3, 3, -3.5, 2.5), tone: 'focus', width: 4.2 },
      ],
      vectors: [
        { x1: lx + 12, y1: ly - 32, x2: lx, y2: ly + 18, tone: 'given', width: 3.6 },
        { x1: rx - 12, y1: ry - 32, x2: rx, y2: ry + 18, tone: 'given', width: 3.6 },
      ],
      labels: [
        { x: lx - 8, y: ly - 10, text: '→−∞', tone: 'given', fontSize: 21, anchor: 'end' },
        { x: rx + 8, y: ry - 10, text: '→−∞', tone: 'given', fontSize: 21, anchor: 'start' },
      ],
    };
  })(),

  'factor-root': (() => {
    const roots = [-2, 0, 2].map((r) => mapPt(r, 0, -3, 3, -3.5, 3.5));
    return {
      badge: 'x³ − 4x = x(x − 2)(x + 2) ⇒ {−2, 0, 2}',
      tag: 'Factor Theorem',
      ariaLabel: 'Cubic x cubed minus 4x crossing axis at linear factor zeros -2, 0, and 2',
      axes: { xMin: -3, xMax: 3, yMin: -3.5, yMax: 3.5, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => 0.55 * x * (x - 2) * (x + 2), -3, 3, -3.5, 3.5), tone: 'focus', width: 4.2 },
      ],
      dots: roots.map(([rx, ry]) => ({ x: rx, y: ry, tone: 'ok' as const, r: 7.5 })),
      labels: [
        { x: roots[0][0] - 8, y: roots[0][1] - 32, text: '−2', tone: 'ok', fontSize: 22 },
        { x: roots[1][0] + 14, y: roots[1][1] - 28, text: '0', tone: 'ok', fontSize: 22, anchor: 'start' },
        { x: roots[2][0] + 10, y: roots[2][1] + 32, text: '+2', tone: 'ok', fontSize: 22 },
      ],
    };
  })(),

  'matrix-warp': (() => {
    const o = mapPt(0, 0, -0.5, 3.5, -0.5, 2.5);
    const u1 = mapPt(1, 0, -0.5, 3.5, -0.5, 2.5);
    const u2 = mapPt(1, 1, -0.5, 3.5, -0.5, 2.5);
    const u3 = mapPt(0, 1, -0.5, 3.5, -0.5, 2.5);
    const iVec = mapPt(2, 0, -0.5, 3.5, -0.5, 2.5);
    const jVec = mapPt(1, 1.5, -0.5, 3.5, -0.5, 2.5);
    const sumVec = mapPt(3, 1.5, -0.5, 3.5, -0.5, 2.5);
    return {
      badge: 'M = [2, 1; 0, 1.5] ⇒ Area = 3',
      tag: 'Basis Warp',
      ariaLabel: 'Unit square warped by 2x2 matrix columns [2, 0] and [1, 1.5] into area 3 parallelogram',
      axes: { xMin: -0.5, xMax: 3.5, yMin: -0.5, yMax: 2.5, xLabel: 'x', yLabel: 'y' },
      areas: [
        { d: polyD([o, u1, u2, u3]), tone: 'structure', fillOpacity: 0.14, strokeTone: 'structure', strokeWidth: 2, dashed: true },
        { d: polyD([o, iVec, sumVec, jVec]), tone: 'ok', fillOpacity: 0.22, strokeTone: 'ok', strokeWidth: 2.6, dashed: true },
      ],
      vectors: [
        { x1: o[0], y1: o[1], x2: iVec[0], y2: iVec[1], tone: 'focus', width: 4 },
        { x1: o[0], y1: o[1], x2: jVec[0], y2: jVec[1], tone: 'given', width: 4 },
      ],
      labels: [
        { x: iVec[0] + 12, y: iVec[1] - 20, text: 'î=[2,0]', tone: 'focus', fontSize: 21, anchor: 'start' },
        { x: jVec[0] - 12, y: jVec[1] - 18, text: 'ĵ=[1,1.5]', tone: 'given', fontSize: 21, anchor: 'end' },
        { x: 432, y: 158, text: 'Area = 3', tone: 'ok', fontSize: 22 },
      ],
    };
  })(),

  'neural-layer': (() => {
    const l1 = [104, 184, 264];
    const l2 = [140, 228];
    const lines = [];
    for (let i = 0; i < l1.length; i++) {
      for (let j = 0; j < l2.length; j++) {
        lines.push({
          x1: 154,
          y1: l1[i],
          x2: 320,
          y2: l2[j],
          tone: (i === j ? 'given' : 'structure') as 'given' | 'structure',
          width: i === j ? 3.2 : 1.8,
        });
      }
    }
    return {
      badge: 'z = 0.8(1) − 0.5(2) + 0.4 = 0.2',
      tag: '3 → 2 → 1 MLP',
      ariaLabel: 'Three layer neural network mapping 3 inputs through 2 hidden neurons to 1 output',
      lines,
      curves: [
        { d: segD(320, l2[0], 486, 184), tone: 'ok', width: 3.6 },
        { d: segD(320, l2[1], 486, 184), tone: 'focus', width: 3.6 },
      ],
      dots: [
        ...l1.map((y) => ({ x: 154, y, tone: 'focus' as const, r: 9 })),
        ...l2.map((y) => ({ x: 320, y, tone: 'given' as const, r: 9 })),
        { x: 486, y: 184, tone: 'ok', r: 10, ring: true },
      ],
      labels: [
        { x: 154, y: 296, text: 'a⁽⁰⁾', tone: 'focus', fontSize: 20, pill: false },
        { x: 320, y: 282, text: 'σ(Wa+b)', tone: 'given', fontSize: 21 },
        { x: 520, y: 184, text: 'ŷ=0.55', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'activation-relu': (() => {
    const [hx, hy] = mapPt(0, 0, -3, 3.5, -0.8, 3.5);
    const [px, py] = mapPt(2.5, 2.5, -3, 3.5, -0.8, 3.5);
    return {
      badge: 'ReLU(−2) = 0 · ReLU(2.5) = 2.5',
      tag: 'max(0, z)',
      ariaLabel: 'ReLU activation function zero for negative inputs and linear y = z for positive inputs',
      axes: { xMin: -3, xMax: 3.5, yMin: -0.8, yMax: 3.5, xLabel: 'z', yLabel: 'a' },
      curves: [
        { d: plotPath((x) => 3.2 / (1 + Math.exp(-1.5 * x)), -3, 3.5, -0.8, 3.5), tone: 'structure', width: 2.2, dashed: true },
        { d: plotPath((x) => (x <= 0 ? 0 : null), -3, 3.5, -0.8, 3.5), tone: 'given', width: 4.5 },
        { d: plotPath((x) => (x >= 0 ? x : null), -3, 3.5, -0.8, 3.5), tone: 'ok', width: 4.5 },
      ],
      dots: [
        { x: hx, y: hy, tone: 'focus', r: 8, ring: true },
        { x: px, y: py, tone: 'ok', r: 7 },
      ],
      labels: [
        { x: 158, y: hy - 28, text: 'z<0 → 0', tone: 'given', fontSize: 21 },
        { x: px - 18, y: py - 14, text: '2.5 → 2.5', tone: 'ok', fontSize: 21, anchor: 'end' },
      ],
    };
  })(),

  'pascal-binomial': (() => {
    const rows = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]];
    const circles = [];
    const labels = [];
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < rows[r].length; c++) {
        const cx = 320 + (c - r / 2) * 74;
        const cy = 96 + r * 48;
        const hi = r === 4 && c === 2;
        const parent = r === 3 && (c === 1 || c === 2);
        circles.push({
          cx,
          cy,
          r: 20,
          tone: (hi ? 'ok' : parent ? 'focus' : 'given') as 'ok' | 'focus' | 'given',
          fillOpacity: hi ? 0.3 : 0.16,
          strokeWidth: hi ? 3 : 2,
        });
        labels.push({
          x: cx,
          y: cy,
          text: String(rows[r][c]),
          tone: (hi ? 'ok' : 'ink1') as 'ok' | 'ink1',
          fontSize: 20,
          pill: false,
        });
      }
    }
    return {
      badge: '(x + y)⁴ middle: C(4, 2) = 3 + 3 = 6',
      tag: 'Row 4: 1·4·6·4·1',
      ariaLabel: 'Pascal triangle rows highlighting 3 plus 3 equals 6 at C(4, 2)',
      lines: [
        { x1: 283, y1: 240, x2: 320, y2: 288, tone: 'ok', width: 3 },
        { x1: 357, y1: 240, x2: 320, y2: 288, tone: 'ok', width: 3 },
      ],
      circles,
      labels: [
        ...labels,
        { x: 484, y: 288, text: 'C(4,2)=6', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'comb-vs-perm': {
    badge: '₅P₃ = 60 ordered vs ₅C₃ = 60 / 3! = 10 sets',
    tag: 'Divide by 3! = 6',
    ariaLabel: 'Comparing 6 ordered permutations collapsing into 1 unordered combination set',
    rects: [
      { x: 56, y: 94, w: 212, h: 196, rx: 14, tone: 'focus', fillOpacity: 0.14, strokeWidth: 2.6 },
      { x: 374, y: 126, w: 210, h: 132, rx: 14, tone: 'ok', fillOpacity: 0.2, strokeWidth: 2.8 },
    ],
    vectors: [{ x1: 276, y1: 192, x2: 366, y2: 192, tone: 'given', width: 3.6 }],
    labels: [
      { x: 162, y: 126, text: 'ABC  ACB', tone: 'focus', fontSize: 20, pill: false },
      { x: 162, y: 168, text: 'BAC  BCA', tone: 'focus', fontSize: 20, pill: false },
      { x: 162, y: 210, text: 'CAB  CBA', tone: 'focus', fontSize: 20, pill: false },
      { x: 162, y: 260, text: '6 orders/group', tone: 'ink2', fontSize: 20, pill: false },
      { x: 321, y: 158, text: '÷ 3!', tone: 'given', fontSize: 22 },
      { x: 479, y: 174, text: '{A, B, C}', tone: 'ok', fontSize: 23, pill: false },
      { x: 479, y: 224, text: '1 set (10 total)', tone: 'ok', fontSize: 20, pill: false },
    ],
  },

  'binomial-bars': (() => {
    const probs = [
      { k: '0', frac: '1/16', h: 24, tone: 'given' as const },
      { k: '1', frac: '4/16', h: 92, tone: 'given' as const },
      { k: '2', frac: '6/16', h: 138, tone: 'ok' as const },
      { k: '3', frac: '4/16', h: 92, tone: 'given' as const },
      { k: '4', frac: '1/16', h: 24, tone: 'given' as const },
    ];
    const baseY = 266;
    return {
      badge: 'B(n=4, p=0.5): P(X=2) = 6/16 = 0.375',
      tag: 'Σ P = 16/16',
      ariaLabel: 'Binomial probability histogram for n=4 p=0.5 peaking at k=2 with 6/16',
      lines: [{ x1: 80, y1: baseY, x2: 560, y2: baseY, tone: 'structure', width: 2.2 }],
      rects: probs.map((p, i) => ({
        x: 108 + i * 92,
        y: baseY - p.h,
        w: 58,
        h: p.h,
        rx: 6,
        tone: p.tone,
        fillOpacity: p.k === '2' ? 0.32 : 0.2,
        strokeWidth: p.k === '2' ? 3 : 2.2,
      })),
      labels: [
        ...probs.map((p, i) => ({
          x: 137 + i * 92,
          y: 290,
          text: `k=${p.k}`,
          tone: (p.k === '2' ? 'ok' : 'ink2') as 'ok' | 'ink2',
          fontSize: 20,
          pill: false,
        })),
        { x: 321, y: 98, text: '6/16 = 37.5%', tone: 'ok', fontSize: 22 },
      ],
    };
  })(),

  'rational-pole': (() => {
    const [px] = mapPt(1, 0, -2, 4, -4, 4);
    return {
      badge: 'f(x) = 2 / (x − 1): x → 1± ⇒ ±∞',
      tag: 'Vertical Pole x = 1',
      ariaLabel: 'Rational function with vertical asymptote pole at x = 1 diverging to plus and minus infinity',
      axes: { xMin: -2, xMax: 4, yMin: -4, yMax: 4, xLabel: 'x', yLabel: 'y' },
      lines: [{ x1: px, y1: 72, x2: px, y2: 294, tone: 'error', width: 3, dashed: true }],
      curves: [
        { d: plotPath((x) => (x < 0.8 ? 2 / (x - 1) : null), -2, 4, -4, 4), tone: 'focus', width: 4 },
        { d: plotPath((x) => (x > 1.2 ? 2 / (x - 1) : null), -2, 4, -4, 4), tone: 'focus', width: 4 },
      ],
      vectors: [
        { x1: px + 14, y1: 120, x2: px + 14, y2: 76, tone: 'error', width: 3, headSize: 10 },
        { x1: px - 14, y1: 244, x2: px - 14, y2: 288, tone: 'error', width: 3, headSize: 10 },
      ],
      labels: [
        { x: px + 28, y: 112, text: 'Pole x=1', tone: 'error', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'rational-hole': (() => {
    const [hx, hy] = mapPt(2, 4, -1, 4, 0, 6);
    return {
      badge: '(x² − 4)/(x − 2) = x + 2 · Hole (2, 4)',
      tag: 'x ≠ 2 Removable',
      ariaLabel: 'Line y = x + 2 with removable open hole at (2, 4)',
      axes: { xMin: -1, xMax: 4, yMin: 0, yMax: 6, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: plotPath((x) => (x <= 1.84 ? x + 2 : null), -1, 4, 0, 6), tone: 'given', width: 4 },
        { d: plotPath((x) => (x >= 2.16 ? x + 2 : null), -1, 4, 0, 6), tone: 'given', width: 4 },
      ],
      dots: [{ x: hx, y: hy, tone: 'error', r: 9, hollow: true }],
      guides: [{ x1: hx, y1: hy, x2: hx + 46, y2: hy + 28, tone: 'error' }],
      labels: [
        { x: hx + 50, y: hy + 30, text: 'Hole (2, 4)', tone: 'error', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'horizontal-asym': (() => {
    const [, ay] = mapPt(0, 2, -4, 5, -1, 5);
    return {
      badge: 'f(x) = 2/(x − 1) + 2 ⇒ y → 2 as x → ±∞',
      tag: 'H. Asymptote y = 2',
      ariaLabel: 'Rational function approaching horizontal asymptote y = 2 as x goes to plus or minus infinity',
      axes: { xMin: -4, xMax: 5, yMin: -1, yMax: 5, xLabel: 'x', yLabel: 'y' },
      lines: [{ x1: 56, y1: ay, x2: 584, y2: ay, tone: 'ok', width: 3, dashed: true }],
      curves: [
        { d: plotPath((x) => (x < 0.7 ? 2 / (x - 1) + 2 : null), -4, 5, -1, 5), tone: 'focus', width: 4 },
        { d: plotPath((x) => (x > 1.3 ? 2 / (x - 1) + 2 : null), -4, 5, -1, 5), tone: 'focus', width: 4 },
      ],
      vectors: [
        { x1: 454, y1: ay - 28, x2: 562, y2: ay - 12, tone: 'ok', width: 2.8, headSize: 10 },
      ],
      labels: [
        { x: 468, y: ay + 28, text: 'y → 2', tone: 'ok', fontSize: 22 },
      ],
    };
  })(),

  'normal-bell': (() => {
    const [mx, my] = mapPt(0, 1, -3.2, 3.2, -0.05, 1.18);
    const [bx] = mapPt(0, 0, -3.2, 3.2, -0.05, 1.18);
    const [sx1, sy1] = mapPt(-1, Math.exp(-0.5), -3.2, 3.2, -0.05, 1.18);
    const [sx2, sy2] = mapPt(1, Math.exp(-0.5), -3.2, 3.2, -0.05, 1.18);
    return {
      badge: 'N(μ = 100, σ = 15): Total Area = 1',
      tag: 'Inflection ±σ',
      ariaLabel: 'Gaussian normal bell curve centered at mu = 100 with inflection shoulders at 85 and 115',
      axes: { xMin: -3.2, xMax: 3.2, yMin: -0.05, yMax: 1.18 },
      areas: [{ d: bandUnderCurveD((x) => Math.exp(-0.5 * x * x), -3.1, 3.1, 0, -3.2, 3.2, -0.05, 1.18), tone: 'focus', fillOpacity: 0.14 }],
      lines: [{ x1: bx, y1: my, x2: bx, y2: 290, tone: 'ok', width: 2.6, dashed: true }],
      curves: [{ d: plotPath((x) => Math.exp(-0.5 * x * x), -3.2, 3.2, -0.05, 1.18), tone: 'focus', width: 4.2 }],
      dots: [
        { x: mx, y: my, tone: 'ok', r: 7 },
        { x: sx1, y: sy1, tone: 'given', r: 6.5 },
        { x: sx2, y: sy2, tone: 'given', r: 6.5 },
      ],
      labels: [
        { x: sx1 - 16, y: sy1 - 14, text: '85', tone: 'given', fontSize: 21, anchor: 'end' },
        { x: sx2 + 16, y: sy2 - 14, text: '115', tone: 'given', fontSize: 21, anchor: 'start' },
        { x: bx, y: 244, text: 'μ = 100', tone: 'ok', fontSize: 22 },
      ],
    };
  })(),

  'z-score-band': {
    badge: '±1σ = 68.3% · ±2σ = 95.4%',
    tag: 'z = (x − μ)/σ',
    ariaLabel: 'Empirical rule shading 68.3 percent inside 1 sigma and 95.4 percent inside 2 sigma',
    axes: { xMin: -3.2, xMax: 3.2, yMin: -0.05, yMax: 1.18 },
    areas: [
      { d: bandUnderCurveD((x) => Math.exp(-0.5 * x * x), -2, 2, 0, -3.2, 3.2, -0.05, 1.18), tone: 'given', fillOpacity: 0.2 },
      { d: bandUnderCurveD((x) => Math.exp(-0.5 * x * x), -1, 1, 0, -3.2, 3.2, -0.05, 1.18), tone: 'ok', fillOpacity: 0.28 },
    ],
    curves: [{ d: plotPath((x) => Math.exp(-0.5 * x * x), -3.2, 3.2, -0.05, 1.18), tone: 'focus', width: 4 }],
    labels: [
      { x: 320, y: 218, text: '68.3% (±1σ)', tone: 'ok', fontSize: 21 },
      { x: 486, y: 120, text: '95% (±2σ)', tone: 'given', fontSize: 21 },
    ],
  },

  'expected-value': {
    badge: 'E[X] = 20(0.25) + 4(0.75) = 8',
    tag: 'Center of Mass',
    ariaLabel: 'Balance lever fulcrum at E[X] = 8 balancing weight 0.75 at 4 and 0.25 at 20',
    areas: [
      { d: polyD([[206, 212], [176, 268], [236, 268]]), tone: 'ok', fillOpacity: 0.28, strokeTone: 'ok', strokeWidth: 3 },
    ],
    lines: [{ x1: 112, y1: 210, x2: 528, y2: 210, tone: 'ink1', width: 4.5 }],
    rects: [
      { x: 86, y: 132, w: 68, h: 74, rx: 10, tone: 'given', fillOpacity: 0.28, strokeWidth: 2.8 },
      { x: 492, y: 162, w: 54, h: 44, rx: 10, tone: 'focus', fillOpacity: 0.28, strokeWidth: 2.8 },
    ],
    dots: [{ x: 206, y: 210, tone: 'ok', r: 7.5 }],
    labels: [
      { x: 120, y: 169, text: '0.75', tone: 'given', fontSize: 20, pill: false },
      { x: 120, y: 244, text: '$4', tone: 'given', fontSize: 22 },
      { x: 519, y: 184, text: '.25', tone: 'focus', fontSize: 20, pill: false },
      { x: 519, y: 244, text: '$20', tone: 'focus', fontSize: 22 },
      { x: 244, y: 274, text: 'Fulcrum E[X] = 8', tone: 'ok', fontSize: 22, anchor: 'start' },
    ],
  },
};
