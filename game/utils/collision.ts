export interface Aabb {
  x: number;
  y: number;
  hw: number;
  hh: number;
}

/** Push a circle out of an axis-aligned box if overlapping. */
export function resolveCircleAabb(
  cx: number,
  cy: number,
  radius: number,
  box: Aabb,
): { x: number; y: number } {
  const closestX = Math.max(box.x - box.hw, Math.min(cx, box.x + box.hw));
  const closestY = Math.max(box.y - box.hh, Math.min(cy, box.y + box.hh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq >= radius * radius) return { x: cx, y: cy };
  const dist = Math.sqrt(distSq) || 0.001;
  const overlap = radius - dist;
  return { x: cx + (dx / dist) * overlap, y: cy + (dy / dist) * overlap };
}

export function circleOverlapsAabb(cx: number, cy: number, radius: number, box: Aabb): boolean {
  const closestX = Math.max(box.x - box.hw, Math.min(cx, box.x + box.hw));
  const closestY = Math.max(box.y - box.hh, Math.min(cy, box.y + box.hh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < radius * radius;
}

/** Closest hit along a segment against AABB obstacles (for aim line + projectile checks). */
export function segmentHitAabb(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  box: Aabb,
): { x: number; y: number; t: number } | null {
  const left = box.x - box.hw;
  const right = box.x + box.hw;
  const top = box.y - box.hh;
  const bottom = box.y + box.hh;

  const dx = x2 - x1;
  const dy = y2 - y1;
  let tMin = 0;
  let tMax = 1;

  const axes = [
    { p: -dx, q: x1 - left },
    { p: dx, q: right - x1 },
    { p: -dy, q: y1 - top },
    { p: dy, q: bottom - y1 },
  ];

  for (const { p, q } of axes) {
    if (Math.abs(p) < 1e-8) {
      if (q < 0) return null;
      continue;
    }
    const t = q / p;
    if (p < 0) tMin = Math.max(tMin, t);
    else tMax = Math.min(tMax, t);
    if (tMin > tMax) return null;
  }

  if (tMin < 0 || tMin > 1) return null;
  return { x: x1 + dx * tMin, y: y1 + dy * tMin, t: tMin };
}

export function linecastObstacles(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  obstacles: Aabb[],
): { x: number; y: number } | null {
  let best: { x: number; y: number; t: number } | null = null;
  for (const box of obstacles) {
    const hit = segmentHitAabb(x1, y1, x2, y2, box);
    if (!hit) continue;
    if (!best || hit.t < best.t) best = hit;
  }
  return best ? { x: best.x, y: best.y } : null;
}

export function circleOverlapsAny(cx: number, cy: number, radius: number, boxes: Aabb[]): boolean {
  return boxes.some((box) => circleOverlapsAabb(cx, cy, radius, box));
}

/** Move a circle by (dx,dy) without crossing AABB obstacles (sub-stepped + axis split). */
export function moveCircleWithObstacles(
  cx: number,
  cy: number,
  radius: number,
  dx: number,
  dy: number,
  boxes: Aabb[],
): { x: number; y: number } {
  if (boxes.length === 0) return { x: cx + dx, y: cy + dy };

  const dist = Math.hypot(dx, dy);
  if (dist < 0.001) {
    let x = cx;
    let y = cy;
    for (let pass = 0; pass < 8; pass++) {
      for (const box of boxes) {
        const next = resolveCircleAabb(x, y, radius, box);
        x = next.x;
        y = next.y;
      }
    }
    return { x, y };
  }

  const stepLen = Math.max(3, radius * 0.25);
  const steps = Math.max(1, Math.ceil(dist / stepLen));
  const stepDx = dx / steps;
  const stepDy = dy / steps;
  let x = cx;
  let y = cy;

  for (let i = 0; i < steps; i++) {
    x += stepDx;
    for (const box of boxes) {
      const next = resolveCircleAabb(x, y, radius, box);
      x = next.x;
      y = next.y;
    }
    y += stepDy;
    for (const box of boxes) {
      const next = resolveCircleAabb(x, y, radius, box);
      x = next.x;
      y = next.y;
    }
  }

  for (let pass = 0; pass < 10; pass++) {
    for (const box of boxes) {
      const next = resolveCircleAabb(x, y, radius, box);
      x = next.x;
      y = next.y;
    }
  }
  return { x, y };
}
