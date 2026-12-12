import React, { useMemo, useState } from 'react';
import { RotateCcw, Zap, ArrowDownUp } from 'lucide-react';

type ChargingMode = 'induction' | 'conduction';

export const ElectroscopeSim: React.FC = () => {
  const [rodChargeNC, setRodChargeNC] = useState<number>(-6);
  const [distanceCm, setDistanceCm] = useState<number>(18);
  const [mode, setMode] = useState<ChargingMode>('induction');
  const [isGrounded, setIsGrounded] = useState<boolean>(false);
  const [trappedChargeNC, setTrappedChargeNC] = useState<number>(0);
  const [lastActionNote, setLastActionNote] = useState<string>(
    'Bring the charged rod closer to the electroscope knob to observe polarization or contact transfer.'
  );

  // Proximity factor from 0 (far, 25cm) to 1 (touching, 0cm)
  const proximity = useMemo(() => Math.max(0, Math.min(1, 1 - distanceCm / 25)), [distanceCm]);

  // Induced charge shift toward leaves (same sign as rod) and away from knob
  const polarizationShiftNC = useMemo(() => {
    return rodChargeNC * proximity * 0.4;
  }, [rodChargeNC, proximity]);

  // Charge conservation: knobChargeNC + leafChargeNC === trappedChargeNC always
  const knobChargeNC = useMemo(() => {
    if (isGrounded) {
      return -polarizationShiftNC / 0.55;
    }
    return trappedChargeNC * 0.45 - polarizationShiftNC;
  }, [trappedChargeNC, polarizationShiftNC, isGrounded]);

  const leafChargeNC = useMemo(() => {
    if (isGrounded) return 0;
    return trappedChargeNC * 0.55 + polarizationShiftNC;
  }, [trappedChargeNC, polarizationShiftNC, isGrounded]);

  // Leaf divergence angle: 0° to 48° based on |leafChargeNC|
  const leafAngleDeg = useMemo(() => {
    const absLeaf = Math.abs(leafChargeNC);
    return Math.min(48, Math.round(absLeaf * 8.5 * 10) / 10);
  }, [leafChargeNC]);

  const handleRodChargeChange = (nextCharge: number) => {
    setRodChargeNC(nextCharge);
    if (isGrounded) {
      const nextShift = nextCharge * proximity * 0.4;
      setTrappedChargeNC(Number((-nextShift / 0.55).toFixed(2)));
    }
  };

  const handleDistanceChange = (nextDist: number) => {
    setDistanceCm(nextDist);
    if (mode === 'conduction' && nextDist <= 1 && !isGrounded) {
      const shared = (rodChargeNC + trappedChargeNC) / 2;
      setTrappedChargeNC(Number(shared.toFixed(2)));
      setRodChargeNC(Number(shared.toFixed(2)));
      setLastActionNote(
        `Conduction contact! Charge equilibrated between rod and electroscope (${shared >= 0 ? '+' : ''}${shared.toFixed(2)} nC each).`
      );
    } else if (isGrounded) {
      const nextProx = Math.max(0, Math.min(1, 1 - nextDist / 25));
      const nextShift = rodChargeNC * nextProx * 0.4;
      setTrappedChargeNC(Number((-nextShift / 0.55).toFixed(2)));
    }
  };

  const handleToggleGround = () => {
    if (!isGrounded) {
      const trapped = Number((-polarizationShiftNC / 0.55).toFixed(2));
      setIsGrounded(true);
      setTrappedChargeNC(trapped);
      setLastActionNote(
        rodChargeNC < 0
          ? 'Ground connected: repelled electrons escaped from the leaves to Earth. Leaves collapsed!'
          : rodChargeNC > 0
            ? 'Ground connected: electrons flowed up from Earth to neutralize the leaves. Leaves collapsed!'
            : 'Ground connected: electroscope potential fixed at 0 V.'
      );
    } else {
      setIsGrounded(false);
      setLastActionNote(
        'Ground disconnected! Induced charge is now trapped on the electroscope—pull the rod away to see the leaves diverge.'
      );
    }
  };

  const handleTouchKnob = () => {
    setMode('conduction');
    setDistanceCm(0);
    if (isGrounded) {
      setLastActionNote('Disconnect the ground wire first if you want charge to stay on the electroscope.');
      return;
    }
    const shared = (rodChargeNC + trappedChargeNC) / 2;
    setTrappedChargeNC(Number(shared.toFixed(2)));
    setRodChargeNC(Number(shared.toFixed(2)));
    setLastActionNote(
      `Direct contact (conduction): electroscope acquired ${shared >= 0 ? '+' : ''}${shared.toFixed(2)} nC.`
    );
  };

  const handleReset = () => {
    setRodChargeNC(-6);
    setDistanceCm(18);
    setMode('induction');
    setIsGrounded(false);
    setTrappedChargeNC(0);
    setLastActionNote('Electroscope neutralized and reset.');
  };

  const rodX = 78 + distanceCm * 6.2; // px on SVG (0cm -> 78 touching knob edge, 25cm -> 233)
  const rodIsPos = rodChargeNC > 0.05;
  const rodIsNeg = rodChargeNC < -0.05;
  const rodColor = rodIsPos ? '#dc2626' : rodIsNeg ? '#2563eb' : '#64748b';
  const rodSign = rodIsPos ? '+' : rodIsNeg ? '−' : '0';

  const renderCarrierTokens = (charge: number, cx: number, cy: number, spreadX: number) => {
    const count = Math.min(5, Math.round(Math.abs(charge) * 0.9));
    if (count === 0) return null;
    const isPos = charge > 0;
    return Array.from({ length: count }).map((_, i) => {
      const offset = (i - (count - 1) / 2) * spreadX;
      return (
        <g key={i} transform={`translate(${cx + offset}, ${cy})`}>
          <circle r="7" fill={isPos ? '#fee2e2' : '#dbeafe'} stroke={isPos ? '#dc2626' : '#2563eb'} strokeWidth="1.5" />
          <text
            x="0"
            y="3.5"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={isPos ? '#b91c1c' : '#1d4ed8'}
          >
            {isPos ? '+' : '−'}
          </text>
        </g>
      );
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Interactive Stage */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Gold-Leaf Electroscope Stage</h3>
            <p className="text-xs text-slate-500">
              {mode === 'induction' ? 'Induction Mode (non-contact polarization)' : 'Conduction Mode (contact charge sharing)'}
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            Divergence: <strong className="text-slate-900">{leafAngleDeg.toFixed(1)}°</strong>
          </span>
        </div>

        <div className="my-3 bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
          <svg viewBox="0 0 560 320" className="w-full h-auto block select-none" aria-label="Gold-leaf electroscope simulation">
            {/* Background subtle lab bench */}
            <rect x="0" y="292" width="560" height="28" fill="#e2e8f0" />
            <line x1="0" y1="292" x2="560" y2="292" stroke="#cbd5e1" strokeWidth="1.5" />

            {/* Glass Flask Enclosure */}
            <path
              d="M 105 128 L 235 128 L 265 278 Q 268 292 252 292 L 88 292 Q 72 292 75 278 Z"
              fill="#f8fafc"
              stroke="#94a3b8"
              strokeWidth="2"
              opacity="0.85"
            />
            {/* Insulating Rubber Stopper */}
            <rect x="148" y="114" width="44" height="22" rx="4" fill="#334155" />

            {/* Metal Rod & Knob */}
            <rect x="166" y="76" width="8" height="106" fill="#94a3b8" stroke="#475569" strokeWidth="1" />
            <circle cx="170" cy="64" r="22" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
            <text x="170" y="34" textAnchor="middle" fontSize="11" fill="#475569" fontWeight="600">
              Metal Knob
            </text>

            {/* Knob induced/net charge markers */}
            {renderCarrierTokens(knobChargeNC, 170, 64, 10)}

            {/* Gold Leaves pivoting at (170, 182) */}
            <g transform="translate(170, 182)">
              {/* Left Leaf */}
              <g transform={`rotate(${leafAngleDeg})`}>
                <rect x="-3" y="0" width="5" height="68" rx="1.5" fill="#eab308" stroke="#a16207" strokeWidth="1" />
                {Math.abs(leafChargeNC) > 0.4 && (
                  <text
                    x="-0.5"
                    y="52"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={leafChargeNC > 0 ? '#b91c1c' : '#1d4ed8'}
                  >
                    {leafChargeNC > 0 ? '+' : '−'}
                  </text>
                )}
              </g>
              {/* Right Leaf */}
              <g transform={`rotate(${-leafAngleDeg})`}>
                <rect x="-2" y="0" width="5" height="68" rx="1.5" fill="#eab308" stroke="#a16207" strokeWidth="1" />
                {Math.abs(leafChargeNC) > 0.4 && (
                  <text
                    x="0.5"
                    y="52"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={leafChargeNC > 0 ? '#b91c1c' : '#1d4ed8'}
                  >
                    {leafChargeNC > 0 ? '+' : '−'}
                  </text>
                )}
              </g>
              <circle r="4" fill="#475569" />
            </g>

            {/* Ground Wire when connected */}
            {isGrounded && (
              <g>
                <path
                  d="M 148 64 L 68 64 L 68 258"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                />
                {/* Earth Symbol */}
                <line x1="52" y1="258" x2="84" y2="258" stroke="#059669" strokeWidth="2.5" />
                <line x1="58" y1="265" x2="78" y2="265" stroke="#059669" strokeWidth="2.5" />
                <line x1="63" y1="272" x2="73" y2="272" stroke="#059669" strokeWidth="2.5" />
                <text x="68" y="54" textAnchor="middle" fontSize="11" fontWeight="600" fill="#047857">
                  GROUNDED (0 V)
                </text>
              </g>
            )}

            {/* Charged Rod approaching from Right */}
            <g transform={`translate(${170 + rodX}, 48)`}>
              {/* Insulating Handle */}
              <rect x="115" y="6" width="76" height="20" rx="5" fill="#475569" />
              {/* Charged Tip */}
              <rect x="0" y="2" width="122" height="28" rx="14" fill={rodColor} opacity="0.92" />
              <text x="60" y="20" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">
                Rod: {rodChargeNC > 0 ? `+${rodChargeNC}` : rodChargeNC} nC
              </text>
              {/* Charge signs along rod tip */}
              {[18, 38, 84, 104].map((xPos, idx) => (
                <text key={idx} x={xPos} y="20" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff" opacity="0.75">
                  {rodSign}
                </text>
              ))}
            </g>

            {/* Distance Indicator */}
            <g transform="translate(192, 96)">
              <line x1="0" y1="0" x2={Math.max(0, rodX - 22)} y2="0" stroke="#64748b" strokeWidth="1" strokeDasharray="3 3" />
              <text
                x={Math.max(24, (rodX - 22) / 2)}
                y="14"
                textAnchor="middle"
                fontSize="11"
                fill="#475569"
                className="font-mono"
              >
                d = {distanceCm} cm
              </text>
            </g>
          </svg>
        </div>

        <div className="px-3 py-2.5 bg-sky-50 border border-sky-200 rounded-lg text-xs text-sky-900">
          {lastActionNote}
        </div>
      </div>

      {/* Control & Telemetry Deck */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900">Experiment Controls</h4>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Mode Segmented Control */}
          <div>
            <span className="block text-xs font-medium text-slate-600 mb-1.5">Charging Method</span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                onClick={() => {
                  setMode('induction');
                  if (distanceCm < 3) setDistanceCm(6);
                }}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'induction' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Induction (No Touch)
              </button>
              <button
                onClick={() => setMode('conduction')}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'conduction' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Conduction (Contact)
              </button>
            </div>
          </div>

          {/* Rod Charge Slider */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="rod-charge" className="font-medium text-slate-700">
                Charging Rod Polarity & Charge
              </label>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {rodChargeNC > 0 ? `+${rodChargeNC}` : rodChargeNC} nC
              </span>
            </div>
            <input
              id="rod-charge"
              type="range"
              min={-10}
              max={10}
              step={1}
              value={rodChargeNC}
              onChange={(e) => handleRodChargeChange(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>−10 nC (Ebonite)</span>
              <span>0 nC</span>
              <span>+10 nC (Glass)</span>
            </div>
          </div>

          {/* Distance Slider */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="rod-distance" className="font-medium text-slate-700">
                Rod-to-Knob Distance
              </label>
              <span className="font-mono tabular-nums font-semibold text-slate-900">{distanceCm} cm</span>
            </div>
            <input
              id="rod-distance"
              type="range"
              min={mode === 'conduction' ? 0 : 3}
              max={25}
              step={1}
              value={distanceCm}
              onChange={(e) => handleDistanceChange(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>{mode === 'conduction' ? '0 cm (Contact)' : '3 cm (Near)'}</span>
              <span>25 cm (Far)</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={handleToggleGround}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                isGrounded
                  ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <ArrowDownUp className="w-3.5 h-3.5" />
              {isGrounded ? 'Disconnect Ground' : 'Connect Ground'}
            </button>
            <button
              onClick={handleTouchKnob}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5" />
              Touch Knob
            </button>
          </div>
        </div>

        {/* Live Telemetry Table */}
        <div className="border-t border-slate-200 pt-4">
          <h5 className="text-xs font-semibold text-slate-500 mb-2.5">Live Charge Distribution</h5>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-slate-500">Knob Charge</div>
              <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                {knobChargeNC > 0 ? `+${knobChargeNC.toFixed(2)}` : knobChargeNC.toFixed(2)} nC
              </div>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-slate-500">Gold Leaves Charge</div>
              <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                {leafChargeNC > 0 ? `+${leafChargeNC.toFixed(2)}` : leafChargeNC.toFixed(2)} nC
              </div>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-slate-500">Net Trapped Charge</div>
              <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                {trappedChargeNC > 0 ? `+${trappedChargeNC.toFixed(2)}` : trappedChargeNC.toFixed(2)} nC
              </div>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-slate-500">Leaf State</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {leafAngleDeg < 2 ? 'Collapsed (Neutral)' : leafChargeNC > 0 ? 'Diverged (+)' : 'Diverged (−)'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
