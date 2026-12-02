import {
  AngleArcProps,
  AxesProps,
  DEFAULT_PLOT,
  PlotRect,
  RightAngleMarkProps,
  VizTone,
  mapPt,
  ptOnCircle,
} from './miniVisualKit';

export interface CurveSpec {
  d: string;
  tone?: VizTone;
  width?: number;
  dashed?: boolean;
  opacity?: number;
}

export interface AreaSpec {
  d: string;
  tone?: VizTone;
  fillOpacity?: number;
  strokeTone?: VizTone;
  strokeWidth?: number;
  dashed?: boolean;
}

export interface RectSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  rx?: number;
  tone?: VizTone;
  fillOpacity?: number;
  strokeWidth?: number;
  dashed?: boolean;
}

export interface CircleSpec {
  cx: number;
  cy: number;
  r: number;
  tone?: VizTone;
  fillOpacity?: number;
  strokeWidth?: number;
  dashed?: boolean;
}

export interface LineSpec {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone?: VizTone;
  width?: number;
  dashed?: boolean;
  opacity?: number;
}

export interface VectorSpec {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone?: VizTone;
  width?: number;
  dashed?: boolean;
  headSize?: number;
}

export interface DotSpec {
  x: number;
  y: number;
  tone?: VizTone;
  r?: number;
  hollow?: boolean;
  ring?: boolean;
}

export interface GuideSpec {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone?: VizTone;
  dashed?: boolean;
}

export interface LabelSpec {
  x: number;
  y: number;
  text: string;
  tone?: VizTone;
  fontSize?: number;
  anchor?: 'start' | 'middle' | 'end';
  pill?: boolean;
}

export interface DegreeSpec {
  x: number;
  y: number;
  value: string;
  tone?: VizTone;
  anchor?: 'start' | 'middle' | 'end';
}

export interface MiniVisualSpec {
  badge: string;
  tag?: string;
  ariaLabel: string;
  axes?: AxesProps;
  polarGrid?: { cx: number; cy: number; radii: number[] };
  areas?: AreaSpec[];
  rects?: RectSpec[];
  circles?: CircleSpec[];
  lines?: LineSpec[];
  arcs?: AngleArcProps[];
  rightAngles?: RightAngleMarkProps[];
  curves?: CurveSpec[];
  vectors?: VectorSpec[];
  dots?: DotSpec[];
  guides?: GuideSpec[];
  labels?: LabelSpec[];
  degreeBadges?: DegreeSpec[];
}

export function polyD(pts: [number, number][], close = true): string {
  if (pts.length === 0) return '';
  const head = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  const body = pts
    .slice(1)
    .map(([x, y]) => `L ${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');
  return `${head} ${body}${close ? ' Z' : ''}`;
}

export function segD(x1: number, y1: number, x2: number, y2: number): string {
  return `M ${x1.toFixed(1)},${y1.toFixed(1)} L ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

export function arcPathD(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const delta = endDeg - startDeg;
  const largeArc = Math.abs(delta) > 180 ? 1 : 0;
  const sweep = delta >= 0 ? 0 : 1;
  const [sx, sy] = ptOnCircle(cx, cy, r, startDeg);
  const [ex, ey] = ptOnCircle(cx, cy, r, endDeg);
  return `M ${sx.toFixed(1)},${sy.toFixed(1)} A ${r},${r} 0 ${largeArc},${sweep} ${ex.toFixed(1)},${ey.toFixed(1)}`;
}

export function sectorWedgeD(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const delta = endDeg - startDeg;
  const largeArc = Math.abs(delta) > 180 ? 1 : 0;
  const sweep = delta >= 0 ? 0 : 1;
  const [sx, sy] = ptOnCircle(cx, cy, r, startDeg);
  const [ex, ey] = ptOnCircle(cx, cy, r, endDeg);
  return `M ${cx.toFixed(1)},${cy.toFixed(1)} L ${sx.toFixed(1)},${sy.toFixed(1)} A ${r},${r} 0 ${largeArc},${sweep} ${ex.toFixed(1)},${ey.toFixed(1)} Z`;
}

export function bandUnderCurveD(
  fn: (x: number) => number,
  x0: number,
  x1: number,
  yBase: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  steps = 48,
  rect: PlotRect = DEFAULT_PLOT
): string {
  const pts: [number, number][] = [mapPt(x0, yBase, xMin, xMax, yMin, yMax, rect)];
  for (let i = 0; i <= steps; i++) {
    const x = x0 + (i / steps) * (x1 - x0);
    pts.push(mapPt(x, fn(x), xMin, xMax, yMin, yMax, rect));
  }
  pts.push(mapPt(x1, yBase, xMin, xMax, yMin, yMax, rect));
  return polyD(pts, true);
}

export function bandBetweenCurvesD(
  fnTop: (x: number) => number,
  fnBot: (x: number) => number,
  x0: number,
  x1: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  steps = 48,
  rect: PlotRect = DEFAULT_PLOT
): string {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const x = x0 + (i / steps) * (x1 - x0);
    pts.push(mapPt(x, fnTop(x), xMin, xMax, yMin, yMax, rect));
  }
  for (let i = steps; i >= 0; i--) {
    const x = x0 + (i / steps) * (x1 - x0);
    pts.push(mapPt(x, fnBot(x), xMin, xMax, yMin, yMax, rect));
  }
  return polyD(pts, true);
}

export function paramCurveD(
  fx: (t: number) => number,
  fy: (t: number) => number,
  t0: number,
  t1: number,
  steps = 120,
  close = false
): string {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = t0 + (i / steps) * (t1 - t0);
    pts.push([fx(t), fy(t)]);
  }
  return polyD(pts, close);
}

/**
 * Generates tick mark segments perpendicular to a segment (x1,y1)->(x2,y2) at its midpoint.
 */
export function segTicksD(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  count: 1 | 2 | 3 = 1,
  halfLen = 8
): string[] {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const shift = (i - (count - 1) / 2) * 8;
    const cx = mx + ux * shift;
    const cy = my + uy * shift;
    out.push(segD(cx - nx * halfLen, cy - ny * halfLen, cx + nx * halfLen, cy + ny * halfLen));
  }
  return out;
}
