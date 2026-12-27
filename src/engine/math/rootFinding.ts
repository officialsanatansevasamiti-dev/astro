/**
 * DG VEDIC ENGINE — Independent Mathematical Foundation
 * Module: Root Finding, Angle-Crossing Solvers & Numerical Interpolation
 *
 * Mathematical Basis:
 * - Brent-Dekker hybrid root-finding method (guaranteed convergence on bracketed interval).
 * - Wrapped circular angle crossing solver for 360° -> 0° transitions.
 * - Lagrange N-point polynomial interpolation (Meeus Ch. 3).
 */

import { normalizeSignedDeg } from './julian.ts';

/**
 * Finds a root of f(x) = 0 in bracket [a, b] where f(a)*f(b) <= 0
 * using Brent's method to tolerance tolX.
 */
export function findRootBrent(
  fn: (x: number) => number,
  a: number,
  b: number,
  tolX = 1e-8,
  maxIter = 64
): number | null {
  let xa = a;
  let xb = b;
  let fa = fn(xa);
  let fb = fn(xb);

  if (Math.abs(fa) <= 1e-13) return xa;
  if (Math.abs(fb) <= 1e-13) return xb;
  if (fa * fb > 0) return null;

  let xc = xa;
  let fc = fa;
  let d = xb - xa;
  let e = d;

  for (let iter = 0; iter < maxIter; iter++) {
    if (fb * fc > 0) {
      xc = xa;
      fc = fa;
      d = xb - xa;
      e = d;
    }
    if (Math.abs(fc) < Math.abs(fb)) {
      xa = xb;
      xb = xc;
      xc = xa;
      fa = fb;
      fb = fc;
      fc = fa;
    }

    const tol = 2.0 * Number.EPSILON * Math.abs(xb) + 0.5 * tolX;
    const xm = 0.5 * (xc - xb);

    if (Math.abs(xm) <= tol || Math.abs(fb) <= 1e-13) {
      return xb;
    }

    if (Math.abs(e) >= tol && Math.abs(fa) > Math.abs(fb)) {
      const s = fb / fa;
      let p: number;
      let q: number;
      if (xa === xc) {
        p = 2.0 * xm * s;
        q = 1.0 - s;
      } else {
        const q1 = fa / fc;
        const r = fb / fc;
        p = s * (2.0 * xm * q1 * (q1 - r) - (xb - xa) * (r - 1.0));
        q = (q1 - 1.0) * (r - 1.0) * (s - 1.0);
      }
      if (p > 0) q = -q;
      p = Math.abs(p);

      const min1 = 3.0 * xm * q - Math.abs(tol * q);
      const min2 = Math.abs(e * q);
      if (2.0 * p < (min1 < min2 ? min1 : min2)) {
        e = d;
        d = p / q;
      } else {
        d = xm;
        e = d;
      }
    } else {
      d = xm;
      e = d;
    }

    xa = xb;
    fa = fb;
    if (Math.abs(d) > tol) {
      xb += d;
    } else {
      xb += xm >= 0 ? tol : -tol;
    }
    fb = fn(xb);
  }

  return xb;
}

/**
 * Finds the exact JD when a circular angle function crosses `targetDeg` within [startJd, endJd].
 * Handles 360° wraparound safely by rejecting ±180° branch cuts.
 */
export function findNextAngleCrossing(
  angleFn: (jd: number) => number,
  targetDeg: number,
  startJd: number,
  maxSearchDays: number,
  stepDays = 0.05,
  tolDays = 1e-7
): number | null {
  const err = (jd: number) => normalizeSignedDeg(angleFn(jd) - targetDeg);
  let t0 = startJd;
  let v0 = err(t0);
  const endJd = startJd + maxSearchDays;

  while (t0 < endJd) {
    const t1 = Math.min(t0 + stepDays, endJd);
    const v1 = err(t1);

    // Sign change near 0° (not across the ±180° branch cut)
    if (v0 * v1 <= 0 && Math.abs(v1 - v0) < 90.0) {
      const root = findRootBrent(err, t0, t1, tolDays);
      if (root !== null) return root;
    }
    t0 = t1;
    v0 = v1;
  }

  return null;
}

