import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { computeFieldAndPotentialAt, formatSci, PointCharge2D } from '../../utils/physics';

type FieldPreset = 'single' | 'dipole' | 'like-pair' | 'quadrupole' | 'plates';

const FIELD_PRESETS: Record<FieldPreset, { label: string; charges: PointCharge2D[] }> = {
  single: {
    label: 'Single +Charge',
    charges: [{ id: 's1', label: 'q₁', qMicroC: 4, x: 0, y: 0 }],
  },
  dipole: {
    label: 'Electric Dipole',
    charges: [
      { id: 's1', label: 'q₁', qMicroC: 5, x: -0.55, y: 0 },
      { id: 's2', label: 'q₂', qMicroC: -5, x: 0.55, y: 0 },
    ],
  },
  'like-pair': {
    label: 'Like-Charge Pair',
    charges: [
      { id: 's1', label: 'q₁', qMicroC: 4, x: -0.55, y: 0 },
      { id: 's2', label: 'q₂', qMicroC: 4, x: 0.55, y: 0 },
    ],
  },
  quadrupole: {
    label: 'Quadrupole',
    charges: [
      { id: 's1', label: 'q₁', qMicroC: 4, x: -0.55, y: 0.45 },
      { id: 's2', label: 'q₂', qMicroC: -4, x: 0.55, y: 0.45 },
      { id: 's3', label: 'q₃', qMicroC: 4, x: 0.55, y: -0.45 },
      { id: 's4', label: 'q₄', qMicroC: -4, x: -0.55, y: -0.45 },
    ],
  },
  plates: {
    label: 'Parallel Plates',
    charges: [
      { id: 'p1', label: '+', qMicroC: 2.5, x: -0.65, y: 0.6 },
      { id: 'p2', label: '+', qMicroC: 2.5, x: -0.65, y: 0.3 },
      { id: 'p3', label: '+', qMicroC: 2.5, x: -0.65, y: 0 },
      { id: 'p4', label: '+', qMicroC: 2.5, x: -0.65, y: -0.3 },
      { id: 'p5', label: '+', qMicroC: 2.5, x: -0.65, y: -0.6 },
      { id: 'n1', label: '−', qMicroC: -2.5, x: 0.65, y: 0.6 },
      { id: 'n2', label: '−', qMicroC: -2.5, x: 0.65, y: 0.3 },
      { id: 'n3', label: '−', qMicroC: -2.5, x: 0.65, y: 0 },
      { id: 'n4', label: '−', qMicroC: -2.5, x: 0.65, y: -0.3 },
      { id: 'n5', label: '−', qMicroC: -2.5, x: 0.65, y: -0.6 },
    ],
  },
};

const WORLD_X = 1.6;
const WORLD_Y = 1.05;

