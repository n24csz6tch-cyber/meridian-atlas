import { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, ExternalLink, Layers, Network, Orbit, Sparkles } from 'lucide-react';
import { AtlasShell } from '../components/AtlasShell';
import { LessonNavHeader } from '../components/LessonNavHeader';
import { MathTex } from '../components/MathTex';
import { VERIFIED_STANDARDS } from '../data/standards';
import { AlgebraicPipelineEngine } from '../visuals/drive/AlgebraicPipelineEngine';
import { ConfidenceRibbonField } from '../visuals/drive/ConfidenceRibbonField';
import { EquationMiniVisual } from '../visuals/equations/EquationMiniVisual';
import { GoldenHarmonicSpine } from '../visuals/harmony/GoldenHarmonicSpine';
import { NeuralMathEngine } from '../visuals/neural/NeuralMathEngine';
import { MathVortexCanvas } from '../visuals/vortex/MathVortexCanvas';

const LazyTensorRiemann3D = lazy(() => import('../visuals/drive/TensorRiemann3D'));
const LazyMatrixTransform3D = lazy(() => import('../visuals/cinema3d/MatrixTransform3D'));
const LazyVectorFlowField3D = lazy(() => import('../visuals/cinema3d/VectorFlowField3D'));

type DriveLabTab = 'matrix-3d' | 'vector-flow' | 'pipeline' | 'confidence' | 'tensor';

const DRIVE_TABS: {
  id: DriveLabTab;
  label: string;
  accent: string;
  badge: string;
  summary: string;
  formulaTex: string;
}[] = [
  {
    id: 'matrix-3d',
    label: '3D Matrix Space Warp',
    accent: '#FFE29E',
    badge: 'Three.js WebGL · Linear Basis Vectors & det(A) Volume',
    summary:
      'Watch a 3×3 matrix bend all of 3D space at once: track where unit basis vectors (î, ĵ, k̂) land and see how det(A) measures signed 3D volume scaling.',
    formulaTex: 'T(\\mathbf{v}) = A\\mathbf{v},\\quad \\det(A) = \\text{Signed Volume Scale}',
  },
  {
    id: 'vector-flow',
    label: '3D Vector Flow Field',
    accent: '#46D6E8',
    badge: 'Three.js WebGL · Curl Vortex, Magnetic Dipole & Gravity Sink',
    summary:
      'Follow 1,800 glowing streamlines across continuous 3D vector fields—linking matrix Jacobians and curl directly to physical flow dynamics.',
    formulaTex: '\\mathbf{F}(x,y,z) = \\langle F_x, F_y, F_z \\rangle,\\quad \\mathbf{r}_{n+1} = \\mathbf{r}_n + \\mathbf{F}(\\mathbf{r}_n)\\,\\Delta t',
  },
  {
    id: 'pipeline',
    label: 'Algebraic Dataflow & Oscilloscope',
    accent: '#F4C46C',
    badge: 'Signal Flow · Linear Scale -> Nonlinear Warp',
    summary:
      'Watch input x flow through ax + b and quadratic curvature into live composite waveforms—the exact computational anatomy of a neural neuron.',
    formulaTex: 'x \\xrightarrow{ax+b} u \\xrightarrow{u^2} f(x) = (ax+b)^2',
  },
  {
    id: 'confidence',
    label: 'Confidence Ribbon & Residuals',
    accent: '#45E6A6',
    badge: 'Statistical Uncertainty · 68-95-99.7% Envelopes',
    summary:
      'Explore Gaussian noise around nonlinear regression trends, inspect 1σ/2σ/3σ probability ribbons, and track live R² error convergence.',
    formulaTex: 'y = \\hat{y}(x) \\pm k\\sigma, \\quad R^2 = 1 - \\tfrac{\\sum e_i^2}{\\sum (y_i-\\bar{y})^2}',
  },
  {
    id: 'tensor',
    label: '3D Tensor & Riemann Manifold',
    accent: '#FF8563',
    badge: 'Three.js WebGL · Voxel Stacks & Integral Volume',
    summary:
      'Inspect stacked 3D Riemann prisms and tensor matrix planes approximating curved multivariable surfaces from 2×2 up to 10×10 resolution.',
    formulaTex: 'V_N = \\sum_{i,j=1}^N f(x_i,y_j)\\,\\Delta x\\,\\Delta y \\longrightarrow \\iint_D f\\,dA',
  },
];

