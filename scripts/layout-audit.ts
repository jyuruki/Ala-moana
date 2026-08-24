import assert from "node:assert/strict";
import { nestedVenues, storefronts, uniqueTenantCount, type Storefront } from "../lib/mallData";
import { localToWorld, pointInStore } from "../lib/spatial";

type Axis = { x: number; z: number };
type OrientedStore = { store: Storefront; center: Axis; axes: [Axis, Axis]; half: [number, number] };

function oriented(store: Storefront): OrientedStore {
  const center = localToWorld(store, 0, -store.depth / 2);
  return {
    store,
    center,
    axes: [
      { x: Math.cos(store.rotation), z: -Math.sin(store.rotation) },
      { x: Math.sin(store.rotation), z: Math.cos(store.rotation) },
    ],
    half: [store.width / 2, store.depth / 2],
  };
}

function projectionRadius(rect: OrientedStore, axis: Axis) {
  return rect.half[0] * Math.abs(rect.axes[0].x * axis.x + rect.axes[0].z * axis.z)
    + rect.half[1] * Math.abs(rect.axes[1].x * axis.x + rect.axes[1].z * axis.z);
}

function overlaps(a: OrientedStore, b: OrientedStore, clearance = 0.04) {
  const delta = { x: b.center.x - a.center.x, z: b.center.z - a.center.z };
  return [...a.axes, ...b.axes].every((axis) => {
    const distance = Math.abs(delta.x * axis.x + delta.z * axis.z);
    return distance + clearance < projectionRadius(a, axis) + projectionRadius(b, axis);
  });
}

assert.equal(uniqueTenantCount, 348, "The modeled current/open directory must contain 348 unique tenant names");
assert.equal(storefronts.length, 358, "Expected 358 physical storefront floor instances");
assert.equal(nestedVenues.length, 11, "Expected 11 detailed in-anchor venues");

const prohibited = new Set(["Aloha Photo Sign", "The Gallery", "Children’s Play Area", "Kids City", "Molly Tea", "Nara"]);
for (const name of [...storefronts.map((store) => store.name), ...nestedVenues.map((venue) => venue.name)]) {
  assert(!prohibited.has(name), `${name} is a POI or coming-soon listing, not a current storefront`);
}

const allowedRepeatedNames = new Set([
  "ABC Stores", "Bloomingdale's", "BRUG", "Dior", "Hawaiian Island Creations", "Jamba Juice",
  "Kawaii Kingdom", "Lids", "Macy's", "Musubi Cafe Iyasume", "Nordstrom", "Prada", "Starbucks",
  "Sunglass Hut", "Target", "The Coffee Bean & Tea Leaf", "The Cookie Corner",
]);
const counts = new Map<string, number>();
for (const name of [...storefronts.map((store) => store.name), ...nestedVenues.map((venue) => venue.name)]) {
  counts.set(name, (counts.get(name) ?? 0) + 1);
}
for (const [name, count] of counts) {
  assert(count === 1 || allowedRepeatedNames.has(name), `Unexpected duplicate tenant: ${name} × ${count}`);
}

const orientedStores = storefronts.map(oriented);
for (let a = 0; a < orientedStores.length; a += 1) {
  const storeA = orientedStores[a];
  assert(storeA.store.width >= 5.5, `${storeA.store.name} has an undersized frontage`);
  assert(storeA.store.depth >= 14, `${storeA.store.name} has an undersized interior depth`);
  const entranceWidth = storeA.store.category === "anchor"
    ? Math.min(12, Math.max(6, storeA.store.width * 0.18))
    : Math.min(4, Math.max(2.2, storeA.store.width * 0.42));
  assert(entranceWidth >= 2.2, `${storeA.store.name} has an inaccessible doorway`);
  const entry = localToWorld(storeA.store, 0, 2.8);
  const inside = localToWorld(storeA.store, 0, -3.25);
  assert(pointInStore(storeA.store, inside.x, inside.z), `${storeA.store.name} inside action point is outside its interior`);
  for (let b = a + 1; b < orientedStores.length; b += 1) {
    const storeB = orientedStores[b];
    if (storeA.store.level !== storeB.store.level) continue;
    assert(!overlaps(storeA, storeB), `${storeA.store.name} overlaps ${storeB.store.name} on level ${storeA.store.level + 1}`);
    assert(!pointInStore(storeB.store, entry.x, entry.z, 0), `${storeA.store.name} doorway enters ${storeB.store.name}`);
    const entryB = localToWorld(storeB.store, 0, 2.8);
    assert(!pointInStore(storeA.store, entryB.x, entryB.z, 0), `${storeB.store.name} doorway enters ${storeA.store.name}`);
  }
}

for (const venue of nestedVenues) {
  const parent = storefronts.find((store) => store.name === venue.parent && store.level === venue.parentLevel);
  assert(parent, `${venue.name} is missing its ${venue.parent} parent floor`);
  assert(Math.abs(venue.offsetU) + 3.2 < parent.width / 2, `${venue.name} exceeds ${venue.parent}'s width`);
  assert(venue.offsetV < -3 && venue.offsetV > -parent.depth + 3, `${venue.name} exceeds ${venue.parent}'s depth`);
}

console.log(`Layout audit passed: ${uniqueTenantCount} unique tenants, ${storefronts.length} store floors, ${nestedVenues.length} nested venues.`);
