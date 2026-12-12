import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Plus, Minus } from 'lucide-react';
import { computeNetForceOnCharge, formatSci, PointCharge2D } from '../../utils/physics';

type PresetKey = 'repulsion' | 'attraction' | 'triangle' | 'equilibrium';

const PRESETS: Record<PresetKey, { label: string; charges: PointCharge2D[] }> = {
  repulsion: {
    label: 'Like Repulsion',
    charges: [
      { id: 'q1', label: 'q₁', qMicroC: 4, x: -0.6, y: 0 },
      { id: 'q2', label: 'q₂', qMicroC: 6, x: 0.6, y: 0 },
    ],
  },
  attraction: {
    label: 'Opposite Attraction',
    charges: [
      { id: 'q1', label: 'q₁', qMicroC: 5, x: -0.5, y: 0 },
      { id: 'q2', label: 'q₂', qMicroC: -5, x: 0.5, y: 0 },
    ],
  },
  triangle: {
    label: '2D Superposition',
    charges: [
      { id: 'q1', label: 'q₁', qMicroC: 4, x: 0, y: 0.55 },
      { id: 'q2', label: 'q₂', qMicroC: -5, x: -0.65, y: -0.45 },
      { id: 'q3', label: 'q₃', qMicroC: 5, x: 0.65, y: -0.45 },
    ],
  },
  equilibrium: {
    label: 'Null Force Balance',
    charges: [
      { id: 'q1', label: 'q₁', qMicroC: 2, x: -0.9, y: 0 },
      { id: 'q2', label: 'q₂', qMicroC: 8, x: 0.9, y: 0 },
      { id: 'q3', label: 'q₃', qMicroC: 1, x: -0.3, y: 0 },
    ],
  },
};

const WORLD_X_HALF = 1.6; // meters
const WORLD_Y_HALF = 1.05; // meters

