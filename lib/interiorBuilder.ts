import * as THREE from "three";
import { getInteriorProfile, type InteriorProfile } from "./interiorData";
import { LEVEL_HEIGHT, nestedVenues, type NestedVenue, type Storefront } from "./mallData";
import { localToWorld, type Collider, type InteriorZone } from "./spatial";

type BoxSpec = {
  size: [number, number, number];
  position: [number, number, number];
  rotation: number;
  color: string;
};

type SignSpec = {
  store: Storefront;
  profile: InteriorProfile;
};

type Queues = {
  shell: BoxSpec[];
  fixtures: BoxSpec[];
  products: BoxSpec[];
  metal: BoxSpec[];
  glass: BoxSpec[];
  lights: BoxSpec[];
};

export type DetailedInteriorBuild = {
  zones: InteriorZone[];
  setActiveLevel: (level: number) => void;
  setLightMode: (mode: "day" | "dusk" | "night") => void;
};

const boxGeometry = new THREE.BoxGeometry(1, 1, 1);

function addSignAtlasPage(parent: THREE.Object3D, signs: SignSpec[], level: number, page: number) {
  if (!signs.length) return;
  const atlasSize = 1024;
  const cellWidth = 170;
  const cellHeight = 48;
  const columns = 6;
  const canvas = document.createElement("canvas");
  canvas.width = atlasSize;
  canvas.height = atlasSize;
  const context = canvas.getContext("2d")!;
  context.clearRect(0, 0, atlasSize, atlasSize);

  const positions: number[] = [];
  const uvs: number[] = [];
  signs.forEach(({ store, profile }, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const left = column * cellWidth;
    const top = row * cellHeight;
    context.fillStyle = profile.archetype === "food" ? "#5c3324" : "#152124";
    context.fillRect(left, top, cellWidth - 2, cellHeight - 2);
    context.fillStyle = profile.accent;
    context.fillRect(left, top, cellWidth - 2, 4);
    context.fillRect(left, top + cellHeight - 5, cellWidth - 2, 3);
    context.strokeStyle = "rgba(255,255,255,.2)";
    context.strokeRect(left + 1, top + 1, cellWidth - 4, cellHeight - 4);
    let fontSize = store.name.length > 27 ? 12 : store.name.length > 18 ? 15 : 19;
    context.font = `650 ${fontSize}px Arial, sans-serif`;
    while (context.measureText(store.name).width > cellWidth - 22 && fontSize > 10) {
      fontSize -= 1;
      context.font = `650 ${fontSize}px Arial, sans-serif`;
    }
    context.fillStyle = "#fffdf5";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(store.name, left + cellWidth / 2 - 1, top + cellHeight / 2 + 2);

    const center = localToWorld(store, 0, 0.075);
    const rightX = Math.cos(store.rotation);
    const rightZ = -Math.sin(store.rotation);
    const halfWidth = store.width * 0.41;
    const halfHeight = 1.025;
    const y = store.level * LEVEL_HEIGHT + 4.55;
    const leftX = center.x - rightX * halfWidth;
    const leftZ = center.z - rightZ * halfWidth;
    const rightWorldX = center.x + rightX * halfWidth;
    const rightWorldZ = center.z + rightZ * halfWidth;
    positions.push(
      leftX, y - halfHeight, leftZ,
      rightWorldX, y - halfHeight, rightWorldZ,
      rightWorldX, y + halfHeight, rightWorldZ,
      leftX, y - halfHeight, leftZ,
      rightWorldX, y + halfHeight, rightWorldZ,
      leftX, y + halfHeight, leftZ,
    );
    const u0 = (left + 1) / atlasSize;
    const u1 = (left + cellWidth - 3) / atlasSize;
    const v1 = 1 - (top + 1) / atlasSize;
    const v0 = 1 - (top + cellHeight - 3) / atlasSize;
    uvs.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeBoundingSphere();
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: false, side: THREE.DoubleSide, toneMapped: false });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = `Store sign atlas · level ${level + 1} · page ${page + 1}`;
  mesh.userData.disposeGeometry = true;
  parent.add(mesh);
}

function addSignAtlases(parent: THREE.Object3D, signs: SignSpec[], level: number) {
  const atlasCapacity = 6 * Math.floor(1024 / 48);
  for (let start = 0, page = 0; start < signs.length; start += atlasCapacity, page += 1) {
    addSignAtlasPage(parent, signs.slice(start, start + atlasCapacity), level, page);
  }
}