export const ElectricFieldSim: React.FC = () => {
  const [preset, setPreset] = useState<FieldPreset>('dipole');
  const [charges, setCharges] = useState<PointCharge2D[]>(FIELD_PRESETS.dipole.charges);
  const [probe, setProbe] = useState<{ x: number; y: number }>({ x: 0, y: 0.45 });
  const [testChargeMicroC, setTestChargeMicroC] = useState<number>(2);
  const [showFieldLines, setShowFieldLines] = useState<boolean>(true);
  const [showVectorGrid, setShowVectorGrid] = useState<boolean>(true);
  const [draggingTarget, setDraggingTarget] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const probeMetrics = useMemo(() => {
    const field = computeFieldAndPotentialAt(probe.x, probe.y, charges, 0.06);
    const q = testChargeMicroC * 1e-6;
    const fx = q * field.ex;
    const fy = q * field.ey;
    return {
      ...field,
      fx,
      fy,
      fMag: Math.hypot(fx, fy),
    };
  }, [probe, charges, testChargeMicroC]);

  const worldToCanvas = useCallback((wx: number, wy: number, w: number, h: number) => {
    return {
      cx: ((wx + WORLD_X) / (2 * WORLD_X)) * w,
      cy: ((WORLD_Y - wy) / (2 * WORLD_Y)) * h,
    };
  }, []);

  const canvasToWorld = useCallback((cx: number, cy: number, w: number, h: number) => {
    return {
      wx: Math.max(-1.48, Math.min(1.48, Number(((cx / w) * (2 * WORLD_X) - WORLD_X).toFixed(2)))),
      wy: Math.max(-0.95, Math.min(0.95, Number((WORLD_Y - (cy / h) * (2 * WORLD_Y)).toFixed(2)))),
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(320, rect.width);
    const height = Math.max(240, rect.height);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    // Vector Grid
    if (showVectorGrid) {
      const cols = 15;
      const rows = 10;
      for (let ix = 0; ix <= cols; ix++) {
        for (let iy = 0; iy <= rows; iy++) {
          const wx = -1.45 + (ix / cols) * 2.9;
          const wy = -0.9 + (iy / rows) * 1.8;
          const tooClose = charges.some((c) => Math.hypot(c.x - wx, c.y - wy) < 0.12);
          if (tooClose) continue;
          const { ex, ey, eMag } = computeFieldAndPotentialAt(wx, wy, charges, 0.05);
          if (eMag < 1e-3) continue;
          const ux = ex / eMag;
          const uy = ey / eMag;
          const pos = worldToCanvas(wx, wy, width, height);
          const alpha = Math.min(0.85, Math.max(0.18, Math.log10(1 + eMag / 4e3) * 0.35));
          const len = 14;
          const x2 = pos.cx + ux * len;
          const y2 = pos.cy - uy * len;
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(pos.cx - ux * 5, pos.cy + uy * 5);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          const angle = Math.atan2(y2 - pos.cy, x2 - pos.cx);
          ctx.fillStyle = `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - 4.5 * Math.cos(angle - 0.5), y2 - 4.5 * Math.sin(angle - 0.5));
          ctx.lineTo(x2 - 4.5 * Math.cos(angle + 0.5), y2 - 4.5 * Math.sin(angle + 0.5));
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Continuous Field Lines via RK4 streamline integration
    if (showFieldLines) {
      const traceLine = (startX: number, startY: number, dirSign: 1 | -1) => {
        const pts: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];
        let x = startX;
        let y = startY;
        const step = 0.035;

        const dirAt = (px: number, py: number) => {
          const { ex, ey, eMag } = computeFieldAndPotentialAt(px, py, charges, 0.01);
          if (eMag < 1e-4) return null;
          return { dx: (dirSign * ex) / eMag, dy: (dirSign * ey) / eMag };
        };

        for (let iter = 0; iter < 150; iter++) {
          const k1 = dirAt(x, y);
          if (!k1) break;
          const k2 = dirAt(x + 0.5 * step * k1.dx, y + 0.5 * step * k1.dy);
          if (!k2) break;
          const k3 = dirAt(x + 0.5 * step * k2.dx, y + 0.5 * step * k2.dy);
          if (!k3) break;
          const k4 = dirAt(x + step * k3.dx, y + step * k3.dy);
          if (!k4) break;

          x += (step / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx);
          y += (step / 6) * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy);
          pts.push({ x, y });

          if (Math.abs(x) > WORLD_X + 0.25 || Math.abs(y) > WORLD_Y + 0.25) break;
          const hitCharge = charges.some((c) => Math.hypot(x - c.x, y - c.y) < 0.06);
          if (hitCharge) break;
        }

        if (pts.length < 3) return;
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        pts.forEach((p, idx) => {
          const cp = worldToCanvas(p.x, p.y, width, height);
          if (idx === 0) ctx.moveTo(cp.cx, cp.cy);
          else ctx.lineTo(cp.cx, cp.cy);
        });
        ctx.stroke();

        // Midpoint direction arrowhead
        if (pts.length > 10) {
          const midIdx = Math.floor(pts.length * 0.45);
          const pA = worldToCanvas(pts[midIdx - 1].x, pts[midIdx - 1].y, width, height);
          const pB = worldToCanvas(pts[midIdx].x, pts[midIdx].y, width, height);
          const ang =
            dirSign === 1
              ? Math.atan2(pB.cy - pA.cy, pB.cx - pA.cx)
              : Math.atan2(pA.cy - pB.cy, pA.cx - pB.cx);
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.moveTo(pB.cx + 5 * Math.cos(ang), pB.cy + 5 * Math.sin(ang));
          ctx.lineTo(pB.cx - 4 * Math.cos(ang - 0.6), pB.cy - 4 * Math.sin(ang - 0.6));
          ctx.lineTo(pB.cx - 4 * Math.cos(ang + 0.6), pB.cy - 4 * Math.sin(ang + 0.6));
          ctx.closePath();
          ctx.fill();
        }
      };

      const seedCountPerUnit = preset === 'plates' ? 3 : 12;
      for (const c of charges) {
        if (Math.abs(c.qMicroC) < 0.2) continue;
        const dirSign: 1 | -1 = c.qMicroC > 0 ? 1 : -1;
        // Avoid tracing backward into positive charges if negative charges only terminate lines from positives
        if (c.qMicroC < 0 && charges.some((other) => other.qMicroC > 0) && preset !== 'plates') {
          // Still trace a few extra lines if negative charge magnitude exceeds positive
        }
        const nLines = preset === 'plates' ? seedCountPerUnit : Math.min(16, Math.max(6, Math.round(Math.abs(c.qMicroC) * 2.5)));
        for (let k = 0; k < nLines; k++) {
          const ang = (k / nLines) * Math.PI * 2;
          traceLine(c.x + 0.075 * Math.cos(ang), c.y + 0.075 * Math.sin(ang), dirSign);
        }
      }
    }

    // Source Charges
    for (const c of charges) {
      const pos = worldToCanvas(c.x, c.y, width, height);
      const isPos = c.qMicroC > 0;
      const radius = preset === 'plates' ? 11 : 15;
      ctx.beginPath();
      ctx.arc(pos.cx, pos.cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = isPos ? '#ef4444' : '#3b82f6';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isPos ? '+' : '−', pos.cx, pos.cy + 0.5);
    }

    // Test Charge Probe
    const pPos = worldToCanvas(probe.x, probe.y, width, height);
    // Draw E arrow (amber) & F arrow (emerald)
    if (probeMetrics.eMag > 1e-3) {
      const ux = probeMetrics.ex / probeMetrics.eMag;
      const uy = probeMetrics.ey / probeMetrics.eMag;
      const eLen = Math.min(85, Math.max(24, Math.log10(1 + probeMetrics.eMag / 1e3) * 28));
      const ex2 = pPos.cx + ux * eLen;
      const ey2 = pPos.cy - uy * eLen;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(pPos.cx, pPos.cy);
      ctx.lineTo(ex2, ey2);
      ctx.stroke();
      const angE = Math.atan2(ey2 - pPos.cy, ex2 - pPos.cx);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(ex2, ey2);
      ctx.lineTo(ex2 - 7 * Math.cos(angE - 0.5), ey2 - 7 * Math.sin(angE - 0.5));
      ctx.lineTo(ex2 - 7 * Math.cos(angE + 0.5), ey2 - 7 * Math.sin(angE + 0.5));
      ctx.closePath();
      ctx.fill();
    }

    if (probeMetrics.fMag > 1e-6) {
      const fux = probeMetrics.fx / probeMetrics.fMag;
      const fuy = probeMetrics.fy / probeMetrics.fMag;
      const fLen = Math.min(68, Math.max(20, Math.log10(1 + probeMetrics.fMag * 20) * 32));
      const fx2 = pPos.cx + fux * fLen;
      const fy2 = pPos.cy - fuy * fLen;
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(pPos.cx, pPos.cy);
      ctx.lineTo(fx2, fy2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.beginPath();
    ctx.arc(pPos.cx, pPos.cy, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#fef08a';
    ctx.fill();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#713f12';
    ctx.font = '700 10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('q₀', pPos.cx, pPos.cy);
  }, [charges, probe, probeMetrics, preset, showFieldLines, showVectorGrid, worldToCanvas]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const pPos = worldToCanvas(probe.x, probe.y, rect.width, rect.height);
    if (Math.hypot(px - pPos.cx, py - pPos.cy) <= 22) {
      setDraggingTarget('probe');
      canvas.setPointerCapture(e.pointerId);
      return;
    }

    if (preset !== 'plates') {
      for (const c of charges) {
        const pos = worldToCanvas(c.x, c.y, rect.width, rect.height);
        if (Math.hypot(px - pos.cx, py - pos.cy) <= 24) {
          setDraggingTarget(c.id);
          canvas.setPointerCapture(e.pointerId);
          return;
        }
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingTarget || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const { wx, wy } = canvasToWorld(e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height);
    if (draggingTarget === 'probe') {
      setProbe({ x: wx, y: wy });
    } else {
      setCharges((prev) => prev.map((c) => (c.id === draggingTarget ? { ...c, x: wx, y: wy } : c)));
    }
  };

  const selectPreset = (p: FieldPreset) => {
    setPreset(p);
    setCharges(FIELD_PRESETS[p].charges.map((c) => ({ ...c })));
    setProbe({ x: 0, y: p === 'single' ? 0.5 : 0.45 });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Electric Field Streamline & Probe Stage</h3>
            <p className="text-xs text-slate-500">
              Drag the yellow test probe q₀ (or source charges) to sample local E and force F = q₀E.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium">
              <span className="w-3 h-0.5 bg-amber-400 inline-block" /> E Field
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
              <span className="w-3 h-0.5 bg-emerald-500 inline-block" /> Force F
            </span>
          </div>
        </div>

        <div className="my-3 relative w-full h-[340px] border border-slate-200 rounded-lg overflow-hidden bg-slate-900">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingTarget(null)}
            onPointerCancel={() => setDraggingTarget(null)}
            className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">Field Geometry:</span>
          {(Object.keys(FIELD_PRESETS) as FieldPreset[]).map((key) => (
            <button
              key={key}
              onClick={() => selectPreset(key)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                preset === key ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {FIELD_PRESETS[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900">Probe & Layer Controls</h4>
            <button
              onClick={() => selectPreset(preset)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showFieldLines}
                onChange={(e) => setShowFieldLines(e.target.checked)}
                className="rounded accent-sky-600"
              />
              Render continuous electric field lines
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showVectorGrid}
                onChange={(e) => setShowVectorGrid(e.target.checked)}
                className="rounded accent-sky-600"
              />
              Render directional vector grid
            </label>
          </div>

          {/* Test Probe q0 Slider */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="test-q0" className="font-semibold text-slate-800">
                Test Probe Charge (q₀)
              </label>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {testChargeMicroC > 0 ? `+${testChargeMicroC}` : testChargeMicroC} µC
              </span>
            </div>
            <input
              id="test-q0"
              type="range"
              min={-5}
              max={5}
              step={0.5}
              value={testChargeMicroC}
              onChange={(e) => setTestChargeMicroC(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Notice that E stays identical when q₀ changes, while force F flips when q₀ becomes negative.
            </p>
          </div>

          {preset !== 'plates' && charges.length <= 2 && (
            <div className="space-y-2">
              {charges.map((c) => (
                <div key={c.id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">Source {c.label}</span>
                    <span className="font-mono tabular-nums text-slate-900">
                      {c.qMicroC > 0 ? `+${c.qMicroC}` : c.qMicroC} µC
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-8}
                    max={8}
                    step={0.5}
                    value={c.qMicroC}
                    onChange={(e) =>
                      setCharges((prev) =>
                        prev.map((item) => (item.id === c.id ? { ...item, qMicroC: Number(e.target.value) } : item))
                      )
                    }
                    className="w-full accent-sky-600 cursor-pointer"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 pt-4">
          <h5 className="text-xs font-semibold text-slate-500 mb-2.5">
            Probe Telemetry at ({probe.x.toFixed(2)} m, {probe.y.toFixed(2)} m)
          </h5>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-slate-500">Field Magnitude |E|</div>
              <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                {formatSci(probeMetrics.eMag, 3)} N/C
              </div>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-slate-500">Field Angle θ</div>
              <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                {probeMetrics.angleDeg.toFixed(1)}°
              </div>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-slate-500">Force on q₀ (|F|)</div>
              <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                {formatSci(probeMetrics.fMag, 3)} N
              </div>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-slate-500">E Components</div>
              <div className="text-[11px] font-mono tabular-nums text-slate-900 mt-0.5">
                ({formatSci(probeMetrics.ex, 2)}, {formatSci(probeMetrics.ey, 2)})
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
