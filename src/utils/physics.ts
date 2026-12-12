export const K_COULOMB = 8.9875517923e9; // N·m²/C²
export const K_APPROX = 8.99e9; // N·m²/C²
export const EPSILON_0 = 8.8541878128e-12; // C²/(N·m²) or F/m
export const ELEMENTARY_CHARGE = 1.602176634e-19; // C
export const ELECTRON_MASS = 9.1093837015e-31; // kg
export const PROTON_MASS = 1.67262192369e-27; // kg

export interface PointCharge2D {
  id: string;
  label: string;
  qMicroC: number; // microcoulombs (µC)
  x: number; // meters
  y: number; // meters
}

export interface Vector2D {
  x: number;
  y: number;
  magnitude: number;
  angleDeg: number;
}

/**
 * Compute Coulomb force exerted on target charge by all other charges in 2D.
 * Positions in meters, charges in microcoulombs (µC).
 * Returns force in Newtons (N).
 */
export function computeNetForceOnCharge(
  target: PointCharge2D,
  allCharges: PointCharge2D[],
  minDistMeters = 0.04
): {
  net: Vector2D;
  components: Array<{ sourceId: string; sourceLabel: string; vector: Vector2D; distance: number }>;
} {
  let fx = 0;
  let fy = 0;
  const components: Array<{
    sourceId: string;
    sourceLabel: string;
    vector: Vector2D;
    distance: number;
  }> = [];

  const qTarget = target.qMicroC * 1e-6;

  for (const source of allCharges) {
    if (source.id === target.id) continue;
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const rawDist = Math.hypot(dx, dy);
    const dist = Math.max(rawDist, minDistMeters);
    const qSource = source.qMicroC * 1e-6;

    // F = k * q1 * q2 / r^2 along unit vector from source to target
    const fSigned = (K_COULOMB * qTarget * qSource) / (dist * dist);
    const ux = rawDist > 1e-9 ? dx / rawDist : 1;
    const uy = rawDist > 1e-9 ? dy / rawDist : 0;

    const compFx = fSigned * ux;
    const compFy = fSigned * uy;
    fx += compFx;
    fy += compFy;

    components.push({
      sourceId: source.id,
      sourceLabel: source.label,
      distance: rawDist,
      vector: {
        x: compFx,
        y: compFy,
        magnitude: Math.hypot(compFx, compFy),
        angleDeg: normalizeAngleDeg((Math.atan2(compFy, compFx) * 180) / Math.PI),
      },
    });
  }

  return {
    net: {
      x: fx,
      y: fy,
      magnitude: Math.hypot(fx, fy),
      angleDeg: normalizeAngleDeg((Math.atan2(fy, fx) * 180) / Math.PI),
    },
    components,
  };
}

/**
 * Compute Electric Field E (N/C) and Electric Potential V (V) at (x, y) in meters.
 */
export function computeFieldAndPotentialAt(
  x: number,
  y: number,
  charges: PointCharge2D[],
  softeningMeters = 0.05
): { ex: number; ey: number; eMag: number; angleDeg: number; potentialV: number } {
  let ex = 0;
  let ey = 0;
  let potentialV = 0;

  for (const c of charges) {
    const dx = x - c.x;
    const dy = y - c.y;
    const r2Raw = dx * dx + dy * dy;
    const rRaw = Math.sqrt(r2Raw);
    const rEff = Math.max(rRaw, softeningMeters);
    const q = c.qMicroC * 1e-6;

    const eScalar = (K_COULOMB * q) / (rEff * rEff * rEff);
    if (rRaw > 1e-9) {
      ex += eScalar * dx;
      ey += eScalar * dy;
    }
    potentialV += (K_COULOMB * q) / rEff;
  }

  return {
    ex,
    ey,
    eMag: Math.hypot(ex, ey),
    angleDeg: normalizeAngleDeg((Math.atan2(ey, ex) * 180) / Math.PI),
    potentialV,
  };
}

export function normalizeAngleDeg(deg: number): number {
  let a = deg % 360;
  if (a < 0) a += 360;
  return a;
}

/**
 * Parse student numerical input including scientific notation like:
 * "4.5e-6", "4.5E6", "4.5 x 10^-6", "4.5 * 10^-6", "-3.2×10^4", "0.0045"
 */
export function parseScientificInput(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/,/g, '')
    .replace(/\s+/g, '')
    .replace(/×/g, '*')
    .replace(/[xX]\*?10\^/g, 'e')
    .replace(/\*10\^/g, 'e')
    .replace(/10\^/g, '1e')
    .replace(/\(([^)]+)\)/g, '$1');

  if (!cleaned) return null;
  // Support basic e notation or direct numeric
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(cleaned)) {
    return null;
  }
  const val = Number(cleaned);
  return Number.isFinite(val) ? val : null;
}

export function isWithinTolerance(
  userValue: number,
  expectedValue: number,
  tolerancePercent: number
): boolean {
  if (expectedValue === 0) {
    return Math.abs(userValue) <= 1e-9;
  }
  const relError = Math.abs(userValue - expectedValue) / Math.abs(expectedValue);
  return relError <= tolerancePercent / 100;
}

export function formatSci(value: number, sigFigs = 3): string {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) < 1e-30) return '0';
  const abs = Math.abs(value);
  if (abs >= 0.01 && abs < 10000) {
    return Number(value.toPrecision(sigFigs)).toString();
  }
  const expStr = value.toExponential(sigFigs - 1);
  const [mantissa, exp] = expStr.split('e');
  const cleanExp = exp.replace('+', '');
  return `${mantissa} × 10^${cleanExp}`;
}

export function formatWithSIPrefix(value: number, baseUnit: string, sigFigs = 3): string {
  if (!Number.isFinite(value)) return `— ${baseUnit}`;
  if (Math.abs(value) < 1e-30) return `0 ${baseUnit}`;

  const prefixes = [
    { factor: 1e9, prefix: 'G' },
    { factor: 1e6, prefix: 'M' },
    { factor: 1e3, prefix: 'k' },
    { factor: 1, prefix: '' },
    { factor: 1e-3, prefix: 'm' },
    { factor: 1e-6, prefix: 'µ' },
    { factor: 1e-9, prefix: 'n' },
    { factor: 1e-12, prefix: 'p' },
  ];

  const abs = Math.abs(value);
  for (const item of prefixes) {
    if (abs >= item.factor * 0.999) {
      const scaled = value / item.factor;
      return `${Number(scaled.toPrecision(sigFigs))} ${item.prefix}${baseUnit}`;
    }
  }
  return `${formatSci(value, sigFigs)} ${baseUnit}`;
}
