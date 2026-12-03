import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Maximize2,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import { MathTex } from '../../components/MathTex';
import {
  COURSES,
  CURRICULUM_NODES,
  CurriculumNode,
  getCoursePrerequisites,
  getCourseUnlocks,
} from '../../data/curriculumGraph';
import { CourseId } from '../../data/standards';
import { getCompletedNodes, PROGRESS_CHANGE_EVENT } from '../../data/studentGuidance';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface NeuralAtlasMapProps {
  heightClass?: string;
  compact?: boolean;
  initialNodeId?: string;
  forcedSelectedId?: string;
}

const COURSE_ORDER: CourseId[] = ['algebra-1', 'geometry', 'algebra-2', 'precalculus'];

const AUREA_COURSE_ACCENT: Record<CourseId, string> = {
  'algebra-1': COURSES['algebra-1'].accent,
  geometry: COURSES.geometry.accent,
  'algebra-2': COURSES['algebra-2'].accent,
  precalculus: COURSES.precalculus.accent,
};

const MIN_ZOOM = 0.72;
const MAX_ZOOM = 2.2;
const WAVE_DURATION = 4.4;

interface EdgeDef {
  from: CurriculumNode;
  to: CurriculumNode;
  cpX: number;
  cpY: number;
  seed: number;
}

interface StarDef {
  nx: number;
  ny: number;
  depth: number;
  radius: number;
  phase: number;
  speed: number;
  baseAlpha: number;
  rgb: string;
  cross: boolean;
}

function createSeededRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STAR_PALETTE = [
  '255, 246, 224', // Warm starlight
  '255, 226, 158', // Gold starlight
  '247, 244, 236', // Ivory ink-1
  '188, 236, 250', // Soft celestial cyan
  '244, 196, 108', // Champagne gold
];

const CELESTIAL_STARS: StarDef[] = (() => {
  const rng = createSeededRng(0xa0ea36);
  const stars: StarDef[] = [];
  for (let i = 0; i < 132; i++) {
    const depth = 0.22 + rng() * 0.78;
    const isBright = i % 13 === 0;
    stars.push({
      nx: rng(),
      ny: rng(),
      depth,
      radius: isBright ? 1.45 + rng() * 0.45 : 0.55 + depth * 0.95,
      phase: rng() * Math.PI * 2,
      speed: 0.9 + rng() * 2.1,
      baseAlpha: isBright ? 0.72 : 0.2 + depth * 0.42,
      rgb: STAR_PALETTE[Math.floor(rng() * STAR_PALETTE.length)],
      cross: isBright,
    });
  }
  return stars;
})();

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function evalQuadBezier(
  u: number,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number
): [number, number] {
  const omt = 1 - u;
  return [
    omt * omt * x0 + 2 * omt * u * cx + u * u * x1,
    omt * omt * y0 + 2 * omt * u * cy + u * u * y1,
  ];
}

function clampZoom(z: number): number {
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));
}

