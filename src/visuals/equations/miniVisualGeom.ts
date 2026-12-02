import { EquationVisualKind, mapPt, ptOnCircle } from './miniVisualKit';
import {
  MiniVisualSpec,
  arcPathD,
  polyD,
  sectorWedgeD,
  segD,
  segTicksD,
} from './miniVisualTypes';

type GeomKind =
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
  | 'cylinder-unroll';

export const GEOM_VISUALS: Record<Extract<EquationVisualKind, GeomKind>, MiniVisualSpec> = {
  'transversal-alt': {
    badge: 'ℓ₁ ∥ ℓ₂ ⇒ Alt. Interior 65° = 65°',
    tag: 'Z-Pattern ≅',
    ariaLabel: 'Two parallel lines cut by transversal highlighting Z-pattern alternate interior 65 degree angles',
    lines: [
      { x1: 86, y1: 118, x2: 554, y2: 118, tone: 'given', width: 3 },
      { x1: 86, y1: 248, x2: 554, y2: 248, tone: 'given', width: 3 },
      { x1: 376, y1: 66, x2: 262, y2: 300, tone: 'structure', width: 2.6 },
    ],
    curves: [
      { d: polyD([[150, 118], [351, 118], [287, 248], [490, 248]], false), tone: 'focus', width: 4.5 },
    ],
    arcs: [
      { cx: 351, cy: 118, r: 44, startDeg: 180, endDeg: 245, tone: 'ok', fillOpacity: 0.28 },
      { cx: 287, cy: 248, r: 44, startDeg: 0, endDeg: 65, tone: 'ok', fillOpacity: 0.28 },
    ],
    dots: [
      { x: 351, y: 118, tone: 'focus', r: 6 },
      { x: 287, y: 248, tone: 'focus', r: 6 },
    ],
    guides: [
      { x1: 312, y1: 146, x2: 222, y2: 162, tone: 'ok' },
      { x1: 326, y1: 222, x2: 418, y2: 204, tone: 'ok' },
    ],
    degreeBadges: [
      { x: 218, y: 164, value: '65°', tone: 'ok', anchor: 'end' },
      { x: 422, y: 202, value: '65°', tone: 'ok', anchor: 'start' },
    ],
    labels: [{ x: 492, y: 92, text: 'ℓ₁ ∥ ℓ₂', tone: 'given', fontSize: 21 }],
  },

  'transversal-corr': {
    badge: 'ℓ₁ ∥ ℓ₂ ⇒ Corresponding 115° = 115°',
    tag: 'F-Pattern ≅',
    ariaLabel: 'Parallel lines with transversal highlighting matching top-right 115 degree corresponding angles',
    lines: [
      { x1: 86, y1: 124, x2: 554, y2: 124, tone: 'given', width: 3 },
      { x1: 86, y1: 248, x2: 554, y2: 248, tone: 'given', width: 3 },
      { x1: 262, y1: 72, x2: 374, y2: 300, tone: 'structure', width: 2.6 },
    ],
    curves: [
      { d: polyD([[510, 124], [288, 124], [348, 248], [510, 248]], false), tone: 'focus', width: 4.2 },
    ],
    arcs: [
      { cx: 288, cy: 124, r: 42, startDeg: 0, endDeg: 115, tone: 'ok', fillOpacity: 0.28 },
      { cx: 348, cy: 248, r: 42, startDeg: 0, endDeg: 115, tone: 'ok', fillOpacity: 0.28 },
    ],
    dots: [
      { x: 288, y: 124, tone: 'focus', r: 6 },
      { x: 348, y: 248, tone: 'focus', r: 6 },
    ],
    guides: [
      { x1: 318, y1: 92, x2: 416, y2: 88, tone: 'ok' },
      { x1: 378, y1: 218, x2: 448, y2: 204, tone: 'ok' },
    ],
    degreeBadges: [
      { x: 420, y: 88, value: '115°', tone: 'ok', anchor: 'start' },
      { x: 452, y: 204, value: '115°', tone: 'ok', anchor: 'start' },
    ],
    labels: [{ x: 146, y: 186, text: 'Same-side', tone: 'given', fontSize: 21 }],
  },

  'linear-pair': (() => {
    const vx = 320;
    const vy = 252;
    const [rx, ry] = ptOnCircle(vx, vy, 168, 55);
    const [lx, ly] = ptOnCircle(vx, vy, 120, 122);
    const [ax, ay] = ptOnCircle(vx, vy, 110, 26);
    return {
      badge: '125° + 55° = 180° (Linear Pair)',
      tag: 'Supplementary',
      ariaLabel: 'Adjacent angles 125 degrees and 55 degrees forming a 180 degree straight line',
      lines: [{ x1: 96, y1: vy, x2: 544, y2: vy, tone: 'ink2', width: 3.4 }],
      curves: [{ d: segD(vx, vy, rx, ry), tone: 'focus', width: 4.2 }],
      arcs: [
        { cx: vx, cy: vy, r: 88, startDeg: 55, endDeg: 180, tone: 'focus', fillOpacity: 0.26 },
        { cx: vx, cy: vy, r: 72, startDeg: 0, endDeg: 55, tone: 'given', fillOpacity: 0.28 },
      ],
      dots: [{ x: vx, y: vy, tone: 'ink1', r: 6.5 }],
      degreeBadges: [
        { x: lx - 16, y: ly - 10, value: '125°', tone: 'focus', anchor: 'end' },
        { x: ax + 24, y: ay - 6, value: '55°', tone: 'given', anchor: 'start' },
      ],
      labels: [{ x: 320, y: 286, text: '125° + 55° = 180°', tone: 'ok', fontSize: 22 }],
    };
  })(),

  'triangle-congruence': {
    badge: '△ABC ≅ △DEF (SAS: 5, 60°, 7)',
    tag: 'Congruent ≅',
    ariaLabel: 'Two congruent triangles with matching 5 and 7 side tick marks and 60 degree included angle',
    areas: [
      { d: polyD([[68, 256], [248, 256], [156, 114]]), tone: 'given', fillOpacity: 0.18, strokeTone: 'given', strokeWidth: 3 },
      { d: polyD([[388, 256], [568, 256], [476, 114]]), tone: 'focus', fillOpacity: 0.18, strokeTone: 'focus', strokeWidth: 3 },
    ],
    arcs: [
      { cx: 68, cy: 256, r: 38, startDeg: 0, endDeg: 58, tone: 'ok', fillOpacity: 0.3, ticks: 1 },
      { cx: 388, cy: 256, r: 38, startDeg: 0, endDeg: 58, tone: 'ok', fillOpacity: 0.3, ticks: 1 },
    ],
    curves: [
      ...segTicksD(68, 256, 156, 114, 1).map((d) => ({ d, tone: 'given' as const, width: 2.6 })),
      ...segTicksD(68, 256, 248, 256, 2).map((d) => ({ d, tone: 'given' as const, width: 2.6 })),
      ...segTicksD(388, 256, 476, 114, 1).map((d) => ({ d, tone: 'focus' as const, width: 2.6 })),
      ...segTicksD(388, 256, 568, 256, 2).map((d) => ({ d, tone: 'focus' as const, width: 2.6 })),
    ],
    labels: [
      { x: 318, y: 184, text: '≅', tone: 'ok', fontSize: 28 },
      { x: 94, y: 170, text: '5', tone: 'given', fontSize: 21, anchor: 'end' },
      { x: 158, y: 282, text: '7', tone: 'given', fontSize: 21 },
      { x: 414, y: 170, text: '5', tone: 'focus', fontSize: 21, anchor: 'end' },
      { x: 478, y: 282, text: '7', tone: 'focus', fontSize: 21 },
      { x: 156, y: 88, text: '60° at A=D', tone: 'ok', fontSize: 21 },
    ],
  },

  'rigid-motion': {
    badge: 'Rigid Isometry: side 5.0 → 5.0',
    tag: 'Translate + Rotate',
    ariaLabel: 'Rigid motion moving a triangle across dashed ghost state preserving edge length 5.0',
    areas: [
      { d: polyD([[68, 256], [186, 256], [116, 146]]), tone: 'given', fillOpacity: 0.2, strokeTone: 'given', strokeWidth: 3 },
      { d: polyD([[238, 224], [356, 224], [286, 114]]), tone: 'structure', fillOpacity: 0.08, strokeTone: 'structure', strokeWidth: 2, dashed: true },
      { d: polyD([[422, 134], [540, 134], [470, 244]]), tone: 'focus', fillOpacity: 0.22, strokeTone: 'focus', strokeWidth: 3 },
    ],
    curves: [{ d: 'M 116,138 Q 294,76 470,126', tone: 'ok', width: 3.4, dashed: true }],
    dots: [
      { x: 116, y: 146, tone: 'given', r: 6 },
      { x: 470, y: 244, tone: 'focus', r: 6 },
    ],
    labels: [
      { x: 294, y: 86, text: 'No Stretch (T + R)', tone: 'ok', fontSize: 22 },
      { x: 126, y: 280, text: '5.0', tone: 'given', fontSize: 21 },
      { x: 482, y: 106, text: '5.0', tone: 'focus', fontSize: 21 },
    ],
  },

  'triangle-sum': {
    badge: '50° + 60° + 70° = 180°',
    tag: 'Parallel Apex Line',
    ariaLabel: 'Triangle with parallel line at apex assembling 50, 60, and 70 degree angles into 180 degrees',
    lines: [{ x1: 186, y1: 114, x2: 494, y2: 114, tone: 'structure', width: 2.6, dashed: true }],
    areas: [
      { d: polyD([[146, 268], [496, 268], [340, 114]]), tone: 'structure', fillOpacity: 0.1, strokeTone: 'ink2', strokeWidth: 3 },
    ],
    arcs: [
      { cx: 146, cy: 268, r: 44, startDeg: 0, endDeg: 38, tone: 'given', fillOpacity: 0.3 },
      { cx: 340, cy: 114, r: 40, startDeg: 218, endDeg: 315, tone: 'focus', fillOpacity: 0.3 },
      { cx: 496, cy: 268, r: 42, startDeg: 135, endDeg: 180, tone: 'ok', fillOpacity: 0.3 },
      { cx: 340, cy: 114, r: 40, startDeg: 180, endDeg: 218, tone: 'given', fillOpacity: 0.28 },
      { cx: 340, cy: 114, r: 40, startDeg: 315, endDeg: 360, tone: 'ok', fillOpacity: 0.28 },
    ],
    degreeBadges: [
      { x: 204, y: 242, value: '50°', tone: 'given', anchor: 'start' },
      { x: 340, y: 86, value: '50°+60°+70° = 180°', tone: 'focus' },
      { x: 438, y: 242, value: '70°', tone: 'ok', anchor: 'end' },
    ],
  },

  'similar-triangles': {
    badge: 'AA ~ Scale k = 6/3 = 2 (3-4-5 → 6-8-10)',
    tag: 'Same Angles',
    ariaLabel: 'Two similar right triangles scaled by k = 2 from 3-4-5 to 6-8-10',
    areas: [
      { d: polyD([[76, 256], [196, 256], [196, 166]]), tone: 'given', fillOpacity: 0.22, strokeTone: 'given', strokeWidth: 3 },
      { d: polyD([[316, 256], [556, 256], [556, 76]]), tone: 'focus', fillOpacity: 0.18, strokeTone: 'focus', strokeWidth: 3 },
    ],
    arcs: [
      { cx: 76, cy: 256, r: 34, startDeg: 0, endDeg: 37, tone: 'ok', fillOpacity: 0.3 },
      { cx: 316, cy: 256, r: 44, startDeg: 0, endDeg: 37, tone: 'ok', fillOpacity: 0.3 },
    ],
    labels: [
      { x: 136, y: 282, text: '4', tone: 'given', fontSize: 21 },
      { x: 212, y: 212, text: '3', tone: 'given', fontSize: 21, anchor: 'start' },
      { x: 436, y: 282, text: '8 (×2)', tone: 'focus', fontSize: 22 },
      { x: 568, y: 170, text: '6', tone: 'focus', fontSize: 22, anchor: 'start' },
      { x: 400, y: 136, text: '10 (k=2)', tone: 'ok', fontSize: 22 },
    ],
  },

  'area-scale-k2': {
    badge: 'k = 2 ⇒ Area\' = 2²·A = 4A',
    tag: '4 Congruent Copies',
    ariaLabel: 'Dilated triangle split into 4 congruent copies demonstrating area scale k squared equals 4',
    areas: [
      { d: polyD([[156, 272], [484, 272], [320, 88]]), tone: 'focus', fillOpacity: 0.14, strokeTone: 'focus', strokeWidth: 3.2 },
      { d: polyD([[156, 272], [320, 272], [238, 180]]), tone: 'given', fillOpacity: 0.28, strokeTone: 'given', strokeWidth: 2.6 },
    ],
    lines: [
      { x1: 238, y1: 180, x2: 402, y2: 180, tone: 'ok', width: 2.6 },
      { x1: 238, y1: 180, x2: 320, y2: 272, tone: 'ok', width: 2.6 },
      { x1: 402, y1: 180, x2: 320, y2: 272, tone: 'ok', width: 2.6 },
    ],
    labels: [
      { x: 238, y: 238, text: '1·A', tone: 'given', fontSize: 21, pill: false },
      { x: 320, y: 150, text: '2', tone: 'focus', fontSize: 21, pill: false },
      { x: 320, y: 212, text: '3', tone: 'ok', fontSize: 21, pill: false },
      { x: 402, y: 238, text: '4', tone: 'focus', fontSize: 21, pill: false },
      { x: 484, y: 138, text: '4 copies = k²A', tone: 'ok', fontSize: 22 },
    ],
  },

  'side-splitter': {
    badge: 'DE ∥ BC ⇒ 4/6 = 6/9 (= 2/3)',
    tag: 'Side-Splitter',
    ariaLabel: 'Triangle with parallel mid-bar splitting sides proportionally into 4 over 6 equals 6 over 9',
    areas: [
      { d: polyD([[144, 272], [496, 272], [308, 86]]), tone: 'given', fillOpacity: 0.12, strokeTone: 'given', strokeWidth: 3 },
    ],
    curves: [
      { d: segD(242, 160, 383, 160), tone: 'ok', width: 4.5 },
      { d: segD(144, 272, 496, 272), tone: 'ok', width: 3.4 },
    ],
    dots: [
      { x: 242, y: 160, tone: 'ok', r: 6 },
      { x: 383, y: 160, tone: 'ok', r: 6 },
    ],
    labels: [
      { x: 246, y: 118, text: '4', tone: 'focus', fontSize: 22, anchor: 'end' },
      { x: 174, y: 220, text: '6', tone: 'given', fontSize: 22, anchor: 'end' },
      { x: 368, y: 118, text: '6', tone: 'focus', fontSize: 22, anchor: 'start' },
      { x: 458, y: 220, text: '9', tone: 'given', fontSize: 22, anchor: 'start' },
      { x: 316, y: 218, text: 'DE ∥ BC', tone: 'ok', fontSize: 22 },
    ],
  },

  'reflection-axis': (() => {
    const pre: [number, number][] = [[1, 3.8], [2, 4.8], [2.6, 3.6]];
    const img: [number, number][] = [[3.8, 1], [4.8, 2], [3.6, 2.6]];
    const mapTri = (pts: [number, number][]) => pts.map(([x, y]) => mapPt(x, y, 0, 6, 0, 6));
    const pPts = mapTri(pre);
    const iPts = mapTri(img);
    const [ax, ay] = pPts[1];
    const [bx, by] = iPts[1];
    const [mx, my] = mapPt(3.4, 3.4, 0, 6, 0, 6);
    return {
      badge: 'Reflect y = x: (2, 5) ↦ (5, 2)',
      tag: '⊥ Mirror Swap',
      ariaLabel: 'Reflection across diagonal mirror y = x mapping (2, 5) to (5, 2)',
      axes: { xMin: 0, xMax: 6, yMin: 0, yMax: 6, xLabel: 'x', yLabel: 'y' },
      lines: [
        { x1: ax, y1: ay, x2: bx, y2: by, tone: 'ok', width: 2.4, dashed: true },
      ],
      curves: [{ d: segD(...mapPt(0.4, 0.4, 0, 6, 0, 6), ...mapPt(5.5, 5.5, 0, 6, 0, 6)), tone: 'error', width: 3.2, dashed: true }],
      areas: [
        { d: polyD(pPts), tone: 'given', fillOpacity: 0.24, strokeTone: 'given', strokeWidth: 2.8 },
        { d: polyD(iPts), tone: 'focus', fillOpacity: 0.24, strokeTone: 'focus', strokeWidth: 2.8 },
      ],
      rightAngles: [{ vx: mx, vy: my, dir1Deg: 45, dir2Deg: 135, size: 15, tone: 'ok' }],
      dots: [
        { x: ax, y: ay, tone: 'given', r: 6.5 },
        { x: bx, y: by, tone: 'focus', r: 6.5 },
      ],
      labels: [
        { x: ax + 18, y: ay - 14, text: '(2, 5)', tone: 'given', fontSize: 21, anchor: 'start' },
        { x: bx + 16, y: by + 18, text: '(5, 2)', tone: 'focus', fontSize: 21, anchor: 'start' },
        { x: 472, y: 92, text: 'y = x', tone: 'error', fontSize: 21 },
      ],
    };
  })(),

  'rotation-arc': (() => {
    const [ox, oy] = mapPt(0, 0, -3, 5, -1, 5);
    const [px, py] = mapPt(4, 1, -3, 5, -1, 5);
    const [qx, qy] = mapPt(-1, 4, -3, 5, -1, 5);
    const rPx = Math.hypot(px - ox, py - oy);
    const a1 = (Math.atan2(oy - py, px - ox) * 180) / Math.PI;
    const a2 = (Math.atan2(oy - qy, qx - ox) * 180) / Math.PI;
    return {
      badge: 'R(90° CCW): (4, 1) ↦ (−1, 4)',
      tag: 'r = √17',
      ariaLabel: '90 degree counterclockwise rotation around origin mapping (4, 1) to (-1, 4)',
      axes: { xMin: -3, xMax: 5, yMin: -1, yMax: 5, xLabel: 'x', yLabel: 'y' },
      circles: [{ cx: ox, cy: oy, r: rPx, tone: 'structure', strokeWidth: 2, dashed: true }],
      curves: [
        { d: segD(ox, oy, px, py), tone: 'given', width: 3.4 },
        { d: segD(ox, oy, qx, qy), tone: 'focus', width: 3.4 },
        { d: arcPathD(ox, oy, rPx, a1, a2), tone: 'ok', width: 4 },
      ],
      rightAngles: [{ vx: ox, vy: oy, dir1Deg: a1, dir2Deg: a2, size: 18, tone: 'ok' }],
      dots: [
        { x: ox, y: oy, tone: 'ink1', r: 6 },
        { x: px, y: py, tone: 'given', r: 7 },
        { x: qx, y: qy, tone: 'focus', r: 7 },
      ],
      labels: [
        { x: px + 14, y: py + 12, text: '(4, 1)', tone: 'given', fontSize: 21, anchor: 'start' },
        { x: qx - 16, y: qy, text: '(−1, 4)', tone: 'focus', fontSize: 21, anchor: 'end' },
        { x: ox + 78, y: oy - 78, text: '90°', tone: 'ok', fontSize: 21 },
      ],
    };
  })(),

  'dilation-rays': {
    badge: 'D₂(x, y) = (2x, 2y) ⇒ k = 2',
    tag: 'Rays from O',
    ariaLabel: 'Origin dilation with projection rays scaling inner triangle 2x outward',
    lines: [
      { x1: 86, y1: 268, x2: 536, y2: 100, tone: 'structure', width: 2.2, dashed: true },
      { x1: 86, y1: 268, x2: 560, y2: 268, tone: 'structure', width: 2.2, dashed: true },
      { x1: 86, y1: 268, x2: 462, y2: 214, tone: 'structure', width: 2, dashed: true },
    ],
    areas: [
      { d: polyD([[198, 226], [286, 268], [268, 200]]), tone: 'given', fillOpacity: 0.26, strokeTone: 'given', strokeWidth: 2.8 },
      { d: polyD([[310, 184], [486, 268], [450, 132]]), tone: 'focus', fillOpacity: 0.18, strokeTone: 'focus', strokeWidth: 3 },
    ],
    dots: [{ x: 86, y: 268, tone: 'ok', r: 7.5 }],
    labels: [
      { x: 90, y: 294, text: 'O', tone: 'ok', fontSize: 22 },
      { x: 238, y: 162, text: '1r', tone: 'given', fontSize: 21 },
      { x: 468, y: 100, text: '2r (k=2)', tone: 'focus', fontSize: 22 },
    ],
  },

  'polygon-angles': (() => {
    const cx = 290;
    const cy = 188;
    const r = 98;
    const verts: [number, number][] = [150, 90, 30, -30, -90, -150].map((d) => ptOnCircle(cx, cy, r, d));
    return {
      badge: 'Hexagon (n = 6): (6 − 2)·180° = 720°',
      tag: '4 Triangles',
      ariaLabel: 'Regular hexagon split from one vertex by 3 diagonals into 4 triangles summing 720 degrees',
      areas: [
        { d: polyD(verts), tone: 'given', fillOpacity: 0.14, strokeTone: 'given', strokeWidth: 3 },
      ],
      lines: [
        { x1: verts[0][0], y1: verts[0][1], x2: verts[2][0], y2: verts[2][1], tone: 'focus', width: 2.8, dashed: true },
        { x1: verts[0][0], y1: verts[0][1], x2: verts[3][0], y2: verts[3][1], tone: 'focus', width: 2.8, dashed: true },
        { x1: verts[0][0], y1: verts[0][1], x2: verts[4][0], y2: verts[4][1], tone: 'focus', width: 2.8, dashed: true },
      ],
      dots: [{ x: verts[0][0], y: verts[0][1], tone: 'ok', r: 7.5 }],
      labels: [
        { x: 282, y: 118, text: 'T₁', tone: 'focus', fontSize: 20, pill: false },
        { x: 318, y: 158, text: 'T₂', tone: 'given', fontSize: 20, pill: false },
        { x: 294, y: 204, text: 'T₃', tone: 'ok', fontSize: 20, pill: false },
        { x: 238, y: 226, text: 'T₄', tone: 'focus', fontSize: 20, pill: false },
        { x: 422, y: 188, text: '4×180° = 720°', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'quad-diagonals': {
    badge: 'd₁=12, d₂=16 ⇒ side = √(6² + 8²) = 10',
    tag: 'AC ⊥ BD at M',
    ariaLabel: 'Rhombus with perpendicular bisecting half-diagonals 6 and 8 yielding side 10',
    areas: [
      { d: polyD([[150, 186], [300, 96], [450, 186], [300, 276]]), tone: 'given', fillOpacity: 0.14, strokeTone: 'given', strokeWidth: 3 },
    ],
    curves: [
      { d: segD(150, 186, 450, 186), tone: 'focus', width: 3.4 },
      { d: segD(300, 96, 300, 276), tone: 'ok', width: 3.4 },
    ],
    rightAngles: [{ vx: 300, vy: 186, dir1Deg: 0, dir2Deg: 90, size: 18, tone: 'ok' }],
    dots: [{ x: 300, y: 186, tone: 'focus', r: 6.5 }],
    labels: [
      { x: 374, y: 210, text: '8', tone: 'focus', fontSize: 22 },
      { x: 274, y: 144, text: '6', tone: 'ok', fontSize: 22, anchor: 'end' },
      { x: 404, y: 120, text: 'side = 10', tone: 'ink1', fontSize: 22, anchor: 'start' },
    ],
  },

  'quad-hierarchy': {
    badge: 'Rect (AC=BD) ∩ Rhombus (AC⊥BD) = Square',
    tag: 'Venn Hierarchy',
    ariaLabel: 'Venn diagram overlap of Rectangles and Rhombi producing Squares',
    circles: [
      { cx: 244, cy: 186, r: 104, tone: 'given', fillOpacity: 0.16, strokeWidth: 3 },
      { cx: 396, cy: 186, r: 104, tone: 'focus', fillOpacity: 0.16, strokeWidth: 3 },
    ],
    rects: [{ x: 294, y: 160, w: 52, h: 52, tone: 'ok', fillOpacity: 0.28, strokeWidth: 3 }],
    labels: [
      { x: 184, y: 142, text: 'Rect', tone: 'given', fontSize: 22 },
      { x: 184, y: 186, text: 'AC=BD', tone: 'given', fontSize: 20, pill: false },
      { x: 456, y: 142, text: 'Rhombus', tone: 'focus', fontSize: 22 },
      { x: 456, y: 186, text: 'AC⊥BD', tone: 'focus', fontSize: 20, pill: false },
      { x: 320, y: 242, text: 'Square', tone: 'ok', fontSize: 22 },
    ],
  },

  'pythagoras-squares': {
    badge: '3² + 4² = 9 + 16 = 25 = 5²',
    tag: '3-4-5 Proof',
    ariaLabel: 'Pythagorean right triangle with 3x3 square 9, 4x4 square 16, and 5x5 hypotenuse area 25',
    rects: [
      { x: 198, y: 152, w: 60, h: 60, tone: 'focus', fillOpacity: 0.24, strokeWidth: 2.6 },
      { x: 258, y: 212, w: 80, h: 80, tone: 'given', fillOpacity: 0.22, strokeWidth: 2.6 },
    ],
    areas: [
      { d: polyD([[258, 152], [258, 212], [338, 212]]), tone: 'ok', fillOpacity: 0.26, strokeTone: 'ok', strokeWidth: 3 },
      { d: polyD([[258, 152], [338, 212], [398, 132], [318, 72]]), tone: 'focus', fillOpacity: 0.14, strokeTone: 'focus', strokeWidth: 2.8, dashed: true },
    ],
    rightAngles: [{ vx: 258, vy: 212, dir1Deg: 0, dir2Deg: 90, size: 15, tone: 'ok' }],
    labels: [
      { x: 228, y: 182, text: '9', tone: 'focus', fontSize: 23, pill: false },
      { x: 298, y: 252, text: '16', tone: 'given', fontSize: 23, pill: false },
      { x: 332, y: 142, text: 'c² = 25', tone: 'ok', fontSize: 22 },
    ],
  },

  'right-trig-ratios': {
    badge: 'sin θ = 3/5 = 0.6 · cos θ = 4/5 = 0.8',
    tag: 'SOH-CAH-TOA',
    ariaLabel: '3-4-5 right triangle showing opposite 3, adjacent 4, and hypotenuse 5',
    areas: [
      { d: polyD([[136, 258], [416, 258], [416, 108]]), tone: 'given', fillOpacity: 0.14 },
    ],
    curves: [
      { d: segD(136, 258, 416, 258), tone: 'given', width: 4 },
      { d: segD(416, 258, 416, 108), tone: 'ok', width: 4 },
      { d: segD(136, 258, 416, 108), tone: 'focus', width: 4.4 },
    ],
    arcs: [{ cx: 136, cy: 258, r: 54, startDeg: 0, endDeg: 28, tone: 'focus', fillOpacity: 0.28 }],
    rightAngles: [{ vx: 416, vy: 258, dir1Deg: 180, dir2Deg: 90, size: 18, tone: 'ok' }],
    labels: [
      { x: 276, y: 284, text: 'adj = 4', tone: 'given', fontSize: 22 },
      { x: 432, y: 182, text: 'opp = 3', tone: 'ok', fontSize: 22, anchor: 'start' },
      { x: 248, y: 158, text: 'hyp = 5', tone: 'focus', fontSize: 22, anchor: 'end' },
      { x: 214, y: 236, text: 'θ', tone: 'focus', fontSize: 22, pill: false },
    ],
  },

  'special-triangle': {
    badge: '30°-60°-90°: 5 : 5√3 : 10',
    tag: '1 : √3 : 2',
    ariaLabel: '30-60-90 special right triangle with short leg 5, long leg 5 root 3, hypotenuse 10',
    areas: [
      { d: polyD([[128, 258], [440, 258], [440, 96]]), tone: 'focus', fillOpacity: 0.14 },
    ],
    curves: [
      { d: segD(128, 258, 440, 258), tone: 'given', width: 3.8 },
      { d: segD(440, 258, 440, 96), tone: 'ok', width: 3.8 },
      { d: segD(128, 258, 440, 96), tone: 'focus', width: 4.2 },
    ],
    arcs: [
      { cx: 128, cy: 258, r: 52, startDeg: 0, endDeg: 28, tone: 'given', fillOpacity: 0.28 },
      { cx: 440, cy: 96, r: 42, startDeg: 208, endDeg: 270, tone: 'ok', fillOpacity: 0.28 },
    ],
    rightAngles: [{ vx: 440, vy: 258, dir1Deg: 180, dir2Deg: 90, size: 18, tone: 'ok' }],
    degreeBadges: [
      { x: 214, y: 230, value: '30°', tone: 'given' },
      { x: 400, y: 154, value: '60°', tone: 'ok', anchor: 'end' },
    ],
    labels: [
      { x: 284, y: 284, text: '5√3', tone: 'given', fontSize: 22 },
      { x: 456, y: 186, text: '5', tone: 'ok', fontSize: 22, anchor: 'start' },
      { x: 266, y: 150, text: '10', tone: 'focus', fontSize: 22, anchor: 'end' },
    ],
  },

  'distance-norm': (() => {
    const [ax, ay] = mapPt(1, 1, 0, 6, 0, 6);
    const [bx, by] = mapPt(4, 5, 0, 6, 0, 6);
    const [cx, cy] = mapPt(4, 1, 0, 6, 0, 6);
    return {
      badge: 'd = √((4−1)² + (5−1)²) = √25 = 5',
      tag: 'A(1,1) → B(4,5)',
      ariaLabel: 'Euclidean distance right triangle between (1, 1) and (4, 5) with legs 3, 4 and hypotenuse 5',
      axes: { xMin: 0, xMax: 6, yMin: 0, yMax: 6, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: segD(ax, ay, cx, cy), tone: 'given', width: 3.2, dashed: true },
        { d: segD(cx, cy, bx, by), tone: 'ok', width: 3.2, dashed: true },
        { d: segD(ax, ay, bx, by), tone: 'focus', width: 4.4 },
      ],
      rightAngles: [{ vx: cx, vy: cy, dir1Deg: 180, dir2Deg: 90, size: 16, tone: 'ok' }],
      dots: [
        { x: ax, y: ay, tone: 'given', r: 7 },
        { x: bx, y: by, tone: 'focus', r: 7 },
      ],
      labels: [
        { x: (ax + cx) / 2, y: cy + 26, text: 'Δx = 3', tone: 'given', fontSize: 21 },
        { x: cx + 16, y: (cy + by) / 2, text: 'Δy = 4', tone: 'ok', fontSize: 21, anchor: 'start' },
        { x: (ax + bx) / 2 - 18, y: (ay + by) / 2 - 14, text: 'd = 5', tone: 'focus', fontSize: 22, anchor: 'end' },
      ],
    };
  })(),

  'midpoint-bisector': (() => {
    const [ax, ay] = mapPt(-2, 1, -3, 7, 0, 6);
    const [bx, by] = mapPt(6, 5, -3, 7, 0, 6);
    const [mx, my] = mapPt(2, 3, -3, 7, 0, 6);
    return {
      badge: 'M = ((−2+6)/2, (1+5)/2) = (2, 3)',
      tag: '⊥ Bisector',
      ariaLabel: 'Segment from (-2, 1) to (6, 5) bisected perpendicularly at midpoint (2, 3)',
      axes: { xMin: -3, xMax: 7, yMin: 0, yMax: 6, xLabel: 'x', yLabel: 'y' },
      lines: [{ x1: mx - 46, y1: my + 92, x2: mx + 46, y2: my - 92, tone: 'structure', width: 2.6, dashed: true }],
      curves: [
        { d: segD(ax, ay, bx, by), tone: 'given', width: 4 },
        ...segTicksD(ax, ay, mx, my, 1).map((d) => ({ d, tone: 'focus' as const, width: 2.6 })),
        ...segTicksD(mx, my, bx, by, 1).map((d) => ({ d, tone: 'focus' as const, width: 2.6 })),
      ],
      rightAngles: [{ vx: mx, vy: my, dir1Deg: 26, dir2Deg: 116, size: 15, tone: 'ok' }],
      dots: [
        { x: ax, y: ay, tone: 'given', r: 7 },
        { x: bx, y: by, tone: 'given', r: 7 },
        { x: mx, y: my, tone: 'ok', r: 8, ring: true },
      ],
      labels: [
        { x: mx + 18, y: my + 24, text: 'M(2, 3)', tone: 'ok', fontSize: 22, anchor: 'start' },
      ],
    };
  })(),

  'perp-slopes': (() => {
    const [ix, iy] = mapPt(0, 1, -3, 4, -2, 4);
    const [p1x, p1y] = mapPt(-3, -1, -3, 4, -2, 4);
    const [p2x, p2y] = mapPt(3, 3, -3, 4, -2, 4);
    const [q1x, q1y] = mapPt(-2, 4, -3, 4, -2, 4);
    const [q2x, q2y] = mapPt(2, -2, -3, 4, -2, 4);
    const deg1 = (Math.atan2(iy - p2y, p2x - ix) * 180) / Math.PI;
    const deg2 = (Math.atan2(iy - q1y, q1x - ix) * 180) / Math.PI;
    return {
      badge: 'm₁ · m₂ = (2/3) · (−3/2) = −1',
      tag: '90° Orthogonal',
      ariaLabel: 'Perpendicular lines with slopes 2/3 and -3/2 intersecting at 90 degrees',
      axes: { xMin: -3, xMax: 4, yMin: -2, yMax: 4, xLabel: 'x', yLabel: 'y' },
      curves: [
        { d: segD(p1x, p1y, p2x, p2y), tone: 'focus', width: 4 },
        { d: segD(q1x, q1y, q2x, q2y), tone: 'given', width: 4 },
      ],
      rightAngles: [{ vx: ix, vy: iy, dir1Deg: deg1, dir2Deg: deg2, size: 20, tone: 'ok' }],
      dots: [{ x: ix, y: iy, tone: 'ok', r: 7 }],
      labels: [
        { x: p2x - 10, y: p2y - 16, text: 'm₁ = 2/3', tone: 'focus', fontSize: 21, anchor: 'end' },
        { x: q2x + 14, y: q2y - 24, text: 'm₂ = −3/2', tone: 'given', fontSize: 21, anchor: 'start' },
      ],
    };
  })(),

  'inscribed-angle': (() => {
    const cx = 310;
    const cy = 186;
    const r = 94;
    const [ax, ay] = ptOnCircle(cx, cy, r, 55);
    const [bx, by] = ptOnCircle(cx, cy, r, -55);
    const [px, py] = ptOnCircle(cx, cy, r, 180);
    return {
      badge: '∠APB = ½ · (110°) = 55°',
      tag: 'Arc AB = 110°',
      ariaLabel: 'Inscribed angle 55 degrees at vertex P subtending 110 degree minor arc AB',
      circles: [{ cx, cy, r, tone: 'structure', strokeWidth: 2.6 }],
      lines: [
        { x1: cx, y1: cy, x2: ax, y2: ay, tone: 'structure', width: 2, dashed: true },
        { x1: cx, y1: cy, x2: bx, y2: by, tone: 'structure', width: 2, dashed: true },
      ],
      curves: [
        { d: arcPathD(cx, cy, r, -55, 55), tone: 'focus', width: 5.5 },
        { d: polyD([[ax, ay], [px, py], [bx, by]], false), tone: 'given', width: 3.6 },
      ],
      arcs: [{ cx: px, cy: py, r: 52, startDeg: -27.5, endDeg: 27.5, tone: 'given', fillOpacity: 0.28 }],
      dots: [
        { x: cx, y: cy, tone: 'structure', r: 5 },
        { x: px, y: py, tone: 'given', r: 7.5 },
        { x: ax, y: ay, tone: 'focus', r: 6.5 },
        { x: bx, y: by, tone: 'focus', r: 6.5 },
      ],
      guides: [
        { x1: px, y1: py, x2: 168, y2: 156, tone: 'given' },
        { x1: cx + r, y1: cy, x2: 444, y2: cy, tone: 'focus' },
      ],
      degreeBadges: [{ x: 164, y: 152, value: '55° = ½(110°)', tone: 'given', anchor: 'end' }],
      labels: [
        { x: 448, y: cy, text: 'Arc 110°', tone: 'focus', fontSize: 22, anchor: 'start' },
        { x: cx - 10, y: cy + 20, text: 'O', tone: 'ink3', fontSize: 20, pill: false },
      ],
    };
  })(),

  'arc-length': (() => {
    const cx = 278;
    const cy = 192;
    const r = 94;
    const [ax, ay] = ptOnCircle(cx, cy, r, 100);
    const [bx, by] = ptOnCircle(cx, cy, r, -10);
    const [mx, my] = ptOnCircle(cx, cy, r, 45);
    return {
      badge: 's = rθ = 3.5 · 1.92 ≈ 6.7',
      tag: 'θ = 110° (1.92 rad)',
      ariaLabel: 'Circle arc length s approximately 6.7 along circumference for radius 3.5 and angle 110 degrees',
      circles: [{ cx, cy, r, tone: 'structure', strokeWidth: 2.4 }],
      curves: [
        { d: segD(cx, cy, ax, ay), tone: 'given', width: 3.2 },
        { d: segD(cx, cy, bx, by), tone: 'given', width: 3.2 },
        { d: arcPathD(cx, cy, r, -10, 100), tone: 'focus', width: 7.2 },
      ],
      arcs: [{ cx, cy, r: 40, startDeg: -10, endDeg: 100, tone: 'given', wedge: false, strokeWidth: 3 }],
      dots: [
        { x: cx, y: cy, tone: 'given', r: 6.5 },
        { x: ax, y: ay, tone: 'focus', r: 6.5 },
        { x: bx, y: by, tone: 'focus', r: 6.5 },
      ],
      guides: [
        { x1: mx, y1: my, x2: 394, y2: 108, tone: 'focus' },
        { x1: (cx + bx) / 2, y1: (cy + by) / 2, x2: 394, y2: 244, tone: 'given' },
      ],
      labels: [
        { x: 398, y: 106, text: 'arc s ≈ 6.7', tone: 'focus', fontSize: 23, anchor: 'start' },
        { x: 398, y: 244, text: 'r = 3.5', tone: 'given', fontSize: 22, anchor: 'start' },
        { x: 170, y: 176, text: '110°', tone: 'given', fontSize: 22, anchor: 'end' },
      ],
    };
  })(),

  'sector-area': (() => {
    const cx = 278;
    const cy = 190;
    const r = 96;
    const [ax, ay] = ptOnCircle(cx, cy, r, 71);
    const [bx, by] = ptOnCircle(cx, cy, r, -15);
    const [mx, my] = ptOnCircle(cx, cy, 62, 28);
    return {
      badge: 'A = ½ r²θ = ½(4²)(1.5) = 12.0',
      tag: 'r = 4, θ = 1.5 rad',
      ariaLabel: 'Shaded circular sector wedge of radius 4 and 1.5 radians with area 12.0',
      circles: [{ cx, cy, r, tone: 'structure', strokeWidth: 2.4 }],
      areas: [
        { d: sectorWedgeD(cx, cy, r, -15, 71), tone: 'focus', fillOpacity: 0.28, strokeTone: 'focus', strokeWidth: 3.6 },
      ],
      arcs: [{ cx, cy, r: 38, startDeg: -15, endDeg: 71, tone: 'given', fillOpacity: 0.28 }],
      dots: [
        { x: cx, y: cy, tone: 'focus', r: 6.5 },
        { x: ax, y: ay, tone: 'focus', r: 6 },
        { x: bx, y: by, tone: 'focus', r: 6 },
      ],
      guides: [
        { x1: mx, y1: my, x2: 404, y2: 140, tone: 'focus' },
        { x1: (cx + bx) / 2, y1: (cy + by) / 2, x2: 404, y2: 244, tone: 'given' },
      ],
      labels: [
        { x: 408, y: 138, text: 'Area = 12.0', tone: 'focus', fontSize: 23, anchor: 'start' },
        { x: 408, y: 244, text: 'r = 4', tone: 'given', fontSize: 22, anchor: 'start' },
        { x: 168, y: 184, text: '1.5 rad', tone: 'given', fontSize: 22, anchor: 'end' },
      ],
    };
  })(),

  'circle-sector': {
    badge: '90° / 360° = ¼ · π(4)² = 4π',
    tag: 'Quadrant Fraction',
    ariaLabel: 'Circle divided into four quarters with one 90 degree sector shaded showing 4 pi area',
    circles: [{ cx: 282, cy: 190, r: 94, tone: 'structure', strokeWidth: 2.4 }],
    lines: [
      { x1: 188, y1: 190, x2: 376, y2: 190, tone: 'structure', width: 2 },
      { x1: 282, y1: 96, x2: 282, y2: 284, tone: 'structure', width: 2 },
    ],
    areas: [
      { d: sectorWedgeD(282, 190, 94, 0, 90), tone: 'given', fillOpacity: 0.28, strokeTone: 'given', strokeWidth: 3.4 },
    ],
    rightAngles: [{ vx: 282, vy: 190, dir1Deg: 0, dir2Deg: 90, size: 22, tone: 'ok' }],
    dots: [{ x: 282, y: 190, tone: 'given', r: 6 }],
    guides: [{ x1: 334, y1: 144, x2: 410, y2: 126, tone: 'given' }],
    labels: [
      { x: 414, y: 126, text: '90°/360° = ¼', tone: 'given', fontSize: 22, anchor: 'start' },
      { x: 414, y: 214, text: 'A = 4π (r=4)', tone: 'ok', fontSize: 22, anchor: 'start' },
    ],
  },

  'chord-tangent': (() => {
    const cx = 290;
    const cy = 172;
    const r = 88;
    const tx = cx;
    const ty = cy + r; // 260
    const [bx, by] = ptOnCircle(cx, cy, r, 20);
    const [mx, my] = ptOnCircle(cx, cy, r, -35);
    return {
      badge: 'OT ⊥ ℓ ⇒ 90° · ∠TBℓ = ½(110°) = 55°',
      tag: 'Radius ⊥ Tangent',
      ariaLabel: 'Circle with radius OT perpendicular to tangent line at 90 degrees and chord-tangent angle 55 degrees',
      circles: [{ cx, cy, r, tone: 'structure', strokeWidth: 2.6 }],
      lines: [
        { x1: 112, y1: ty, x2: 500, y2: ty, tone: 'given', width: 3.6 },
        { x1: cx, y1: cy, x2: tx, y2: ty, tone: 'given', width: 3.4 },
      ],
      curves: [
        { d: arcPathD(cx, cy, r, -90, 20), tone: 'focus', width: 5.5 },
        { d: segD(tx, ty, bx, by), tone: 'focus', width: 3.8 },
      ],
      rightAngles: [{ vx: tx, vy: ty, dir1Deg: 90, dir2Deg: 180, size: 22, tone: 'ok' }],
      arcs: [{ cx: tx, cy: ty, r: 46, startDeg: 0, endDeg: 55, tone: 'ok', fillOpacity: 0.28 }],
      dots: [
        { x: cx, y: cy, tone: 'given', r: 6 },
        { x: tx, y: ty, tone: 'ok', r: 7 },
        { x: bx, y: by, tone: 'focus', r: 6.5 },
      ],
      guides: [
        { x1: tx - 14, y1: ty - 14, x2: 184, y2: 212, tone: 'ok' },
        { x1: mx, y1: my, x2: 424, y2: 140, tone: 'focus' },
      ],
      labels: [
        { x: 180, y: 210, text: 'OT ⊥ ℓ (90°)', tone: 'ok', fontSize: 22, anchor: 'end' },
        { x: 428, y: 138, text: 'Arc 110°', tone: 'focus', fontSize: 22, anchor: 'start' },
        { x: 400, y: 236, text: '55° = ½·110°', tone: 'ok', fontSize: 22, anchor: 'start' },
        { x: cx - 18, y: cy - 8, text: 'O', tone: 'ink3', fontSize: 20, pill: false },
      ],
    };
  })(),

  // Prompt-safe checkpoint diagrams: show ONLY the givens, the unknown stays '?'
  'central-inscribed': (() => {
    const cx = 300;
    const cy = 190;
    const r = 96;
    const [ax, ay] = ptOnCircle(cx, cy, r, 42);
    const [bx, by] = ptOnCircle(cx, cy, r, -42);
    const [px, py] = ptOnCircle(cx, cy, r, 180);
    const [gx, gy] = ptOnCircle(cx, cy, 40, 18);
    return {
      badge: 'Central ∠AOB = 84° ⇒ Inscribed ∠APB = ?',
      tag: 'Same Arc AB',
      ariaLabel: 'Circle with central angle AOB of 84 degrees and inscribed angle APB on the same arc marked unknown',
      circles: [{ cx, cy, r, tone: 'structure', strokeWidth: 2.6 }],
      lines: [
        { x1: cx, y1: cy, x2: ax, y2: ay, tone: 'focus', width: 3 },
        { x1: cx, y1: cy, x2: bx, y2: by, tone: 'focus', width: 3 },
      ],
      curves: [
        { d: arcPathD(cx, cy, r, -42, 42), tone: 'focus', width: 5 },
        { d: polyD([[ax, ay], [px, py], [bx, by]], false), tone: 'given', width: 3.4 },
      ],
      arcs: [
        { cx, cy, r: 40, startDeg: -42, endDeg: 42, tone: 'focus', fillOpacity: 0.3 },
        { cx: px, cy: py, r: 50, startDeg: -21, endDeg: 21, tone: 'given', fillOpacity: 0.26 },
      ],
      dots: [
        { x: cx, y: cy, tone: 'focus', r: 5.5 },
        { x: ax, y: ay, tone: 'focus', r: 6 },
        { x: bx, y: by, tone: 'focus', r: 6 },
        { x: px, y: py, tone: 'given', r: 7 },
      ],
      guides: [
        { x1: gx, y1: gy, x2: 418, y2: 152, tone: 'focus' },
        { x1: px, y1: py, x2: 176, y2: 132, tone: 'given' },
      ],
      labels: [
        { x: 424, y: 152, text: '∠AOB = 84°', tone: 'focus', fontSize: 22, anchor: 'start' },
        { x: 172, y: 128, text: '∠APB = ?', tone: 'given', fontSize: 22, anchor: 'end' },
        { x: ax + 14, y: ay - 14, text: 'A', tone: 'focus', fontSize: 20, anchor: 'start', pill: false },
        { x: bx + 14, y: by + 14, text: 'B', tone: 'focus', fontSize: 20, anchor: 'start', pill: false },
        { x: px - 12, y: py + 22, text: 'P', tone: 'given', fontSize: 20, anchor: 'end', pill: false },
        { x: cx - 6, y: cy + 22, text: 'O', tone: 'ink3', fontSize: 20, anchor: 'end', pill: false },
      ],
    };
  })(),

  'inscribed-arc': (() => {
    const cx = 300;
    const cy = 190;
    const r = 96;
    const [ax, ay] = ptOnCircle(cx, cy, r, 55);
    const [bx, by] = ptOnCircle(cx, cy, r, -55);
    const [px, py] = ptOnCircle(cx, cy, r, 180);
    return {
      badge: 'Intercepted Arc AB = 110° ⇒ ∠APB = ?',
      tag: 'Inscribed θ',
      ariaLabel: 'Circle with highlighted 110 degree arc AB and inscribed angle at P marked unknown',
      circles: [{ cx, cy, r, tone: 'structure', strokeWidth: 2.6 }],
      curves: [
        { d: arcPathD(cx, cy, r, -55, 55), tone: 'focus', width: 6 },
        { d: polyD([[ax, ay], [px, py], [bx, by]], false), tone: 'given', width: 3.4 },
      ],
      arcs: [{ cx: px, cy: py, r: 52, startDeg: -27.5, endDeg: 27.5, tone: 'given', fillOpacity: 0.26 }],
      dots: [
        { x: cx, y: cy, tone: 'structure', r: 4.5 },
        { x: ax, y: ay, tone: 'focus', r: 6 },
        { x: bx, y: by, tone: 'focus', r: 6 },
        { x: px, y: py, tone: 'given', r: 7 },
      ],
      guides: [
        { x1: cx + r, y1: cy, x2: 428, y2: cy, tone: 'focus' },
        { x1: px, y1: py, x2: 176, y2: 132, tone: 'given' },
      ],
      labels: [
        { x: 434, y: cy, text: 'Arc 110°', tone: 'focus', fontSize: 22, anchor: 'start' },
        { x: 172, y: 128, text: 'θ = ?', tone: 'given', fontSize: 22, anchor: 'end' },
        { x: ax + 14, y: ay - 14, text: 'A', tone: 'focus', fontSize: 20, anchor: 'start', pill: false },
        { x: bx + 14, y: by + 14, text: 'B', tone: 'focus', fontSize: 20, anchor: 'start', pill: false },
        { x: px - 12, y: py + 22, text: 'P', tone: 'given', fontSize: 20, anchor: 'end', pill: false },
      ],
    };
  })(),

  'radar-sector': (() => {
    const cx = 250;
    const cy = 214;
    const r = 120;
    const thetaDeg = (1.8 * 180) / Math.PI; // 103.13°
    const [ex, ey] = ptOnCircle(cx, cy, r, thetaDeg);
    const [mx, my] = ptOnCircle(cx, cy, 76, thetaDeg / 2);
    const [tx, ty] = ptOnCircle(cx, cy, 36, thetaDeg / 2);
    return {
      badge: 'Radar Sector: r = 10 km, θ = 1.8 rad ⇒ A = ?',
      tag: 'A = ½r²θ',
      ariaLabel: 'Radar sector wedge with radius 10 kilometres and central angle 1.8 radians, swept area unknown',
      polarGrid: { cx, cy, radii: [60, 120] },
      areas: [
        { d: sectorWedgeD(cx, cy, r, 0, thetaDeg), tone: 'focus', fillOpacity: 0.26, strokeTone: 'focus', strokeWidth: 3.4 },
      ],
      arcs: [{ cx, cy, r: 36, startDeg: 0, endDeg: thetaDeg, tone: 'given', fillOpacity: 0.3 }],
      dots: [
        { x: cx, y: cy, tone: 'focus', r: 6 },
        { x: cx + r, y: cy, tone: 'focus', r: 5.5 },
        { x: ex, y: ey, tone: 'focus', r: 5.5 },
      ],
      guides: [
        { x1: mx, y1: my, x2: 398, y2: 112, tone: 'focus' },
        { x1: tx, y1: ty, x2: 398, y2: 176, tone: 'given' },
      ],
      labels: [
        { x: 404, y: 112, text: 'A = ? km²', tone: 'focus', fontSize: 22, anchor: 'start' },
        { x: 404, y: 176, text: 'θ = 1.8 rad', tone: 'given', fontSize: 22, anchor: 'start' },
        { x: cx + r / 2, y: cy + 30, text: 'r = 10 km', tone: 'given', fontSize: 21 },
      ],
    };
  })(),

  'circle-coord': (() => {
    const B = { xMin: -15, xMax: 23, yMin: -11, yMax: 5 };
    const [ccx, ccy] = mapPt(4, -3, B.xMin, B.xMax, B.yMin, B.yMax);
    const [rx, ry] = mapPt(11, -3, B.xMin, B.xMax, B.yMin, B.yMax);
    const rPx = rx - ccx;
    return {
      badge: '(x − 4)² + (y + 3)² = 49',
      tag: 'h + k + r = ?',
      ariaLabel: 'Coordinate circle centred at (4, -3) with radius 7',
      axes: { ...B, xLabel: 'x', yLabel: 'y' },
      circles: [{ cx: ccx, cy: ccy, r: rPx, tone: 'focus', strokeWidth: 3, fillOpacity: 0.08 }],
      curves: [{ d: segD(ccx, ccy, rx, ry), tone: 'ok', width: 3.6 }],
      dots: [
        { x: ccx, y: ccy, tone: 'given', r: 7, ring: true },
        { x: rx, y: ry, tone: 'ok', r: 5.5 },
      ],
      guides: [{ x1: ccx, y1: ccy, x2: 470, y2: 104, tone: 'given' }],
      labels: [
        { x: 476, y: 104, text: 'C(4, −3)', tone: 'given', fontSize: 22, anchor: 'start' },
        { x: (ccx + rx) / 2, y: ccy + 28, text: 'r = 7', tone: 'ok', fontSize: 21 },
      ],
    };
  })(),

  'prism-net': {
    badge: '3×4×2 Prism: SA = 2(12) + 14(2) = 52',
    tag: 'SA = 2B + Ph',
    ariaLabel: 'Unfolded rectangular prism net with 4 lateral faces and 2 congruent bases',
    rects: [
      { x: 96, y: 146, w: 96, h: 72, tone: 'given', fillOpacity: 0.2, strokeWidth: 2.6 },
      { x: 192, y: 146, w: 128, h: 72, tone: 'focus', fillOpacity: 0.22, strokeWidth: 2.8 },
      { x: 320, y: 146, w: 96, h: 72, tone: 'given', fillOpacity: 0.2, strokeWidth: 2.6 },
      { x: 416, y: 146, w: 128, h: 72, tone: 'given', fillOpacity: 0.2, strokeWidth: 2.6 },
      { x: 192, y: 78, w: 128, h: 68, tone: 'ok', fillOpacity: 0.22, strokeWidth: 2.6 },
      { x: 192, y: 218, w: 128, h: 68, tone: 'ok', fillOpacity: 0.22, strokeWidth: 2.6 },
    ],
    labels: [
      { x: 256, y: 112, text: 'B = 12', tone: 'ok', fontSize: 22, pill: false },
      { x: 256, y: 252, text: 'B = 12', tone: 'ok', fontSize: 22, pill: false },
      { x: 256, y: 182, text: 'P·h = 28', tone: 'focus', fontSize: 22 },
      { x: 480, y: 182, text: 'h=2', tone: 'given', fontSize: 20, pill: false },
    ],
  },

  'pyramid-slant': {
    badge: 'Base 6×6, h = 4, a = 3 ⇒ l = √(4²+3²) = 5',
    tag: 'SA = B + ½Pl = 96',
    ariaLabel: 'Square pyramid net with slant height l = 5 from base midpoint to apex',
    rects: [{ x: 264, y: 152, w: 96, h: 96, tone: 'given', fillOpacity: 0.24, strokeWidth: 2.8 }],
    areas: [
      { d: polyD([[264, 152], [360, 152], [312, 78]]), tone: 'focus', fillOpacity: 0.2, strokeTone: 'focus', strokeWidth: 2.6 },
      { d: polyD([[360, 152], [360, 248], [438, 200]]), tone: 'focus', fillOpacity: 0.2, strokeTone: 'focus', strokeWidth: 2.6 },
      { d: polyD([[264, 248], [360, 248], [312, 304]]), tone: 'focus', fillOpacity: 0.2, strokeTone: 'focus', strokeWidth: 2.6 },
      { d: polyD([[264, 152], [264, 248], [186, 200]]), tone: 'focus', fillOpacity: 0.2, strokeTone: 'focus', strokeWidth: 2.6 },
    ],
    curves: [{ d: segD(312, 152, 312, 78), tone: 'ok', width: 3.8 }],
    rightAngles: [{ vx: 312, vy: 152, dir1Deg: 0, dir2Deg: 90, size: 14, tone: 'ok' }],
    dots: [{ x: 312, y: 78, tone: 'ok', r: 6 }],
    labels: [
      { x: 312, y: 200, text: 'B=36', tone: 'given', fontSize: 22, pill: false },
      { x: 406, y: 102, text: 'slant l = 5', tone: 'ok', fontSize: 22, anchor: 'start' },
    ],
  },

  'cylinder-unroll': {
    badge: 'r = 3, h = 5 ⇒ Band 6π × 5 = 30π',
    tag: '2πr × h',
    ariaLabel: 'Unrolled cylinder net showing 2 pi r width rectangle and two circular r = 3 end caps',
    rects: [{ x: 140, y: 142, w: 360, h: 108, tone: 'given', fillOpacity: 0.2, strokeWidth: 3 }],
    circles: [
      { cx: 320, cy: 104, r: 34, tone: 'focus', fillOpacity: 0.22, strokeWidth: 2.8 },
      { cx: 320, cy: 274, r: 34, tone: 'focus', fillOpacity: 0.22, strokeWidth: 2.8 },
    ],
    lines: [{ x1: 320, y1: 104, x2: 354, y2: 104, tone: 'ok', width: 2.6 }],
    labels: [
      { x: 320, y: 196, text: 'C × h = 2πr · h = 30π', tone: 'given', fontSize: 22 },
      { x: 374, y: 104, text: 'r = 3', tone: 'ok', fontSize: 21, anchor: 'start' },
      { x: 514, y: 196, text: 'h=5', tone: 'focus', fontSize: 21, anchor: 'start' },
    ],
  },
};
