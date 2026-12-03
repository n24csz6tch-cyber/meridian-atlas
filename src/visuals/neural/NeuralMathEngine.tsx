import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, X, Zap } from 'lucide-react';
import { MathTex } from '../../components/MathTex';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export type ActivationKind = 'sigmoid' | 'tanh' | 'relu';
export type PatternKey = 'parabola' | 'diagonal' | 'vortex' | 'step';

export interface NeuralMathEngineProps {
  compact?: boolean;
  heightClass?: string;
}

const LAYER_SIZES = [6, 8, 8, 4] as const;

const PATTERN_PRESETS: Record<PatternKey, { label: string; color: string; grid: number[] }> = {
  parabola: {
    label: 'Parabola',
    color: '#F4C46C',
    grid: [
      1, 0, 0, 0, 1,
      1, 0, 0, 0, 1,
      0, 1, 0, 1, 0,
      0, 1, 0, 1, 0,
      0, 0, 1, 0, 0,
    ],
  },
  diagonal: {
    label: 'Diagonal',
    color: '#46D6E8',
    grid: [
      1, 1, 0, 0, 0,
      0, 1, 1, 0, 0,
      0, 0, 1, 1, 0,
      0, 0, 0, 1, 1,
      0, 0, 0, 0, 1,
    ],
  },
  vortex: {
    label: 'Vortex Ring',
    color: '#45E6A6',
    grid: [
      0, 1, 1, 1, 0,
      1, 0, 0, 0, 1,
      1, 0, 1, 0, 1,
      1, 0, 0, 0, 1,
      0, 1, 1, 1, 0,
    ],
  },
  step: {
    label: 'Step Jump',
    color: '#FF8563',
    grid: [
      0, 0, 0, 1, 1,
      0, 0, 0, 1, 1,
      0, 0, 1, 1, 1,
      1, 1, 1, 0, 0,
      1, 1, 1, 0, 0,
    ],
  },
};

const PATTERN_KEYS: PatternKey[] = ['parabola', 'diagonal', 'vortex', 'step'];

const INPUT_FEATURE_NAMES = [
  'Diag Trace',
  'Symmetry',
  'U-Curvature',
  'Ring Loop',
  'Quadrant Flip',
  'Fill Density',
];

function extractFeatures(grid: number[]): number[] {
  const g = (r: number, c: number) => grid[r * 5 + c] ?? 0;

  let diagSum = 0;
  let symDiff = 0;
  let total = 0;
  for (let r = 0; r < 5; r++) {
    diagSum += g(r, r);
    if (r < 4) diagSum += 0.35 * g(r, r + 1);
    for (let c = 0; c < 5; c++) {
      total += g(r, c);
      if (c < 2) symDiff += Math.abs(g(r, c) - g(r, 4 - c));
    }
  }

  const fDiag = Math.min(1, diagSum / 5.4);
  const fSym = Math.max(0, 1 - symDiff / 8);

  const uRaw =
    (g(0, 0) + g(0, 4) + g(1, 0) + g(1, 4) + g(4, 2) + g(2, 1) + g(2, 3)) / 7 -
    (g(4, 0) + g(4, 4) + g(0, 2)) / 3;
  const fU = Math.max(0, Math.min(1, 0.4 + 0.65 * uRaw));

  let ringSum = g(2, 2);
  for (let i = 1; i <= 3; i++) {
    ringSum += g(0, i) + g(4, i) + g(i, 0) + g(i, 4);
  }
  const corners = g(0, 0) + g(0, 4) + g(4, 0) + g(4, 4);
  const fRing = Math.max(0, Math.min(1, (ringSum - corners * 1.1) / 8));

  const trBl = g(0, 3) + g(0, 4) + g(1, 3) + g(1, 4) + g(3, 0) + g(3, 1) + g(4, 0) + g(4, 1);
  const tlBr = g(0, 0) + g(0, 1) + g(1, 0) + g(1, 1) + g(3, 3) + g(3, 4) + g(4, 3) + g(4, 4);
  const fQuad = Math.max(0, Math.min(1, 0.5 + (trBl - tlBr) / 10));

  const fDensity = total / 25;

  return [fDiag, fSym, fU, fRing, fQuad, fDensity];
}

function activate(z: number, kind: ActivationKind): number {
  if (kind === 'sigmoid') return 1 / (1 + Math.exp(-Math.max(-18, Math.min(18, z))));
  if (kind === 'tanh') return 0.5 * (Math.tanh(z) + 1);
  return Math.min(1.5, z > 0 ? Math.tanh(z * 0.7) : 0.08 * z);
}

function activateDeriv(z: number, out: number, kind: ActivationKind): number {
  if (kind === 'sigmoid') return out * (1 - out);
  if (kind === 'tanh') {
    const t = Math.tanh(z);
    return 0.5 * (1 - t * t);
  }
  return z > 0 ? 0.7 * (1 - Math.tanh(z * 0.7) ** 2) : 0.08;
}

interface NetworkParams {
  weights: number[][][]; // [layerIdx][toNode][fromNode], layerIdx in 0..2
  biases: number[][]; // [layerIdx][toNode]
}

interface ForwardCache {
  zs: number[][]; // pre-activations for layers 1..3 (index 0..2)
  activations: number[][]; // [layer 0..3][node]
}

interface TrainStepResult {
  loss: number;
  deltaW: number[][][]; // [layerIdx][toNode][fromNode] |lr * d * prevA| magnitudes
}

function createZeroDeltaW(): number[][][] {
  return [0, 1, 2].map((l) =>
    Array.from({ length: LAYER_SIZES[l + 1] }, () => Array(LAYER_SIZES[l]).fill(0))
  );
}

function createDeterministicWeights(seedOffset = 0): NetworkParams {
  let s = 1337 + seedOffset * 97;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return ((s - 1) / 2147483646) * 2 - 1;
  };

  const weights: number[][][] = [];
  const biases: number[][] = [];
  for (let l = 0; l < LAYER_SIZES.length - 1; l++) {
    const inN = LAYER_SIZES[l];
    const outN = LAYER_SIZES[l + 1];
    const scale = Math.sqrt(6 / (inN + outN)) * 1.45;
    const wMat: number[][] = [];
    const bVec: number[] = [];
    for (let j = 0; j < outN; j++) {
      const row: number[] = [];
      let rowSum = 0;
      for (let i = 0; i < inN; i++) {
        const w = Number((rand() * scale).toFixed(3));
        row.push(w);
        rowSum += w;
      }
      wMat.push(row);
      bVec.push(Number((-0.5 * rowSum + rand() * 0.2).toFixed(3)));
    }
    weights.push(wMat);
    biases.push(bVec);
  }
  return { weights, biases };
}

function runForward(
  inputs: number[],
  params: NetworkParams,
  actKind: ActivationKind
): ForwardCache {
  const activations: number[][] = [inputs.slice()];
  const zs: number[][] = [];

  for (let l = 0; l < params.weights.length; l++) {
    const prev = activations[l];
    const wMat = params.weights[l];
    const bVec = params.biases[l];
    const zLayer: number[] = [];
    const aLayer: number[] = [];
    const isOutput = l === params.weights.length - 1;

    for (let j = 0; j < wMat.length; j++) {
      let sum = bVec[j];
      const wRow = wMat[j];
      for (let i = 0; i < prev.length; i++) {
        sum += wRow[i] * prev[i];
      }
      zLayer.push(sum);
      aLayer.push(isOutput ? activate(sum, 'sigmoid') : activate(sum, actKind));
    }
    zs.push(zLayer);
    activations.push(aLayer);
  }

  return { zs, activations };
}

function trainOneEpoch(
  params: NetworkParams,
  actKind: ActivationKind,
  lr = 0.85
): TrainStepResult {
  let totalLoss = 0;
  const deltaW = createZeroDeltaW();

  for (let pIdx = 0; pIdx < PATTERN_KEYS.length; pIdx++) {
    const key = PATTERN_KEYS[pIdx];
    const target = [0.02, 0.02, 0.02, 0.02];
    target[pIdx] = 0.98;

    const features = extractFeatures(PATTERN_PRESETS[key].grid);
    const cache = runForward(features, params, actKind);

    const outA = cache.activations[3];
    for (let k = 0; k < 4; k++) {
      const err = outA[k] - target[k];
      totalLoss += 0.5 * err * err;
    }

    const deltas: number[][] = [[], [], []];
    deltas[2] = outA.map((a, k) => a - target[k]);

    for (let l = 1; l >= 0; l--) {
      const nextW = params.weights[l + 1];
      const nextD = deltas[l + 1];
      const curA = cache.activations[l + 1];
      const curZ = cache.zs[l];
      const dVec: number[] = [];
      for (let j = 0; j < curA.length; j++) {
        let weightedErr = 0;
        for (let k = 0; k < nextD.length; k++) {
          weightedErr += nextW[k][j] * nextD[k];
        }
        const deriv = activateDeriv(curZ[j], curA[j], actKind);
        dVec.push(Math.max(-3, Math.min(3, weightedErr * deriv)));
      }
      deltas[l] = dVec;
    }

    for (let l = 0; l < 3; l++) {
      const prevA = cache.activations[l];
      for (let j = 0; j < params.weights[l].length; j++) {
        const d = deltas[l][j];
        params.biases[l][j] = Math.max(-5, Math.min(5, params.biases[l][j] - lr * d));
        for (let i = 0; i < prevA.length; i++) {
          const dw = lr * d * prevA[i];
          deltaW[l][j][i] += Math.abs(dw);
          params.weights[l][j][i] = Math.max(-5, Math.min(5, params.weights[l][j][i] - dw));
        }
      }
    }
  }

  return { loss: totalLoss / PATTERN_KEYS.length, deltaW };
}

