import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { EPSILON_0, formatSci, K_COULOMB } from '../../utils/physics';

type GaussTab = 'planar' | 'sphere';
type SphereType = 'shell' | 'solid';

export const GaussFluxSim: React.FC = () => {
  const [activeTab, setActiveTab] = useState<GaussTab>('planar');

  // Tab A: Planar Flux
  const [fieldE, setFieldE] = useState<number>(500);
  const [areaM2, setAreaM2] = useState<number>(0.8);
  const [thetaDeg, setThetaDeg] = useState<number>(35);

  // Tab B: Closed Gaussian Sphere
  const [sphereType, setSphereType] = useState<SphereType>('solid');
  const [totalChargeMicroC, setTotalChargeMicroC] = useState<number>(6);
  const [sphereRadiusM, setSphereRadiusM] = useState<number>(0.6);
  const [gaussRadiusM, setGaussRadiusM] = useState<number>(0.45);

  const planarFlux = useMemo(() => {
    const rad = (thetaDeg * Math.PI) / 180;
    return fieldE * areaM2 * Math.cos(rad);
  }, [fieldE, areaM2, thetaDeg]);

  const sphereMetrics = useMemo(() => {
    const qTotalC = totalChargeMicroC * 1e-6;
    let qEncC = 0;
    if (sphereType === 'shell') {
      qEncC = gaussRadiusM >= sphereRadiusM ? qTotalC : 0;
    } else {
      if (gaussRadiusM >= sphereRadiusM) {
        qEncC = qTotalC;
      } else {
        const ratio = gaussRadiusM / sphereRadiusM;
        qEncC = qTotalC * ratio * ratio * ratio;
      }
    }
    const flux = qEncC / EPSILON_0;
    const eMag = (K_COULOMB * Math.abs(qEncC)) / (gaussRadiusM * gaussRadiusM);
    const eSurface = (K_COULOMB * Math.abs(qTotalC)) / (sphereRadiusM * sphereRadiusM);
    return {
      qEncMicroC: qEncC * 1e6,
      flux,
      eMag,
      eSurface,
    };
  }, [sphereType, totalChargeMicroC, sphereRadiusM, gaussRadiusM]);

  // Precompute E(r) curve points for SVG graph (r from 0.05 to 1.40)
  const curvePath = useMemo(() => {
    const maxR = 1.4;
    const qTotalC = Math.abs(totalChargeMicroC) * 1e-6;
    const peakE = Math.max(1e3, (K_COULOMB * qTotalC) / (sphereRadiusM * sphereRadiusM));
    const pts: string[] = [];

    for (let i = 0; i <= 70; i++) {
      const r = 0.02 + (i / 70) * (maxR - 0.02);
      let eVal = 0;
      if (sphereType === 'shell') {
        eVal = r >= sphereRadiusM ? (K_COULOMB * qTotalC) / (r * r) : 0;
      } else {
        eVal =
          r >= sphereRadiusM
            ? (K_COULOMB * qTotalC) / (r * r)
            : ((K_COULOMB * qTotalC) / Math.pow(sphereRadiusM, 3)) * r;
      }
      const x = 42 + (r / maxR) * 240;
      const y = 135 - Math.min(1, eVal / (peakE * 1.1)) * 105;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return { d: pts.join(' '), peakE };
  }, [sphereType, totalChargeMicroC, sphereRadiusM]);

  const currentDotCoords = useMemo(() => {
    const maxR = 1.4;
    const x = 42 + (gaussRadiusM / maxR) * 240;
    const y = 135 - Math.min(1, sphereMetrics.eMag / (curvePath.peakE * 1.1)) * 105;
    return { x, y };
  }, [gaussRadiusM, sphereMetrics.eMag, curvePath.peakE]);

  const handleReset = () => {
    if (activeTab === 'planar') {
      setFieldE(500);
      setAreaM2(0.8);
      setThetaDeg(35);
    } else {
      setSphereType('solid');
      setTotalChargeMicroC(6);
      setSphereRadiusM(0.6);
      setGaussRadiusM(0.45);
    }
  };

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="inline-flex p-1 bg-slate-100 rounded-lg">
        <button
          onClick={() => setActiveTab('planar')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            activeTab === 'planar' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          1. Planar Flux (Φ_E = E A cosθ)
        </button>
        <button
          onClick={() => setActiveTab('sphere')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            activeTab === 'sphere' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          2. Closed Gaussian Sphere & E(r)
        </button>
      </div>

      {activeTab === 'planar' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Tilted Surface in Uniform Electric Field</h3>
                <p className="text-xs text-slate-500">
                  θ is measured between field E (blue) and the surface normal vector n̂ (emerald).
                </p>
              </div>
              <span className="text-xs font-mono font-semibold tabular-nums text-slate-900">
                Φ_E = {planarFlux.toFixed(1)} N·m²/C
              </span>
            </div>

            <div className="my-3 bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
              <svg viewBox="0 0 560 300" className="w-full h-auto block select-none">
                <defs>
                  <marker id="arrowBlue" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L7,3 z" fill="#0284c7" />
                  </marker>
                  <marker id="arrowGreen" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L7,3 z" fill="#059669" />
                  </marker>
                </defs>

                {/* Uniform E Field Lines (horizontal) */}
                {[55, 95, 135, 175, 215, 255].map((yPos, idx) => (
                  <line
                    key={idx}
                    x1="40"
                    y1={yPos}
                    x2="510"
                    y2={yPos}
                    stroke="#0284c7"
                    strokeWidth={1 + fieldE / 600}
                    opacity={0.35 + (fieldE / 1000) * 0.45}
                    markerEnd="url(#arrowBlue)"
                  />
                ))}
                <text x="68" y="40" fontSize="12" fontWeight="600" fill="#0369a1">
                  Uniform E = {fieldE} N/C
                </text>

                {/* Tilted Surface centered at (280, 155) */}
                {(() => {
                  const cx = 280;
                  const cy = 155;
                  const halfLen = 48 + areaM2 * 28;
                  // Normal angle is thetaDeg from +x horizontal; surface plane is perpendicular (thetaDeg + 90)
                  const rad = (thetaDeg * Math.PI) / 180;
                  const nx = Math.cos(rad);
                  const ny = -Math.sin(rad);
                  const tx = -ny;
                  const ty = nx;

                  const x1 = cx - tx * halfLen;
                  const y1 = cy - ty * halfLen;
                  const x2 = cx + tx * halfLen;
                  const y2 = cy + ty * halfLen;

                  // Give 3D slab depth
                  const dx3d = 26;
                  const dy3d = -18;

                  return (
                    <g>
                      <polygon
                        points={`${x1},${y1} ${x2},${y2} ${x2 + dx3d},${y2 + dy3d} ${x1 + dx3d},${y1 + dy3d}`}
                        fill={planarFlux >= 0 ? 'rgba(14, 165, 233, 0.22)' : 'rgba(220, 38, 38, 0.2)'}
                        stroke="#0f172a"
                        strokeWidth="2.5"
                      />
                      {/* Reference horizontal line for angle theta */}
                      <line
                        x1={cx}
                        y1={cy}
                        x2={cx + 95}
                        y2={cy}
                        stroke="#64748b"
                        strokeWidth="1.2"
                        strokeDasharray="4 3"
                      />
                      {/* Normal Vector */}
                      <line
                        x1={cx}
                        y1={cy}
                        x2={cx + nx * 95}
                        y2={cy + ny * 95}
                        stroke="#059669"
                        strokeWidth="3"
                        markerEnd="url(#arrowGreen)"
                      />
                      <text
                        x={cx + nx * 108}
                        y={cy + ny * 108}
                        fontSize="12"
                        fontWeight="700"
                        fill="#047857"
                        textAnchor="middle"
                      >
                        n̂ (Area A)
                      </text>
                      {/* Angle Arc */}
                      <text x={cx + 52} y={cy - 12} fontSize="11" fontWeight="600" fill="#334155" className="font-mono">
                        θ = {thetaDeg}°
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-900">Flux Parameters</h4>
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="flux-e" className="font-medium text-slate-700">
                    Electric Field E
                  </label>
                  <span className="font-mono font-semibold tabular-nums">{fieldE} N/C</span>
                </div>
                <input
                  id="flux-e"
                  type="range"
                  min={100}
                  max={1000}
                  step={25}
                  value={fieldE}
                  onChange={(e) => setFieldE(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="flux-a" className="font-medium text-slate-700">
                    Surface Area A
                  </label>
                  <span className="font-mono font-semibold tabular-nums">{areaM2.toFixed(2)} m²</span>
                </div>
                <input
                  id="flux-a"
                  type="range"
                  min={0.1}
                  max={2.0}
                  step={0.05}
                  value={areaM2}
                  onChange={(e) => setAreaM2(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="flux-theta" className="font-medium text-slate-700">
                    Angle θ (between E and normal n̂)
                  </label>
                  <span className="font-mono font-semibold tabular-nums">{thetaDeg}°</span>
                </div>
                <input
                  id="flux-theta"
                  type="range"
                  min={0}
                  max={180}
                  step={1}
                  value={thetaDeg}
                  onChange={(e) => setThetaDeg(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-2.5 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-slate-500">Calculated Electric Flux Φ_E = E A cosθ</div>
                <div className="text-lg font-mono font-semibold tabular-nums text-slate-900 mt-1">
                  {planarFlux.toFixed(1)} N·m²/C
                </div>
                <div className="text-[11px] text-slate-600 mt-1">
                  {Math.abs(planarFlux) < 0.5
                    ? 'Zero flux: field runs parallel to surface plane (θ = 90°).'
                    : planarFlux > 0
                      ? 'Positive flux: field exits along the positive normal direction.'
                      : 'Negative flux: field enters against the positive normal direction.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Gaussian Sphere Cross-Section & E(r) Profile</h3>
                <p className="text-xs text-slate-500">
                  Compare dashed Gaussian surface radius r against charged sphere radius R.
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-900 tabular-nums">
                {gaussRadiusM < sphereRadiusM ? 'Region: r < R (Inside)' : 'Region: r ≥ R (Outside)'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              {/* Concentric Sphere SVG */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2">
                <svg viewBox="0 0 260 220" className="w-full h-auto block">
                  {/* Charged Sphere R */}
                  {(() => {
                    const scalePx = 68; // px per meter
                    const rSpherePx = sphereRadiusM * scalePx;
                    const rGaussPx = gaussRadiusM * scalePx;
                    const isPos = totalChargeMicroC >= 0;
                    return (
                      <g transform="translate(130, 110)">
                        {sphereType === 'solid' ? (
                          <circle
                            r={rSpherePx}
                            fill={isPos ? 'rgba(220, 38, 38, 0.16)' : 'rgba(37, 99, 235, 0.16)'}
                            stroke={isPos ? '#dc2626' : '#2563eb'}
                            strokeWidth="2.5"
                          />
                        ) : (
                          <circle
                            r={rSpherePx}
                            fill="none"
                            stroke={isPos ? '#dc2626' : '#2563eb'}
                            strokeWidth="5"
                          />
                        )}

                        {/* Gaussian Surface r */}
                        <circle
                          r={rGaussPx}
                          fill="none"
                          stroke="#059669"
                          strokeWidth="2"
                          strokeDasharray="6 4"
                        />
                        <circle r="2.5" fill="#0f172a" />
                        <text x="0" y={rSpherePx + 14} textAnchor="middle" fontSize="10" fill="#475569">
                          Sphere R = {sphereRadiusM.toFixed(2)} m
                        </text>
                        <text x="0" y={-rGaussPx - 6} textAnchor="middle" fontSize="10" fontWeight="600" fill="#047857">
                          Gaussian r = {gaussRadiusM.toFixed(2)} m
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              </div>

              {/* Live E(r) Graph */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2">
                <svg viewBox="0 0 300 175" className="w-full h-auto block">
                  {/* Axes */}
                  <line x1="42" y1="20" x2="42" y2="135" stroke="#64748b" strokeWidth="1.5" />
                  <line x1="42" y1="135" x2="286" y2="135" stroke="#64748b" strokeWidth="1.5" />
                  <text x="12" y="82" fontSize="10" fill="#475569" transform="rotate(-90 12 82)" textAnchor="middle">
                    |E(r)|
                  </text>
                  <text x="165" y="160" fontSize="10" fill="#475569" textAnchor="middle">
                    Radial Distance r (m)
                  </text>

                  {/* Vertical marker at R */}
                  {(() => {
                    const rx = 42 + (sphereRadiusM / 1.4) * 240;
                    return (
                      <g>
                        <line x1={rx} y1="25" x2={rx} y2="135" stroke="#cbd5e1" strokeDasharray="3 3" />
                        <text x={rx} y="147" fontSize="10" fill="#475569" textAnchor="middle">
                          R
                        </text>
                      </g>
                    );
                  })()}

                  <path d={curvePath.d} fill="none" stroke="#0284c7" strokeWidth="2.5" />
                  <circle cx={currentDotCoords.x} cy={currentDotCoords.y} r="5.5" fill="#059669" stroke="#ffffff" strokeWidth="1.5" />
                </svg>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-900">Symmetry Controls</h4>
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  onClick={() => setSphereType('solid')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    sphereType === 'solid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Uniform Solid Sphere
                </button>
                <button
                  onClick={() => setSphereType('shell')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    sphereType === 'shell' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Hollow Conducting Shell
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="gauss-q" className="font-medium text-slate-700">
                    Total Sphere Charge Q
                  </label>
                  <span className="font-mono font-semibold tabular-nums">
                    {totalChargeMicroC > 0 ? `+${totalChargeMicroC}` : totalChargeMicroC} µC
                  </span>
                </div>
                <input
                  id="gauss-q"
                  type="range"
                  min={-10}
                  max={10}
                  step={1}
                  value={totalChargeMicroC}
                  onChange={(e) => setTotalChargeMicroC(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="sphere-r" className="font-medium text-slate-700">
                    Sphere Radius R
                  </label>
                  <span className="font-mono font-semibold tabular-nums">{sphereRadiusM.toFixed(2)} m</span>
                </div>
                <input
                  id="sphere-r"
                  type="range"
                  min={0.25}
                  max={0.85}
                  step={0.05}
                  value={sphereRadiusM}
                  onChange={(e) => setSphereRadiusM(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="gauss-r" className="font-medium text-emerald-800">
                    Gaussian Surface Radius r
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-emerald-900">
                    {gaussRadiusM.toFixed(2)} m
                  </span>
                </div>
                <input
                  id="gauss-r"
                  type="range"
                  min={0.1}
                  max={1.35}
                  step={0.05}
                  value={gaussRadiusM}
                  onChange={(e) => setGaussRadiusM(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-slate-500">Enclosed Charge Q_enc</div>
                <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                  {sphereMetrics.qEncMicroC >= 0 ? '+' : ''}
                  {sphereMetrics.qEncMicroC.toFixed(2)} µC
                </div>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-slate-500">Total Flux Φ_E</div>
                <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                  {formatSci(sphereMetrics.flux, 3)} N·m²/C
                </div>
              </div>
              <div className="col-span-2 p-2.5 bg-sky-50 border border-sky-200 rounded-lg">
                <div className="text-sky-800">Electric Field |E(r)| on Gaussian Surface</div>
                <div className="text-base font-mono font-semibold tabular-nums text-sky-950 mt-0.5">
                  {formatSci(sphereMetrics.eMag, 3)} N/C
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
