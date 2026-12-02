import { ALG1_VISUALS } from './miniVisualAlg1';
import { ALG2_VISUALS } from './miniVisualAlg2';
import { GEOM_VISUALS } from './miniVisualGeom';
import { EquationVisualKind, mapPt, plotPath } from './miniVisualKit';
import { PRECALC_VISUALS } from './miniVisualPrecalc';
import { MiniVisualSpec } from './miniVisualTypes';

export const MINI_VISUAL_CONFIGS: Record<EquationVisualKind, MiniVisualSpec> = {
  ...ALG1_VISUALS,
  ...GEOM_VISUALS,
  ...ALG2_VISUALS,
  ...PRECALC_VISUALS,
};

export const FALLBACK_VISUAL_SPEC: MiniVisualSpec = (() => {
  const [px, py] = mapPt(1, 1, -2, 3, -1, 4);
  return {
    badge: 'y = x² ⇒ (1, 1)',
    tag: 'Visual Model',
    ariaLabel: 'Reference parabola diagram',
    axes: { xMin: -2, xMax: 3, yMin: -1, yMax: 4, xLabel: 'x', yLabel: 'y' },
    curves: [{ d: plotPath((x) => x * x, -2, 3, -1, 4), tone: 'focus', width: 4 }],
    dots: [{ x: px, y: py, tone: 'ok', r: 7 }],
  };
})();
