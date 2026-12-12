import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { computeFieldAndPotentialAt, formatWithSIPrefix, PointCharge2D } from '../..//utils/physics';

type PotPreset = 'dipole' | 'like-pair' | 'unequal' | 'quadrupole';

const POT_PRESETS: Record<PotPreset, { label: string; charges: PointCharge2D[] }> = {
  dipole: {
    label: 'Dipole (+ / −)',
    charges: [
      { id: 'c1', label: 'q₁', qMicroC: 3, x: -0.55, y: 0 },
      { id: 'c2', label: 'q₂', qMicroC: -3, x: 0.55, y: 0 },
    ],
  },
  'like-pair': {
    label: 'Like Pair (+ / +)',
    charges: [
      { id: 'c1', label: 'q₁', qMicroC: 3, x: -0.55, y: 0 },
      { id: 'c2', label: 'q₂', qMicroC: 3, x: 0.55, y: 0 },
    ],
  },
  unequal: {
    label: 'Unequal (+5 / −2)',
    charges: [
      { id: 'c1', label: 'q₁', qMicroC: 5, x: -0.5, y: 0.1 },
      { id: 'c2', label: 'q₂', qMicroC: -2, x: 0.55, y: -0.1 },
    ],
  },
  quadrupole: {
    label: 'Quadrupole',
    charges: [
      { id: 'c1', label: 'q₁', qMicroC: 3, x: -0.55, y: 0.45 },
      { id: 'c2', label: 'q₂', qMicroC: -3, x: 0.55, y: 0.45 },
      { id: 'c3', label: 'q₃', qMicroC: 3, x: 0.55, y: -0.45 },
      { id: 'c4', label: 'q₄', qMicroC: -3, x: -0.55, y: -0.45 },
    ],
  },
};

const WORLD_X = 1.6;
const WORLD_Y = 1.05;

