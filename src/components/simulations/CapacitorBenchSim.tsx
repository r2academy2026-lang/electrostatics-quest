import React, { useMemo, useState } from 'react';
import { RotateCcw, Power } from 'lucide-react';
import { EPSILON_0, formatWithSIPrefix } from '../../utils/physics';

interface DielectricOption {
  id: string;
  name: string;
  kappa: number;
  color: string;
}

const DIELECTRICS: DielectricOption[] = [
  { id: 'vacuum', name: 'Vacuum (κ = 1.0)', kappa: 1.0, color: '#e2e8f0' },
  { id: 'paper', name: 'Paper (κ = 3.7)', kappa: 3.7, color: '#fef3c7' },
  { id: 'glass', name: 'Pyrex Glass (κ = 4.7)', kappa: 4.7, color: '#bae6fd' },
  { id: 'ceramic', name: 'Strontium Titanate (κ = 20)', kappa: 20, color: '#ddd6fe' },
];

export const CapacitorBenchSim: React.FC = () => {
  const [batteryConnected, setBatteryConnected] = useState<boolean>(true);
  const [batteryVoltage, setBatteryVoltage] = useState<number>(12);
  const [areaCm2, setAreaCm2] = useState<number>(400);
  const [separationMm, setSeparationMm] = useState<number>(4.0);
  const [dielectricId, setDielectricId] = useState<string>('glass');
  const [insertionPct, setInsertionPct] = useState<number>(0);

  // Track trapped charge when disconnected
  const [lockedChargeC, setLockedChargeC] = useState<number | null>(null);

  const dielectric = useMemo(
    () => DIELECTRICS.find((d) => d.id === dielectricId) ?? DIELECTRICS[0],
    [dielectricId]
  );

  // Effective capacitance C = (eps0 * A / d) * ((1 - f) + f * kappa)
  const capacitanceF = useMemo(() => {
    const areaM2 = areaCm2 * 1e-4;
    const dM = separationMm * 1e-3;
    const f = insertionPct / 100;
    const cVac = (EPSILON_0 * areaM2) / dM;
    return cVac * (1 - f + f * dielectric.kappa);
  }, [areaCm2, separationMm, insertionPct, dielectric.kappa]);

  const liveMetrics = useMemo(() => {
    const vPlates = batteryConnected
      ? batteryVoltage
      : lockedChargeC !== null
        ? lockedChargeC / capacitanceF
        : batteryVoltage;
    const chargeC = batteryConnected ? capacitanceF * batteryVoltage : lockedChargeC ?? capacitanceF * batteryVoltage;
    const dM = separationMm * 1e-3;
    const fieldVm = vPlates / dM;
    const energyJ = 0.5 * chargeC * vPlates;

    return {
      capacitanceF,
      vPlates,
      chargeC,
      fieldVm,
      energyJ,
    };
  }, [batteryConnected, batteryVoltage, lockedChargeC, capacitanceF, separationMm]);

  const handleToggleBattery = () => {
    if (batteryConnected) {
      // Lock current charge onto plates when opening switch
      setLockedChargeC(capacitanceF * batteryVoltage);
      setBatteryConnected(false);
    } else {
      setLockedChargeC(null);
      setBatteryConnected(true);
    }
  };

  const handleReset = () => {
    setBatteryConnected(true);
    setLockedChargeC(null);
    setBatteryVoltage(12);
    setAreaCm2(400);
    setSeparationMm(4.0);
    setDielectricId('glass');
    setInsertionPct(0);
  };

  // Visual geometry calculations for SVG
  const plateWidth = 110 + ((areaCm2 - 100) / 900) * 140;
  const plateGap = 24 + ((separationMm - 1) / 14) * 76;
  const centerX = 320;
  const centerY = 150;
  const topY = centerY - plateGap / 2 - 12;
  const botY = centerY + plateGap / 2;
  const slabOffset = ((100 - insertionPct) / 100) * (plateWidth + 24);
  const chargeCount = Math.min(10, Math.max(1, Math.round((liveMetrics.chargeC * 1e9) / 0.6)));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Circuit & Plate Bench Stage */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Parallel-Plate Capacitor & Dielectric Bench</h3>
            <p className="text-xs text-slate-500">
              {batteryConnected
                ? 'Switch CLOSED: Battery holds plate voltage V constant.'
                : 'Switch OPEN (Isolated): Charge Q is trapped on the plates.'}
            </p>
          </div>
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded ${
              batteryConnected ? 'bg-sky-50 text-sky-800' : 'bg-amber-50 text-amber-800'
            }`}
          >
            {batteryConnected ? 'V Locked' : 'Q Locked'}
          </span>
        </div>

        <div className="my-3 bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
          <svg viewBox="0 0 560 300" className="w-full h-auto block select-none">
            {/* Circuit Wires */}
            <path
              d={`M 90 120 L 90 52 L ${centerX} 52 L ${centerX} ${topY}`}
              fill="none"
              stroke="#334155"
              strokeWidth="2.5"
            />
            <path
              d={`M 90 180 L 90 250 L ${centerX} 250 L ${centerX} ${botY + 12}`}
              fill="none"
              stroke="#334155"
              strokeWidth="2.5"
            />

            {/* Battery Symbol on Left */}
            <line x1="68" y1="138" x2="112" y2="138" stroke="#dc2626" strokeWidth="3.5" />
            <line x1="78" y1="150" x2="102" y2="150" stroke="#0f172a" strokeWidth="3.5" />
            <line x1="68" y1="162" x2="112" y2="162" stroke="#dc2626" strokeWidth="3.5" />
            <line x1="78" y1="174" x2="102" y2="174" stroke="#0f172a" strokeWidth="3.5" />
            <text x="54" y="158" textAnchor="end" fontSize="12" fontWeight="700" fill="#0f172a" className="font-mono">
              {batteryVoltage} V
            </text>

            {/* Switch on Top Wire */}
            <rect x="135" y="42" width="46" height="20" fill="#f8fafc" />
            <circle cx="138" cy="52" r="4" fill="#0f172a" />
            <circle cx="178" cy="52" r="4" fill="#0f172a" />
            {batteryConnected ? (
              <line x1="138" y1="52" x2="178" y2="52" stroke="#059669" strokeWidth="3" />
            ) : (
              <line x1="138" y1="52" x2="172" y2="30" stroke="#d97706" strokeWidth="3" />
            )}
            <text x="158" y="24" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
              {batteryConnected ? 'Switch Closed' : 'Switch Open'}
            </text>

            {/* Electric Field Arrows inside Gap */}
            {Array.from({ length: 6 }).map((_, i) => {
              const fx = centerX - plateWidth / 2 + 18 + (i / 5) * (plateWidth - 36);
              return (
                <line
                  key={i}
                  x1={fx}
                  y1={topY + 15}
                  x2={fx}
                  y2={botY - 4}
                  stroke="#0284c7"
                  strokeWidth="1.4"
                  opacity={Math.min(0.85, Math.max(0.15, liveMetrics.fieldVm / 8000))}
                />
              );
            })}

            {/* Dielectric Slab */}
            {dielectric.kappa > 1 && insertionPct > 0 && (
              <g>
                <rect
                  x={centerX - plateWidth / 2 + slabOffset}
                  y={topY + 13}
                  width={plateWidth}
                  height={Math.max(4, plateGap - 2)}
                  rx="3"
                  fill={dielectric.color}
                  stroke="#64748b"
                  strokeWidth="1.5"
                  opacity="0.88"
                />
                <text
                  x={centerX + slabOffset}
                  y={centerY + 4}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="#1e293b"
                >
                  κ = {dielectric.kappa}
                </text>
              </g>
            )}

            {/* Top Positive Plate */}
            <rect
              x={centerX - plateWidth / 2}
              y={topY}
              width={plateWidth}
              height="12"
              rx="2"
              fill="#dc2626"
            />
            {/* Bottom Negative Plate */}
            <rect
              x={centerX - plateWidth / 2}
              y={botY}
              width={plateWidth}
              height="12"
              rx="2"
              fill="#2563eb"
            />

            {/* Charge Signs on Plates */}
            {Array.from({ length: chargeCount }).map((_, i) => {
              const cx = centerX - plateWidth / 2 + 12 + ((i + 0.5) / chargeCount) * (plateWidth - 24);
              return (
                <g key={i}>
                  <text x={cx} y={topY + 9} textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
                    +
                  </text>
                  <text x={cx} y={botY + 9} textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
                    −
                  </text>
                </g>
              );
            })}

            {/* Dimension Readouts */}
            <text x={centerX + plateWidth / 2 + 14} y={centerY + 4} fontSize="11" fill="#475569" className="font-mono">
              d = {separationMm.toFixed(1)} mm
            </text>
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            Formula: <span className="math-formula font-semibold text-slate-900">C = κ ε₀ A / d</span>
          </span>
          <span className="font-mono tabular-nums">
            Effective C = {formatWithSIPrefix(liveMetrics.capacitanceF, 'F', 3)}
          </span>
        </div>
      </div>

      {/* Controls & Telemetry */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900">Circuit & Geometry Controls</h4>
            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleBattery}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  batteryConnected
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-amber-600 text-white hover:bg-amber-700'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {batteryConnected ? 'Disconnect Battery' : 'Reconnect Battery'}
              </button>
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="cap-v" className="font-medium text-slate-700">
                Battery Voltage V₀
              </label>
              <span className="font-mono font-semibold tabular-nums">{batteryVoltage} V</span>
            </div>
            <input
              id="cap-v"
              type="range"
              min={1}
              max={24}
              step={1}
              disabled={!batteryConnected}
              value={batteryVoltage}
              onChange={(e) => setBatteryVoltage(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer disabled:opacity-50"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="cap-area" className="font-medium text-slate-700">
                Plate Area A
              </label>
              <span className="font-mono font-semibold tabular-nums">{areaCm2} cm²</span>
            </div>
            <input
              id="cap-area"
              type="range"
              min={100}
              max={1000}
              step={25}
              value={areaCm2}
              onChange={(e) => setAreaCm2(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="cap-sep" className="font-medium text-slate-700">
                Plate Separation d
              </label>
              <span className="font-mono font-semibold tabular-nums">{separationMm.toFixed(1)} mm</span>
            </div>
            <input
              id="cap-sep"
              type="range"
              min={1}
              max={15}
              step={0.5}
              value={separationMm}
              onChange={(e) => setSeparationMm(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div>
            <label htmlFor="cap-diel" className="block text-xs font-medium text-slate-700 mb-1">
              Dielectric Slab Material
            </label>
            <select
              id="cap-diel"
              value={dielectricId}
              onChange={(e) => setDielectricId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {DIELECTRICS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="cap-ins" className="font-medium text-slate-700">
                Dielectric Insertion
              </label>
              <span className="font-mono font-semibold tabular-nums">{insertionPct}%</span>
            </div>
            <input
              id="cap-ins"
              type="range"
              min={0}
              max={100}
              step={5}
              value={insertionPct}
              onChange={(e) => setInsertionPct(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>
        </div>

        {/* Live Telemetry */}
        <div className="border-t border-slate-200 pt-3.5 grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-slate-500">Capacitance C</div>
            <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
              {formatWithSIPrefix(liveMetrics.capacitanceF, 'F', 3)}
            </div>
          </div>
          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-slate-500">Plate Voltage V</div>
            <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
              {liveMetrics.vPlates.toFixed(2)} V
            </div>
          </div>
          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-slate-500">Stored Charge Q</div>
            <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
              {formatWithSIPrefix(liveMetrics.chargeC, 'C', 3)}
            </div>
          </div>
          <div className="p-2.5 bg-sky-50 border border-sky-200 rounded-lg">
            <div className="text-sky-800">Stored Energy U</div>
            <div className="text-sm font-mono font-semibold tabular-nums text-sky-950 mt-0.5">
              {formatWithSIPrefix(liveMetrics.energyJ, 'J', 3)}
            </div>
          </div>
          <div className="col-span-2 p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
            <span className="text-slate-500">Uniform Plate Electric Field (E = V / d)</span>
            <span className="text-sm font-mono font-semibold tabular-nums text-slate-900">
              {formatWithSIPrefix(liveMetrics.fieldVm, 'V/m', 3)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