export function NeuralAtlasMap({
  heightClass = 'h-[520px] sm:h-[580px]',
  compact = false,
  initialNodeId = 'a2-matrices',
  forcedSelectedId,
}: NeuralAtlasMapProps) {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>(initialNodeId);
  useEffect(() => {
    if (forcedSelectedId) setSelectedId(forcedSelectedId);
  }, [forcedSelectedId]);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [courseFilter, setCourseFilter] = useState<CourseId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [zoomPct, setZoomPct] = useState(100);
  const [isPaused, setIsPaused] = useState<boolean>(() => reducedMotion);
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

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ width: 1000, height: 540, dpr: 1 });
  const viewRef = useRef({ zoom: 1, panX: 0, panY: 0 });
  const targetViewRef = useRef<{ zoom: number; panX: number; panY: number } | null>(null);
  const lastZoomPctRef = useRef(100);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
    movedDist: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
    movedDist: 0,
  });

  const visibleRef = useRef(true);
  const timeRef = useRef(0);
  const downstreamFlowRef = useRef(0);
  const waveStartRef = useRef(-10);

  const nodeMap = useMemo(() => new Map(CURRICULUM_NODES.map((n) => [n.id, n])), []);

  const edges = useMemo<EdgeDef[]>(() => {
    const list: EdgeDef[] = [];
    CURRICULUM_NODES.forEach((node, idx) => {
      node.prerequisites.forEach((pid, pIdx) => {
        const src = nodeMap.get(pid);
        if (!src) return;
        const midX = (src.nx + node.nx) * 0.5;
        const midY = (src.ny + node.ny) * 0.5;
        const dy = node.ny - src.ny;
        const dx = node.nx - src.nx;
        const bend = ((idx + pIdx) % 2 === 0 ? 1 : -1) * Math.min(48, Math.hypot(dx, dy) * 0.16);
        list.push({
          from: src,
          to: node,
          cpX: midX - (dy / (Math.hypot(dx, dy) + 1)) * bend,
          cpY: midY + (dx / (Math.hypot(dx, dy) + 1)) * bend,
          seed: (idx * 0.37 + pIdx * 0.61) % 1,
        });
      });
    });
    return list;
  }, [nodeMap]);

  const intraCourseLinks = useMemo(() => {
    const links: { from: CurriculumNode; to: CurriculumNode }[] = [];
    for (const cid of COURSE_ORDER) {
      const nodes = CURRICULUM_NODES.filter((n) => n.courseId === cid);
      for (let i = 0; i < nodes.length - 1; i++) {
        links.push({ from: nodes[i], to: nodes[i + 1] });
      }
    }
    return links;
  }, []);

  const unlockCountMap = useMemo(() => {
    const counts = new Map<string, number>();
    for (const node of CURRICULUM_NODES) {
      for (const pid of node.prerequisites) {
        counts.set(pid, (counts.get(pid) ?? 0) + 1);
      }
    }
    return counts;
  }, []);

  const activeFocusId = hoveredId ?? selectedId;
  const prereqSet = useMemo(() => getCoursePrerequisites(activeFocusId), [activeFocusId]);
  const unlockSet = useMemo(() => getCourseUnlocks(activeFocusId), [activeFocusId]);

  const matchingSet = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const set = new Set<string>();
    for (const n of CURRICULUM_NODES) {
      const courseOk = courseFilter === 'all' || n.courseId === courseFilter;
      const queryOk =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.code.toLowerCase().includes(q) ||
        n.symbol.toLowerCase().includes(q) ||
        n.instrumentTag.toLowerCase().includes(q) ||
        n.standards.some((s) => s.toLowerCase().includes(q));
      if (courseOk && queryOk) set.add(n.id);
    }
    return set;
  }, [courseFilter, searchQuery]);

  const stateRef = useRef({
    activeFocusId,
    selectedId,
    hoveredId,
    prereqSet,
    unlockSet,
    matchingSet,
    completedSet,
  });
  stateRef.current = {
    activeFocusId,
    selectedId,
    hoveredId,
    prereqSet,
    unlockSet,
    matchingSet,
    completedSet,
  };

  const toBaseScreen = useCallback((nx: number, ny: number): [number, number] => {
    const { width, height } = sizeRef.current;
    const padX = width < 480 ? 22 : Math.max(32, width * 0.038);
    const padTop = 56;
    const padBottom = width < 640 ? 64 : 76;
    return [
      padX + (nx / 1180) * (width - padX * 2),
      padTop + (ny / 570) * (height - padTop - padBottom),
    ];
  }, []);

  const toScreen = useCallback(
    (nx: number, ny: number): [number, number] => {
      const { width, height } = sizeRef.current;
      const { zoom, panX, panY } = viewRef.current;
      const [baseX, baseY] = toBaseScreen(nx, ny);
      const cx = width * 0.5;
      const cy = height * 0.5;
      return [cx + (baseX - cx) * zoom + panX, cy + (baseY - cy) * zoom + panY];
    },
    [toBaseScreen]
  );

  const clampPan = useCallback((panX: number, panY: number, zoom: number) => {
    const { width, height } = sizeRef.current;
    const maxPanX = Math.max(width * 0.52, width * 0.48 * zoom);
    const maxPanY = Math.max(height * 0.5, height * 0.46 * zoom);
    return {
      panX: Math.max(-maxPanX, Math.min(maxPanX, panX)),
      panY: Math.max(-maxPanY, Math.min(maxPanY, panY)),
    };
  }, []);

  const computeCenterView = useCallback(
    (nx: number, ny: number, targetZoom: number) => {
      const { width, height } = sizeRef.current;
      const z = clampZoom(targetZoom);
      const [baseX, baseY] = toBaseScreen(nx, ny);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const rawPanX = -(baseX - cx) * z;
      const rawPanY = -(baseY - cy) * z;
      const clamped = clampPan(rawPanX, rawPanY, z);
      return { zoom: z, panX: clamped.panX, panY: clamped.panY };
    },
    [clampPan, toBaseScreen]
  );

  const drawAtlas = useCallback(
    (advance: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { width, height, dpr } = sizeRef.current;
      if (width < 80 || height < 80) return;

      const dt = 0.016;
      if (advance) {
        timeRef.current += dt;
        const elapsedWave = timeRef.current - waveStartRef.current;
        const waveEnv =
          elapsedWave >= 0 && elapsedWave < WAVE_DURATION
            ? Math.sin((elapsedWave / WAVE_DURATION) * Math.PI)
            : 0;
        downstreamFlowRef.current += dt * (1 + waveEnv * 1.45);
      }

      const t = timeRef.current;
      const flowTime = downstreamFlowRef.current;
      const waveElapsed = t - waveStartRef.current;
      const waveActive = waveElapsed >= 0 && waveElapsed < WAVE_DURATION;
      const waveNx = waveActive ? (waveElapsed / WAVE_DURATION) * 1340 - 60 : -999;

      const {
        activeFocusId: focusId,
        selectedId: selId,
        hoveredId: hovId,
        prereqSet: preSet,
        unlockSet: unlSet,
        matchingSet: matchSet,
        completedSet: doneSet,
      } = stateRef.current;

      const { zoom, panX, panY } = viewRef.current;
      const isNarrow = width < 640;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Deep AUREA Obsidian Void (#060609)
      ctx.fillStyle = '#060609';
      ctx.fillRect(0, 0, width, height);

      // Soft central warm golden observatory core aura
      const coreAura = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        12,
        width * 0.5,
        height * 0.48,
        Math.max(width, height) * 0.56
      );
      coreAura.addColorStop(0, 'rgba(244, 196, 108, 0.085)');
      coreAura.addColorStop(0.55, 'rgba(184, 137, 56, 0.028)');
      coreAura.addColorStop(1, 'transparent');
      ctx.fillStyle = coreAura;
      ctx.fillRect(0, 0, width, height);

      // 1b. Deterministic Multi-Depth Twinkling Starfield with Subtle Pan Parallax
      for (const star of CELESTIAL_STARS) {
        const sx = (((star.nx * width + panX * star.depth * 0.14) % width) + width) % width;
        const sy = (((star.ny * height + panY * star.depth * 0.14) % height) + height) % height;
        const twinkle = 0.58 + 0.42 * Math.sin(t * star.speed + star.phase);
        const alpha = star.baseAlpha * twinkle;

        ctx.fillStyle = `rgba(${star.rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, star.radius, 0, Math.PI * 2);
        ctx.fill();

        if (star.cross && !isNarrow) {
          const arm = star.radius * 3.1;
          ctx.strokeStyle = `rgba(${star.rgb}, ${(alpha * 0.42).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(sx - arm, sy);
          ctx.lineTo(sx + arm, sy);
          ctx.moveTo(sx, sy - arm);
          ctx.lineTo(sx, sy + arm);
          ctx.stroke();
        }
      }

      const bands: {
        cid: CourseId;
        nxCenter: number;
        label: string;
        shortLabel: string;
        microLabel: string;
      }[] = [
        {
          cid: 'algebra-1',
          nxCenter: 175,
          label: 'ALGEBRA 1 · 9 UNITS',
          shortLabel: 'ALG I · 9',
          microLabel: 'ALG I',
        },
        {
          cid: 'geometry',
          nxCenter: 475,
          label: 'GEOMETRY · 9 UNITS',
          shortLabel: 'GEOM · 9',
          microLabel: 'GEOM',
        },
        {
          cid: 'algebra-2',
          nxCenter: 775,
          label: 'ALGEBRA 2 · 9 UNITS',
          shortLabel: 'ALG II · 9',
          microLabel: 'ALG II',
        },
        {
          cid: 'precalculus',
          nxCenter: 1050,
          label: 'PRECALCULUS · 9 UNITS',
          shortLabel: 'PRECALC · 9',
          microLabel: 'PRECALC',
        },
      ];

      // 1c. Refined Soft Course-Territory Nebula Washes
      for (const b of bands) {
        const accent = AUREA_COURSE_ACCENT[b.cid];
        const [bx, by] = toScreen(b.nxCenter, 290);
        const r = Math.min(width * 0.25, height * 0.56) * zoom;
        const grad = ctx.createRadialGradient(bx, by, 6, bx, by, r);
        grad.addColorStop(0, `${accent}1A`);
        grad.addColorStop(0.55, `${accent}08`);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // 1d. Engraved Golden Astrolabe Rings, Meridian Coordinate Arcs & Degree Ticks
      const [astX, astY] = toScreen(590, 290);
      const astBaseR = Math.min(width, height) * 0.22 * zoom;

      // Subtle engraved golden meridian divider arcs between territories
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 196, 108, 0.065)';
      ctx.lineWidth = 0.85;
      ctx.setLineDash([4, 6]);
      for (const divNx of [326, 623, 917]) {
        const [dxTop, dyTop] = toScreen(divNx, 36);
        const [dxMid] = toScreen(divNx + 18, 290);
        const [dxBot, dyBot] = toScreen(divNx, 545);
        ctx.beginPath();
        ctx.moveTo(dxTop, dyTop);
        ctx.quadraticCurveTo(dxMid, astY, dxBot, dyBot);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Astrolabe equatorial & meridian crosshairs
      ctx.strokeStyle = 'rgba(244, 196, 108, 0.05)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(astX - astBaseR * 3.15, astY);
      ctx.lineTo(astX + astBaseR * 3.15, astY);
      ctx.moveTo(astX, astY - astBaseR * 2.2);
      ctx.lineTo(astX, astY + astBaseR * 2.2);
      ctx.stroke();

      // Concentric astrolabe rings (inner + 3 primary rings)
      const ringMultipliers = [0.55, 1, 2, 3];
      for (let idx = 0; idx < ringMultipliers.length; idx++) {
        const ringR = ringMultipliers[idx] * astBaseR;
        ctx.strokeStyle =
          idx === 2 ? 'rgba(244, 196, 108, 0.085)' : 'rgba(244, 196, 108, 0.05)';
        ctx.lineWidth = idx === 2 ? 1.15 : 0.9;
        if (idx === 0) ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.arc(astX, astY, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Engraved degree ticks along Rings 2 & 3
      for (let deg = 0; deg < 360; deg += 5) {
        const rad = (deg * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const isMajor = deg % 30 === 0;
        const isMid = deg % 15 === 0;

        const r2 = astBaseR * 2;
        const tickLen2 = isMajor ? 7 : isMid ? 4.5 : 2.5;
        ctx.strokeStyle = isMajor
          ? 'rgba(244, 196, 108, 0.24)'
          : 'rgba(244, 196, 108, 0.1)';
        ctx.lineWidth = isMajor ? 1.15 : 0.75;
        ctx.beginPath();
        ctx.moveTo(astX + cos * (r2 - tickLen2), astY + sin * (r2 - tickLen2));
        ctx.lineTo(astX + cos * (r2 + tickLen2 * 0.45), astY + sin * (r2 + tickLen2 * 0.45));
        ctx.stroke();

        if (deg % 10 === 0) {
          const r3 = astBaseR * 3;
          const isCard = deg % 90 === 0;
          const tickLen3 = isCard ? 10 : isMajor ? 6.5 : 3.5;
          ctx.strokeStyle = isCard
            ? 'rgba(255, 226, 158, 0.26)'
            : 'rgba(244, 196, 108, 0.11)';
          ctx.lineWidth = isCard ? 1.2 : 0.8;
          ctx.beginPath();
          ctx.moveTo(astX + cos * (r3 - tickLen3), astY + sin * (r3 - tickLen3));
          ctx.lineTo(astX + cos * r3, astY + sin * r3);
          ctx.stroke();
        }
      }

      if (!isNarrow) {
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(244, 196, 108, 0.26)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const rLabel = astBaseR * 2 + 16;
        ctx.fillText('0°', astX + rLabel, astY);
        ctx.fillText('90°', astX, astY + rLabel);
        ctx.fillText('180°', astX - rLabel, astY);
        ctx.fillText('270°', astX, astY - rLabel);
      }
      ctx.restore();

      // Subtle Arborescent Canopy Rays from each territory crown node down to its nodes
      ctx.globalCompositeOperation = 'lighter';
      for (const b of bands) {
        const accent = AUREA_COURSE_ACCENT[b.cid];
        const [crownX, crownY] = toScreen(b.nxCenter, 26);
        const clusterNodes = CURRICULUM_NODES.filter((n) => n.courseId === b.cid);
        ctx.strokeStyle = `${accent}17`;
        ctx.lineWidth = 0.85;
        for (const cn of clusterNodes) {
          if (!matchSet.has(cn.id)) continue;
          const [tx, ty] = toScreen(cn.nx, cn.ny);
          const midY = crownY + (ty - crownY) * 0.42;
          ctx.beginPath();
          ctx.moveTo(crownX, crownY);
          ctx.bezierCurveTo(crownX, midY, tx, midY, tx, ty);
          ctx.stroke();
        }
      }

      // Subtle Intra-Course Constellation Spine Filaments (01 -> 02 -> ... -> 09)
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.setLineDash([3, 6]);
      ctx.lineWidth = 0.85;
      for (const link of intraCourseLinks) {
        const bothMatched = matchSet.has(link.from.id) && matchSet.has(link.to.id);
        const accent = AUREA_COURSE_ACCENT[link.from.courseId];
        const [x0, y0] = toScreen(link.from.nx, link.from.ny);
        const [x1, y1] = toScreen(link.to.nx, link.to.ny);
        const mx = (x0 + x1) * 0.5 + (y1 - y0) * 0.08;
        const my = (y0 + y1) * 0.5 - (x1 - x0) * 0.06;
        ctx.strokeStyle = accent;
        ctx.globalAlpha = bothMatched ? 0.16 : 0.04;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(mx, my, x1, y1);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();

      // 2. Luminous Synaptic Axon Filaments & Multi-Packet Comet Streams
      for (const edge of edges) {
        const [x0, y0] = toScreen(edge.from.nx, edge.from.ny);
        const [x1, y1] = toScreen(edge.to.nx, edge.to.ny);
        const [cx, cy] = toScreen(edge.cpX, edge.cpY);

        const isUpstream =
          (edge.to.id === focusId && preSet.has(edge.from.id)) ||
          (preSet.has(edge.to.id) && preSet.has(edge.from.id));
        const isDownstream =
          (edge.from.id === focusId && unlSet.has(edge.to.id)) ||
          (unlSet.has(edge.from.id) && unlSet.has(edge.to.id));
        const isMatched = matchSet.has(edge.from.id) && matchSet.has(edge.to.id);
        const isHighlighted = isUpstream || isDownstream;

        const edgeMidNx = (edge.from.nx + edge.to.nx) * 0.5;
        const waveEdgeGap = waveNx - edgeMidNx;
        const edgeWaveBoost =
          waveActive && waveEdgeGap >= -35 && waveEdgeGap <= 260
            ? Math.sin(Math.min(1, Math.max(0, (waveEdgeGap + 35) / 295)) * Math.PI)
            : 0;

        const baseColor = isUpstream
          ? '244, 196, 108' // Solar Champagne Gold
          : isDownstream
            ? '70, 214, 232' // Starlight Cyan
            : '184, 137, 56'; // Antique Brass

        if (isHighlighted) {
          ctx.strokeStyle = `rgba(${baseColor}, ${(0.24 + edgeWaveBoost * 0.16).toFixed(3)})`;
          ctx.lineWidth = 5.5 + edgeWaveBoost * 2.0;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(cx, cy, x1, y1);
          ctx.stroke();
        }

        const alpha = isHighlighted
          ? Math.min(1, 0.84 + edgeWaveBoost * 0.14)
          : isMatched
            ? 0.25 + edgeWaveBoost * 0.2
            : 0.06;
        ctx.strokeStyle = `rgba(${baseColor}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = isHighlighted ? 1.85 + edgeWaveBoost * 0.45 : 0.95;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
        ctx.stroke();

        // Multi-Packet Comet Streams on highlighted paths; gentle slow starlight motes on ambient matched paths
        if (isHighlighted) {
          const packetCount = 2;
          const tailSegments = 9;
          const tailSpan = (isDownstream ? 0.17 : 0.15) + edgeWaveBoost * 0.05;
          const brilliance = 1 + edgeWaveBoost * (isDownstream ? 0.55 : 0.3);

          for (let pIdx = 0; pIdx < packetCount; pIdx++) {
            const clock = isDownstream ? flowTime : t;
            const speed = isDownstream ? 0.42 : 0.4;
            const u = (clock * speed + edge.seed + pIdx * 0.5) % 1;

            ctx.lineCap = 'round';
            for (let k = tailSegments - 1; k >= 0; k--) {
              const sA = Math.max(0, u - ((k + 1) / tailSegments) * tailSpan);
              const sB = Math.max(0, u - (k / tailSegments) * tailSpan);
              if (sB <= sA) continue;
              const [ax, ay] = evalQuadBezier(sA, x0, y0, cx, cy, x1, y1);
              const [bx, by] = evalQuadBezier(sB, x0, y0, cx, cy, x1, y1);
              const frac = 1 - k / tailSegments;

              // Outer plasma aura tail
              ctx.strokeStyle = `rgba(${baseColor}, ${(0.34 * brilliance * Math.pow(frac, 1.45)).toFixed(3)})`;
              ctx.lineWidth = (5.4 + edgeWaveBoost * 1.8) * Math.pow(frac, 1.15);
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, by);
              ctx.stroke();

              // Crisp inner hot plasma core tail
              ctx.strokeStyle = isUpstream
                ? `rgba(255, 226, 158, ${(0.88 * Math.pow(frac, 1.65)).toFixed(3)})`
                : `rgba(175, 245, 255, ${(0.88 * Math.pow(frac, 1.65)).toFixed(3)})`;
              ctx.lineWidth = (2.4 + edgeWaveBoost * 0.8) * Math.pow(frac, 1.3);
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, by);
              ctx.stroke();
            }

            // Blazing white comet head
            const [px, py] = evalQuadBezier(u, x0, y0, cx, cy, x1, y1);
            const headR = 7.4 + edgeWaveBoost * 2.8;
            const pGrad = ctx.createRadialGradient(px, py, 0.4, px, py, headR);
            pGrad.addColorStop(0, '#FFFFFF');
            pGrad.addColorStop(0.32, isUpstream ? '#FFE29E' : '#9CF2FF');
            pGrad.addColorStop(0.62, `rgba(${baseColor}, 0.52)`);
            pGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = pGrad;
            ctx.beginPath();
            ctx.arc(px, py, headR, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(px, py, 2.0 + edgeWaveBoost * 0.65, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (isMatched) {
          // Gentle slow starlight mote on ambient pathways
          const u = (t * 0.14 + edge.seed) % 1;
          const tailLen = 0.07;
          const [tx, ty] = evalQuadBezier(Math.max(0, u - tailLen), x0, y0, cx, cy, x1, y1);
          const [px, py] = evalQuadBezier(u, x0, y0, cx, cy, x1, y1);

          ctx.strokeStyle = 'rgba(244, 196, 108, 0.24)';
          ctx.lineWidth = 1.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(px, py);
          ctx.stroke();

          const mGrad = ctx.createRadialGradient(px, py, 0.3, px, py, 3.6);
          mGrad.addColorStop(0, '#FFF6E0');
          mGrad.addColorStop(0.45, 'rgba(244, 196, 108, 0.62)');
          mGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = mGrad;
          ctx.beginPath();
          ctx.arc(px, py, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2b. Glowing Curved Golden Wavefront Sweeping Across Constellation
      if (waveActive) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const wavePts: [number, number][] = [];
        for (let step = 0; step <= 18; step++) {
          const ny = 10 + (step / 18) * 555;
          const curveNx = waveNx - 55 * Math.pow((ny - 290) / 270, 2);
          wavePts.push(toScreen(curveNx, ny));
        }

        // Wide trailing golden light wash
        ctx.strokeStyle = 'rgba(244, 196, 108, 0.18)';
        ctx.lineWidth = 24 * Math.min(1.4, Math.max(0.85, zoom));
        ctx.lineCap = 'round';
        ctx.beginPath();
        wavePts.forEach(([wx, wy], idx) => {
          if (idx === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        });
        ctx.stroke();

        // Mid golden wavefront arc
        ctx.strokeStyle = 'rgba(255, 226, 158, 0.48)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        wavePts.forEach(([wx, wy], idx) => {
          if (idx === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        });
        ctx.stroke();

        // Crisp starlight-white core arc
        ctx.strokeStyle = 'rgba(255, 250, 235, 0.9)';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        wavePts.forEach(([wx, wy], idx) => {
          if (idx === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        });
        ctx.stroke();
        ctx.restore();
      }

      // 3. Territory Header Badges (>= 11px crisp typography)
      ctx.globalCompositeOperation = 'source-over';
      for (const b of bands) {
        const accent = AUREA_COURSE_ACCENT[b.cid];
        const [bx] = toScreen(b.nxCenter, 26);
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillStyle = `${accent}D8`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const headerLabel = width < 480 ? b.microLabel : isNarrow ? b.shortLabel : b.label;
        ctx.fillText(headerLabel, bx, 20);
      }

      // 4. Glowing Celestial Symbol Orbs, Mastery Rings & Obsidian Title Pills
      const zoomScale = Math.min(1.28, Math.max(0.85, zoom));
      const baseR =
        (width < 480 ? 10.8 : isNarrow ? 13 : width < 960 ? 17.5 : 20.5) * zoomScale;

      // Sort drawing order so dim nodes sit below related nodes, and focused/hovered node sits on top
      const sortedNodes = CURRICULUM_NODES.map((node, index) => {
        const isHovered = node.id === hovId;
        const isSelected = node.id === selId;
        const isFocus = node.id === focusId;
        const isRel = preSet.has(node.id) || unlSet.has(node.id);
        const isMatch = matchSet.has(node.id);
        const priority = isHovered ? 4 : isFocus ? 3 : isSelected ? 2.5 : isRel ? 2 : isMatch ? 1 : 0;
        return { node, index, priority };
      }).sort((a, b) => a.priority - b.priority || a.index - b.index);

      const waveSpeedNxPerSec = 1340 / WAVE_DURATION;

      for (const { node, index: i } of sortedNodes) {
        const accent = AUREA_COURSE_ACCENT[node.courseId];
        const [sx, sy] = toScreen(node.nx, node.ny);
        const isHovered = node.id === hovId;
        const isFocus = node.id === focusId;
        const isSelected = node.id === selId;
        const isRel = preSet.has(node.id) || unlSet.has(node.id);
        const isMatch = matchSet.has(node.id);
        const isMastered = doneSet.has(node.id);

        const nodeCurveWaveNx = waveNx - 55 * Math.pow((node.ny - 290) / 270, 2);
        const sinceWaveHit = waveActive ? (nodeCurveWaveNx - node.nx) / waveSpeedNxPerSec : -1;
        const waveBoost =
          sinceWaveHit >= -0.25 && sinceWaveHit < 0.85
            ? Math.max(0, 1 - Math.abs(sinceWaveHit - 0.12) / 0.72)
            : 0;

        const r = isFocus ? baseR + 4 : baseR;
        const breathe = 0.5 + 0.5 * Math.sin(t * 2.1 + i * 0.7);

        // Additive luminous aura
        ctx.globalCompositeOperation = 'lighter';
        if (isFocus || isRel || waveBoost > 0.05) {
          const haloR = r * (2.35 + waveBoost * 1.25 + (isFocus ? 0.55 : 0));
          const halo = ctx.createRadialGradient(sx, sy, 2, sx, sy, haloR);
          halo.addColorStop(0, `${accent}${isFocus || waveBoost > 0.3 ? '88' : '44'}`);
          halo.addColorStop(1, 'transparent');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(sx, sy, haloR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Expanding concentric shockwave rings when neural pulse wave sweeps past this node
        if (sinceWaveHit >= 0 && sinceWaveHit < 1.35) {
          const p1 = Math.min(1, sinceWaveHit / 1.12);
          const ringR1 = r + p1 * 42 * zoomScale;
          const alpha1 = Math.pow(1 - p1, 1.55) * 0.86;
          ctx.strokeStyle = `rgba(255, 226, 158, ${alpha1.toFixed(3)})`;
          ctx.lineWidth = 2.0 * (1 - p1 * 0.5);
          ctx.beginPath();
          ctx.arc(sx, sy, ringR1, 0, Math.PI * 2);
          ctx.stroke();

          if (sinceWaveHit > 0.2) {
            const p2 = Math.min(1, (sinceWaveHit - 0.2) / 1.15);
            const ringR2 = r + p2 * 34 * zoomScale;
            const alpha2 = Math.pow(1 - p2, 1.55) * 0.58;
            ctx.strokeStyle = unlSet.has(node.id)
              ? `rgba(70, 214, 232, ${alpha2.toFixed(3)})`
              : `rgba(244, 196, 108, ${alpha2.toFixed(3)})`;
            ctx.lineWidth = 1.45;
            ctx.beginPath();
            ctx.arc(sx, sy, ringR2, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Harmonic sonar halo on hover
        if (isHovered) {
          for (let sIdx = 0; sIdx < 2; sIdx++) {
            const sonarP = (t * 0.85 + sIdx * 0.5) % 1;
            const sonarR = r + 4 + sonarP * 22;
            const sonarAlpha = Math.pow(1 - sonarP, 1.5) * 0.72;
            ctx.strokeStyle = `rgba(255, 226, 158, ${sonarAlpha.toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(sx, sy, sonarR, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Orbiting astrolabe tick arc on focused / selected node
        if (isFocus || isSelected) {
          const orbitR = r + 7;
          ctx.strokeStyle = isFocus ? '#FFE29E' : `${accent}CC`;
          ctx.lineWidth = 1.3;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(sx, sy, orbitR, t * 0.85, t * 0.85 + Math.PI * 1.6);
          ctx.stroke();
          ctx.setLineDash([]);

          for (let tk = 0; tk < 6; tk++) {
            const ang = t * 0.85 + (tk / 6) * Math.PI * 1.6;
            ctx.strokeStyle = isFocus ? 'rgba(255, 226, 158, 0.8)' : `${accent}AA`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(sx + Math.cos(ang) * (orbitR - 2.5), sy + Math.sin(ang) * (orbitR - 2.5));
            ctx.lineTo(sx + Math.cos(ang) * (orbitR + 2.5), sy + Math.sin(ang) * (orbitR + 2.5));
            ctx.stroke();
          }
        }

        // Solid obsidian pearl core
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = isMatch || isFocus || isRel ? 1 : 0.24;
        ctx.fillStyle = isFocus ? '#12141F' : '#0B0C12';
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();

        // Top-lit metallic radial glow inside pearl
        const innerGrad = ctx.createRadialGradient(sx, sy - r * 0.34, 1, sx, sy, r);
        innerGrad.addColorStop(0, `${accent}${isFocus ? '5A' : '2E'}`);
        innerGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = innerGrad;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();

        // Specular top dome highlight inside pearl
        const specGrad = ctx.createRadialGradient(
          sx - r * 0.14,
          sy - r * 0.52,
          0.5,
          sx,
          sy - r * 0.32,
          r * 0.78
        );
        specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
        specGrad.addColorStop(0.45, 'rgba(255, 226, 158, 0.1)');
        specGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = specGrad;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 0.94, 0, Math.PI * 2);
        ctx.fill();

        // Crisp specular top rim arc
        ctx.strokeStyle = 'rgba(255, 250, 235, 0.45)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(sx, sy, r - 1.2, -Math.PI * 0.78, -Math.PI * 0.22);
        ctx.stroke();

        // Crisp rim border
        ctx.strokeStyle = isFocus
          ? '#FFE29E'
          : isRel
            ? accent
            : `${accent}${breathe > 0.5 ? 'C8' : '82'}`;
        ctx.lineWidth = isFocus ? 2.15 : isRel ? 1.75 : 1.25;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.stroke();

        // Emerald / Gold Verified Mastery Arc Ring & Micro Check Indicator
        if (isMastered) {
          const mRingR = r + 3.6;
          ctx.strokeStyle = '#45E6A6';
          ctx.lineWidth = 1.65;
          ctx.beginPath();
          ctx.arc(sx, sy, mRingR, -Math.PI * 0.88, Math.PI * 0.62);
          ctx.stroke();

          ctx.strokeStyle = '#F4C46C';
          ctx.lineWidth = 1.35;
          ctx.beginPath();
          ctx.arc(sx, sy, mRingR, Math.PI * 0.7, Math.PI * 1.05);
          ctx.stroke();

          const checkX = sx + r * 0.74;
          const checkY = sy - r * 0.74;
          const checkR = isNarrow ? 5 : 6;
          ctx.fillStyle = '#060609';
          ctx.beginPath();
          ctx.arc(checkX, checkY, checkR, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#45E6A6';
          ctx.lineWidth = 1.3;
          ctx.stroke();

          ctx.strokeStyle = '#45E6A6';
          ctx.lineWidth = 1.45;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(checkX - checkR * 0.42, checkY + checkR * 0.05);
          ctx.lineTo(checkX - checkR * 0.1, checkY + checkR * 0.36);
          ctx.lineTo(checkX + checkR * 0.45, checkY - checkR * 0.32);
          ctx.stroke();
        }

        // Mathematical symbol inside pearl (>= 11px on desktop)
        ctx.fillStyle = isFocus ? '#FFFFFF' : '#F7F4EC';
        ctx.font =
          width < 480
            ? node.symbol.length > 4
              ? '600 9px "JetBrains Mono", monospace'
              : '600 10px "JetBrains Mono", monospace'
            : '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.symbol, sx, sy);

        // Obsidian-glass rounded pill backdrop + node title (>= 11px desktop font)
        if (!isNarrow || isFocus || isSelected || isHovered) {
          const labelFont = isNarrow
            ? '600 11px "Plus Jakarta Sans", sans-serif'
            : isFocus
              ? '600 11.5px "Plus Jakarta Sans", sans-serif'
              : '500 11px "Plus Jakarta Sans", sans-serif';
          ctx.font = labelFont;
          const maxChars = isFocus || isHovered ? 20 : 14;
          const shortTitle =
            node.title.length > maxChars
              ? `${node.title.slice(0, maxChars - 1)}…`
              : node.title;
          const textMetrics = ctx.measureText(shortTitle);
          const pillW = Math.ceil(textMetrics.width) + 14;
          const pillH = 19;
          const pillCenterY = sy + r + 15;
          const pillX = sx - pillW * 0.5;
          const pillY = pillCenterY - pillH * 0.5;

          traceRoundedRect(ctx, pillX, pillY, pillW, pillH, 9.5);
          ctx.fillStyle = isFocus ? 'rgba(14, 15, 24, 0.94)' : 'rgba(6, 6, 9, 0.88)';
          ctx.fill();
          ctx.strokeStyle = isFocus
            ? 'rgba(255, 226, 158, 0.55)'
            : isRel
              ? `${accent}66`
              : isMastered
                ? 'rgba(69, 230, 166, 0.32)'
                : 'rgba(244, 196, 108, 0.17)';
          ctx.lineWidth = isFocus ? 1.1 : 0.85;
          ctx.stroke();

          ctx.fillStyle = isFocus
            ? '#FFE29E'
            : isRel
              ? '#F7F4EC'
              : 'rgba(168, 178, 198, 0.92)';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(shortTitle, sx, pillCenterY + 0.5);
        }

        // Hovered node floating code badge above pearl (narrow fallback; desktop gets full HUD card)
        if (isHovered && (isNarrow || compact)) {
          ctx.font = '600 11px "JetBrains Mono", monospace';
          const codeMetrics = ctx.measureText(node.code);
          const cW = Math.ceil(codeMetrics.width) + 12;
          const cH = 17;
          const cY = sy - r - 14;
          traceRoundedRect(ctx, sx - cW * 0.5, cY - cH * 0.5, cW, cH, 8.5);
          ctx.fillStyle = 'rgba(6, 6, 9, 0.92)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 226, 158, 0.45)';
          ctx.lineWidth = 0.85;
          ctx.stroke();
          ctx.fillStyle = '#FFE29E';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(node.code, sx, cY + 0.5);
        }

        ctx.globalAlpha = 1;
      }

      ctx.restore();
    },
    [edges, intraCourseLinks, toScreen]
  );

  const drawAtlasRef = useRef(drawAtlas);
  drawAtlasRef.current = drawAtlas;

  const commitZoomPct = useCallback((zoom: number) => {
    const nextPct = Math.round(zoom * 100);
    if (nextPct !== lastZoomPctRef.current) {
      lastZoomPctRef.current = nextPct;
      setZoomPct(nextPct);
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(300, Math.floor(rect.width));
      const height = Math.max(280, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      sizeRef.current = { width, height, dpr };
      drawAtlasRef.current(false);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: '120px', threshold: 0.02 }
    );
    io.observe(container);

    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // Mouse-wheel zoom toward cursor (non-passive so wheel cleanly zooms canvas without page scroll)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || compact) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetViewRef.current = null;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const { width, height } = sizeRef.current;
      const cx = width * 0.5;
      const cy = height * 0.5;

      const curr = viewRef.current;
      const factor = e.deltaY < 0 ? 1.11 : 0.9;
      const nextZoom = clampZoom(curr.zoom * factor);
      const ratio = nextZoom / curr.zoom;
      const rawPanX = mx - cx - (mx - cx - curr.panX) * ratio;
      const rawPanY = my - cy - (my - cy - curr.panY) * ratio;
      const clamped = clampPan(rawPanX, rawPanY, nextZoom);

      viewRef.current = {
        zoom: nextZoom,
        panX: clamped.panX,
        panY: clamped.panY,
      };
      commitZoomPct(nextZoom);
      drawAtlasRef.current(false);
    };

    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [clampPan, commitZoomPct, compact]);

  useEffect(() => {
    drawAtlas(false);
  }, [courseFilter, searchQuery, selectedId, hoveredId, zoomPct, completedIds, drawAtlas]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const shouldAnimateTime =
        visibleRef.current && !document.hidden && !reducedMotion && !isPaused;

      let cameraMoved = false;
      const tgt = targetViewRef.current;
      if (tgt && visibleRef.current) {
        const curr = viewRef.current;
        const dx = tgt.panX - curr.panX;
        const dy = tgt.panY - curr.panY;
        const dz = tgt.zoom - curr.zoom;
        if (Math.abs(dx) < 0.45 && Math.abs(dy) < 0.45 && Math.abs(dz) < 0.0025) {
          viewRef.current = { ...tgt };
          targetViewRef.current = null;
          commitZoomPct(tgt.zoom);
        } else {
          const nextZoom = curr.zoom + dz * 0.14;
          viewRef.current = {
            zoom: nextZoom,
            panX: curr.panX + dx * 0.14,
            panY: curr.panY + dy * 0.14,
          };
          commitZoomPct(nextZoom);
        }
        cameraMoved = true;
      }

      if (shouldAnimateTime) {
        drawAtlas(true);
      } else if (cameraMoved) {
        drawAtlas(false);
      }

      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [commitZoomPct, drawAtlas, isPaused, reducedMotion]);

  const hitTestNode = (clientX: number, clientY: number): CurriculumNode | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    let best: CurriculumNode | null = null;
    let bestD = 30 * Math.min(1.25, Math.max(0.9, viewRef.current.zoom));
    for (const node of CURRICULUM_NODES) {
      const [sx, sy] = toScreen(node.nx, node.ny);
      const d = Math.hypot(sx - mx, sy - my);
      if (d < bestD) {
        bestD = d;
        best = node;
      }
    }
    return best;
  };

  const applyZoom = (deltaZoom: number) => {
    const baseView = targetViewRef.current ?? viewRef.current;
    const clamped = clampZoom(Number((baseView.zoom + deltaZoom).toFixed(2)));
    const ratio = clamped / baseView.zoom;
    const rawPanX = baseView.panX * ratio;
    const rawPanY = baseView.panY * ratio;
    const clampedPan =
      clamped <= 1
        ? { panX: rawPanX * 0.5, panY: rawPanY * 0.5 }
        : clampPan(rawPanX, rawPanY, clamped);
    const nextView = { zoom: clamped, panX: clampedPan.panX, panY: clampedPan.panY };

    if (reducedMotion) {
      targetViewRef.current = null;
      viewRef.current = nextView;
      commitZoomPct(clamped);
      drawAtlas(false);
    } else {
      targetViewRef.current = nextView;
    }
  };

  const resetView = () => {
    if (reducedMotion) {
      targetViewRef.current = null;
      viewRef.current = { zoom: 1, panX: 0, panY: 0 };
      commitZoomPct(1);
      drawAtlas(false);
    } else {
      targetViewRef.current = { zoom: 1, panX: 0, panY: 0 };
    }
  };

  const handleCourseSelect = (cid: CourseId | 'all') => {
    setCourseFilter(cid);
    if (cid === 'all') {
      resetView();
      return;
    }
    const nodes = CURRICULUM_NODES.filter((n) => n.courseId === cid);
    if (nodes.length === 0) return;
    const avgNx = nodes.reduce((sum, n) => sum + n.nx, 0) / nodes.length;
    const avgNy = nodes.reduce((sum, n) => sum + n.ny, 0) / nodes.length;
    const targetZoom = sizeRef.current.width < 640 ? 1.38 : 1.62;
    const nextView = computeCenterView(avgNx, avgNy, targetZoom);
    if (reducedMotion) {
      targetViewRef.current = null;
      viewRef.current = nextView;
      commitZoomPct(nextView.zoom);
      drawAtlas(false);
    } else {
      targetViewRef.current = nextView;
    }
  };

  const jumpToNode = (nodeId: string) => {
    setSelectedId(nodeId);
    const node = nodeMap.get(nodeId);
    if (!node) return;
    const targetZoom = Math.max(viewRef.current.zoom, 1.32);
    const nextView = computeCenterView(node.nx, node.ny, targetZoom);
    if (reducedMotion) {
      targetViewRef.current = null;
      viewRef.current = nextView;
      commitZoomPct(nextView.zoom);
      drawAtlas(false);
    } else {
      targetViewRef.current = nextView;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    targetViewRef.current = null;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: viewRef.current.panX,
      origPanY: viewRef.current.panY,
      movedDist: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (d.active && e.buttons === 1) {
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      d.movedDist = Math.hypot(dx, dy);
      if (d.movedDist > 4) {
        setHoveredId((prev) => (prev ? null : prev));
        const clamped = clampPan(d.origPanX + dx, d.origPanY + dy, viewRef.current.zoom);
        viewRef.current.panX = clamped.panX;
        viewRef.current.panY = clamped.panY;
        drawAtlas(false);
        return;
      }
    }
    const hit = hitTestNode(e.clientX, e.clientY);
    setHoveredId(hit ? hit.id : null);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasDrag = dragRef.current.movedDist > 5;
    dragRef.current.active = false;
    if (wasDrag) return;
    const hit = hitTestNode(e.clientX, e.clientY);
    if (!hit) return;
    if (selectedId === hit.id) {
      navigate(hit.route);
    } else {
      setSelectedId(hit.id);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const hit = hitTestNode(e.clientX, e.clientY);
    if (hit) navigate(hit.route);
    else resetView();
  };

  const selectedNode = nodeMap.get(selectedId) ?? CURRICULUM_NODES[0];
  const selectedCourse = COURSES[selectedNode.courseId];
  const selectedAccent = AUREA_COURSE_ACCENT[selectedNode.courseId];
  const selectedMastered = completedSet.has(selectedNode.id);
  const directUnlocks = useMemo(
    () => CURRICULUM_NODES.filter((n) => n.prerequisites.includes(selectedNode.id)),
    [selectedNode.id]
  );

  const hoveredNode = hoveredId ? nodeMap.get(hoveredId) ?? null : null;
  let hoverHudPos: { left: number; top: number } | null = null;
  if (!compact && hoveredNode) {
    const { width, height } = sizeRef.current;
    if (width >= 768) {
      const [hx, hy] = toScreen(hoveredNode.nx, hoveredNode.ny);
      const cardW = 264;
      const cardH = 132;
      const placeRight = hx + 34 + cardW <= width - 14;
      const rawLeft = placeRight ? hx + 34 : hx - 34 - cardW;
      const left = Math.max(14, Math.min(width - cardW - 14, rawLeft));
      const top = Math.max(52, Math.min(height - cardH - 52, hy - cardH * 0.45));
      hoverHudPos = { left, top };
    }
  }

  return (
    <div
      className="rounded-2xl overflow-hidden bg-[#060609] border text-ink-1"
      style={{
        borderColor: 'var(--border-hairline)',
        boxShadow:
          'inset 0 1px 0 rgba(255, 232, 178, 0.14), 0 24px 54px -26px rgba(0, 0, 0, 0.95)',
      }}
    >
      {/* Top Toolbar */}
      <div
        className="px-4 py-3 border-b bg-[#0B0C12]/95 flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleCourseSelect('all')}
            className={`px-3 py-1 rounded-full text-[11px] font-mono-data border transition-all ${
              courseFilter === 'all'
                ? 'bg-[var(--gold-champagne)]/18 border-[var(--gold-champagne)]/60 text-[var(--gold-starlight)]'
                : 'bg-[#11131C] border-[var(--border-hairline)] text-ink-2 hover:text-ink-1'
            }`}
          >
            All 36 Symbols
          </button>
          {COURSE_ORDER.map((cid) => {
            const c = COURSES[cid];
            const accent = AUREA_COURSE_ACCENT[cid];
            const active = courseFilter === cid;
            return (
              <button
                key={cid}
                type="button"
                onClick={() => handleCourseSelect(cid)}
                className="px-3 py-1 rounded-full text-[11px] font-mono-data border transition-all flex items-center gap-1.5"
                style={{
                  borderColor: active ? accent : 'var(--border-hairline)',
                  backgroundColor: active ? `${accent}22` : '#11131C',
                  color: active ? accent : 'var(--ink-2)',
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}` }}
                />
                {c.shortTitle}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              waveStartRef.current = timeRef.current;
              if (!reducedMotion) {
                setIsPaused(false);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono-data border border-[var(--gold-champagne)]/50 bg-[var(--gold-champagne)]/14 text-[var(--gold-starlight)] hover:bg-[var(--gold-champagne)]/24 transition-colors"
          >
            <Zap className="w-3 h-3 text-[var(--gold-champagne)]" />
            Fire Neural Pulse Wave
          </button>

          {!compact && (
            <div className="relative w-48 sm:w-56">
              <Search className="w-3.5 h-3.5 text-[var(--gold-brass)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search symbol or topic..."
                aria-label="Search mathematical symbols or lessons"
                className="w-full pl-8 pr-3 py-1 rounded-full bg-[#060609] border border-[var(--border-hairline)] text-xs text-ink-1 placeholder:text-ink-3 focus:border-[var(--gold-champagne)]"
              />
            </div>
          )}
        </div>
      </div>

      {/* Interactive 60fps Arborescent Neural Constellation Canvas */}
      <div ref={containerRef} className={`relative w-full ${heightClass} bg-[#060609]`}>
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            dragRef.current.active = false;
            setHoveredId(null);
          }}
          onDoubleClick={handleDoubleClick}
          className={`block w-full h-full touch-none ${hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
        />

        {/* Floating Hover Telemetry HUD Card (desktop, !compact) */}
        {!compact && hoveredNode && hoverHudPos && (
          <div
            className="hidden md:block pointer-events-none absolute z-10 w-[264px] rounded-xl p-3 obsidian-glass transition-[left,top] duration-75"
            style={{
              left: `${hoverHudPos.left}px`,
              top: `${hoverHudPos.top}px`,
              borderColor: `${AUREA_COURSE_ACCENT[hoveredNode.courseId]}66`,
            }}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span
                className="font-mono-data text-[11px] uppercase tracking-wider truncate"
                style={{ color: AUREA_COURSE_ACCENT[hoveredNode.courseId] }}
              >
                {hoveredNode.code} · {COURSES[hoveredNode.courseId].shortTitle}
              </span>
              {completedSet.has(hoveredNode.id) && (
                <span className="inline-flex items-center gap-1 font-mono-data text-[11px] text-viz-ok shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  Mastered
                </span>
              )}
            </div>
            <p className="font-serif-editorial text-lg text-ink-1 leading-tight truncate">
              {hoveredNode.title}
            </p>
            <div className="mt-2 pt-2 border-t hairline-rule flex items-center justify-between text-[11px] font-mono-data text-ink-2">
              <span className="text-[var(--gold-starlight)]">
                {hoveredNode.prerequisites.length} Prereqs
              </span>
              <span className="text-viz-given">
                {unlockCountMap.get(hoveredNode.id) ?? 0} Unlocks
              </span>
            </div>
            <p className="mt-1.5 font-mono-data text-[11px] text-ink-3">
              {selectedId === hoveredNode.id
                ? 'Click again to open 7-layer lesson →'
                : 'Click to focus · Double-click to open'}
            </p>
          </div>
        )}

        {/* Sleek Bottom-Left Zoom, Fit & Play/Pause HUD Pill */}
        {!compact && (
          <div
            className="absolute bottom-3 left-3 rounded-full px-1.5 py-1 bg-[#0B0C12]/90 backdrop-blur-md border flex items-center gap-1"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <button
              type="button"
              onClick={() => applyZoom(-0.2)}
              aria-label="Zoom out constellation"
              className="p-1 rounded-full text-ink-2 hover:text-[var(--gold-starlight)] hover:bg-white/[0.06]"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-mono-data text-micro text-[var(--gold-starlight)] px-1 min-w-[38px] text-center">
              {zoomPct}%
            </span>
            <button
              type="button"
              onClick={() => applyZoom(0.2)}
              aria-label="Zoom in constellation"
              className="p-1 rounded-full text-ink-2 hover:text-[var(--gold-starlight)] hover:bg-white/[0.06]"
            >
              <Plus className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={resetView}
              aria-label="Reset pan and zoom"
              title="Fit constellation view"
              className="p-1 rounded-full text-ink-2 hover:text-[var(--gold-starlight)] hover:bg-white/[0.06]"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
            <span className="w-px h-3.5 bg-[var(--border-hairline)] mx-0.5" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              disabled={reducedMotion}
              aria-label={isPaused ? 'Resume constellation animation' : 'Pause constellation animation'}
              title={
                reducedMotion
                  ? 'Animation paused (reduced motion)'
                  : isPaused
                    ? 'Resume animation'
                    : 'Pause animation'
              }
              className="p-1 rounded-full text-ink-2 hover:text-[var(--gold-starlight)] hover:bg-white/[0.06] disabled:opacity-40"
            >
              {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            </button>
          </div>
        )}

        {/* Crisp Bottom-Right Legend Pill */}
        <div
          className="pointer-events-none hidden sm:flex absolute bottom-3 right-3 rounded-full px-3.5 py-1.5 bg-[#0B0C12]/90 backdrop-blur-md border items-center gap-3 text-micro font-mono-data text-ink-2"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--gold-champagne)]" /> Prerequisites
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--viz-given)]" /> Unlocks
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--viz-ok)]" /> Mastered
          </span>
          <span className="text-ink-3">Scroll to zoom · Drag to pan</span>
        </div>
      </div>

      {/* Sleek Bottom Inspector Strip for the Selected Mathematical Symbol */}
      <div
        className="p-4 sm:p-5 border-t bg-[#0B0C12]/95 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="lg:col-span-5 flex items-start gap-3.5">
          <div
            className="w-14 h-14 rounded-2xl shrink-0 border flex items-center justify-center font-mono-data text-sm font-semibold"
            style={{
              borderColor: `${selectedAccent}77`,
              backgroundColor: `${selectedAccent}18`,
              color: selectedAccent,
              boxShadow: `0 0 24px -6px ${selectedAccent}88`,
            }}
          >
            {selectedNode.symbol}
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="font-mono-data text-micro uppercase tracking-wider"
                style={{ color: selectedAccent }}
              >
                {selectedCourse.title} · {selectedNode.code}
              </span>
              <span className="font-mono-data text-micro px-2 py-0.5 rounded-full bg-[#45E6A6]/15 text-viz-ok">
                7-Layer Lesson Live
              </span>
              {selectedMastered && (
                <span className="inline-flex items-center gap-1 font-mono-data text-micro px-2 py-0.5 rounded-full bg-[var(--viz-ok)]/15 border border-[var(--viz-ok)]/40 text-viz-ok">
                  <CheckCircle2 className="w-3 h-3" />
                  Mastered
                </span>
              )}
            </div>
            <h3 className="font-serif-editorial text-xl sm:text-2xl text-ink-1 leading-tight">
              {selectedNode.title}
            </h3>
            <p className="text-xs text-ink-2 leading-relaxed">{selectedNode.summary}</p>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-2">
          <div
            className="rounded-lg px-3.5 py-2 overflow-x-auto bg-[#060609] border"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <MathTex
              tex={selectedNode.formulaTex}
              className="text-xs sm:text-sm text-[var(--gold-starlight)]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-micro font-mono-data">
            {selectedNode.prerequisites.slice(0, 3).map((pid) => {
              const p = nodeMap.get(pid);
              if (!p) return null;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => jumpToNode(pid)}
                  className="px-2 py-0.5 rounded-full bg-[var(--gold-champagne)]/12 border border-[var(--gold-champagne)]/35 text-[var(--gold-starlight)] hover:bg-[var(--gold-champagne)]/22 transition-colors"
                >
                  ← {p.symbol} {p.code}
                </button>
              );
            })}
            {directUnlocks.slice(0, 3).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => jumpToNode(u.id)}
                className="px-2 py-0.5 rounded-full bg-[var(--viz-given)]/12 border border-[var(--viz-given)]/35 text-[var(--viz-given)] hover:bg-[var(--viz-given)]/22 transition-colors"
              >
                {u.symbol} {u.code} →
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 flex lg:justify-end">
          <Link
            to={selectedNode.route}
            className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs font-semibold text-[#060609] transition-all hover:brightness-110"
            style={{
              backgroundColor: selectedAccent,
              boxShadow: `0 0 28px -8px ${selectedAccent}`,
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Enter {selectedNode.code} Lesson
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