function createSeededPretrainedNetwork(actKind: ActivationKind): {
  params: NetworkParams;
  loss: number;
  epoch: number;
  lossHistory: number[];
  deltaW: number[][][];
} {
  const params = createDeterministicWeights(1);
  let lastRes: TrainStepResult = { loss: 0.5, deltaW: createZeroDeltaW() };
  const history: number[] = [];
  for (let e = 0; e < 30; e++) {
    lastRes = trainOneEpoch(params, actKind, 0.85);
    if (e % 2 === 0 || e >= 24) {
      history.push(lastRes.loss);
    }
  }
  return {
    params,
    loss: lastRes.loss,
    epoch: 30,
    lossHistory: history.slice(-40),
    deltaW: lastRes.deltaW,
  };
}

interface NodePos {
  x: number;
  y: number;
  layer: number;
  index: number;
}

interface NodeId {
  layer: number;
  index: number;
}

interface SynapseBezier {
  p0x: number;
  p0y: number;
  p1x: number;
  p1y: number;
  p2x: number;
  p2y: number;
  p3x: number;
  p3y: number;
}

interface BackpropWaveState {
  active: boolean;
  startMs: number;
  durationMs: number;
  deltaW: number[][][];
  topThresholds: number[];
  maxDeltas: number[];
}

function getSynapseBezier(
  src: NodePos,
  dst: NodePos,
  i: number,
  j: number,
  srcCount: number,
  dstCount: number,
  fanScale: number
): SynapseBezier {
  const dx = dst.x - src.x;
  const tension = dx * 0.46;
  const fanSrc = (j - (dstCount - 1) * 0.5) * fanScale;
  const fanDst = (i - (srcCount - 1) * 0.5) * fanScale;
  return {
    p0x: src.x,
    p0y: src.y,
    p1x: src.x + tension,
    p1y: src.y + fanSrc,
    p2x: dst.x - tension,
    p2y: dst.y + fanDst,
    p3x: dst.x,
    p3y: dst.y,
  };
}