const MATRIX_STANDARDS = ['MA.912.NSO.4.1', 'MA.912.NSO.4.2'];

export function NeuralMathPage() {
  const [driveTab, setDriveTab] = useState<DriveLabTab>('matrix-3d');
  const activeDriveMeta = DRIVE_TABS.find((t) => t.id === driveTab) ?? DRIVE_TABS[0];

  return (
    <AtlasShell activeCourse="algebra-2">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12 min-w-0">
        <LessonNavHeader courseId="algebra-2" activeNodeId="a2-matrices" code="A2-06" />

        {/* Flagship AUREA Golden Observatory Hero */}
        <header
          className="relative rounded-2xl p-6 sm:p-8 bg-[#0B0C12]/90 backdrop-blur-md border overflow-hidden space-y-4"
          style={{
            borderColor: 'rgba(244, 196, 108, 0.17)',
            boxShadow: 'inset 0 1px 0 rgba(255, 232, 178, 0.14), 0 24px 60px -28px rgba(0,0,0,0.95)',
          }}
        >
          <div
            className="absolute top-0 left-0 right-0 h-[1.5px] opacity-85"
            style={{
              background:
                'linear-gradient(90deg, transparent 5%, #F4C46C 35%, #FFE29E 50%, #46D6E8 75%, transparent 95%)',
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#F4C46C]/45 bg-[#F4C46C]/12 text-micro font-mono-data text-[var(--gold-starlight)]">
              <Network className="w-3.5 h-3.5 text-[var(--gold-champagne)]" />
              AUREA Observatory · Harmonic Spine, Neural Matrices &amp; Field Dynamics
            </div>
            <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-[#B88938]">
              A2-06 · Flagship Synthesis Lab
            </span>
          </div>

          <h1 className="font-serif-editorial text-3xl sm:text-5xl text-ink-1 leading-tight max-w-4xl">
            How High School Math Powers{' '}
            <em className="italic text-[var(--gold-champagne)]">Neural Networks</em> &amp;{' '}
            <em className="italic text-[var(--gold-starlight)]">Harmonic Fields</em>
          </h1>

          <p className="text-sm sm:text-base text-ink-2 leading-relaxed max-w-3xl">
            Trace 24 mathematical foundations converging through the Golden Harmonic Spine, train a
            real backpropagation neural network on a 5×5 matrix pad, and explore continuous curl
            vortices, strange attractors, and Fourier phasor synthesis inside one live observatory.
          </p>
        </header>

        {/* SECTION 1: GOLDEN HARMONIC SPINE OBSERVATORY */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[rgba(244,196,108,0.17)] pb-3">
            <div>
              <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-[var(--gold-champagne)]">
                Observatory Instrument 01 · Harmonic Coupling Spine
              </span>
              <h2 className="font-serif-editorial text-2xl sm:text-3xl text-ink-1">
                The Golden Harmonic Spine — 24 Foundations to Frontier Synthesis
              </h2>
            </div>
            <span className="font-mono-data text-micro text-ink-2">
              Hover or click any filament node to trace live coupling
            </span>
          </div>

          <GoldenHarmonicSpine />
        </section>

        {/* SECTION 2: NEURAL MATRIX & BACKPROPAGATION LAB */}
        <section id="layer-1" className="space-y-6 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[rgba(244,196,108,0.17)] pb-3">
            <div>
              <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-viz-ok">
                Observatory Instrument 02 · Matrix Layer Engine
              </span>
              <h2 className="font-serif-editorial text-2xl sm:text-3xl text-ink-1">
                Interactive [6 → 8 → 8 → 4] Neural Matrix &amp; Backprop Lab
              </h2>
            </div>
            <span className="font-mono-data text-micro text-[var(--gold-starlight)]">
              Every synapse is a real weight matrix entry
            </span>
          </div>

          <div
            className="rounded-2xl p-1 bg-[#0B0C12]/80 border"
            style={{ borderColor: 'rgba(244, 196, 108, 0.17)' }}
          >
            <NeuralMathEngine />
          </div>

          <div id="layer-2" className="grid grid-cols-1 md:grid-cols-3 gap-5 scroll-mt-24">
            <div
              className="rounded-2xl p-5 space-y-3 bg-[#0B0C12]/90 border"
              style={{ borderColor: 'rgba(244, 196, 108, 0.17)' }}
            >
              <span className="font-mono-data text-micro uppercase tracking-wider text-viz-given">
                01 · Forward Matrix Composition
              </span>
              <h3 className="font-serif-editorial text-xl text-ink-1">
                Weighted Space Warping
              </h3>
              <EquationMiniVisual kind="neural-layer" accent="#46D6E8" caption="Layered Synapses" />
              <div className="rounded-lg bg-[var(--bg-panel)] border border-[rgba(244,196,108,0.14)] px-2.5 py-2 overflow-x-auto">
                <MathTex
                  tex="\mathbf{a}^{(l)} = \sigma\!\left(\mathbf{W}^{(l)}\mathbf{a}^{(l-1)} + \mathbf{b}^{(l)}\right)"
                  displayMode
                  className="text-ink-1"
                />
              </div>
              <p className="text-xs text-ink-2 leading-relaxed">
                Cyan edges carry positive weights amplifying a pattern; coral edges carry negative
                weights inhibiting competing classes.
              </p>
            </div>

            <div
              className="rounded-2xl p-5 space-y-3 bg-[#0B0C12]/90 border"
              style={{ borderColor: 'rgba(244, 196, 108, 0.17)' }}
            >
              <span className="font-mono-data text-micro uppercase tracking-wider text-viz-ok">
                02 · Nonlinear Activation Thresholds
              </span>
              <h3 className="font-serif-editorial text-xl text-ink-1">
                Breaking Pure Linearity
              </h3>
              <EquationMiniVisual kind="activation-relu" accent="#45E6A6" caption="Nonlinear Bend" />
              <div className="rounded-lg bg-[var(--bg-panel)] border border-[rgba(244,196,108,0.14)] px-2.5 py-2 overflow-x-auto">
                <MathTex
                  tex="\sigma(z) = \dfrac{1}{1 + e^{-z}}, \qquad \tanh(z) = \dfrac{e^z - e^{-z}}{e^z + e^{-z}}"
                  displayMode
                  className="text-ink-1"
                />
              </div>
              <p className="text-xs text-ink-2 leading-relaxed">
                Without <code className="text-viz-ok">σ(z)</code>, stacking layers collapses
                into a single linear matrix. Nonlinear curves bend decision boundaries around
                complex shapes.
              </p>
            </div>

            <div
              className="rounded-2xl p-5 space-y-3 bg-[#0B0C12]/90 border"
              style={{ borderColor: 'rgba(244, 196, 108, 0.17)' }}
            >
              <span className="font-mono-data text-micro uppercase tracking-wider text-[var(--gold-champagne)]">
                03 · Backpropagation Gradient Descent
              </span>
              <h3 className="font-serif-editorial text-xl text-ink-1">
                Chain-Rule Error Flow
              </h3>
              <EquationMiniVisual kind="secant-to-tangent" accent="#F4C46C" caption="Slope Descent" />
              <div className="rounded-lg bg-[var(--bg-panel)] border border-[rgba(244,196,108,0.14)] px-2.5 py-2 overflow-x-auto">
                <MathTex
                  tex="\Delta W^{(l)}_{ji} = -\eta\,\delta^{(l)}_j\,a^{(l-1)}_i"
                  displayMode
                  className="text-ink-1"
                />
              </div>
              <p className="text-xs text-ink-2 leading-relaxed">
                Click <strong className="text-[var(--gold-starlight)]">Train 25 Epochs</strong> to watch gradient
                descent nudge weights across all three transformations until classification locks
                on target.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 3: CONTINUOUS DYNAMICAL SYSTEMS & PARTICLE VORTEX */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[rgba(244,196,108,0.17)] pb-3">
            <div>
              <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-[var(--gold-starlight)]">
                Observatory Instrument 03 · Continuous Dynamical Systems
              </span>
              <h2 className="font-serif-editorial text-2xl sm:text-3xl text-ink-1">
                Vortex Streams, Strange Attractors &amp; Fourier Epicycles
              </h2>
            </div>
            <Orbit className="w-5 h-5 text-[var(--gold-champagne)]" />
          </div>

          <MathVortexCanvas />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              className="rounded-xl p-4 space-y-2 bg-[#11131C]/90 border"
              style={{ borderColor: 'rgba(244, 196, 108, 0.17)' }}
            >
              <span className="font-mono-data text-micro uppercase tracking-wider text-[var(--gold-champagne)]">
                Curl &amp; Divergence
              </span>
              <MathTex
                tex="\nabla \times \mathbf{F} = \left(\frac{\partial F_y}{\partial x} - \frac{\partial F_x}{\partial y}\right)\hat{\mathbf{k}} = 2\omega\,\hat{\mathbf{k}}"
                displayMode
                className="text-xs text-ink-1"
              />
              <p className="text-xs text-ink-2">
                Curl <code className="text-[var(--gold-starlight)]">Ω</code> governs microscopic spin rate;
                eigenvalue real part <code className="text-viz-error">λ</code> switches sinks to
                unstable outward sources.
              </p>
            </div>

            <div
              className="rounded-xl p-4 space-y-2 bg-[#11131C]/90 border"
              style={{ borderColor: 'rgba(244, 196, 108, 0.17)' }}
            >
              <span className="font-mono-data text-micro uppercase tracking-wider text-[var(--gold-starlight)]">
                Lorenz Chaos Divergences
              </span>
              <MathTex
                tex="\|\mathbf{r}_1(t) - \mathbf{r}_2(t)\| \approx \delta_0\,e^{\lambda_L t}"
                displayMode
                className="text-xs text-ink-1"
              />
              <p className="text-xs text-ink-2">
                Two orbits differing by just 0.002 stay bounded inside the double lobe yet separate
                exponentially onto opposite butterfly wings.
              </p>
            </div>

            <div
              className="rounded-xl p-4 space-y-2 bg-[#11131C]/90 border"
              style={{ borderColor: 'rgba(244, 196, 108, 0.17)' }}
            >
              <span className="font-mono-data text-micro uppercase tracking-wider text-viz-ok">
                Complex Fourier Series
              </span>
              <MathTex
                tex="c_n = \frac{1}{2\pi}\int_0^{2\pi} z(t)\,e^{-int}\,dt"
                displayMode
                className="text-xs text-ink-1"
              />
              <p className="text-xs text-ink-2">
                Every closed plane shape decomposes into orthogonal circular phasors rotating at
                integer multiples of fundamental frequency.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 4: LINEAR SPACE WARPS, 3D VECTOR FIELDS & DRIVE ENGINES */}
        <section className="space-y-5 min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[rgba(244,196,108,0.17)] pb-3">
            <div className="min-w-0 space-y-1">
              <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-[var(--gold-champagne)] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Observatory Instrument 04 · 5-Tab Linear Algebra, Flow &amp; Dataflow Studio
              </span>
              <h2 className="font-serif-editorial text-2xl sm:text-3xl text-ink-1">
                3D Matrix Space Warps, Vector Flow Fields &amp; Tensor Manifolds
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Observatory interactive mathematical engines"
              className="flex flex-wrap items-center gap-1.5"
            >
              {DRIVE_TABS.map((tab) => {
                const active = driveTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setDriveTab(tab.id)}
                    className={`px-3 py-1.5 rounded-full text-micro font-mono-data border transition-all ${
                      active
                        ? 'text-[var(--bg-void)] font-semibold'
                        : 'bg-[var(--bg-surface)] text-ink-2 border-[rgba(244,196,108,0.18)] hover:text-ink-1'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: tab.accent,
                            borderColor: tab.accent,
                            boxShadow: `0 0 18px -4px ${tab.accent}`,
                          }
                        : undefined
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="aurea-glass-card p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 min-w-0"
            style={{ borderLeft: `3px solid ${activeDriveMeta.accent}` }}
          >
            <div className="space-y-1 min-w-0">
              <span
                className="font-mono-data text-micro uppercase tracking-[0.14em] block"
                style={{ color: activeDriveMeta.accent }}
              >
                {activeDriveMeta.badge}
              </span>
              <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
                {activeDriveMeta.summary}
              </p>
            </div>
            <div className="rounded-xl bg-[#060609]/90 border border-[#F4C46C]/20 px-3 py-2 overflow-x-auto max-w-full shrink-0">
              <MathTex tex={activeDriveMeta.formulaTex} className="text-xs text-[var(--gold-starlight)]" />
            </div>
          </div>

          <div className="min-w-0">
            {driveTab === 'matrix-3d' && (
              <Suspense
                fallback={
                  <div className="instrument-frame h-[430px] flex items-center justify-center font-mono-data text-xs text-[#A8B2C6]">
                    Initializing 3D Matrix Space Warp…
                  </div>
                }
              >
                <LazyMatrixTransform3D />
              </Suspense>
            )}
            {driveTab === 'vector-flow' && (
              <Suspense
                fallback={
                  <div className="instrument-frame h-[430px] flex items-center justify-center font-mono-data text-xs text-[#A8B2C6]">
                    Initializing 3D Vector Flow Field…
                  </div>
                }
              >
                <LazyVectorFlowField3D />
              </Suspense>
            )}
            {driveTab === 'pipeline' && <AlgebraicPipelineEngine />}
            {driveTab === 'confidence' && <ConfidenceRibbonField />}
            {driveTab === 'tensor' && (
              <Suspense
                fallback={
                  <div className="instrument-frame h-[430px] flex items-center justify-center font-mono-data text-xs text-[#A8B2C6]">
                    Initializing 3D Tensor &amp; Riemann Manifold…
                  </div>
                }
              >
                <LazyTensorRiemann3D />
              </Suspense>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
            <div className="aurea-glass-card aurea-sheen-card p-4 space-y-2 min-w-0">
              <span className="font-mono-data text-micro uppercase tracking-wider text-[var(--gold-starlight)]">
                A · Matrix Basis Columns &amp; Determinant Volume
              </span>
              <div className="overflow-x-auto max-w-full">
                <MathTex
                  tex="A = \begin{bmatrix} | & | & | \\ T(\hat{\mathbf{i}}) & T(\hat{\mathbf{j}}) & T(\hat{\mathbf{k}}) \\ | & | & | \end{bmatrix}, \quad V' = |\det(A)| \cdot V"
                  displayMode
                  className="text-xs text-ink-1"
                />
              </div>
              <p className="text-xs text-ink-2 leading-relaxed">
                Every column of <code className="text-[var(--gold-starlight)]">A</code> tells you where one unit
                axis arrow lands in 3D space. When <code className="text-viz-error">det(A) &lt; 0</code>,
                space flips inside-out like a mirror.
              </p>
            </div>

            <div className="aurea-glass-card aurea-sheen-card p-4 space-y-2 min-w-0">
              <span className="font-mono-data text-micro uppercase tracking-wider text-viz-given">
                B · 3D Vector Fields, Curl &amp; Streamline Integration
              </span>
              <div className="overflow-x-auto max-w-full">
                <MathTex
                  tex="\mathbf{v}(\mathbf{r}) = \mathbf{F}(x,y,z), \quad \mathbf{r}_{n+1} = \mathbf{r}_n + \mathbf{F}\!\left(\mathbf{r}_n + \tfrac{\Delta t}{2}\mathbf{F}(\mathbf{r}_n)\right)\Delta t"
                  displayMode
                  className="text-xs text-ink-1"
                />
              </div>
              <p className="text-xs text-ink-2 leading-relaxed">
                Neural gradient flows and fluid vortices obey the same 3D vector calculus: follow
                local velocity arrows step by step via Runge–Kutta streamlines to trace whole orbits.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0">
            <div className="aurea-glass-card aurea-sheen-card p-4 space-y-2 min-w-0">
              <span className="font-mono-data text-micro uppercase tracking-wider text-[var(--gold-champagne)]">
                01 · Layered Algebraic Neurons
              </span>
              <div className="overflow-x-auto max-w-full">
                <MathTex
                  tex="f(x) = (ax + b)^2 \;\Longleftrightarrow\; \text{Linear} \to \text{Nonlinear}"
                  displayMode
                  className="text-xs text-ink-1"
                />
              </div>
              <p className="text-xs text-ink-2 leading-relaxed">
                Just like a single neuron, the pipeline scales input <code className="text-viz-given">ax + b</code> first and bends it with a nonlinear curve second.
              </p>
            </div>

            <div className="aurea-glass-card aurea-sheen-card p-4 space-y-2 min-w-0">
              <span className="font-mono-data text-micro uppercase tracking-wider text-viz-ok">
                02 · Empirical Confidence &amp; MSE Loss
              </span>
              <div className="overflow-x-auto max-w-full">
                <MathTex
                  tex="\text{MSE} = \frac{1}{N}\sum_{i=1}^{N}(y_i - \hat{y}_i)^2, \quad \pm 2\sigma \approx 95\%"
                  displayMode
                  className="text-xs text-ink-1"
                />
              </div>
              <p className="text-xs text-ink-2 leading-relaxed">
                Training minimizes squared residuals while the <code className="text-viz-ok">1σ / 2σ / 3σ</code> ribbons visualize natural prediction spread.
              </p>
            </div>

            <div className="aurea-glass-card aurea-sheen-card p-4 space-y-2 min-w-0">
              <span className="font-mono-data text-micro uppercase tracking-wider text-viz-given">
                03 · Tensor Grids &amp; Volume Integrals
              </span>
              <div className="overflow-x-auto max-w-full">
                <MathTex
                  tex="V_N = \sum_{i,j=1}^N f(x_i,y_j)\,\Delta A \to \iint_D f\,dA"
                  displayMode
                  className="text-xs text-ink-1"
                />
              </div>
              <p className="text-xs text-ink-2 leading-relaxed">
                Discrete 3D tensor prisms approximate continuous curved manifolds—bridging matrix grids directly to multivariable calculus.
              </p>
            </div>
          </div>
        </section>

        {/* Verified Standards Alignment & Next Observatory Destinations */}
        <section
          className="rounded-2xl p-5 sm:p-6 space-y-4 bg-[#0B0C12]/90 border min-w-0"
          style={{ borderColor: 'rgba(244, 196, 108, 0.17)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono-data text-micro uppercase tracking-[0.14em] text-[var(--course-algebra-2)]">
              Layer 7 · Verified Florida B.E.S.T. Matrix Alignment
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/frontier"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono-data bg-[#11131C] border border-[rgba(244,196,108,0.28)] text-[#FFE29E] hover:border-[#F4C46C]"
              >
                <Orbit className="w-3.5 h-3.5 text-[#F4C46C]" />
                String Theory 3D
              </Link>
              <Link
                to="/map"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono-data bg-[#11131C] border border-[rgba(244,196,108,0.22)] text-[#FFE29E] hover:border-[#F4C46C]"
              >
                <Compass className="w-3.5 h-3.5 text-[#F4C46C]" />
                36-Symbol Constellation
              </Link>
              <Link
                to="/instruments"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono-data bg-[#F4C46C] text-[#060609] font-semibold hover:brightness-110"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Explore All 33 Labs
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {MATRIX_STANDARDS.map((code) => {
              const s = VERIFIED_STANDARDS[code];
              return (
                <div
                  key={code}
                  className="rounded-xl p-4 space-y-1.5 bg-[#11131C]/90 border"
                  style={{ borderColor: 'rgba(244, 196, 108, 0.15)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-data text-xs text-[#45E6A6]">{s.code}</span>
                    <a
                      href={s.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-mono-data text-[#A8B2C6] hover:text-[#FFE29E]"
                    >
                      {s.sourceLabel} <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs text-[#F7F4EC] leading-relaxed">{s.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AtlasShell>
  );
}