/**
 * Finds the previous JD before `startJd` when a circular angle function crossed `targetDeg`.
 */
export function findPrevAngleCrossing(
  angleFn: (jd: number) => number,
  targetDeg: number,
  startJd: number,
  maxSearchDays: number,
  stepDays = 0.05,
  tolDays = 1e-7
): number | null {
  const err = (jd: number) => normalizeSignedDeg(angleFn(jd) - targetDeg);
  let t1 = startJd;
  let v1 = err(t1);
  const minJd = startJd - maxSearchDays;

  while (t1 > minJd) {
    const t0 = Math.max(t1 - stepDays, minJd);
    const v0 = err(t0);

    if (v0 * v1 <= 0 && Math.abs(v1 - v0) < 90.0) {
      const root = findRootBrent(err, t0, t1, tolDays);
      if (root !== null) return root;
    }
    t1 = t0;
    v1 = v0;
  }

  return null;
}

/**
 * Scans [startJd, endJd] for ALL crossings of any grid multiple `k * stepDeg`.
 * Used for chronological daily/monthly transition lists (Tithi, Nakshatra, Pada, Yoga, Karana, Lagna).
 */
export function findAllGridCrossings(
  angleFn: (jd: number) => number,
  gridSpanDeg: number,
  totalDivisions: number,
  startJd: number,
  endJd: number,
  scanStepDays = 1 / 48 // 30-minute scan resolution (well below shortest ~2h Lagna / ~6h Pada)
): Array<{ jd: number; fromIndex: number; toIndex: number; boundaryDeg: number }> {
  const results: Array<{
    jd: number;
    fromIndex: number;
    toIndex: number;
    boundaryDeg: number;
  }> = [];

  const getIndex = (deg: number) =>
    Math.floor((((deg % 360) + 360) % 360) / gridSpanDeg) % totalDivisions;

  let t0 = startJd;
  let a0 = angleFn(t0);
  let idx0 = getIndex(a0);

  while (t0 < endJd) {
    const t1 = Math.min(t0 + scanStepDays, endJd);
    const a1 = angleFn(t1);
    const idx1 = getIndex(a1);

    if (idx1 !== idx0) {
      const delta = normalizeSignedDeg(a1 - a0);
      // Determine intermediate boundary(ies) crossed
      const stepCount = Math.max(
        1,
        Math.min(
          totalDivisions,
          delta >= 0
            ? ((idx1 - idx0 + totalDivisions) % totalDivisions)
            : ((idx0 - idx1 + totalDivisions) % totalDivisions)
        )
      );

      for (let s = 0; s < stepCount; s++) {
        const fromIdx =
          delta >= 0
            ? (idx0 + s) % totalDivisions
            : (idx0 - s + totalDivisions) % totalDivisions;
        const toIdx =
          delta >= 0
            ? (fromIdx + 1) % totalDivisions
            : (fromIdx - 1 + totalDivisions) % totalDivisions;
        const boundaryIdx = delta >= 0 ? toIdx : fromIdx;
        const boundaryDeg = (boundaryIdx * gridSpanDeg) % 360;

        const root = findRootBrent(
          (jd) => normalizeSignedDeg(angleFn(jd) - boundaryDeg),
          t0,
          t1,
          1e-7
        );

        if (root !== null && root >= startJd && root <= endJd) {
          results.push({ jd: root, fromIndex: fromIdx, toIndex: toIdx, boundaryDeg });
        }
      }
    }

    t0 = t1;
    a0 = a1;
    idx0 = idx1;
  }

  results.sort((a, b) => a.jd - b.jd);
  return results;
}

/**
 * Lagrange N-point polynomial interpolation.
 */
export function lagrangeInterpolate(
  points: ReadonlyArray<readonly [number, number]>,
  x: number
): number {
  let y = 0;
  for (let i = 0; i < points.length; i++) {
    let li = 1;
    for (let j = 0; j < points.length; j++) {
      if (i !== j) {
        li *= (x - points[j][0]) / (points[i][0] - points[j][0]);
      }
    }
    y += points[i][1] * li;
  }
  return y;
}