function evalBezier(b: SynapseBezier, t: number): [number, number] {
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  const uuu = uu * u;
  const ttt = tt * t;
  return [
    uuu * b.p0x + 3 * uu * t * b.p1x + 3 * u * tt * b.p2x + ttt * b.p3x,
    uuu * b.p0y + 3 * uu * t * b.p1y + 3 * u * tt * b.p2y + ttt * b.p3y,
  ];
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

function drawCometOnBezier(
  ctx: CanvasRenderingContext2D,
  curve: SynapseBezier,
  tHead: number,
  tTail: number,
  coreRgb: string,
  headHaloRgb: string,
  baseWidth: number,
  intensityAlpha: number
) {
  const SEGMENTS = 9;
  for (let s = 0; s < SEGMENTS; s++) {
    const f0 = s / SEGMENTS;
    const f1 = (s + 1) / SEGMENTS;
    const t0 = tTail + (tHead - tTail) * f0;
    const t1 = tTail + (tHead - tTail) * f1;
    const [x0, y0] = evalBezier(curve, t0);
    const [x1, y1] = evalBezier(curve, t1);
    const segAlpha = Math.min(0.96, intensityAlpha * (0.06 + 0.86 * f1 * f1));
    ctx.strokeStyle = `rgba(${coreRgb}, ${segAlpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(0.7, baseWidth * (0.2 + 0.8 * f1 * f1));
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }

  const [hx, hy] = evalBezier(curve, tHead);
  const haloR = baseWidth * 2.45;
  const halo = ctx.createRadialGradient(hx, hy, 0.4, hx, hy, haloR);
  halo.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, intensityAlpha).toFixed(2)})`);
  halo.addColorStop(0.32, `rgba(${headHaloRgb}, ${Math.min(0.92, intensityAlpha * 0.9).toFixed(2)})`);
  halo.addColorStop(1, 'transparent');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(hx, hy, haloR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, intensityAlpha * 1.05).toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(hx, hy, Math.max(1.4, baseWidth * 0.56), 0, Math.PI * 2);
  ctx.fill();
}

function computeLayerThresholds(deltaW: number[][][]): {
  topThresholds: number[];
  maxDeltas: number[];
} {
  const topThresholds: number[] = [];
  const maxDeltas: number[] = [];
  for (let l = 0; l < 3; l++) {
    const vals: number[] = [];
    let maxVal = 0;
    for (const row of deltaW[l]) {
      for (const v of row) {
        vals.push(v);
        if (v > maxVal) maxVal = v;
      }
    }
    vals.sort((a, b) => a - b);
    const pctIdx = Math.max(0, Math.floor(vals.length * 0.65) - 1);
    topThresholds.push(vals[pctIdx] ?? 0);
    maxDeltas.push(Math.max(1e-5, maxVal));
  }
  return { topThresholds, maxDeltas };
}

export function NeuralMathEngine({
  compact = false,
  heightClass = 'h-[430px] sm:h-[480px]',
}: NeuralMathEngineProps) {
  const reducedMotion = useReducedMotion();
  const [activePreset, setActivePreset] = useState<PatternKey>('parabola');
  const [grid, setGrid] = useState<number[]>(() => [...PATTERN_PRESETS.parabola.grid]);
  const [actKind, setActKind] = useState<ActivationKind>('sigmoid');
  const [playing, setPlaying] = useState(true);
  const [autoCycle, setAutoCycle] = useState(true);
  const [selectedNode, setSelectedNode] = useState<NodeId>({ layer: 3, index: 0 });
  const [pinnedNode, setPinnedNode] = useState<NodeId | null>(null);
  const [hoveredNode, setHoveredNode] = useState<NodeId | null>(null);
  const [matrixLayerTab, setMatrixLayerTab] = useState<0 | 1 | 2>(0);
  const [waveMode, setWaveMode] = useState<'fwd' | 'bwd'>('fwd');
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);

  const initNet = useMemo(() => createSeededPretrainedNetwork('sigmoid'), []);
  const netRef = useRef<NetworkParams>(initNet.params);
  const [netRevision, setNetRevision] = useState(0);
  const [epochs, setEpochs] = useState(initNet.epoch);
  const [mseLoss, setMseLoss] = useState(initNet.loss);
  const [lossHistory, setLossHistory] = useState<number[]>(initNet.lossHistory);

  const pulseBoostRef = useRef(0);
  const speedRef = useRef<0.5 | 1 | 2>(1);
  speedRef.current = speed;
  const lastDeltaWRef = useRef<number[][][]>(initNet.deltaW);
  const activePresetRef = useRef<PatternKey>(activePreset);
  activePresetRef.current = activePreset;
  const mseLossRef = useRef<number>(mseLoss);
  mseLossRef.current = mseLoss;
  const actKindRef = useRef<ActivationKind>(actKind);
  actKindRef.current = actKind;

  const paintStateRef = useRef<{ painting: boolean; targetVal: number }>({
    painting: false,
    targetVal: 1,
  });

  const backpropRef = useRef<BackpropWaveState>({
    active: false,
    startMs: 0,
    durationMs: 1450,
    deltaW: createZeroDeltaW(),
    topThresholds: [0, 0, 0],
    maxDeltas: [1, 1, 1],
  });
  const waveTimerRef = useRef<number | null>(null);

  const features = useMemo(() => extractFeatures(grid), [grid]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const forward = useMemo(
    () => runForward(features, netRef.current, actKind),
    [features, actKind, netRevision]
  );

  const inspectedNode = hoveredNode ?? pinnedNode ?? selectedNode;
  const forwardRef = useRef(forward);
  forwardRef.current = forward;
  const selectedRef = useRef(selectedNode);
  selectedRef.current = selectedNode;
  const pinnedRef = useRef(pinnedNode);
  pinnedRef.current = pinnedNode;
  const hoveredRef = useRef(hoveredNode);
  hoveredRef.current = hoveredNode;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ width: 780, height: 480, dpr: 1 });
  const visibleRef = useRef(true);
  const animPhaseRef = useRef(0);
  const nodePositionsRef = useRef<NodePos[]>([]);

  const triggerBackpropWave = useCallback(
    (deltaW: number[][][]) => {
      const { topThresholds, maxDeltas } = computeLayerThresholds(deltaW);
      if (waveTimerRef.current !== null) {
        window.clearTimeout(waveTimerRef.current);
        waveTimerRef.current = null;
      }

      if (reducedMotion || !playing) {
        backpropRef.current.active = false;
        setWaveMode('fwd');
        return;
      }

      backpropRef.current = {
        active: true,
        startMs: performance.now(),
        durationMs: 1450,
        deltaW,
        topThresholds,
        maxDeltas,
      };
      setWaveMode('bwd');
      waveTimerRef.current = window.setTimeout(() => {
        backpropRef.current.active = false;
        setWaveMode('fwd');
        waveTimerRef.current = null;
      }, 1460);
    },
    [playing, reducedMotion]
  );

  useEffect(() => {
    const endPaint = () => {
      paintStateRef.current.painting = false;
    };
    window.addEventListener('pointerup', endPaint);
    window.addEventListener('pointercancel', endPaint);
    return () => {
      window.removeEventListener('pointerup', endPaint);
      window.removeEventListener('pointercancel', endPaint);
      if (waveTimerRef.current !== null) {
        window.clearTimeout(waveTimerRef.current);
      }
    };
  }, []);

  const handleLoadPreset = (key: PatternKey) => {
    setAutoCycle(false);
    setPinnedNode(null);
    setActivePreset(key);
    setGrid([...PATTERN_PRESETS[key].grid]);
    setSelectedNode({ layer: 3, index: PATTERN_KEYS.indexOf(key) });
    pulseBoostRef.current = 1.0;
  };

  const setGridCell = (idx: number, val: number) => {
    setAutoCycle(false);
    setGrid((prev) => {
      if (prev[idx] === val) return prev;
      const next = [...prev];
      next[idx] = val;
      return next;
    });
    pulseBoostRef.current = 0.85;
  };

  const handleClearGrid = () => {
    setAutoCycle(false);
    setGrid(Array(25).fill(0));
    pulseBoostRef.current = 0.7;
  };

  // Autonomous pattern & training sweep
  useEffect(() => {
    if (!playing || !autoCycle || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (!visibleRef.current || document.hidden) return;
      const nextIdx = (PATTERN_KEYS.indexOf(activePresetRef.current) + 1) % PATTERN_KEYS.length;
      const nextKey = PATTERN_KEYS[nextIdx];
      setActivePreset(nextKey);
      setGrid([...PATTERN_PRESETS[nextKey].grid]);
      setSelectedNode({ layer: 3, index: nextIdx });

      let lastRes: TrainStepResult = { loss: mseLossRef.current, deltaW: createZeroDeltaW() };
      const batchLosses: number[] = [];
      for (let step = 0; step < 2; step++) {
        lastRes = trainOneEpoch(netRef.current, actKindRef.current, 0.75);
        batchLosses.push(lastRes.loss);
      }
      setEpochs((e) => e + 2);
      setMseLoss(lastRes.loss);
      setLossHistory((prev) => [...prev, ...batchLosses].slice(-40));
      setNetRevision((r) => r + 1);
      lastDeltaWRef.current = lastRes.deltaW;
      pulseBoostRef.current = 1.0;
      triggerBackpropWave(lastRes.deltaW);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [playing, autoCycle, reducedMotion, triggerBackpropWave]);

  const handleTrain = (count: number) => {
    let lastRes: TrainStepResult = { loss: mseLoss, deltaW: createZeroDeltaW() };
    const newLosses: number[] = [];
    for (let i = 0; i < count; i++) {
      lastRes = trainOneEpoch(netRef.current, actKind, 0.9);
      newLosses.push(lastRes.loss);
    }
    setEpochs((e) => e + count);
    setMseLoss(lastRes.loss);
    setLossHistory((prev) => [...prev, ...newLosses].slice(-40));
    setNetRevision((r) => r + 1);
    lastDeltaWRef.current = lastRes.deltaW;
    pulseBoostRef.current = 1.0;
    triggerBackpropWave(lastRes.deltaW);
  };

  const handleReplayBackpropWave = () => {
    if (reducedMotion) return;
    if (!playing) setPlaying(true);
    pulseBoostRef.current = 1.0;
    const { topThresholds, maxDeltas } = computeLayerThresholds(lastDeltaWRef.current);
    if (waveTimerRef.current !== null) {
      window.clearTimeout(waveTimerRef.current);
      waveTimerRef.current = null;
    }
    backpropRef.current = {
      active: true,
      startMs: performance.now(),
      durationMs: 1450,
      deltaW: lastDeltaWRef.current,
      topThresholds,
      maxDeltas,
    };
    setWaveMode('bwd');
    waveTimerRef.current = window.setTimeout(() => {
      backpropRef.current.active = false;
      setWaveMode('fwd');
      waveTimerRef.current = null;
    }, 1460);
  };

  const handleCycleSpeed = () => {
    setSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 0.5 : 1));
  };

  const handleResetWeights = () => {
    const fresh = createDeterministicWeights(epochs + 7);
    netRef.current = fresh;
    const res = trainOneEpoch(fresh, actKind, 0.05);
    backpropRef.current.active = false;
    setWaveMode('fwd');
    setEpochs(1);
    setMseLoss(res.loss);
    setLossHistory([res.loss]);
    setNetRevision((r) => r + 1);
  };

  const drawNetwork = useCallback(
    (advancePulse: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { width, height, dpr } = sizeRef.current;
      if (width < 60 || height < 60) return;

      if (advancePulse) {
        animPhaseRef.current = (animPhaseRef.current + 0.022 * speedRef.current) % 3;
        pulseBoostRef.current = Math.max(0, pulseBoostRef.current - 0.012);
      }

      const now = performance.now();
      const bp = backpropRef.current;
      let bpPhase = -1;
      if (bp.active) {
        const elapsed = now - bp.startMs;
        if (elapsed >= bp.durationMs) {
          bp.active = false;
        } else {
          bpPhase = (elapsed / bp.durationMs) * 3.0;
        }
      }

      const phase = animPhaseRef.current;
      const cache = forwardRef.current;
      const params = netRef.current;
      const hovered = hoveredRef.current;
      const pinned = pinnedRef.current;
      const sel = selectedRef.current;
      const focusNode = hovered ?? pinned ?? sel;
      const isBundleIsolate = hovered !== null || pinned !== null;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Deep AUREA Obsidian Void + Subtle Ambient Telemetry Glow
      ctx.fillStyle = '#050508';
      ctx.fillRect(0, 0, width, height);

      const bgGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        16,
        width * 0.5,
        height * 0.48,
        Math.max(width, height) * 0.58
      );
      if (bp.active) {
        bgGlow.addColorStop(0, 'rgba(255, 133, 99, 0.085)');
        bgGlow.addColorStop(0.55, 'rgba(244, 196, 108, 0.035)');
      } else {
        bgGlow.addColorStop(0, 'rgba(70, 214, 232, 0.065)');
        bgGlow.addColorStop(0.55, 'rgba(244, 196, 108, 0.03)');
      }
      bgGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      const isNarrow = width < 480;
      const padX = isNarrow
        ? 26
        : compact
          ? Math.max(46, width * 0.085)
          : Math.max(146, width * 0.195);
      const rightPad = isNarrow
        ? 98
        : compact
          ? Math.max(106, width * 0.175)
          : Math.max(138, width * 0.185);
      const usableW = Math.max(140, width - padX - rightPad);
      const layerXs = [
        padX,
        padX + usableW * 0.34,
        padX + usableW * 0.68,
        padX + usableW,
      ];

      const topMargin = compact ? 70 : 80;
      const bottomMargin = compact ? 54 : 60;
      const span = Math.max(120, height - topMargin - bottomMargin);
      const fanScale = isNarrow ? 1.8 : compact ? 2.5 : 3.2;

      const positionsByLayer: NodePos[][] = [];
      const flatPositions: NodePos[] = [];

      for (let l = 0; l < 4; l++) {
        const count = LAYER_SIZES[l];
        const layerPts: NodePos[] = [];
        const effectiveSpan = l === 3 ? span * 0.78 : l === 0 ? span * 0.88 : span;
        const yOffset = topMargin + (span - effectiveSpan) * 0.5;
        for (let i = 0; i < count; i++) {
          const y = yOffset + (i / (count - 1)) * effectiveSpan;
          const pos = { x: layerXs[l], y, layer: l, index: i };
          layerPts.push(pos);
          flatPositions.push(pos);
        }
        positionsByLayer.push(layerPts);
      }
      nodePositionsRef.current = flatPositions;

      // Active wavefront column indicator
      const activeWaveLayer = bp.active
        ? Math.max(0, Math.min(3, 3 - Math.floor(bpPhase + 0.32)))
        : Math.max(0, Math.min(3, Math.floor(phase + 0.18)));

      // Column headers & Matrix Stage Gate Badges (clear of top-left HUD pill)
      ctx.font = isNarrow
        ? '600 10px "JetBrains Mono", monospace'
        : '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const colTitles = isNarrow
        ? ['IN (6)', 'H1 (8)', 'H2 (8)', 'OUT (4)']
        : ['INPUT (6)', 'HIDDEN 1 (8)', 'HIDDEN 2 (8)', 'OUTPUT (4)'];
      const headerY = compact ? 50 : 54;

      for (let l = 0; l < 4; l++) {
        const isColFocused = focusNode.layer === l;
        const isWaveLit = !reducedMotion && playing && activeWaveLayer === l;

        ctx.strokeStyle =
          isWaveLit || isColFocused
            ? bp.active
              ? 'rgba(255, 133, 99, 0.18)'
              : 'rgba(244, 196, 108, 0.14)'
            : 'rgba(247, 244, 236, 0.045)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(layerXs[l], headerY + 11);
        ctx.lineTo(layerXs[l], height - 18);
        ctx.stroke();

        const title = colTitles[l];
        const tw = ctx.measureText(title).width;
        if (isColFocused || isWaveLit) {
          drawRoundedRectPath(ctx, layerXs[l] - tw * 0.5 - 7, headerY - 9, tw + 14, 18, 6);
          ctx.fillStyle = 'rgba(18, 18, 29, 0.88)';
          ctx.fill();
          ctx.strokeStyle = bp.active
            ? 'rgba(255, 133, 99, 0.52)'
            : isColFocused
              ? 'rgba(255, 226, 158, 0.48)'
              : 'rgba(70, 214, 232, 0.36)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.fillStyle = isColFocused
          ? '#F7F4EC'
          : isWaveLit
            ? bp.active
              ? '#FF8563'
              : '#FFE29E'
            : '#7B869E';
        ctx.fillText(title, layerXs[l], headerY);
      }

      if (!isNarrow && !compact) {
        const fwdGateLabels = ['W¹ 8×6', 'W² 8×8', 'W³ 4×8'];
        const bwdGateLabels = ['∇W¹', '∇W²', '∇W³'];
        ctx.font = '600 11px "JetBrains Mono", monospace';
        for (let l = 0; l < 3; l++) {
          const midX = (layerXs[l] + layerXs[l + 1]) * 0.5;
          const gateLabel = bp.active ? bwdGateLabels[l] : fwdGateLabels[l];
          const bpGapLit = bp.active && bpPhase >= 2 - l && bpPhase <= 3 - l;
          const fwdGapLit = !bp.active && !reducedMotion && playing && phase >= l && phase <= l + 1;
          const lit = bpGapLit || fwdGapLit;
          const gw = ctx.measureText(gateLabel).width + 14;
          drawRoundedRectPath(ctx, midX - gw * 0.5, headerY - 9, gw, 18, 9);
          ctx.fillStyle = lit ? 'rgba(18, 18, 29, 0.94)' : 'rgba(11, 11, 18, 0.72)';
          ctx.fill();
          ctx.strokeStyle = bpGapLit
            ? 'rgba(255, 133, 99, 0.68)'
            : fwdGapLit
              ? 'rgba(70, 214, 232, 0.58)'
              : 'rgba(244, 196, 108, 0.16)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = bpGapLit ? '#FF8563' : fwdGapLit ? '#46D6E8' : '#7B869E';
          ctx.fillText(gateLabel, midX, headerY);
        }
      }

      // Compute full end-to-end dominant signal chain (IN -> H1 -> H2 -> OUT) for output focus
      const chainEdges = new Set<string>();
      const chainNodes = new Set<string>();
      if (!isBundleIsolate && focusNode.layer === 3) {
        const outIdx = focusNode.index;
        chainNodes.add(`3-${outIdx}`);

        const topH2 = positionsByLayer[2]
          .map((_, i) => ({
            i,
            score: Math.abs(params.weights[2][outIdx][i] * cache.activations[2][i]),
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 4);

        const activeH1 = new Set<number>();
        for (const h2 of topH2) {
          chainEdges.add(`2-${h2.i}-${outIdx}`);
          chainNodes.add(`2-${h2.i}`);

          const topH1ForH2 = positionsByLayer[1]
            .map((_, i) => ({
              i,
              score: Math.abs(params.weights[1][h2.i][i] * cache.activations[1][i]),
            }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 2);

          for (const h1 of topH1ForH2) {
            chainEdges.add(`1-${h1.i}-${h2.i}`);
            chainNodes.add(`1-${h1.i}`);
            activeH1.add(h1.i);
          }
        }

        for (const h1Idx of activeH1) {
          const topInForH1 = positionsByLayer[0]
            .map((_, i) => ({
              i,
              score: Math.abs(params.weights[0][h1Idx][i] * cache.activations[0][i]),
            }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 2);

          for (const inp of topInForH1) {
            chainEdges.add(`0-${inp.i}-${h1Idx}`);
            chainNodes.add(`0-${inp.i}`);
          }
        }
      }

      // Subtle vertical Wavefront Light Curtain scanning across matrix layers
      ctx.globalCompositeOperation = 'lighter';
      if (!reducedMotion && playing) {
        const sweepT = bp.active
          ? Math.max(0, Math.min(1, 1 - bpPhase / 3))
          : Math.max(0, Math.min(1, phase / 3));
        const beamX = layerXs[0] + sweepT * (layerXs[3] - layerXs[0]);
        const beamHalfW = isNarrow ? 26 : 36;
        const beamGrad = ctx.createLinearGradient(beamX - beamHalfW, 0, beamX + beamHalfW, 0);
        beamGrad.addColorStop(0, 'transparent');
        beamGrad.addColorStop(
          0.5,
          bp.active ? 'rgba(255, 133, 99, 0.085)' : 'rgba(70, 214, 232, 0.08)'
        );
        beamGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(beamX - beamHalfW, headerY + 14, beamHalfW * 2, height - headerY - 34);
      }

      // 1. Curved Organic Cubic Bezier Synapses + Volumetric Glow Sheaths + Forward & Backprop Comets

      interface CalloutCandidate {
        x: number;
        y: number;
        weight: number;
      }
      const calloutCandidates: CalloutCandidate[] = [];

      for (let l = 0; l < 3; l++) {
        const srcNodes = positionsByLayer[l];
        const dstNodes = positionsByLayer[l + 1];
        const wMat = params.weights[l];
        const srcActs = cache.activations[l];
        const bpStage = 2 - l;
        const localBp = bp.active ? bpPhase - bpStage : -1;

        for (let j = 0; j < dstNodes.length; j++) {
          const dst = dstNodes[j];
          const isDstFocused = focusNode.layer === l + 1 && focusNode.index === j;

          for (let i = 0; i < srcNodes.length; i++) {
            const src = srcNodes[i];
            const w = wMat[j][i];
            const absW = Math.abs(w);
            const signal = Math.min(1.4, absW * Math.abs(srcActs[i]));
            const isSrcFocused = focusNode.layer === l && focusNode.index === i;
            const highlighted = isDstFocused || isSrcFocused;
            const isChainEdge = chainEdges.has(`${l}-${i}-${j}`);
            const isSynapseLit = highlighted || isChainEdge;

            const dw = bp.active ? (bp.deltaW[l]?.[j]?.[i] ?? 0) : 0;
            const isTopBpEdge = bp.active && dw >= bp.topThresholds[l] && dw > 1e-4;
            const bpStrength = isTopBpEdge
              ? Math.min(1, dw / bp.maxDeltas[l])
              : 0;
            const bpEdgeGlow =
              isTopBpEdge && localBp >= -0.15 && localBp <= 1.25
                ? Math.sin(Math.max(0, Math.min(1, localBp)) * Math.PI) * (0.45 + 0.55 * bpStrength)
                : 0;

            let baseAlpha = highlighted
              ? Math.min(0.92, 0.34 + signal * 0.55)
              : isChainEdge
                ? Math.min(0.84, 0.28 + signal * 0.52)
                : Math.min(0.46, 0.07 + signal * 0.28) * (chainEdges.size > 0 ? 0.65 : 1);

            if (isBundleIsolate && !highlighted) {
              baseAlpha *= 0.12;
            }
            if (bpEdgeGlow > 0) {
              baseAlpha = Math.max(baseAlpha, 0.25 + bpEdgeGlow * 0.65);
            }

            if (baseAlpha < 0.025 && !isSynapseLit) continue;

            const curve = getSynapseBezier(
              src,
              dst,
              i,
              j,
              srcNodes.length,
              dstNodes.length,
              fanScale
            );

            const coreRgb =
              bpEdgeGlow > 0.35
                ? '244, 196, 108'
                : w >= 0
                  ? '70, 214, 232'
                  : '255, 133, 99';

            // Pass 1: Soft volumetric outer glow sheath
            if (isSynapseLit || bpEdgeGlow > 0.18 || (signal > 0.28 && !isBundleIsolate)) {
              const sheathAlpha = highlighted
                ? Math.min(0.34, baseAlpha * 0.36)
                : isChainEdge
                  ? Math.min(0.28, baseAlpha * 0.32)
                  : Math.min(0.2, baseAlpha * 0.26);
              ctx.strokeStyle = `rgba(${coreRgb}, ${sheathAlpha.toFixed(3)})`;
              ctx.lineWidth = isSynapseLit
                ? 4.6 + Math.min(2.6, absW * 1.1)
                : 2.4 + Math.min(1.5, absW * 0.6);
              ctx.beginPath();
              ctx.moveTo(curve.p0x, curve.p0y);
              ctx.bezierCurveTo(
                curve.p1x,
                curve.p1y,
                curve.p2x,
                curve.p2y,
                curve.p3x,
                curve.p3y
              );
              ctx.stroke();
            }

            // Pass 2: Crisp weight-modulated core axon
            ctx.strokeStyle = `rgba(${coreRgb}, ${baseAlpha.toFixed(3)})`;
            ctx.lineWidth = isSynapseLit
              ? 1.3 + Math.min(2.2, absW * 1.0)
              : 0.65 + Math.min(1.35, absW * 0.48);
            ctx.beginPath();
            ctx.moveTo(curve.p0x, curve.p0y);
            ctx.bezierCurveTo(
              curve.p1x,
              curve.p1y,
              curve.p2x,
              curve.p2y,
              curve.p3x,
              curve.p3y
            );
            ctx.stroke();

            // Forward pass: Staggered multi-packet tapered luminous comets across entire active chain
            if (!reducedMotion && playing && (!isBundleIsolate || highlighted)) {
              const localT = phase - l;
              const stagger = ((i * 3 + j * 5) % 4) * 0.032;
              const activeForComet = signal > 0.2 || isSynapseLit;

              if (activeForComet) {
                const packetOffsets = [0, -0.27];
                for (let pIdx = 0; pIdx < packetOffsets.length; pIdx++) {
                  const tRaw = localT - stagger + packetOffsets[pIdx];
                  if (tRaw > 0.02 && tRaw < 1.04) {
                    const tHead = Math.min(1, tRaw);
                    const tailSpan = isSynapseLit ? 0.22 : 0.16;
                    const tTail = Math.max(0, tHead - tailSpan);
                    const packetFade = Math.sin(Math.min(1, tRaw) * Math.PI);
                    const strengthBoost = Math.min(1, 0.35 + signal * 0.55 + pulseBoostRef.current * 0.3);
                    const intensityAlpha =
                      packetFade *
                      (pIdx === 0 ? 1 : 0.68) *
                      (highlighted ? 0.98 : isChainEdge ? 0.92 : strengthBoost * 0.78);

                    if (intensityAlpha > 0.08) {
                      const cometRgb = w >= 0 ? '70, 214, 232' : '255, 133, 99';
                      const haloRgb = w >= 0 ? '255, 226, 158' : '244, 196, 108';
                      drawCometOnBezier(
                        ctx,
                        curve,
                        tHead,
                        tTail,
                        cometRgb,
                        haloRgb,
                        highlighted ? 3.4 : isChainEdge ? 3.1 : 2.3,
                        intensityAlpha
                      );
                    }
                  }
                }
              }
            } else if (reducedMotion && isSynapseLit && signal > 0.18) {
              // Static directional indicator bead for reduced-motion accessibility
              const [sx, sy] = evalBezier(curve, 0.64);
              ctx.fillStyle = w >= 0 ? 'rgba(70, 214, 232, 0.9)' : 'rgba(255, 133, 99, 0.9)';
              ctx.beginPath();
              ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
              ctx.fill();
            }

            // Reverse Backpropagation Shockwave (OUT -> H2 -> H1 -> IN) along top |Δw| synapses
            if (!reducedMotion && playing && isTopBpEdge && localBp > 0.02 && localBp < 1.04) {
              const bpProg = Math.min(1, localBp);
              const tHeadBwd = Math.max(0, 1 - bpProg);
              const tTailBwd = Math.min(1, tHeadBwd + 0.24);
              const bpFade = Math.sin(bpProg * Math.PI);
              const bpAlpha = Math.min(1, bpFade * (0.58 + 0.42 * bpStrength));
              if (bpAlpha > 0.08) {
                drawCometOnBezier(
                  ctx,
                  curve,
                  tHeadBwd,
                  tTailBwd,
                  '255, 133, 99',
                  '244, 196, 108',
                  3.6,
                  bpAlpha
                );
              }
            }
          }
        }
      }

      // Compute non-overlapping weight callout candidates for isolated focused neuron
      if (isBundleIsolate) {
        if (focusNode.layer > 0) {
          const l = focusNode.layer - 1;
          const j = focusNode.index;
          const dst = positionsByLayer[l + 1][j];
          const srcNodes = positionsByLayer[l];
          const wRow = params.weights[l][j];
          const sortedIncoming = srcNodes
            .map((src, i) => ({ src, i, w: wRow[i] }))
            .sort((a, b) => Math.abs(b.w) - Math.abs(a.w))
            .slice(0, isNarrow ? 3 : 4);

          const tSlots = [0.33, 0.47, 0.61, 0.39];
          sortedIncoming.forEach((item, rank) => {
            const curve = getSynapseBezier(
              item.src,
              dst,
              item.i,
              j,
              srcNodes.length,
              positionsByLayer[l + 1].length,
              fanScale
            );
            const [cx, cy] = evalBezier(curve, tSlots[rank % tSlots.length]);
            calloutCandidates.push({ x: cx, y: cy, weight: item.w });
          });
        } else {
          // Input node focus: show strongest outgoing weights
          const dstNodes = positionsByLayer[1];
          const src = positionsByLayer[0][focusNode.index];
          const wMat = params.weights[0];
          const sortedOut = dstNodes
            .map((dst, j) => ({ dst, j, w: wMat[j][focusNode.index] }))
            .sort((a, b) => Math.abs(b.w) - Math.abs(a.w))
            .slice(0, isNarrow ? 3 : 4);

          const tSlots = [0.42, 0.56, 0.68, 0.48];
          sortedOut.forEach((item, rank) => {
            const curve = getSynapseBezier(
              src,
              item.dst,
              focusNode.index,
              item.j,
              positionsByLayer[0].length,
              dstNodes.length,
              fanScale
            );
            const [cx, cy] = evalBezier(curve, tSlots[rank % tSlots.length]);
            calloutCandidates.push({ x: cx, y: cy, weight: item.w });
          });
        }
      }

      // 2. Neuron Nodes + Synaptic Arrival Ripples + Activation Arc Gauges + Feature Bars
      ctx.globalCompositeOperation = 'source-over';
      const nodeR = isNarrow ? 9 : compact ? 11.5 : 14.5;
      const gaugeR = nodeR + 4.5;

      for (let l = 0; l < 4; l++) {
        const nodes = positionsByLayer[l];
        const acts = cache.activations[l];

        // Forward arrival window at layer l (l = 1..3)
        let fwdArrivalProg = -1;
        if (l > 0 && !reducedMotion && playing) {
          let arrT = phase - (l - 1 + 0.9);
          if (l === 3 && phase < 0.7) {
            arrT = phase + 0.1;
          }
          if (arrT >= 0 && arrT <= 0.68) {
            fwdArrivalProg = arrT / 0.68;
          }
        }

        // Backward gradient arrival window at layer l
        let bwdArrivalProg = -1;
        if (bp.active && !reducedMotion && playing) {
          const bpArrStage = 3 - l; // OUT=0, H2=1, H1=2, IN=3
          const bpArrT = bpPhase - (bpArrStage - 0.15);
          if (bpArrT >= 0 && bpArrT <= 0.65) {
            bwdArrivalProg = bpArrT / 0.65;
          }
        }

        for (let i = 0; i < nodes.length; i++) {
          const pt = nodes[i];
          const a = Math.max(0, Math.min(1, acts[i]));
          const isFocused = focusNode.layer === l && focusNode.index === i;
          const isInChain = chainNodes.has(`${l}-${i}`);

          const accentHex =
            l === 3 ? PATTERN_PRESETS[PATTERN_KEYS[i]].color : l === 0 ? '#F4C46C' : '#45E6A6';

          // Synaptic Arrival Ripple (Forward Pass)
          if (fwdArrivalProg >= 0 && a > 0.18) {
            const rippleR = gaugeR + 2 + fwdArrivalProg * (nodeR * 1.35);
            const rippleAlpha = (1 - fwdArrivalProg) * (1 - fwdArrivalProg) * (0.2 + 0.55 * a);
            ctx.strokeStyle =
              l === 3 ? accentHex : `rgba(70, 214, 232, ${rippleAlpha.toFixed(3)})`;
            ctx.globalAlpha = l === 3 ? rippleAlpha : 1;
            ctx.lineWidth = 1.65 * (1 - fwdArrivalProg * 0.45);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, rippleR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }

          // Backpropagation Gradient Arrival Ripple & Neuron Illumination
          let bpNodeEnergy = 0;
          if (bp.active) {
            if (l > 0) {
              const row = bp.deltaW[l - 1]?.[i] ?? [];
              const rowMax = row.reduce((m, v) => Math.max(m, v), 0);
              bpNodeEnergy = Math.min(1, rowMax / (bp.maxDeltas[l - 1] || 1));
            } else {
              let colMax = 0;
              for (let r = 0; r < bp.deltaW[0].length; r++) {
                colMax = Math.max(colMax, bp.deltaW[0][r][i] ?? 0);
              }
              bpNodeEnergy = Math.min(1, colMax / (bp.maxDeltas[0] || 1));
            }

            if (bwdArrivalProg >= 0 && bpNodeEnergy > 0.22) {
              const bpRingR = gaugeR + 2 + bwdArrivalProg * (nodeR * 1.45);
              const bpRingAlpha = (1 - bwdArrivalProg) * (1 - bwdArrivalProg) * (0.28 + 0.6 * bpNodeEnergy);
              ctx.strokeStyle = `rgba(255, 133, 99, ${bpRingAlpha.toFixed(3)})`;
              ctx.lineWidth = 1.85 * (1 - bwdArrivalProg * 0.4);
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, bpRingR, 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          // Ambient radial glow behind energized / focused / chain neurons
          if (a > 0.22 || isFocused || isInChain || (bwdArrivalProg >= 0 && bpNodeEnergy > 0.3)) {
            const halo = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, nodeR * 2.2);
            if (bwdArrivalProg >= 0 && bpNodeEnergy > 0.35) {
              halo.addColorStop(0, 'rgba(255, 133, 99, 0.44)');
            } else {
              halo.addColorStop(0, `${accentHex}${isFocused ? '6B' : isInChain ? '52' : '38'}`);
            }
            halo.addColorStop(1, 'transparent');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, nodeR * 2.2, 0, Math.PI * 2);
            ctx.fill();
          }

          // Precision concentric outer calibration ring
          ctx.strokeStyle = isFocused
            ? 'rgba(255, 226, 158, 0.36)'
            : 'rgba(247, 244, 236, 0.12)';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, gaugeR, 0, Math.PI * 2);
          ctx.stroke();

          if (isFocused || l === 3) {
            ctx.strokeStyle = 'rgba(247, 244, 236, 0.22)';
            ctx.lineWidth = 0.9;
            for (let tIdx = 0; tIdx < 4; tIdx++) {
              const ang = tIdx * (Math.PI * 0.5);
              ctx.beginPath();
              ctx.moveTo(pt.x + Math.cos(ang) * (gaugeR - 2), pt.y + Math.sin(ang) * (gaugeR - 2));
              ctx.lineTo(pt.x + Math.cos(ang) * (gaugeR + 2), pt.y + Math.sin(ang) * (gaugeR + 2));
              ctx.stroke();
            }
          }

          // Outer circular activation arc gauge (0 .. 2π * a)
          const arcSpan = Math.PI * 2 * Math.max(0.02, a);
          const startAng = -Math.PI * 0.5;
          ctx.strokeStyle =
            bwdArrivalProg >= 0 && bpNodeEnergy > 0.35 ? '#FF8563' : accentHex;
          ctx.lineWidth = isFocused ? 2.4 : 1.7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, gaugeR, startAng, startAng + arcSpan);
          ctx.stroke();

          if (a > 0.06) {
            const tipAng = startAng + arcSpan;
            ctx.fillStyle = '#FFE29E';
            ctx.beginPath();
            ctx.arc(
              pt.x + Math.cos(tipAng) * gaugeR,
              pt.y + Math.sin(tipAng) * gaugeR,
              isFocused ? 2.1 : 1.5,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }

          // Solid obsidian core + scaled luminosity interior
          ctx.fillStyle = '#050508';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, nodeR, 0, Math.PI * 2);
          ctx.fill();

          if (a > 0.02) {
            ctx.fillStyle = accentHex;
            ctx.globalAlpha = 0.14 + a * 0.78;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, nodeR - 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }

          // Crisp inner border ring
          ctx.strokeStyle = isFocused
            ? '#FFFFFF'
            : bwdArrivalProg >= 0 && bpNodeEnergy > 0.35
              ? '#FF8563'
              : isInChain
                ? '#FFE29E'
                : `${accentHex}${a > 0.4 ? 'EE' : '88'}`;
          ctx.lineWidth = isFocused ? 2.2 : isInChain ? 1.7 : 1.25;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, nodeR, 0, Math.PI * 2);
          ctx.stroke();

          // Numeric activation value inside nodes (desktop full mode >= 11px)
          if (!compact && !isNarrow && (l === 0 || l === 1 || l === 2)) {
            ctx.fillStyle = a > 0.58 ? '#050508' : '#F7F4EC';
            ctx.font = '600 11px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(a.toFixed(1), pt.x, pt.y + 0.5);
          }

          // Input feature names + live mini activation signal bars on desktop (!compact && !isNarrow)
          if (l === 0 && !compact && !isNarrow) {
            const barW = 28;
            const barH = 4;
            const barX = pt.x - gaugeR - 6 - barW;
            const barY = pt.y - barH * 0.5;

            ctx.fillStyle = 'rgba(247, 244, 236, 0.1)';
            drawRoundedRectPath(ctx, barX, barY, barW, barH, 2);
            ctx.fill();

            if (a > 0.02) {
              ctx.fillStyle = isFocused ? '#FFE29E' : '#F4C46C';
              drawRoundedRectPath(ctx, barX, barY, Math.max(3, barW * a), barH, 2);
              ctx.fill();
            }

            ctx.fillStyle = isFocused ? '#F7F4EC' : '#A8B2C6';
            ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(INPUT_FEATURE_NAMES[i], barX - 7, pt.y);
          }

          // Output right-hand probability bars + numbers (>= 11px on desktop)
          if (l === 3) {
            const pKey = PATTERN_KEYS[i];
            const meta = PATTERN_PRESETS[pKey];
            const valX = pt.x + gaugeR + 7;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = a > 0.5 ? '#F7F4EC' : '#A8B2C6';
            ctx.font = isNarrow
              ? '600 10px "JetBrains Mono", monospace'
              : '600 11px "JetBrains Mono", monospace';
            ctx.fillText(a.toFixed(2), valX, pt.y - 6);

            ctx.fillStyle = meta.color;
            ctx.font = isNarrow
              ? '500 10px "Plus Jakarta Sans", sans-serif'
              : '500 11px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(isNarrow ? meta.label.split(' ')[0] : meta.label, valX + 33, pt.y - 6);

            const barW = isNarrow ? 58 : compact ? 58 : 82;
            ctx.fillStyle = 'rgba(247, 244, 236, 0.1)';
            drawRoundedRectPath(ctx, valX, pt.y + 4, barW, 4, 2);
            ctx.fill();
            if (a > 0.01) {
              ctx.fillStyle = meta.color;
              drawRoundedRectPath(ctx, valX, pt.y + 4, Math.max(3, barW * a), 4, 2);
              ctx.fill();
            }
          }
        }
      }

      // 3. Non-overlapping Obsidian-Pill Weight Callouts for Hovered/Pinned Neuron
      if (calloutCandidates.length > 0) {
        const pills = calloutCandidates
          .map((c) => ({ ...c }))
          .sort((a, b) => a.y - b.y);

        // Collision de-overlap pass in Y so pills never cover each other
        const minGapY = isNarrow ? 17 : 20;
        for (let k = 1; k < pills.length; k++) {
          if (
            Math.abs(pills[k].x - pills[k - 1].x) < 52 &&
            pills[k].y - pills[k - 1].y < minGapY
          ) {
            pills[k].y = pills[k - 1].y + minGapY;
          }
        }

        ctx.font = isNarrow
          ? '600 10px "JetBrains Mono", monospace'
          : '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (const p of pills) {
          const text = p.weight >= 0 ? `+${p.weight.toFixed(2)}` : `−${Math.abs(p.weight).toFixed(2)}`;
          const tw = ctx.measureText(text).width;
          const pw = tw + 12;
          const ph = isNarrow ? 16 : 18;
          const px = Math.max(pw * 0.5 + 4, Math.min(width - pw * 0.5 - 4, p.x));
          const py = Math.max(ph * 0.5 + 4, Math.min(height - ph * 0.5 - 4, p.y));

          drawRoundedRectPath(ctx, px - pw * 0.5, py - ph * 0.5, pw, ph, 6);
          ctx.fillStyle = 'rgba(11, 11, 18, 0.94)';
          ctx.fill();
          ctx.strokeStyle =
            p.weight >= 0 ? 'rgba(70, 214, 232, 0.75)' : 'rgba(255, 133, 99, 0.75)';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = p.weight >= 0 ? '#46D6E8' : '#FF8563';
          ctx.fillText(text, px, py + 0.5);
        }
      }

      ctx.restore();
    },
    [compact, playing, reducedMotion]
  );

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(260, Math.floor(rect.width));
      const height = Math.max(220, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      sizeRef.current = { width, height, dpr };
      drawNetwork(false);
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
  }, [drawNetwork]);

  useEffect(() => {
    drawNetwork(false);
  }, [forward, selectedNode, pinnedNode, hoveredNode, drawNetwork]);

  useEffect(() => {
    if (!playing || reducedMotion) {
      drawNetwork(false);
      return;
    }
    let rafId = 0;
    const tick = () => {
      if (visibleRef.current && !document.hidden) {
        drawNetwork(true);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, reducedMotion, drawNetwork]);

  const hitTestNode = (clientX: number, clientY: number): NodePos | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    let closest: NodePos | null = null;
    let bestDist = 22;
    for (const pt of nodePositionsRef.current) {
      const d = Math.hypot(pt.x - mx, pt.y - my);
      if (d < bestDist) {
        bestDist = d;
        closest = pt;
      }
    }
    return closest;
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const hit = hitTestNode(e.clientX, e.clientY);
    const cur = hoveredRef.current;
    if (hit) {
      if (!cur || cur.layer !== hit.layer || cur.index !== hit.index) {
        setHoveredNode({ layer: hit.layer, index: hit.index });
      }
    } else if (cur !== null) {
      setHoveredNode(null);
    }
  };

  const handleCanvasPointerLeave = () => {
    if (hoveredRef.current !== null) {
      setHoveredNode(null);
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const hit = hitTestNode(e.clientX, e.clientY);
    if (hit) {
      const next = { layer: hit.layer, index: hit.index };
      setAutoCycle(false);
      setSelectedNode(next);
      setPinnedNode(next);
    } else if (pinnedRef.current !== null) {
      setPinnedNode(null);
    }
  };

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!paintStateRef.current.painting) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const btn = el?.closest('[data-cell-idx]');
    const idxAttr = btn?.getAttribute('data-cell-idx');
    if (idxAttr !== null && idxAttr !== undefined) {
      const idx = Number(idxAttr);
      if (!Number.isNaN(idx)) {
        setGridCell(idx, paintStateRef.current.targetVal);
      }
    }
  };

  // Details for inspected neuron (hovered -> pinned -> selected)
  const selActivation = forward.activations[inspectedNode.layer]?.[inspectedNode.index] ?? 0;
  const selBias =
    inspectedNode.layer > 0
      ? netRef.current.biases[inspectedNode.layer - 1][inspectedNode.index]
      : 0;
  const selZ =
    inspectedNode.layer > 0
      ? forward.zs[inspectedNode.layer - 1][inspectedNode.index]
      : selActivation;
  const selIncomingW =
    inspectedNode.layer > 0
      ? netRef.current.weights[inspectedNode.layer - 1][inspectedNode.index]
      : [];
  const topIncomingFormatted = useMemo(() => {
    if (selIncomingW.length === 0) return [];
    return [...selIncomingW]
      .sort((a, b) => Math.abs(b) - Math.abs(a))
      .slice(0, 4)
      .map((w) => (w >= 0 ? `+${w.toFixed(2)}` : `−${Math.abs(w).toFixed(2)}`));
  }, [selIncomingW]);

  const effectiveActKind: ActivationKind =
    inspectedNode.layer === 3 ? 'sigmoid' : actKind;

  const predictedIdx = forward.activations[3].reduce(
    (best, val, idx, arr) => (val > arr[best] ? idx : best),
    0
  );
  const predictedMeta = PATTERN_PRESETS[PATTERN_KEYS[predictedIdx]];

  // Precompute SVG curve & live operating point for σ(z)
  const actSvgData = useMemo(() => {
    const pts: string[] = [];
    const mapY = (val: number) => 44 - Math.max(-0.15, Math.min(1.25, val)) * 28;
    for (let i = 0; i <= 40; i++) {
      const z = -4 + (i / 40) * 8;
      const val = activate(z, effectiveActKind);
      const px = 8 + (i / 40) * 124;
      const py = mapY(val);
      pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`);
    }
    const clampedZ = Math.max(-4, Math.min(4, selZ));
    const opX = 8 + ((clampedZ + 4) / 8) * 124;
    const opY = mapY(selActivation);
    return { path: pts.join(' '), opX, opY, zeroY: mapY(0) };
  }, [effectiveActKind, selZ, selActivation]);

  // Precompute SVG polyline & area fill for MSE Loss Convergence Sparkline
  const lossSparkData = useMemo(() => {
    const pts = lossHistory.length > 0 ? lossHistory : [mseLoss];
    const maxL = Math.max(0.05, ...pts);
    const minL = Math.min(...pts);
    const spanL = Math.max(0.015, maxL - minL);
    const coords = pts.map((v, idx) => {
      const x = pts.length === 1 ? 70 : 6 + (idx / (pts.length - 1)) * 128;
      const norm = (v - minL) / spanL;
      const y = 44 - norm * 34;
      return { x, y };
    });
    const linePath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(' ');
    const last = coords[coords.length - 1];
    const first = coords[0];
    const areaPath = `${linePath} L${last.x.toFixed(1)},48 L${first.x.toFixed(1)},48 Z`;
    return { linePath, areaPath, last, minL, maxL };
  }, [lossHistory, mseLoss]);

  const activeMatrix = netRef.current.weights[matrixLayerTab];

  return (
    <div className="instrument-frame fiducial-frame overflow-hidden">
      {/* Top Bar */}
      <div className="px-4 py-2.5 border-b hairline-rule bg-[var(--bg-surface)]/95 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: waveMode === 'bwd' ? '#FF8563' : '#46D6E8',
              boxShadow: waveMode === 'bwd' ? '0 0 10px #FF8563' : '0 0 10px #46D6E8',
            }}
          />
          <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-ink-2">
            Neural Matrix Lab · [6 → 8 → 8 → 4]
          </span>
          <span className="font-mono-data text-micro px-2 py-0.5 rounded bg-[var(--bg-panel)] border border-[var(--border-hairline)] text-ink-1">
            Epoch {epochs} · MSE {mseLoss.toFixed(4)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoCycle((a) => !a)}
            className={`px-2.5 py-1 rounded text-micro font-mono-data border transition-colors ${
              autoCycle
                ? 'border-[var(--viz-ok)]/60 text-viz-ok bg-[var(--viz-ok)]/15'
                : 'border-[var(--border-hairline)] text-ink-2 hover:text-ink-1'
            }`}
          >
            {autoCycle ? 'Auto-Sweep: ON' : 'Auto-Sweep: OFF'}
          </button>
          <button
            type="button"
            onClick={() => handleTrain(1)}
            className="px-2.5 py-1 rounded text-micro font-mono-data border border-[var(--viz-given)]/45 text-viz-given bg-[var(--viz-given)]/10 hover:bg-[var(--viz-given)]/20 transition-colors"
          >
            +1 Epoch
          </button>
          <button
            type="button"
            onClick={() => handleTrain(25)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-micro font-mono-data font-semibold bg-[var(--gold-champagne)] text-[var(--bg-void)] hover:brightness-110 transition-all"
          >
            <Zap className="w-3 h-3" />
            Train 25 Epochs
          </button>
          <button
            type="button"
            onClick={handleReplayBackpropWave}
            disabled={reducedMotion}
            aria-label="Trigger reverse backpropagation gradient wave"
            className={`px-2.5 py-1 rounded text-micro font-mono-data border transition-colors ${
              waveMode === 'bwd'
                ? 'border-[var(--viz-error)] text-viz-error bg-[var(--viz-error)]/15'
                : 'border-[var(--viz-error)]/45 text-viz-error bg-[var(--viz-error)]/10 hover:bg-[var(--viz-error)]/20'
            } disabled:opacity-40`}
          >
            ← ∇L
          </button>
          <button
            type="button"
            onClick={handleCycleSpeed}
            aria-label="Cycle signal flow animation speed"
            className="px-2 py-1 rounded text-micro font-mono-data border border-[var(--border-hairline)] text-ink-2 hover:text-ink-1 hover:border-[var(--border-strong)] transition-colors tabular-nums"
          >
            {speed}×
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause signal flow' : 'Play signal flow'}
            className="p-1.5 rounded border border-[var(--border-hairline)] text-ink-1 hover:border-[var(--border-strong)]"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleResetWeights}
            aria-label="Randomize synaptic weights"
            className="p-1.5 rounded border border-[var(--border-hairline)] text-ink-2 hover:text-ink-1 hover:border-[var(--border-strong)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Split: Network Canvas + Interactive 5x5 Stimulus Pad & Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div
          ref={containerRef}
          className={`lg:col-span-8 relative ${heightClass} ${
            compact ? '' : 'lg:h-full lg:min-h-[500px]'
          } bg-[var(--bg-void)] border-b lg:border-b-0 lg:border-r hairline-rule`}
        >
          <canvas
            ref={canvasRef}
            onPointerMove={handleCanvasPointerMove}
            onPointerLeave={handleCanvasPointerLeave}
            onPointerDown={handleCanvasPointerDown}
            className={`block w-full h-full touch-none ${
              hoveredNode ? 'cursor-pointer' : 'cursor-crosshair'
            }`}
          />

          {/* Top-Left Live Pass Telemetry HUD Pill */}
          <div className="pointer-events-none absolute top-2.5 left-3 obsidian-glass rounded-full px-3 py-1 text-micro font-mono-data flex items-center gap-2">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{
                backgroundColor: waveMode === 'bwd' ? '#FF8563' : '#46D6E8',
                boxShadow: waveMode === 'bwd' ? '0 0 8px #FF8563' : '0 0 8px #46D6E8',
              }}
            />
            <span className={waveMode === 'bwd' ? 'text-viz-error' : 'text-viz-given'}>
              {waveMode === 'bwd'
                ? 'BACKPROP · ← ∇L GRADIENT FLOW'
                : 'FWD PASS · W¹a⁰ → W²a¹ → W³a²'}
            </span>
          </div>

          {/* Bottom-Left Prediction + Focus Hint HUD Pill */}
          <div className="pointer-events-none absolute bottom-3 left-3 obsidian-glass rounded-lg px-3 py-1.5 text-micro flex flex-wrap items-center gap-2.5">
            <span className="font-mono-data text-ink-2">
              Prediction:{' '}
              <strong style={{ color: predictedMeta.color }}>{predictedMeta.label}</strong> (
              {(forward.activations[3][predictedIdx] * 100).toFixed(0)}%)
            </span>
            <span className="hidden sm:inline font-mono-data text-ink-3">
              {pinnedNode
                ? `· Pinned L${pinnedNode.layer}·#${pinnedNode.index + 1} (click empty space to unpin)`
                : '· Hover or click any neuron to isolate weights'}
            </span>
          </div>
        </div>

        {/* Right Side Panel */}
        <div
          className={`lg:col-span-4 ${
            compact ? 'p-3 gap-2.5' : 'p-4 gap-3.5'
          } bg-[var(--bg-surface)]/90 flex flex-col justify-between min-w-0`}
        >
          {/* 5x5 Stimulus Pad + Presets */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-ink-2">
                5×5 Stimulus Matrix
              </span>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline font-mono-data text-micro text-viz-given">
                  Drag to paint
                </span>
                <button
                  type="button"
                  onClick={handleClearGrid}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-micro font-mono-data border border-[var(--border-hairline)] bg-[var(--bg-panel)] text-ink-2 hover:text-ink-1 hover:border-[var(--border-strong)] transition-colors"
                >
                  <X className="w-3 h-3" />
                  Clear
                </button>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div
                onPointerMove={handleGridPointerMove}
                className="grid grid-cols-5 gap-1 p-1.5 rounded-lg bg-[var(--bg-void)] border border-[var(--border-hairline)] shrink-0 touch-none select-none"
                role="grid"
                aria-label="5 by 5 stimulus pattern matrix"
              >
                {grid.map((cell, idx) => (
                  <button
                    key={idx}
                    type="button"
                    data-cell-idx={idx}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      const nextVal = cell > 0.5 ? 0 : 1;
                      paintStateRef.current = { painting: true, targetVal: nextVal };
                      setGridCell(idx, nextVal);
                    }}
                    onPointerEnter={() => {
                      if (!paintStateRef.current.painting) return;
                      setGridCell(idx, paintStateRef.current.targetVal);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setGridCell(idx, cell > 0.5 ? 0 : 1);
                      }
                    }}
                    aria-label={`Matrix cell ${Math.floor(idx / 5) + 1},${(idx % 5) + 1}`}
                    aria-pressed={cell > 0.5}
                    className={`${
                      compact ? 'w-5 h-5' : 'w-6 h-6'
                    } rounded-[3px] border transition-colors`}
                    style={{
                      backgroundColor: cell > 0.5 ? '#46D6E8' : '#12121D',
                      borderColor:
                        cell > 0.5 ? 'rgba(70, 214, 232, 0.92)' : 'rgba(244, 196, 108, 0.14)',
                      boxShadow: cell > 0.5 ? '0 0 10px rgba(70, 214, 232, 0.48)' : 'none',
                    }}
                  />
                ))}
              </div>

              <div className="flex-1 grid grid-cols-1 gap-1.5 min-w-0">
                {PATTERN_KEYS.map((key) => {
                  const p = PATTERN_PRESETS[key];
                  const active = activePreset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleLoadPreset(key)}
                      className={`px-2.5 py-1.5 rounded-md text-left text-micro font-medium border transition-colors flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[var(--bg-elevated)] text-ink-1 border-[var(--border-strong)]'
                          : 'bg-[var(--bg-panel)] text-ink-2 border-[var(--border-hairline)] hover:text-ink-1'
                      }`}
                    >
                      <span className="truncate">{p.label}</span>
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: p.color }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Activation Nonlinearity + Live Operating Point + MSE Loss Sparkline */}
          <div className="instrument-panel p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-ink-2">
                Activation <span className="normal-case">σ(z)</span>
              </span>
              <div className="flex gap-1">
                {(['sigmoid', 'tanh', 'relu'] as ActivationKind[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setActKind(k);
                      pulseBoostRef.current = 0.7;
                    }}
                    className={`px-2 py-0.5 rounded text-micro font-mono-data uppercase border transition-colors ${
                      actKind === k
                        ? 'bg-[var(--viz-ok)]/15 text-viz-ok border-[var(--viz-ok)]/50'
                        : 'text-ink-2 border-[var(--border-hairline)] hover:text-ink-1'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* Live Activation Operating Point Plot */}
              <div className="rounded-md bg-[var(--bg-void)] border border-[var(--border-hairline)] p-1.5 space-y-1">
                <div className="flex items-center justify-between font-mono-data text-micro">
                  <span className="text-ink-3">
                    {inspectedNode.layer === 0
                      ? 'Input x'
                      : inspectedNode.layer === 3 && actKind !== 'sigmoid'
                        ? 'Out σ(z)'
                        : 'Live (z, a)'}
                  </span>
                  <span className="text-viz-ok">
                    {inspectedNode.layer === 0
                      ? selActivation.toFixed(2)
                      : `(${selZ.toFixed(1)}, ${selActivation.toFixed(2)})`}
                  </span>
                </div>
                <svg
                  viewBox="0 0 140 52"
                  className={`w-full ${compact ? 'h-9' : 'h-11'} block`}
                >
                  <line
                    x1="70"
                    y1="2"
                    x2="70"
                    y2="50"
                    stroke="rgba(247,244,236,0.12)"
                    strokeWidth="1"
                  />
                  <line
                    x1="4"
                    y1={actSvgData.zeroY}
                    x2="136"
                    y2={actSvgData.zeroY}
                    stroke="rgba(247,244,236,0.12)"
                    strokeWidth="1"
                  />
                  <path
                    d={actSvgData.path}
                    fill="none"
                    stroke="#45E6A6"
                    strokeWidth="1.8"
                  />
                  {inspectedNode.layer > 0 ? (
                    <>
                      <line
                        x1={actSvgData.opX}
                        y1="2"
                        x2={actSvgData.opX}
                        y2="50"
                        stroke="rgba(255,226,158,0.28)"
                        strokeDasharray="2 2"
                        strokeWidth="1"
                      />
                      <line
                        x1="4"
                        y1={actSvgData.opY}
                        x2="136"
                        y2={actSvgData.opY}
                        stroke="rgba(255,226,158,0.28)"
                        strokeDasharray="2 2"
                        strokeWidth="1"
                      />
                      <circle cx={actSvgData.opX} cy={actSvgData.opY} r="5.5" fill="rgba(255,226,158,0.28)" />
                      <circle cx={actSvgData.opX} cy={actSvgData.opY} r="2.8" fill="#FFE29E" />
                    </>
                  ) : (
                    <line
                      x1="4"
                      y1={actSvgData.opY}
                      x2="136"
                      y2={actSvgData.opY}
                      stroke="#F4C46C"
                      strokeDasharray="2 2"
                      strokeWidth="1.2"
                    />
                  )}
                </svg>
              </div>

              {/* Live MSE Loss Convergence Sparkline (last 40 steps) */}
              <div className="rounded-md bg-[var(--bg-void)] border border-[var(--border-hairline)] p-1.5 space-y-1">
                <div className="flex items-center justify-between font-mono-data text-micro">
                  <span className="text-ink-3">MSE Loss</span>
                  <span className="text-[var(--gold-starlight)]">{mseLoss.toFixed(4)}</span>
                </div>
                <svg
                  viewBox="0 0 140 52"
                  className={`w-full ${compact ? 'h-9' : 'h-11'} block`}
                >
                  <defs>
                    <linearGradient id="neuralMseFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F4C46C" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="#F4C46C" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <line
                    x1="4"
                    y1="44"
                    x2="136"
                    y2="44"
                    stroke="rgba(247,244,236,0.1)"
                    strokeWidth="1"
                  />
                  <path d={lossSparkData.areaPath} fill="url(#neuralMseFill)" />
                  <path
                    d={lossSparkData.linePath}
                    fill="none"
                    stroke="#F4C46C"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={lossSparkData.last.x}
                    cy={lossSparkData.last.y}
                    r="4.8"
                    fill="rgba(255,226,158,0.28)"
                  />
                  <circle
                    cx={lossSparkData.last.x}
                    cy={lossSparkData.last.y}
                    r="2.4"
                    fill="#FFE29E"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Live Weight Matrix Heatmap (W¹ 8×6, W² 8×8, W³ 4×8) — hidden when compact */}
          {!compact && (
            <div className="instrument-panel p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-ink-2">
                  Weight Matrix ({activeMatrix.length}×{activeMatrix[0]?.length ?? 0})
                </span>
                <div className="flex gap-1">
                  {([0, 1, 2] as const).map((tabIdx) => {
                    const label = tabIdx === 0 ? 'W¹' : tabIdx === 1 ? 'W²' : 'W³';
                    const active = matrixLayerTab === tabIdx;
                    return (
                      <button
                        key={tabIdx}
                        type="button"
                        onClick={() => setMatrixLayerTab(tabIdx)}
                        className={`px-2 py-0.5 rounded text-micro font-mono-data border transition-colors ${
                          active
                            ? 'bg-[var(--viz-given)]/15 text-viz-given border-[var(--viz-given)]/55'
                            : 'text-ink-2 border-[var(--border-hairline)] hover:text-ink-1'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className="grid gap-[2px] p-1.5 rounded-md bg-[var(--bg-void)] border border-[var(--border-hairline)]"
                style={{
                  gridTemplateColumns: `repeat(${activeMatrix[0]?.length ?? 6}, minmax(0, 1fr))`,
                }}
              >
                {activeMatrix.map((row, rIdx) =>
                  row.map((w, cIdx) => {
                    const norm = Math.min(1, Math.abs(w) / 2.6);
                    const cellBg =
                      w >= 0
                        ? `rgba(70, 214, 232, ${(0.08 + norm * 0.86).toFixed(2)})`
                        : `rgba(255, 133, 99, ${(0.08 + norm * 0.86).toFixed(2)})`;
                    const isFocusedWeight =
                      (inspectedNode.layer === matrixLayerTab + 1 &&
                        inspectedNode.index === rIdx) ||
                      (inspectedNode.layer === matrixLayerTab &&
                        inspectedNode.index === cIdx);
                    return (
                      <div
                        key={`${rIdx}-${cIdx}`}
                        title={`W${matrixLayerTab + 1}[${rIdx + 1},${cIdx + 1}] = ${
                          w >= 0 ? '+' : '−'
                        }${Math.abs(w).toFixed(2)}`}
                        className="h-2.5 rounded-[2px] transition-colors"
                        style={{
                          backgroundColor: cellBg,
                          boxShadow: isFocusedWeight
                            ? 'inset 0 0 0 1px rgba(255, 226, 158, 0.82)'
                            : undefined,
                        }}
                      />
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Inspected Neuron Linear Algebra Breakdown */}
          <div className={`instrument-panel ${compact ? 'p-2.5 space-y-1.5' : 'p-3 space-y-2'}`}>
            <div className="flex items-center justify-between font-mono-data text-micro gap-2">
              <div className="flex items-center gap-1.5">
                <span className="uppercase tracking-[0.14em] text-ink-2">
                  Neuron L{inspectedNode.layer} · #{inspectedNode.index + 1}
                </span>
                {hoveredNode && (
                  <span className="px-1.5 py-0.2 rounded bg-[var(--viz-given)]/15 text-viz-given">
                    HOVER
                  </span>
                )}
              </div>
              <span className="text-[var(--gold-champagne)]">a = {selActivation.toFixed(3)}</span>
            </div>

            <div className="overflow-x-auto">
              <MathTex
                tex={
                  inspectedNode.layer === 0
                    ? `a^{(0)}_${inspectedNode.index + 1} = x_{\\text{${INPUT_FEATURE_NAMES[inspectedNode.index].split(' ')[0]}}} = ${selActivation.toFixed(2)}`
                    : `a^{(${inspectedNode.layer})}_${inspectedNode.index + 1} = \\sigma\\!\\left(${selZ.toFixed(2)}\\right) = ${selActivation.toFixed(3)}`
                }
                className="text-xs text-ink-1"
              />
            </div>

            {inspectedNode.layer > 0 ? (
              <div className="font-mono-data text-micro text-ink-3 leading-relaxed">
                b = {selBias.toFixed(2)} · Top |w|:{' '}
                <span className="text-ink-2">[{topIncomingFormatted.join(', ')}]</span>
              </div>
            ) : (
              <div className="font-mono-data text-micro text-ink-3">
                Geometric feature detector: {INPUT_FEATURE_NAMES[inspectedNode.index]}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Linear Algebra Matrix Formulation Strip */}
      <div className="px-4 py-2.5 border-t hairline-rule bg-[var(--bg-surface)]/95 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-ink-2">
          <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-viz-given">
            Matrix Form
          </span>
          <MathTex
            tex="\mathbf{a}^{(l)} = \sigma\!\left(\mathbf{W}^{(l)}\mathbf{a}^{(l-1)} + \mathbf{b}^{(l)}\right)"
            className="text-sm text-ink-1"
          />
        </div>
        <span className="font-mono-data text-micro text-ink-3">
          6×8 → 8×8 → 8×4 transformations · Real gradient descent backprop
        </span>
      </div>
    </div>
  );
}
