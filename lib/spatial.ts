import type { Storefront } from "./mallData";

export type SpatialRect = {
  x: number;
  z: number;
  halfWidth: number;
  halfDepth: number;
  rotation: number;
};

export type Collider = SpatialRect & {
  minLevel: number;
  maxLevel: number;
  label?: string;
};

export type WalkableZone = SpatialRect & {
  level: number;
};

export type InteriorZone = {
  id: string;
  name: string;
  level: number;
  x: number;
  z: number;
  rotation: number;
  width: number;
  depth: number;
  entryX: number;
  entryZ: number;
  insideX: number;
  insideZ: number;
  signature: string;
  archetype: string;
  hero: boolean;
};

export function localToWorld(store: Pick<Storefront, "x" | "z" | "rotation">, u: number, v: number) {
  const cosine = Math.cos(store.rotation);
  const sine = Math.sin(store.rotation);
  return {
    x: store.x + u * cosine + v * sine,
    z: store.z - u * sine + v * cosine,
  };
}

export function worldToLocal(rect: Pick<SpatialRect, "x" | "z" | "rotation">, x: number, z: number) {
  const dx = x - rect.x;
  const dz = z - rect.z;
  const cosine = Math.cos(rect.rotation);
  const sine = Math.sin(rect.rotation);
  return {
    u: dx * cosine - dz * sine,
    v: dx * sine + dz * cosine,
  };
}

export function pointInRect(rect: SpatialRect, x: number, z: number, inset = 0) {
  const local = worldToLocal(rect, x, z);
  return (
    Math.abs(local.u) <= Math.max(0, rect.halfWidth - inset) &&
    Math.abs(local.v) <= Math.max(0, rect.halfDepth - inset)
  );
}

export function circleIntersectsRect(rect: SpatialRect, x: number, z: number, radius: number) {
  const local = worldToLocal(rect, x, z);
  const closestU = Math.max(-rect.halfWidth, Math.min(rect.halfWidth, local.u));
  const closestV = Math.max(-rect.halfDepth, Math.min(rect.halfDepth, local.v));
  const du = local.u - closestU;
  const dv = local.v - closestV;
  return du * du + dv * dv < radius * radius;
}

export function pointInStore(store: Storefront, x: number, z: number, inset = 0.35) {
  const local = worldToLocal(
    { x: store.x, z: store.z, rotation: store.rotation },
    x,
    z,
  );
  return (
    Math.abs(local.u) <= Math.max(0, store.width / 2 - inset) &&
    local.v <= 1.4 &&
    local.v >= -store.depth + inset
  );
}

export function nearestStoreEntrance(
  stores: Storefront[],
  level: number,
  x: number,
  z: number,
  distance = 4.8,
): { store: Storefront; index: number; distance: number } | null {
  let best: { store: Storefront; index: number; distance: number } | null = null;
  stores.forEach((store, index) => {
    if (store.level !== level) return;
    const local = worldToLocal(
      { x: store.x, z: store.z, rotation: store.rotation },
      x,
      z,
    );
    const entranceWidth = store.category === "anchor" ? Math.min(12, Math.max(6, store.width * 0.18)) : Math.min(4, Math.max(2.2, store.width * 0.42));
    if (Math.abs(local.u) > entranceWidth * 0.64 || local.v < -1.5 || local.v > distance) return;
    const candidateDistance = Math.hypot(local.u, local.v);
    if (!best || candidateDistance < best.distance) best = { store, index, distance: candidateDistance };
  });
  return best;
}