function queueLocal(
  queue: BoxSpec[],
  store: Storefront,
  colliders: Collider[],
  size: [number, number, number],
  local: [number, number, number],
  color: string,
  localRotation = 0,
  collider = false,
  label?: string,
) {
  const point = localToWorld(store, local[0], local[2]);
  const rotation = store.rotation + localRotation;
  queue.push({
    size,
    position: [point.x, store.level * LEVEL_HEIGHT + local[1], point.z],
    rotation,
    color,
  });
  if (collider) {
    colliders.push({
      x: point.x,
      z: point.z,
      halfWidth: size[0] / 2,
      halfDepth: size[2] / 2,
      rotation,
      minLevel: store.level,
      maxLevel: store.level,
      label: label ?? store.name,
    });
  }
}

function flushBoxes(parent: THREE.Object3D, specs: BoxSpec[], material: THREE.Material, name: string) {
  if (!specs.length) return null;
  const mesh = new THREE.InstancedMesh(boxGeometry, material, specs.length);
  mesh.name = name;
  const helper = new THREE.Object3D();
  specs.forEach((spec, index) => {
    helper.position.set(...spec.position);
    helper.rotation.set(0, spec.rotation, 0);
    helper.scale.set(...spec.size);
    helper.updateMatrix();
    mesh.setMatrixAt(index, helper.matrix);
    mesh.setColorAt(index, new THREE.Color(spec.color));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingBox();
  mesh.computeBoundingSphere();
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addShelf(
  queues: Queues,
  store: Storefront,
  colliders: Collider[],
  profile: InteriorProfile,
  u: number,
  v: number,
  width: number,
  rotation = 0,
) {
  queueLocal(queues.fixtures, store, colliders, [width, 2.35, 0.78], [u, 1.2, v], profile.fixture, rotation, true, `${store.name} shelving`);
  for (let row = 0; row < 3; row += 1) {
    const color = profile.productColors[(row + Math.abs(Math.round(u * 3 + v))) % profile.productColors.length];
    queueLocal(queues.products, store, colliders, [width * 0.87, 0.24, 0.66], [u, 0.48 + row * 0.67, v - 0.02], color, rotation);
  }
}

function addTable(
  queues: Queues,
  store: Storefront,
  colliders: Collider[],
  profile: InteriorProfile,
  u: number,
  v: number,
  width: number,
  depth: number,
  color = profile.fixture,
  collide = true,
) {
  queueLocal(queues.fixtures, store, colliders, [width, 0.14, depth], [u, 1.02, v], color, 0, collide, `${store.name} display table`);
  for (const legU of [-width * 0.35, width * 0.35]) {
    queueLocal(queues.metal, store, colliders, [0.11, 0.9, 0.11], [u + legU, 0.52, v], profile.metal);
  }
}

function addProductBlocks(queues: Queues, store: Storefront, profile: InteriorProfile, u: number, v: number, width: number, count = 4) {
  for (let index = 0; index < count; index += 1) {
    const across = u - width * 0.38 + (index / Math.max(1, count - 1)) * width * 0.76;
    queueLocal(
      queues.products,
      store,
      [],
      [Math.max(0.16, width / (count * 2.5)), 0.12 + (index % 2) * 0.06, 0.28],
      [across, 1.18, v],
      profile.productColors[index % profile.productColors.length],
    );
  }
}

function addApparel(queues: Queues, store: Storefront, colliders: Collider[], profile: InteriorProfile) {
  const width = Math.min(2.8, Math.max(1.3, store.width * 0.27));
  const tableV = -Math.min(store.depth - 3, 7.5);
  const rows = Math.max(2, Math.min(6, Math.floor((store.depth - 6) / 3.4)));
  for (let row = 0; row < rows; row += 1) {
    const v = -4.8 - row * 3.2;
    if (Math.abs(v - tableV) < 1.8) continue;
    for (const side of [-1, 1]) {
      const u = side * Math.max(1.55, store.width * 0.27);
      queueLocal(queues.metal, store, colliders, [width, 0.12, 0.12], [u, 1.75, v], profile.metal, 0, true, `${store.name} apparel rack`);
      queueLocal(queues.metal, store, colliders, [0.1, 1.55, 0.1], [u - width * 0.42, 0.94, v], profile.metal);
      queueLocal(queues.metal, store, colliders, [0.1, 1.55, 0.1], [u + width * 0.42, 0.94, v], profile.metal);
      for (let item = 0; item < 5; item += 1) {
        queueLocal(queues.products, store, colliders, [width / 7, 0.95, 0.12], [u - width * 0.36 + item * width * 0.18, 1.2, v], profile.productColors[(row + item) % profile.productColors.length]);
      }
    }
  }
  addTable(queues, store, colliders, profile, 0, tableV, Math.min(3, store.width * 0.42), 1.4, profile.fixture, true);
  addProductBlocks(queues, store, profile, 0, tableV, Math.min(3, store.width * 0.42), 6);
  queueLocal(queues.fixtures, store, colliders, [Math.min(3.8, store.width * 0.38), 2.4, 0.75], [store.width * 0.27, 1.2, -store.depth + 1.1], profile.wall, 0, true, `${store.name} fitting rooms`);
}

function addLuxury(queues: Queues, store: Storefront, colliders: Collider[], profile: InteriorProfile) {
  const narrow = store.width < 7;
  const seatU = narrow ? -store.width * 0.28 : 0;
  const seatV = -store.depth * 0.58;
  const rows = Math.max(2, Math.min(5, Math.floor(store.depth / 4.8)));
  for (let row = 0; row < rows; row += 1) {
    const v = -4.5 - row * 4.2;
    if (Math.abs(v - seatV) < 2.25) continue;
    for (const side of [-1, 1]) {
      const u = side * Math.max(1.45, store.width * 0.28);
      queueLocal(queues.fixtures, store, colliders, [1.25, 0.85, 1.25], [u, 0.46, v], profile.fixture, 0, true, `${store.name} plinth`);
      queueLocal(queues.products, store, colliders, [0.55, 0.5, 0.34], [u, 1.15, v], profile.productColors[(row + (side > 0 ? 1 : 0)) % profile.productColors.length]);
    }
  }
  queueLocal(queues.fixtures, store, colliders, [narrow ? 1.2 : Math.min(3.3, store.width * 0.44), 0.68, narrow ? 1.05 : 1.35], [seatU, 0.38, seatV], profile.accent, 0, true, `${store.name} salon seating`);
  queueLocal(queues.lights, store, colliders, [store.width * 0.64, 2.8, 0.08], [0, 3.35, -store.depth + 0.31], profile.accent);
}

function addTechnology(queues: Queues, store: Storefront, colliders: Collider[], profile: InteriorProfile) {
  const rows = Math.max(2, Math.min(6, Math.floor((store.depth - 4) / 3.4)));
  for (let row = 0; row < rows; row += 1) {
    const v = -4.2 - row * 3.3;
    if (store.name === "Tesla" && Math.abs(v + store.depth * 0.52) < 4.2) continue;
    if (store.width <= 8 && row === 0) continue;
    const sides = store.width <= 8 ? [row % 2 === 0 ? 1 : -1] : [-1, 1];
    for (const side of sides) {
      const u = side * (store.width <= 8 ? Math.max(1.25, store.width * 0.22) : store.width * 0.25);
      const tableWidth = store.width <= 8 ? 1.55 : Math.min(3.2, store.width * 0.3);
      addTable(queues, store, colliders, profile, u, v, tableWidth, 1.35, profile.fixture, true);
      addProductBlocks(queues, store, profile, u, v, tableWidth, 4);
    }
  }
  queueLocal(queues.lights, store, colliders, [store.width * 0.7, 2.65, 0.07], [0, 3.35, -store.depth + 0.3], profile.accent);
}

function addGridStore(queues: Queues, store: Storefront, colliders: Collider[], profile: InteriorProfile) {
  const anchor = store.category === "anchor";
  const acrossCount = anchor ? Math.min(10, Math.max(4, Math.floor(store.width / 8))) : store.width > 9 ? 2 : 1;
  const depthCount = anchor ? Math.min(8, Math.max(4, Math.floor((store.depth - 7) / 7))) : Math.min(5, Math.max(2, Math.floor((store.depth - 6) / 4.5)));
  for (let across = 0; across < acrossCount; across += 1) {
    const u = acrossCount === 1 ? 0 : -store.width * 0.39 + (across / (acrossCount - 1)) * store.width * 0.78;
    if (Math.abs(u) < (anchor ? 3.2 : 1.15)) continue;
    for (let row = 0; row < depthCount; row += 1) {
      const v = -5.2 - row * ((store.depth - 8) / Math.max(1, depthCount - 1));
      if (store.name === "Foodland Farms" && v < -7 && v > -16) continue;
      if (store.name === "Target" && v > -7) continue;
      if (nestedVenues.some((venue) => venue.parent === store.name && venue.parentLevel === store.level && Math.hypot(venue.offsetU - u, venue.offsetV - v) < 5.5)) continue;
      addShelf(queues, store, colliders, profile, u, v, Math.min(anchor ? 4.2 : 2.8, store.width / Math.max(2, acrossCount) * 0.68));
    }
  }
  const counterWidth = Math.min(anchor ? 12 : 3.8, store.width * 0.42);
  queueLocal(queues.fixtures, store, colliders, [counterWidth, 1.05, 1], [store.width * 0.27, 0.55, -store.depth + 1.35], profile.accent, 0, true, `${store.name} checkout`);
}

function addNestedVenue(
  queues: Queues,
  signs: SignSpec[],
  parent: Storefront,
  venue: NestedVenue,
  venueIndex: number,
  colliders: Collider[],
  zones: InteriorZone[],
) {
  const profile = getInteriorProfile({ name: venue.name, category: venue.category });
  const counterWidth = Math.min(6.2, Math.max(4.4, parent.width * 0.1));
  queueLocal(queues.fixtures, parent, colliders, [counterWidth, 1.1, 1.25], [venue.offsetU, 0.62, venue.offsetV], profile.fixture, 0, true, `${venue.name} counter`);
  queueLocal(queues.glass, parent, colliders, [counterWidth * 0.8, 0.62, 0.08], [venue.offsetU, 1.34, venue.offsetV + 0.58], profile.accent);
  queueLocal(queues.lights, parent, colliders, [counterWidth * 0.78, 1.15, 0.08], [venue.offsetU, 3.8, venue.offsetV - 0.72], profile.accent);
  for (let product = -2; product <= 2; product += 1) {
    queueLocal(queues.products, parent, colliders, [0.5, 0.42 + Math.abs(product % 2) * 0.12, 0.44], [venue.offsetU + product * counterWidth * 0.15, 1.28, venue.offsetV], profile.productColors[(product + 5) % profile.productColors.length]);
  }

  const signPoint = localToWorld(parent, venue.offsetU, venue.offsetV - 0.72);
  signs.push({
    store: {
      name: venue.name,
      level: parent.level,
      x: signPoint.x,
      z: signPoint.z,
      rotation: parent.rotation,
      width: counterWidth,
      depth: 2,
      wing: parent.wing,
      category: venue.category,
      color: profile.accent,
    },
    profile,
  });

  const visitorPoint = localToWorld(parent, venue.offsetU, venue.offsetV + 2.45);
  zones.push({
    id: `venue-${venueIndex}`,
    name: venue.name,
    level: parent.level,
    x: visitorPoint.x,
    z: visitorPoint.z,
    rotation: parent.rotation,
    width: Math.min(5.2, counterWidth),
    depth: 2.8,
    entryX: visitorPoint.x,
    entryZ: visitorPoint.z,
    insideX: visitorPoint.x,
    insideZ: visitorPoint.z,
    signature: venue.detail,
    archetype: profile.archetype,
    hero: profile.hero,
  });
}

function addFood(queues: Queues, store: Storefront, colliders: Collider[], profile: InteriorProfile) {
  const counterWidth = Math.max(2.2, store.width * 0.68);
  queueLocal(queues.fixtures, store, colliders, [counterWidth, 1.1, 1.2], [0, 0.62, -store.depth * 0.63], profile.fixture, 0, true, `${store.name} service counter`);
  queueLocal(queues.glass, store, colliders, [counterWidth * 0.72, 0.62, 0.06], [0, 1.35, -store.depth * 0.63 + 0.58], profile.accent);
  const menuCount = Math.max(2, Math.min(5, Math.floor(store.width / 2.1)));
  for (let menu = 0; menu < menuCount; menu += 1) {
    const u = -store.width * 0.32 + (menu / Math.max(1, menuCount - 1)) * store.width * 0.64;
    queueLocal(queues.lights, store, colliders, [Math.min(1.6, store.width / menuCount * 0.78), 0.78, 0.07], [u, 4.45, -store.depth + 0.3], profile.productColors[menu % profile.productColors.length]);
  }
  if (!/GEN Korean BBQ|Tanaka of Tokyo/.test(store.name)) {
    for (const side of [-1, 1]) {
      const u = side * Math.max(1.5, store.width * 0.27);
      addTable(queues, store, colliders, profile, u, -4.6, Math.min(1.5, store.width * 0.22), 1.25, profile.fixture, true);
      queueLocal(queues.fixtures, store, colliders, [1.25, 0.48, 0.5], [u, 0.28, -3.6], profile.accent, 0, true, `${store.name} seating`);
    }
  }
  queueLocal(queues.metal, store, colliders, [store.width * 0.58, 1.1, 0.7], [0, 1.1, -store.depth + 1.15], profile.metal);
}

function addEntertainment(queues: Queues, store: Storefront, colliders: Collider[], profile: InteriorProfile) {
  const rows = Math.max(2, Math.min(7, Math.floor((store.depth - 5) / 2.8)));
  for (let row = 0; row < rows; row += 1) {
    const v = -4.2 - row * 2.65;
    for (const side of [-1, 1]) {
      const u = side * Math.max(1.45, store.width * 0.28);
      queueLocal(queues.fixtures, store, colliders, [1.05, 1.9, 0.9], [u, 0.98, v], profile.fixture, 0, true, `${store.name} activity fixture`);
      queueLocal(queues.lights, store, colliders, [0.72, 0.62, 0.06], [u, 1.45, v + 0.46], profile.productColors[(row + (side > 0 ? 1 : 0)) % profile.productColors.length]);
    }
  }
  queueLocal(queues.lights, store, colliders, [store.width * 0.7, 1.3, 0.07], [0, 4.6, -store.depth + 0.3], profile.accent);
}

function addBeautyOrJewelry(queues: Queues, store: Storefront, colliders: Collider[], profile: InteriorProfile) {
  const rows = Math.max(2, Math.min(6, Math.floor((store.depth - 6) / 3.6)));
  for (let row = 0; row < rows; row += 1) {
    const v = -4.7 - row * 3.4;
    for (const side of [-1, 1]) {
      const u = side * Math.max(1.4, store.width * 0.27);
      const glassTop = profile.archetype === "jewelry";
      queueLocal(queues.fixtures, store, colliders, [Math.min(2.2, store.width * 0.3), 0.82, 0.9], [u, 0.46, v], profile.fixture, 0, true, `${store.name} display case`);
      queueLocal(glassTop ? queues.glass : queues.products, store, colliders, [Math.min(1.95, store.width * 0.27), 0.12, 0.72], [u, 0.94, v], profile.productColors[row % profile.productColors.length]);
    }
  }
  queueLocal(queues.lights, store, colliders, [store.width * 0.72, 2.4, 0.07], [0, 3.3, -store.depth + 0.3], profile.accent);
}

function addHomeOrService(queues: Queues, store: Storefront, colliders: Collider[], profile: InteriorProfile) {
  const back = -Math.min(store.depth - 3, 8.5);
  const narrow = store.width < 7;
  const featureU = narrow ? -store.width * 0.24 : 0;
  queueLocal(queues.fixtures, store, colliders, [narrow ? 1.45 : Math.min(3.8, store.width * 0.55), 0.74, 1.25], [featureU, 0.42, back], profile.accent, 0, true, `${store.name} seating`);
  addTable(queues, store, colliders, profile, featureU, back + 2.2, narrow ? 1.35 : Math.min(2.4, store.width * 0.4), 1.1, profile.fixture, true);
  for (const side of [-1, 1]) {
    addShelf(queues, store, colliders, profile, side * Math.max(1.45, store.width * 0.3), -store.depth + 1.1, Math.min(2.4, store.width * 0.25));
  }
}

function addFootwearOrSurf(queues: Queues, store: Storefront, colliders: Collider[], profile: InteriorProfile) {
  const rows = Math.max(3, Math.min(7, Math.floor((store.depth - 4) / 3)));
  for (let row = 0; row < rows; row += 1) {
    const v = -3.8 - row * 2.75;
    for (const side of [-1, 1]) {
      const u = side * (store.width / 2 - 0.65);
      queueLocal(queues.fixtures, store, colliders, [0.22, profile.archetype === "surf" ? 2.9 : 0.22, 1.65], [u, profile.archetype === "surf" ? 1.5 : 1.05, v], profile.productColors[(row + (side > 0 ? 1 : 0)) % profile.productColors.length], 0, false);
    }
  }
  const narrow = store.width < 7;
  queueLocal(
    queues.fixtures,
    store,
    colliders,
    [narrow ? 1.5 : Math.min(3.6, store.width * 0.56), 0.55, 1.15],
    [narrow ? -store.width * 0.24 : 0, 0.31, -store.depth * 0.55],
    profile.fixture,
    0,
    true,
    `${store.name} fitting bench`,
  );
}

function addFitness(queues: Queues, store: Storefront, colliders: Collider[], profile: InteriorProfile) {
  const rows = Math.max(3, Math.min(8, Math.floor((store.depth - 6) / 2.8)));
  for (let row = 0; row < rows; row += 1) {
    const v = -4.8 - row * 2.6;
    for (const side of [-1, 1]) {
      const u = side * Math.max(1.5, store.width * 0.27);
      queueLocal(queues.metal, store, colliders, [1.6, 0.16, 0.72], [u, 0.45, v], profile.metal, 0, true, `${store.name} equipment`);
      queueLocal(queues.metal, store, colliders, [0.12, 1.35, 0.12], [u - 0.65, 0.75, v], profile.metal);
      queueLocal(queues.metal, store, colliders, [0.12, 1.35, 0.12], [u + 0.65, 0.75, v], profile.metal);
    }
  }
  queueLocal(queues.lights, store, colliders, [store.width * 0.75, 2.8, 0.06], [0, 3.1, -store.depth + 0.28], "#b9c8cb");
}

function addHeroDetails(queues: Queues, store: Storefront, colliders: Collider[], profile: InteriorProfile) {
  const name = store.name;
  if (name === "Apple") {
    queueLocal(queues.lights, store, colliders, [store.width * 0.74, 3.2, 0.08], [0, 3.05, -store.depth + 0.22], "#b9d4dc");
  }
  if (name === "Bloomingdale's") {
    for (let u = -Math.min(12, store.width * 0.22); u <= Math.min(12, store.width * 0.22); u += 2.2) {
      for (let v = -10; v <= -3.4; v += 2.2) {
        queueLocal(queues.shell, store, colliders, [2.08, 0.045, 2.08], [u, 0.14, v], (Math.round(u / 2.2 + v / 2.2) & 1) ? "#1d2022" : "#ece8df");
      }
    }
    for (let beam = -store.width * 0.35; beam <= store.width * 0.35; beam += 7) {
      queueLocal(queues.fixtures, store, colliders, [0.45, 0.38, Math.min(28, store.depth * 0.55)], [beam, 6.25, -store.depth * 0.45], "#7b593e");
    }
  }
  if (name === "Foodland Farms") {
    for (let index = 0; index < 8; index += 1) {
      const u = -store.width * 0.31 + (index % 4) * store.width * 0.2;
      const v = -8 - Math.floor(index / 4) * 5;
      if (nestedVenues.some((venue) => venue.parent === store.name && venue.parentLevel === store.level && Math.hypot(venue.offsetU - u, venue.offsetV - v) < 5.5)) continue;
      queueLocal(queues.fixtures, store, colliders, [Math.min(4.5, store.width * 0.1), 0.8, 2.8], [u, 0.45, v], "#876240", 0, true, "Foodland produce island");
      queueLocal(queues.products, store, colliders, [Math.min(4, store.width * 0.09), 0.35, 2.3], [u, 1.02, v], profile.productColors[index % profile.productColors.length]);
    }
  }
  if (name === "Target") {
    for (let lane = -3; lane <= 3; lane += 1) {
      if (lane === 0) continue;
      const u = lane * 4.3;
      queueLocal(queues.fixtures, store, colliders, [2.8, 1.05, 0.9], [u, 0.56, -6], "#c72f3a", 0, true, "Target checklane");
      queueLocal(queues.lights, store, colliders, [1.8, 0.45, 0.08], [u, 2.2, -6.45], "#f7f4ea");
    }
  }
  if (name === "Tesla") {
    queueLocal(queues.products, store, colliders, [2.25, 0.65, 4.5], [0, 0.62, -store.depth * 0.52], "#d8d9d6", 0, true, "Tesla display vehicle");
    queueLocal(queues.glass, store, colliders, [1.75, 0.62, 2.25], [0, 1.18, -store.depth * 0.56], "#7f9aa4");
  }
  if (name === "The LEGO Store") {
    for (let index = 0; index < 26; index += 1) {
      const u = -2.2 + (index % 6) * 0.85;
      const y = 0.45 + Math.floor(index / 6) * 0.72;
      queueLocal(queues.products, store, colliders, [0.68, 0.58, 0.68], [u, y, -store.depth + 1.5], profile.productColors[index % profile.productColors.length]);
    }
  }
  if (name === "Uniqlo") {
    for (const side of [-1, 1]) queueLocal(queues.lights, store, colliders, [0.15, 0.55, store.depth * 0.72], [side * (store.width / 2 - 0.35), 4.9, -store.depth * 0.52], "#d92932");
  }
  if (/Gucci|Chanel|Dior|Louis Vuitton|Hermès|Tiffany|Cartier|Rolex/.test(name)) {
    for (let niche = -2; niche <= 2; niche += 1) {
      const u = niche * Math.min(2.3, store.width / 5.8);
      queueLocal(queues.lights, store, colliders, [Math.min(1.45, store.width / 7), 1.4, 0.07], [u, 3.25, -store.depth + 0.2], niche === 0 ? profile.accent : "#f0e4ce");
    }
  }
  if (name === "Nordstrom") {
    queueLocal(queues.fixtures, store, colliders, [Math.min(14, store.width * 0.2), 1.15, 1.3], [-store.width * 0.3, 0.63, -store.depth + 7], "#6a4936", 0, true, "Nordstrom bar");
    for (let stool = -2; stool <= 2; stool += 1) queueLocal(queues.metal, store, colliders, [0.55, 0.72, 0.55], [-store.width * 0.3 + stool * 1.7, 0.38, -store.depth + 5.8], "#35383a", 0, true, "Nordstrom bar stool");
  }
  if (/Liliha Bakery/.test(name)) {
    queueLocal(queues.glass, store, colliders, [store.width * 0.62, 1.25, 0.75], [0, 1.05, -store.depth * 0.6 + 0.65], "#eadab9");
    queueLocal(queues.lights, store, colliders, [store.width * 0.45, 0.8, 0.07], [0, 4.2, -store.depth + 0.25], "#de6574");
  }
  if (/GEN Korean BBQ|Tanaka of Tokyo/.test(name)) {
    const tables = Math.max(2, Math.min(6, Math.floor((store.depth - 7) / 3.3)));
    for (let row = 0; row < tables; row += 1) {
      const v = -4.8 - row * 3.1;
      for (const side of [-1, 1]) {
        const u = side * store.width * 0.25;
        addTable(queues, store, colliders, profile, u, v, Math.min(2.6, store.width * 0.28), 1.55, "#453a34", true);
        queueLocal(queues.metal, store, colliders, [1.05, 0.08, 0.72], [u, 1.11, v], "#b7b9b6");
      }
    }
  }
}

function buildStore(
  detailRoot: THREE.Object3D,
  queues: Queues,
  signs: SignSpec[],
  store: Storefront,
  index: number,
  colliders: Collider[],
  zones: InteriorZone[],
) {
  const profile = getInteriorProfile(store);
  const entranceWidth = store.category === "anchor"
    ? Math.min(12, Math.max(6, store.width * 0.18))
    : Math.min(4, Math.max(2.2, store.width * 0.42));
  const sidePanelWidth = Math.max(0.35, (store.width - entranceWidth) / 2);
  const roomHeight = 6.65;

  queueLocal(queues.shell, store, colliders, [store.width, 0.16, store.depth], [0, 0.04, -store.depth / 2], profile.floor);
  queueLocal(queues.shell, store, colliders, [store.width, 0.16, store.depth], [0, roomHeight, -store.depth / 2], profile.wall);
  queueLocal(queues.shell, store, colliders, [store.width, roomHeight, 0.24], [0, roomHeight / 2, -store.depth + 0.12], profile.wall, 0, true, `${store.name} back wall`);
  queueLocal(queues.shell, store, colliders, [store.width, 2.05, 0.3], [0, 7.68, -store.depth + 0.12], profile.wall);
  for (const side of [-1, 1]) {
    queueLocal(queues.shell, store, colliders, [0.24, roomHeight, store.depth], [side * (store.width / 2 - 0.12), roomHeight / 2, -store.depth / 2], profile.wall, 0, true, `${store.name} side wall`);
    queueLocal(queues.shell, store, colliders, [0.24, 2.05, store.depth], [side * (store.width / 2 - 0.12), 7.68, -store.depth / 2], profile.wall);
    const panelU = side * (entranceWidth / 2 + sidePanelWidth / 2);
    queueLocal(queues.glass, store, colliders, [sidePanelWidth, 5.75, 0.15], [panelU, 2.9, -0.04], "#7193a0", 0, true, `${store.name} storefront glass`);
    queueLocal(queues.metal, store, colliders, [0.12, 6.1, 0.18], [side * entranceWidth / 2, 3.05, 0.02], profile.metal);
  }
  queueLocal(queues.shell, store, colliders, [store.width, 0.68, 0.34], [0, 6.28, -0.04], profile.accent);
  queueLocal(queues.shell, store, colliders, [store.width, 2.05, 0.34], [0, 7.68, -0.04], profile.accent);
  queueLocal(queues.fixtures, store, colliders, [store.width * 0.88, 0.16, 2.2], [0, 6.52, 1.05], profile.accent);
  signs.push({ store, profile });

  const lightColumns = Math.max(2, Math.min(store.category === "anchor" ? 10 : 4, Math.ceil(store.width / 8)));
  const lightRows = Math.max(2, Math.min(7, Math.ceil(store.depth / 6)));
  for (let column = 0; column < lightColumns; column += 1) {
    const u = lightColumns === 1 ? 0 : -store.width * 0.36 + (column / (lightColumns - 1)) * store.width * 0.72;
    for (let row = 0; row < lightRows; row += 1) {
      const v = -3.2 - row * ((store.depth - 5) / Math.max(1, lightRows - 1));
      queueLocal(queues.lights, store, colliders, [Math.min(2.8, store.width / lightColumns * 0.55), 0.06, 0.42], [u, 6.45, v], profile.light === "warm" ? "#ffd6a0" : profile.light === "dramatic" ? "#ddb995" : "#eef4ee");
    }
  }

  switch (profile.archetype) {
    case "luxury": addLuxury(queues, store, colliders, profile); break;
    case "beauty":
    case "jewelry": addBeautyOrJewelry(queues, store, colliders, profile); break;
    case "technology": addTechnology(queues, store, colliders, profile); break;
    case "books":
    case "grocery":
    case "department":
    case "big-box": addGridStore(queues, store, colliders, profile); break;
    case "food": addFood(queues, store, colliders, profile); break;
    case "entertainment": addEntertainment(queues, store, colliders, profile); break;
    case "home":
    case "service": addHomeOrService(queues, store, colliders, profile); break;
    case "footwear":
    case "surf": addFootwearOrSurf(queues, store, colliders, profile); break;
    case "fitness": addFitness(queues, store, colliders, profile); break;
    default: addApparel(queues, store, colliders, profile);
  }
  addHeroDetails(queues, store, colliders, profile);

  const center = localToWorld(store, 0, -store.depth / 2);
  const entry = localToWorld(store, 0, 2.8);
  const inside = localToWorld(store, 0, -3.25);
  zones.push({
    id: `store-${index}`,
    name: store.name,
    level: store.level,
    x: center.x,
    z: center.z,
    rotation: store.rotation,
    width: store.width,
    depth: store.depth,
    entryX: entry.x,
    entryZ: entry.z,
    insideX: inside.x,
    insideZ: inside.z,
    signature: profile.signature,
    archetype: profile.archetype,
    hero: profile.hero,
  });
  detailRoot.userData.storeCount = (detailRoot.userData.storeCount ?? 0) + 1;
}

function createQueues(): Queues {
  return { shell: [], fixtures: [], products: [], metal: [], glass: [], lights: [] };
}

export function buildDetailedInteriors(
  root: THREE.Object3D,
  stores: Storefront[],
  colliders: Collider[],
): DetailedInteriorBuild {
  const facadeRoot = new THREE.Group();
  facadeRoot.name = "Permanent storefronts";
  root.add(facadeRoot);
  const levelRoots = Array.from({ length: 4 }, (_, level) => {
    const group = new THREE.Group();
    group.name = `Detailed interiors · level ${level + 1}`;
    root.add(group);
    return group;
  });
  const queues = Array.from({ length: 4 }, createQueues);
  const signs = Array.from({ length: 4 }, () => [] as SignSpec[]);
  const zones: InteriorZone[] = [];

  stores.forEach((store, index) => buildStore(levelRoots[store.level], queues[store.level], signs[store.level], store, index, colliders, zones));
  nestedVenues.forEach((venue, venueIndex) => {
    const parent = stores.find((store) => store.name === venue.parent && store.level === venue.parentLevel);
    if (parent) addNestedVenue(queues[parent.level], signs[parent.level], parent, venue, venueIndex, colliders, zones);
  });
  signs.forEach((levelSigns, level) => addSignAtlases(facadeRoot, levelSigns, level));

  const litMaterials: THREE.MeshBasicMaterial[] = [];
  levelRoots.forEach((levelRoot, level) => {
    const queue = queues[level];
    const shellMaterial = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.82, vertexColors: true });
    const fixtureMaterial = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.66, metalness: 0.04, vertexColors: true });
    const productMaterial = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.55, vertexColors: true });
    const metalMaterial = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.36, metalness: 0.68, vertexColors: true });
    const glassMaterial = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.08, metalness: 0.1, transparent: false, opacity: 0.34, side: THREE.FrontSide, vertexColors: true, depthWrite: true, alphaHash: true });
    const lightMaterial = new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true, toneMapped: false });
    litMaterials.push(lightMaterial);
    flushBoxes(levelRoot, queue.shell, shellMaterial, `Interior shells L${level + 1}`);
    flushBoxes(levelRoot, queue.fixtures, fixtureMaterial, `Fixtures L${level + 1}`);
    flushBoxes(levelRoot, queue.products, productMaterial, `Merchandise L${level + 1}`);
    flushBoxes(levelRoot, queue.metal, metalMaterial, `Metalwork L${level + 1}`);
    flushBoxes(levelRoot, queue.glass, glassMaterial, `Display glass L${level + 1}`);
    flushBoxes(levelRoot, queue.lights, lightMaterial, `Interior lights L${level + 1}`);
  });

  const setActiveLevel = (activeLevel: number) => {
    levelRoots.forEach((group, level) => {
      group.visible = true;
      group.userData.active = level === activeLevel;
    });
  };
  setActiveLevel(0);

  const setLightMode = (mode: "day" | "dusk" | "night") => {
    litMaterials.forEach((material) => {
      material.color.set(mode === "day" ? "#cbc8bd" : mode === "dusk" ? "#f4ead3" : "#ffffff");
    });
  };

  return { zones, setActiveLevel, setLightMode };
}