export const CoulombSandboxSim: React.FC = () => {
  const [charges, setCharges] = useState<PointCharge2D[]>(PRESETS.triangle.charges);
  const [selectedId, setSelectedId] = useState<string>('q1');
  const [showComponents, setShowComponents] = useState<boolean>(true);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedCharge = useMemo(
    () => charges.find((c) => c.id === selectedId) ?? charges[0],
    [charges, selectedId]
  );

  const forceData = useMemo(() => {
    return charges.map((c) => ({
      charge: c,
      ...computeNetForceOnCharge(c, charges),
    }));
  }, [charges]);

  const selectedForce = useMemo(
    () => forceData.find((d) => d.charge.id === selectedCharge.id) ?? forceData[0],
    [forceData, selectedCharge.id]
  );

  const worldToCanvas = useCallback((wx: number, wy: number, w: number, h: number) => {
    const cx = ((wx + WORLD_X_HALF) / (2 * WORLD_X_HALF)) * w;
    const cy = ((WORLD_Y_HALF - wy) / (2 * WORLD_Y_HALF)) * h;
    return { cx, cy };
  }, []);

  const canvasToWorld = useCallback((cx: number, cy: number, w: number, h: number) => {
    const wx = (cx / w) * (2 * WORLD_X_HALF) - WORLD_X_HALF;
    const wy = WORLD_Y_HALF - (cy / h) * (2 * WORLD_Y_HALF);
    return {
      wx: Math.max(-1.45, Math.min(1.45, Number(wx.toFixed(2)))),
      wy: Math.max(-0.92, Math.min(0.92, Number(wy.toFixed(2)))),
    };
  }, []);

  const drawArrow = (
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    lineWidth: number,
    dashed = false
  ) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 4) return;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLen = Math.min(11, Math.max(6, len * 0.25));

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    if (dashed) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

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

    // Clear
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height);

    // Coordinate grid every 0.25 m
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let gx = -1.5; gx <= 1.5; gx += 0.25) {
      const { cx } = worldToCanvas(gx, 0, width, height);
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, height);
      ctx.stroke();
    }
    for (let gy = -1.0; gy <= 1.0; gy += 0.25) {
      const { cy } = worldToCanvas(0, gy, width, height);
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(width, cy);
      ctx.stroke();
    }

    // Center axes
    const origin = worldToCanvas(0, 0, width, height);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, origin.cy);
    ctx.lineTo(width, origin.cy);
    ctx.moveTo(origin.cx, 0);
    ctx.lineTo(origin.cx, height);
    ctx.stroke();

    // Dashed lines between charges with distance labels
    ctx.save();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    for (let i = 0; i < charges.length; i++) {
      for (let j = i + 1; j < charges.length; j++) {
        const a = charges[i];
        const b = charges[j];
        const pa = worldToCanvas(a.x, a.y, width, height);
        const pb = worldToCanvas(b.x, b.y, width, height);
        ctx.beginPath();
        ctx.moveTo(pa.cx, pa.cy);
        ctx.lineTo(pb.cx, pb.cy);
        ctx.stroke();

        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const mx = (pa.cx + pb.cx) / 2;
        const my = (pa.cy + pb.cy) / 2;
        ctx.fillStyle = '#475569';
        ctx.font = '500 11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`r=${dist.toFixed(2)}m`, mx, my - 6);
      }
    }
    ctx.restore();

    // Force vectors
    const scaleArrowLen = (magN: number) => {
      if (magN < 1e-6) return 0;
      // Logarithmic-like soft compression so 0.05 N to 5 N all stay visible on screen
      return Math.min(130, Math.max(22, 42 * Math.log10(1 + magN * 8)));
    };

    for (const item of forceData) {
      const pos = worldToCanvas(item.charge.x, item.charge.y, width, height);

      // Component arrows on selected charge only
      if (showComponents && item.charge.id === selectedCharge.id) {
        for (const comp of item.components) {
          if (comp.vector.magnitude < 1e-6) continue;
          const len = scaleArrowLen(comp.vector.magnitude);
          const ux = comp.vector.x / comp.vector.magnitude;
          const uy = comp.vector.y / comp.vector.magnitude;
          drawArrow(
            ctx,
            pos.cx,
            pos.cy,
            pos.cx + ux * len,
            pos.cy - uy * len,
            '#d97706',
            2,
            true
          );
        }
      }

      // Resultant Net Force Arrow
      if (item.net.magnitude > 1e-6) {
        const len = scaleArrowLen(item.net.magnitude);
        const ux = item.net.x / item.net.magnitude;
        const uy = item.net.y / item.net.magnitude;
        drawArrow(
          ctx,
          pos.cx,
          pos.cy,
          pos.cx + ux * len,
          pos.cy - uy * len,
          item.charge.id === selectedCharge.id ? '#059669' : '#0284c7',
          item.charge.id === selectedCharge.id ? 3 : 2
        );
      }
    }

    // Draw charges
    for (const c of charges) {
      const pos = worldToCanvas(c.x, c.y, width, height);
      const isSelected = c.id === selectedCharge.id;
      const isPos = c.qMicroC > 0;
      const isNeg = c.qMicroC < 0;
      const fill = isPos ? '#dc2626' : isNeg ? '#2563eb' : '#64748b';

      if (isSelected) {
        ctx.beginPath();
        ctx.arc(pos.cx, pos.cy, 25, 0, Math.PI * 2);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.beginPath();
      ctx.arc(pos.cx, pos.cy, 19, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.label, pos.cx, pos.cy - 4);
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillText(`${c.qMicroC > 0 ? '+' : ''}${c.qMicroC}µC`, pos.cx, pos.cy + 8);
    }
  }, [charges, forceData, selectedCharge.id, showComponents, worldToCanvas]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    for (const c of charges) {
      const pos = worldToCanvas(c.x, c.y, rect.width, rect.height);
      if (Math.hypot(px - pos.cx, py - pos.cy) <= 28) {
        setDraggingId(c.id);
        setSelectedId(c.id);
        canvas.setPointerCapture(e.pointerId);
        return;
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const { wx, wy } = canvasToWorld(px, py, rect.width, rect.height);
    setCharges((prev) => prev.map((c) => (c.id === draggingId ? { ...c, x: wx, y: wy } : c)));
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  const handlePreset = (key: PresetKey) => {
    const next = PRESETS[key].charges.map((c) => ({ ...c }));
    setCharges(next);
    setSelectedId(next[0].id);
  };

  const toggleThirdCharge = () => {
    if (charges.length >= 3) {
      const next = charges.slice(0, 2);
      setCharges(next);
      if (selectedId === 'q3') setSelectedId('q1');
    } else {
      setCharges((prev) => [...prev, { id: 'q3', label: 'q₃', qMicroC: 3, x: 0, y: 0.55 }]);
      setSelectedId('q3');
    }
  };

  const updateChargeValue = (id: string, val: number) => {
    setCharges((prev) => prev.map((c) => (c.id === id ? { ...c, qMicroC: val } : c)));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Canvas Stage */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-semibold text-slate-900">2D Coulomb Superposition Stage</h3>
            <p className="text-xs text-slate-500">Drag any charge sphere to change separation r and angle.</p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
              <span className="w-3 h-0.5 bg-emerald-600 inline-block" /> Net F ({selectedCharge.label})
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium">
              <span className="w-3 h-0.5 bg-amber-600 inline-block" /> Pairwise F
            </span>
          </div>
        </div>

        <div className="my-3 relative w-full h-[340px] border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
          />
        </div>

        {/* Preset Strip */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">Presets:</span>
          {(Object.keys(PRESETS) as PresetKey[]).map((key) => (
            <button
              key={key}
              onClick={() => handlePreset(key)}
              className="px-2.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors whitespace-nowrap"
            >
              {PRESETS[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Control & Vector Readout */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-slate-900">Charge Magnitudes & Options</h4>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleThirdCharge}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors whitespace-nowrap"
              >
                {charges.length >= 3 ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {charges.length >= 3 ? 'Remove q₃' : 'Add q₃'}
              </button>
              <button
                onClick={() => handlePreset('triangle')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Charge Sliders */}
          <div className="space-y-3">
            {charges.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`p-3 rounded-lg border transition-colors cursor-pointer ${
                  c.id === selectedCharge.id ? 'border-sky-500 bg-sky-50/40' : 'border-slate-200 bg-slate-50/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-900">
                    {c.label} at ({c.x.toFixed(2)} m, {c.y.toFixed(2)} m)
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {c.qMicroC > 0 ? `+${c.qMicroC}` : c.qMicroC} µC
                  </span>
                </div>
                <input
                  type="range"
                  min={-10}
                  max={10}
                  step={0.5}
                  value={c.qMicroC}
                  onChange={(e) => updateChargeValue(c.id, Number(e.target.value))}
                  aria-label={`Charge magnitude for ${c.label}`}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showComponents}
              onChange={(e) => setShowComponents(e.target.checked)}
              className="rounded accent-sky-600"
            />
            Show individual pairwise force vectors on {selectedCharge.label}
          </label>
        </div>

        {/* Live Vector Telemetry */}
        <div className="border-t border-slate-200 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-semibold text-slate-500">
              Net Electrostatic Force on {selectedCharge.label}
            </h5>
            <span className="text-xs font-mono font-semibold text-emerald-700 tabular-nums">
              |F_net| = {formatSci(selectedForce.net.magnitude, 3)} N
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-slate-500">F_x</div>
              <div className="font-mono font-semibold tabular-nums text-slate-900">
                {formatSci(selectedForce.net.x, 3)} N
              </div>
            </div>
            <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-slate-500">F_y</div>
              <div className="font-mono font-semibold tabular-nums text-slate-900">
                {formatSci(selectedForce.net.y, 3)} N
              </div>
            </div>
            <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-slate-500">Angle θ</div>
              <div className="font-mono font-semibold tabular-nums text-slate-900">
                {selectedForce.net.angleDeg.toFixed(1)}°
              </div>
            </div>
          </div>

          {selectedForce.components.length > 0 && (
            <div className="space-y-1 text-xs text-slate-600 font-mono tabular-nums">
              {selectedForce.components.map((comp) => (
                <div key={comp.sourceId} className="flex justify-between">
                  <span>
                    From {comp.sourceLabel} (r={comp.distance.toFixed(2)} m):
                  </span>
                  <span className="text-slate-900">
                    {formatSci(comp.vector.magnitude, 3)} N @ {comp.vector.angleDeg.toFixed(0)}°
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
