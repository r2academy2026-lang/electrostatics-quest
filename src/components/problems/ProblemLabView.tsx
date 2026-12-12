import React, { useMemo, useState } from 'react';
import { Calculator, CheckCircle2, HelpCircle, Lightbulb } from 'lucide-react';
import { CURRICULUM_MODULES } from '../../data/curriculum';
import { NUMERICAL_PROBLEMS } from '../../data/problems';
import { ModuleId, QuestProgress } from '../../types/electrostatics';
import {
  EPSILON_0,
  formatSci,
  formatWithSIPrefix,
  isWithinTolerance,
  K_COULOMB,
  parseScientificInput,
} from '../../utils/physics';

interface ProblemLabViewProps {
  progress: QuestProgress;
  onMarkProblemSolved: (problemId: string) => void;
}

type LabTab = 'challenges' | 'calculator';
type CalcMode = 'coulomb' | 'point-field' | 'flux' | 'capacitor' | 'cap-network';

export const ProblemLabView: React.FC<ProblemLabViewProps> = ({ progress, onMarkProblemSolved }) => {
  const [activeTab, setActiveTab] = useState<LabTab>('challenges');
  const [moduleFilter, setModuleFilter] = useState<ModuleId | 'all'>('all');

  // Challenge state per problem ID
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<
    Record<string, { status: 'correct' | 'incorrect' | 'invalid'; message: string }>
  >({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [showSolutions, setShowSolutions] = useState<Record<string, boolean>>({});

  // Calculator state
  const [calcMode, setCalcMode] = useState<CalcMode>('coulomb');
  const [cQ1, setCQ1] = useState('4'); // µC
  const [cQ2, setCQ2] = useState('-6'); // µC
  const [cR, setCR] = useState('0.3'); // m

  const [pfQ, setPfQ] = useState('5'); // µC
  const [pfR, setPfR] = useState('0.5'); // m

  const [flE, setFlE] = useState('450'); // N/C
  const [flA, setFlA] = useState('0.2'); // m²
  const [flTheta, setFlTheta] = useState('60'); // deg

  const [capA, setCapA] = useState('0.04'); // m²
  const [capD, setCapD] = useState('2'); // mm
  const [capK, setCapK] = useState('1'); // kappa
  const [capV, setCapV] = useState('12'); // V

  const [netC1, setNetC1] = useState('6'); // µF
  const [netC2, setNetC2] = useState('3'); // µF

  const filteredProblems = useMemo(
    () =>
      moduleFilter === 'all'
        ? NUMERICAL_PROBLEMS
        : NUMERICAL_PROBLEMS.filter((p) => p.moduleId === moduleFilter),
    [moduleFilter]
  );

  const handleCheckAnswer = (problemId: string) => {
    const prob = NUMERICAL_PROBLEMS.find((p) => p.id === problemId);
    if (!prob) return;
    const raw = inputs[problemId] ?? '';
    const parsed = parseScientificInput(raw);

    if (parsed === null) {
      setFeedback((prev) => ({
        ...prev,
        [problemId]: {
          status: 'invalid',
          message: 'Enter a valid number (examples: 45.0, -3.2, 3.00e13, or 3.0*10^13).',
        },
      }));
      return;
    }

    if (isWithinTolerance(parsed, prob.expectedValue, prob.tolerancePercent)) {
      onMarkProblemSolved(prob.id);
      setFeedback((prev) => ({
        ...prev,
        [problemId]: {
          status: 'correct',
          message: `Verified! Your answer (${formatSci(parsed, 3)} ${prob.unit}) is within ±${prob.tolerancePercent}% of ${formatSci(prob.expectedValue, 3)} ${prob.unit}.`,
        },
      }));
    } else {
      const relErr =
        prob.expectedValue !== 0
          ? Math.abs((parsed - prob.expectedValue) / prob.expectedValue) * 100
          : 100;
      setFeedback((prev) => ({
        ...prev,
        [problemId]: {
          status: 'incorrect',
          message: `Not within tolerance (${relErr.toFixed(1)}% off). Check unit prefixes (${prob.unit}) or review the hint.`,
        },
      }));
    }
  };

  const calcResult = useMemo(() => {
    if (calcMode === 'coulomb') {
      const q1 = Number(cQ1) * 1e-6;
      const q2 = Number(cQ2) * 1e-6;
      const r = Math.max(1e-6, Number(cR));
      if (![q1, q2, r].every(Number.isFinite)) return null;
      const force = (K_COULOMB * Math.abs(q1 * q2)) / (r * r);
      const energy = (K_COULOMB * q1 * q2) / r;
      const nature = q1 * q2 > 0 ? 'Repulsive' : q1 * q2 < 0 ? 'Attractive' : 'Zero';
      return {
        items: [
          { label: 'Force Magnitude |F|', value: `${formatSci(force, 4)} N` },
          { label: 'Interaction Type', value: nature },
          { label: 'Potential Energy U', value: formatWithSIPrefix(energy, 'J', 4) },
        ],
      };
    }
    if (calcMode === 'point-field') {
      const q = Number(pfQ) * 1e-6;
      const r = Math.max(1e-6, Number(pfR));
      if (![q, r].every(Number.isFinite)) return null;
      const eMag = (K_COULOMB * Math.abs(q)) / (r * r);
      const potV = (K_COULOMB * q) / r;
      return {
        items: [
          { label: 'Electric Field |E|', value: `${formatSci(eMag, 4)} N/C` },
          { label: 'Direction', value: q >= 0 ? 'Radially Outward' : 'Radially Inward' },
          { label: 'Electric Potential V', value: formatWithSIPrefix(potV, 'V', 4) },
        ],
      };
    }
    if (calcMode === 'flux') {
      const e = Number(flE);
      const a = Number(flA);
      const theta = Number(flTheta);
      if (![e, a, theta].every(Number.isFinite)) return null;
      const flux = e * a * Math.cos((theta * Math.PI) / 180);
      return {
        items: [
          { label: 'Electric Flux Φ_E', value: `${flux.toFixed(3)} N·m²/C` },
          { label: 'cos(θ)', value: Math.cos((theta * Math.PI) / 180).toFixed(4) },
        ],
      };
    }
    if (calcMode === 'capacitor') {
      const a = Number(capA);
      const d = Math.max(1e-6, Number(capD) * 1e-3);
      const k = Math.max(1, Number(capK));
      const v = Number(capV);
      if (![a, d, k, v].every(Number.isFinite)) return null;
      const c = (k * EPSILON_0 * a) / d;
      const q = c * v;
      const u = 0.5 * c * v * v;
      const eField = v / d;
      return {
        items: [
          { label: 'Capacitance C', value: formatWithSIPrefix(c, 'F', 4) },
          { label: 'Stored Charge Q', value: formatWithSIPrefix(q, 'C', 4) },
          { label: 'Stored Energy U', value: formatWithSIPrefix(u, 'J', 4) },
          { label: 'Plate Field E = V/d', value: `${formatSci(eField, 4)} V/m` },
        ],
      };
    }
    const c1 = Math.max(1e-9, Number(netC1));
    const c2 = Math.max(1e-9, Number(netC2));
    if (![c1, c2].every(Number.isFinite)) return null;
    return {
      items: [
        { label: 'Series Equivalent C_s', value: `${((c1 * c2) / (c1 + c2)).toFixed(4)} µF` },
        { label: 'Parallel Equivalent C_p', value: `${(c1 + c2).toFixed(4)} µF` },
      ],
    };
  }, [calcMode, cQ1, cQ2, cR, pfQ, pfR, flE, flA, flTheta, capA, capD, capK, capV, netC1, netC2]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-sky-700 mb-1">Quantitative Physics Practice</p>
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
            Problem Lab & Formula Solver
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Solve numerical problems with scientific notation support (e.g. <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">3.00e13</code>) or test parameters in the Physics Calculator.
          </p>
        </div>

        <div className="inline-flex p-1 bg-slate-100 rounded-lg self-start md:self-auto">
          <button
            onClick={() => setActiveTab('challenges')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'challenges' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Calculation Challenges ({progress.solvedProblemIds.length}/{NUMERICAL_PROBLEMS.length})
          </button>
          <button
            onClick={() => setActiveTab('calculator')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'calculator' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            Physics Calculator
          </button>
        </div>
      </div>

      {activeTab === 'challenges' ? (
        <div className="space-y-5">
          {/* Module Filter Bar */}
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setModuleFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                moduleFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              All Modules ({NUMERICAL_PROBLEMS.length})
            </button>
            {CURRICULUM_MODULES.map((m) => (
              <button
                key={m.id}
                onClick={() => setModuleFilter(m.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  moduleFilter === m.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                0{m.order}. {m.title}
              </button>
            ))}
          </div>

          {/* Problem Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredProblems.map((prob) => {
              const mod = CURRICULUM_MODULES.find((m) => m.id === prob.moduleId);
              const isSolved = progress.solvedProblemIds.includes(prob.id);
              const fb = feedback[prob.id];

              return (
                <article
                  key={prob.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        Module 0{mod?.order} · {prob.difficulty}
                      </span>
                      {isSolved && (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Solved
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-slate-900">{prob.title}</h3>
                    <p className="text-sm text-slate-700 leading-relaxed">{prob.prompt}</p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                      {prob.given.map((g, idx) => (
                        <span key={idx}>{g}</span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleCheckAnswer(prob.id);
                      }}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-2"
                    >
                      <div className="flex-1 flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden focus-within:ring-2 focus-within:ring-sky-500">
                        <span className="px-2.5 py-2 text-xs font-mono bg-slate-50 border-r border-slate-200 text-slate-600 whitespace-nowrap">
                          {prob.targetVariable} =
                        </span>
                        <input
                          type="text"
                          value={inputs[prob.id] ?? ''}
                          onChange={(e) =>
                            setInputs((prev) => ({ ...prev, [prob.id]: e.target.value }))
                          }
                          placeholder="e.g. 2.40 or 3.0e13"
                          className="w-full px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none"
                        />
                        <span className="px-2.5 py-2 text-xs font-mono text-slate-500 bg-slate-50 border-l border-slate-200 whitespace-nowrap">
                          {prob.unit}
                        </span>
                      </div>

                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Check Answer
                      </button>
                    </form>

                    {fb && (
                      <div
                        className={`p-3 rounded-lg text-xs border ${
                          fb.status === 'correct'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : fb.status === 'invalid'
                              ? 'bg-amber-50 border-amber-200 text-amber-900'
                              : 'bg-rose-50 border-rose-200 text-rose-900'
                        }`}
                      >
                        {fb.message}
                      </div>
                    )}

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setShowHints((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        {showHints[prob.id] ? 'Hide Hint' : 'Show Hint'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setShowSolutions((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-900"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        {showSolutions[prob.id] ? 'Hide Solution' : 'Worked Solution'}
                      </button>
                    </div>

                    {showHints[prob.id] && (
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-950">
                        {prob.hint}
                      </div>
                    )}

                    {showSolutions[prob.id] && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1 text-xs text-slate-700">
                        {prob.solutionSteps.map((step, i) => (
                          <div key={i} className="font-mono">
                            {i + 1}. {step}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        /* Interactive Physics Formula Calculator */
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
            {[
              { id: 'coulomb', label: "Coulomb's Force" },
              { id: 'point-field', label: 'Point Field & Potential' },
              { id: 'flux', label: 'Planar Electric Flux' },
              { id: 'capacitor', label: 'Parallel-Plate Capacitor' },
              { id: 'cap-network', label: 'Series / Parallel C' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setCalcMode(item.id as CalcMode)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  calcMode === item.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Input Parameters</h3>
              {calcMode === 'coulomb' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">q₁ (µC)</span>
                    <input type="number" step="any" value={cQ1} onChange={(e) => setCQ1(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">q₂ (µC)</span>
                    <input type="number" step="any" value={cQ2} onChange={(e) => setCQ2(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">Separation r (m)</span>
                    <input type="number" step="any" min="0.001" value={cR} onChange={(e) => setCR(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                </div>
              )}

              {calcMode === 'point-field' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">Source Charge q (µC)</span>
                    <input type="number" step="any" value={pfQ} onChange={(e) => setPfQ(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">Distance r (m)</span>
                    <input type="number" step="any" min="0.001" value={pfR} onChange={(e) => setPfR(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                </div>
              )}

              {calcMode === 'flux' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">Field E (N/C)</span>
                    <input type="number" step="any" value={flE} onChange={(e) => setFlE(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">Area A (m²)</span>
                    <input type="number" step="any" min="0" value={flA} onChange={(e) => setFlA(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">Angle θ to normal (°)</span>
                    <input type="number" step="any" value={flTheta} onChange={(e) => setFlTheta(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                </div>
              )}

              {calcMode === 'capacitor' && (
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">Plate Area A (m²)</span>
                    <input type="number" step="any" min="0.0001" value={capA} onChange={(e) => setCapA(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">Separation d (mm)</span>
                    <input type="number" step="any" min="0.01" value={capD} onChange={(e) => setCapD(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">Dielectric Constant κ</span>
                    <input type="number" step="any" min="1" value={capK} onChange={(e) => setCapK(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">Voltage V (V)</span>
                    <input type="number" step="any" value={capV} onChange={(e) => setCapV(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                </div>
              )}

              {calcMode === 'cap-network' && (
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">Capacitance C₁ (µF)</span>
                    <input type="number" step="any" min="0.001" value={netC1} onChange={(e) => setNetC1(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                  <label className="text-xs space-y-1">
                    <span className="text-slate-600 block">Capacitance C₂ (µF)</span>
                    <input type="number" step="any" min="0.001" value={netC2} onChange={(e) => setNetC2(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                  </label>
                </div>
              )}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Computed Results</h3>
              {calcResult ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {calcResult.items.map((item, idx) => (
                    <div key={idx} className="p-3 bg-white border border-slate-200 rounded-lg">
                      <div className="text-xs text-slate-500">{item.label}</div>
                      <div className="text-base font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-rose-700">Enter valid numeric inputs to compute results.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