export const PotentialContourSim: React.FC = () => {
  const [preset, setPreset] = useState<PotPreset>('dipole');
  const [charges, setCharges] = useState<PointCharge2D[]>(POT_PRESETS.dipole.charges);
  const [probeA, setProbeA] = useState<{ x: number; y: number }>({ x: -0.25, y: 0.4 });
  const [probeB, setProbeB] = useState<{ x: number; y: number }>({ x: 0.35, y: -0.35 });
  const [movedChargeMicroC, setMovedChargeMicroC] = useState<number>(2);
  const [showEArrows, setShowEArrows] = useState<boolean>(true);
  const [dragging, setDragging] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const metrics = useMemo(() => {
    const a = computeFieldAndPotentialAt(probeA.x, probeA.y, charges, 0.06);
    const b = computeFieldAndPotentialAt(probeB.x, probeB.y, charges, 0.06);
    const deltaV = b.potentialV - a.potentialV;
    const qC = movedChargeMicroC * 1e-6;
    const wExt = qC * deltaV; // Joules
    const wElec = -wExt;
    return {
      vA: a.potentialV,
      vB: b.potentialV,
      deltaV,
      wExt,
      wElec,
    };
  }, [probeA, probeB, charges, movedChargeMicroC]);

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

    // Offscreen low-res potential scalar field for fast smooth heatmap + contour lines
    const gw = 160;
    const gh = 105;
    const imgData = ctx.createImageData(gw, gh);
    const vGrid = new Float32Array(gw * gh);
    const contourStep = 12000; // Volts per contour ring (12 kV)

    for (let py = 0; py < gh; py++) {
      const wy = WORLD_Y - ((py + 0.5) / gh) * (2 * WORLD_Y);
      for (let px = 0; px < gw; px++) {
        const wx = ((px + 0.5) / gw) * (2 * WORLD_X) - WORLD_X;
        const { potentialV } = computeFieldAndPotentialAt(wx, wy, charges, 0.06);
        vGrid[py * gw + px] = potentialV;

        const norm = Math.tanh(potentialV / 90000);
        let r = 248;
        let g = 250;
        let b = 252;
        if (norm > 0) {
          r = Math.round(248 + (220 - 248) * norm);
          g = Math.round(250 + (50 - 250) * norm);
          b = Math.round(252 + (50 - 252) * norm);
        } else {
          const t = -norm;
          r = Math.round(248 + (37 - 248) * t);
          g = Math.round(250 + (99 - 250) * t);
          b = Math.round(252 + (235 - 252) * t);
        }

        const idx = (py * gw + px) * 4;
        imgData.data[idx] = r;
        imgData.data[idx + 1] = g;
        imgData.data[idx + 2] = b;
        imgData.data[idx + 3] = 255;
      }
    }

    // Detect equipotential contour crossings between adjacent cells
    for (let py = 0; py < gh - 1; py++) {
      for (let px = 0; px < gw - 1; px++) {
        const v0 = vGrid[py * gw + px];
        const vx = vGrid[py * gw + (px + 1)];
        const vy = vGrid[(py + 1) * gw + px];
        const b0 = Math.floor(v0 / contourStep);
        const bx = Math.floor(vx / contourStep);
        const by = Math.floor(vy / contourStep);
        const isZeroCross = (v0 >= 0 && vx < 0) || (v0 < 0 && vx >= 0) || (v0 >= 0 && vy < 0) || (v0 < 0 && vy >= 0);

        if (b0 !== bx || b0 !== by) {
          const idx = (py * gw + px) * 4;
          if (isZeroCross) {
            imgData.data[idx] = 15;
            imgData.data[idx + 1] = 23;
            imgData.data[idx + 2] = 42;
          } else {
            imgData.data[idx] = Math.round(imgData.data[idx] * 0.65);
            imgData.data[idx + 1] = Math.round(imgData.data[idx + 1] * 0.65);
            imgData.data[idx + 2] = Math.round(imgData.data[idx + 2] * 0.65);
          }
        }
      }
    }

    const offscreen = document.createElement('canvas');
    offscreen.width = gw;
    offscreen.height = gh;
    const octx = offscreen.getContext('2d');
    if (octx) {
      octx.putImageData(imgData, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(offscreen, 0, 0, width, height);
    }

    // Optional orthogonal E vectors
    if (showEArrows) {
      for (let ix = 0; ix <= 11; ix++) {
        for (let iy = 0; iy <= 7; iy++) {
          const wx = -1.35 + (ix / 11) * 2.7;
          const wy = -0.82 + (iy / 7) * 1.64;
          if (charges.some((c) => Math.hypot(c.x - wx, c.y - wy) < 0.14)) continue;
          const { ex, ey, eMag } = computeFieldAndPotentialAt(wx, wy, charges, 0.06);
          if (eMag < 1e-3) continue;
          const ux = ex / eMag;
          const uy = ey / eMag;
          const p = worldToCanvas(wx, wy, width, height);
          const x2 = p.cx + ux * 11;
          const y2 = p.cy - uy * 11;
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.cx - ux * 4, p.cy + uy * 4);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          const ang = Math.atan2(y2 - p.cy, x2 - p.cx);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - 4 * Math.cos(ang - 0.55), y2 - 4 * Math.sin(ang - 0.55));
          ctx.lineTo(x2 - 4 * Math.cos(ang + 0.55), y2 - 4 * Math.sin(ang + 0.55));
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Path A -> B dashed line
    const pA = worldToCanvas(probeA.x, probeA.y, width, height);
    const pB = worldToCanvas(probeB.x, probeB.y, width, height);
    ctx.save();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.75;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(pA.cx, pA.cy);
    ctx.lineTo(pB.cx, pB.cy);
    ctx.stroke();
    ctx.restore();

    // Charges
    for (const c of charges) {
      const pos = worldToCanvas(c.x, c.y, width, height);
      const isPos = c.qMicroC > 0;
      ctx.beginPath();
      ctx.arc(pos.cx, pos.cy, 15, 0, Math.PI * 2);
      ctx.fillStyle = isPos ? '#dc2626' : '#2563eb';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${isPos ? '+' : ''}${c.qMicroC}`, pos.cx, pos.cy);
    }

    // Draw Probe A & Probe B
    const drawProbe = (px: number, py: number, tag: string, bg: string) => {
      ctx.beginPath();
      ctx.arc(px, py, 13, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, px, py);
    };
    drawProbe(pA.cx, pA.cy, 'A', '#0f172a');
    drawProbe(pB.cx, pB.cy, 'B', '#059669');
  }, [charges, probeA, probeB, showEArrows, worldToCanvas]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const pA = worldToCanvas(probeA.x, probeA.y, rect.width, rect.height);
    if (Math.hypot(px - pA.cx, py - pA.cy) <= 22) {
      setDragging('probeA');
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    const pB = worldToCanvas(probeB.x, probeB.y, rect.width, rect.height);
    if (Math.hypot(px - pB.cx, py - pB.cy) <= 22) {
      setDragging('probeB');
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    for (const c of charges) {
      const pos = worldToCanvas(c.x, c.y, rect.width, rect.height);
      if (Math.hypot(px - pos.cx, py - pos.cy) <= 22) {
        setDragging(c.id);
        canvas.setPointerCapture(e.pointerId);
        return;
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const { wx, wy } = canvasToWorld(e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height);
    if (dragging === 'probeA') setProbeA({ x: wx, y: wy });
    else if (dragging === 'probeB') setProbeB({ x: wx, y: wy });
    else setCharges((prev) => prev.map((c) => (c.id === dragging ? { ...c, x: wx, y: wy } : c)));
  };

  const selectPreset = (p: PotPreset) => {
    setPreset(p);
    setCharges(POT_PRESETS[p].charges.map((c) => ({ ...c })));
    setProbeA({ x: -0.25, y: 0.4 });
    setProbeB({ x: 0.35, y: -0.35 });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Equipotential Contour & Voltmeter Stage</h3>
            <p className="text-xs text-slate-500">
              Red = positive V, Blue = negative V, dark line = 0 V contour. Drag probes A and B.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-600">Contour step: 12 kV</span>
        </div>

        <div className="my-3 relative w-full h-[340px] border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDragging(null)}
            onPointerCancel={() => setDragging(null)}
            className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">Configuration:</span>
          {(Object.keys(POT_PRESETS) as PotPreset[]).map((key) => (
            <button
              key={key}
              onClick={() => selectPreset(key)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                preset === key ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {POT_PRESETS[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900">Work & Potential Controls</h4>
            <button
              onClick={() => selectPreset(preset)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showEArrows}
              onChange={(e) => setShowEArrows(e.target.checked)}
              className="rounded accent-sky-600"
            />
            Overlay perpendicular electric field arrows (E ⊥ equipotentials)
          </label>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="moved-q" className="font-semibold text-slate-800">
                Moved Test Charge q (from A → B)
              </label>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {movedChargeMicroC > 0 ? `+${movedChargeMicroC}` : movedChargeMicroC} µC
              </span>
            </div>
            <input
              id="moved-q"
              type="range"
              min={-5}
              max={5}
              step={0.5}
              value={movedChargeMicroC}
              onChange={(e) => setMovedChargeMicroC(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          {charges.length <= 2 && (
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

        <div className="border-t border-slate-200 pt-4 space-y-2.5">
          <h5 className="text-xs font-semibold text-slate-500">Dual-Probe Voltmeter & Work Readout</h5>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-slate-500">Potential V_A</div>
              <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                {formatWithSIPrefix(metrics.vA, 'V', 3)}
              </div>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-slate-500">Potential V_B</div>
              <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                {formatWithSIPrefix(metrics.vB, 'V', 3)}
              </div>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-slate-500">ΔV (V_B − V_A)</div>
              <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                {formatWithSIPrefix(metrics.deltaV, 'V', 3)}
              </div>
            </div>
            <div className="p-2.5 bg-sky-50 border border-sky-200 rounded-lg">
              <div className="text-sky-800">External Work (q ΔV)</div>
              <div className="text-sm font-mono font-semibold tabular-nums text-sky-950 mt-0.5">
                {formatWithSIPrefix(metrics.wExt, 'J', 3)}
              </div>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 font-mono tabular-nums">
            Field Work W_elec = −q ΔV = {formatWithSIPrefix(metrics.wElec, 'J', 3)}
          </p>
        </div>
      </div>
    </div>
  );
};
