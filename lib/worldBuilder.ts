import * as THREE from "three";
import { buildDetailedInteriors } from "./interiorBuilder";
import { LEVEL_HEIGHT, storefronts } from "./mallData";
import { circleIntersectsRect, pointInRect, type Collider, type InteriorZone, type WalkableZone } from "./spatial";

export type { Collider, InteriorZone } from "./spatial";

export type WorldBuild = {
  colliders: Collider[];
  interiorZones: InteriorZone[];
  animated: Array<(elapsed: number, delta: number) => void>;
  isWalkable: (level: number, x: number, z: number) => boolean;
  collides: (level: number, x: number, z: number, radius?: number) => boolean;
  findInterior: (level: number, x: number, z: number) => InteriorZone | null;
  setActiveLevel: (level: number) => void;
  setTime: (mode: "day" | "dusk" | "night") => void;
  dispose: () => void;
};

type BoxOptions = {
  material: THREE.Material;
  cast?: boolean;
  receive?: boolean;
  collider?: { minLevel: number; maxLevel?: number };
  rotation?: [number, number, number];
};

const shared = {
  box: new THREE.BoxGeometry(1, 1, 1),
  plane: new THREE.PlaneGeometry(1, 1),
  cylinder: new THREE.CylinderGeometry(1, 1, 1, 10),
  sphere: new THREE.SphereGeometry(1, 10, 8),
  cone: new THREE.ConeGeometry(1, 1, 5),
};

function mat(
  color: THREE.ColorRepresentation,
  roughness = 0.72,
  metalness = 0,
  extras: Partial<THREE.MeshStandardMaterialParameters> = {},
) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extras });
}

function addBox(
  parent: THREE.Object3D,
  colliders: Collider[],
  size: [number, number, number],
  position: [number, number, number],
  options: BoxOptions,
) {
  const mesh = new THREE.Mesh(shared.box, options.material);
  mesh.position.set(...position);
  mesh.scale.set(...size);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  mesh.castShadow = Boolean(options.cast);
  mesh.receiveShadow = options.receive !== false;
  parent.add(mesh);
  if (options.collider) {
    colliders.push({
      x: position[0],
      z: position[2],
      halfWidth: size[0] / 2,
      halfDepth: size[2] / 2,
      rotation: options.rotation?.[1] ?? 0,
      minLevel: options.collider.minLevel,
      maxLevel: options.collider.maxLevel ?? options.collider.minLevel,
    });
  }
  return mesh;
}

function makeTextTexture(
  title: string,
  background = "rgba(17,23,25,.92)",
  foreground = "#fffdf5",
  subtitle?: string,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 96;
  const context = canvas.getContext("2d")!;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "rgba(255,255,255,.18)";
  context.lineWidth = 4;
  context.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);
  const maxWidth = 346;
  let fontSize = title.length > 25 ? 23 : title.length > 16 ? 28 : 35;
  context.font = `600 ${fontSize}px Arial, sans-serif`;
  while (context.measureText(title).width > maxWidth && fontSize > 18) {
    fontSize -= 2;
    context.font = `600 ${fontSize}px Arial, sans-serif`;
  }
  context.fillStyle = foreground;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(title, canvas.width / 2, subtitle ? 39 : 48);
  if (subtitle) {
    context.font = "500 15px Arial, sans-serif";
    context.fillStyle = "rgba(255,255,255,.72)";
    context.fillText(subtitle, canvas.width / 2, 73);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function addLabel(
  parent: THREE.Object3D,
  title: string,
  position: [number, number, number],
  size: [number, number],
  rotationY = 0,
  background?: string,
  foreground?: string,
  subtitle?: string,
) {
  const material = new THREE.MeshBasicMaterial({
    map: makeTextTexture(title, background, foreground, subtitle),
    transparent: true,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(shared.plane, material);
  mesh.position.set(...position);
  mesh.scale.set(size[0], size[1], 1);
  mesh.rotation.y = rotationY;
  parent.add(mesh);
  return mesh;
}

function addPalm(
  parent: THREE.Object3D,
  colliders: Collider[],
  x: number,
  z: number,
  baseY: number,
  height: number,
  materials: { trunk: THREE.Material; leaf: THREE.Material },
) {
  const trunk = new THREE.Mesh(shared.cylinder, materials.trunk);
  trunk.position.set(x, baseY + height / 2, z);
  trunk.scale.set(0.42, height, 0.42);
  trunk.rotation.z = ((x * 17 + z * 11) % 7) * 0.007;
  trunk.castShadow = true;
  parent.add(trunk);
  const level = Math.max(0, Math.min(3, Math.round(baseY / LEVEL_HEIGHT)));
  colliders.push({ x, z, halfWidth: 0.5, halfDepth: 0.5, rotation: 0, minLevel: level, maxLevel: level, label: "Palm trunk" });

  const crown = new THREE.Group();
  crown.position.set(x, baseY + height, z);
  parent.add(crown);
  for (let i = 0; i < 9; i += 1) {
    const leaf = new THREE.Mesh(shared.box, materials.leaf);
    const angle = (i / 9) * Math.PI * 2;
    leaf.scale.set(0.42, 0.16, height * 0.38);
    leaf.position.set(Math.sin(angle) * 2.7, Math.sin(i * 2.1) * 0.3, Math.cos(angle) * 2.7);
    leaf.rotation.set(-0.27 + (i % 3) * 0.07, angle, 0);
    leaf.castShadow = true;
    crown.add(leaf);
  }
  return crown;
}

function addPlanter(
  parent: THREE.Object3D,
  colliders: Collider[],
  x: number,
  z: number,
  y: number,
  width: number,
  depth: number,
  materials: { lava: THREE.Material; leaf: THREE.Material; accent: THREE.Material },
  level: number,
) {
  addBox(parent, colliders, [width, 0.9, depth], [x, y + 0.45, z], {
    material: materials.lava,
    cast: true,
    collider: { minLevel: level },
  });
  for (let i = 0; i < Math.max(3, Math.floor(width / 3)); i += 1) {
    const foliage = new THREE.Mesh(shared.sphere, i % 4 === 0 ? materials.accent : materials.leaf);
    foliage.position.set(
      x - width * 0.4 + ((i * 4.13) % (width * 0.8)),
      y + 1.05 + (i % 3) * 0.17,
      z - depth * 0.28 + ((i * 2.71) % (depth * 0.56)),
    );
    foliage.scale.set(1.25 + (i % 2) * 0.5, 1.1, 1.25);
    foliage.castShadow = true;
    parent.add(foliage);
  }
}

function addRoadLine(parent: THREE.Object3D, x: number, z: number, width: number, depth: number, material: THREE.Material, rotationY = 0) {
  const line = new THREE.Mesh(shared.box, material);
  line.position.set(x, 0.055, z);
  line.scale.set(width, 0.035, depth);
  line.rotation.y = rotationY;
  parent.add(line);
}

function addCar(
  parent: THREE.Object3D,
  colliders: Collider[],
  x: number,
  z: number,
  y: number,
  rotationY: number,
  materials: { body: THREE.Material; roof: THREE.Material },
) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotationY;
  parent.add(group);
  const body = new THREE.Mesh(shared.box, materials.body);
  body.scale.set(2.05, 0.62, 4.3);
  body.position.y = 0.58;
  body.castShadow = true;
  group.add(body);
  const roof = new THREE.Mesh(shared.box, materials.roof);
  roof.scale.set(1.6, 0.72, 2.15);
  roof.position.set(0, 1.18, -0.15);
  group.add(roof);
  colliders.push({ x, z, halfWidth: 1.03, halfDepth: 2.15, rotation: rotationY, minLevel: 0, maxLevel: 0, label: "Parked car" });
}

function addDiningFurniture(
  parent: THREE.Object3D,
  colliders: Collider[],
  args: { level: number; x1: number; x2: number; zRows: number[]; aisleX: number; aisleZ: number; name: string },
  materials: { table: THREE.Material; chair: THREE.Material; light: THREE.Material },
) {
  const tables: THREE.Matrix4[] = [];
  const chairs: THREE.Matrix4[] = [];
  const pendants: THREE.Matrix4[] = [];
  const helper = new THREE.Object3D();
  const baseY = args.level * LEVEL_HEIGHT;
  for (let x = args.x1; x <= args.x2; x += 11) {
    for (const z of args.zRows) {
      if (Math.abs(x - args.aisleX) < 7 && Math.abs(z - args.aisleZ) < 5) continue;
      helper.position.set(x, baseY + 0.79, z);
      helper.scale.set(2.25, 0.14, 1.4);
      helper.rotation.set(0, 0, 0);
      helper.updateMatrix();
      tables.push(helper.matrix.clone());
      colliders.push({ x, z, halfWidth: 1.13, halfDepth: 1.65, rotation: 0, minLevel: args.level, maxLevel: args.level, label: `${args.name} dining cluster` });
      for (const side of [-1, 1]) {
        helper.position.set(x, baseY + 0.43, z + side * 1.32);
        helper.scale.set(0.62, 0.82, 0.62);
        helper.updateMatrix();
        chairs.push(helper.matrix.clone());
      }
      helper.position.set(x, baseY + 5.7, z);
      helper.scale.set(0.5, 0.18, 0.5);
      helper.updateMatrix();
      pendants.push(helper.matrix.clone());
    }
  }
  for (const [name, matrices, material] of [
    [`${args.name} tables`, tables, materials.table],
    [`${args.name} chairs`, chairs, materials.chair],
    [`${args.name} pendants`, pendants, materials.light],
  ] as Array<[string, THREE.Matrix4[], THREE.Material]>) {
    const mesh = new THREE.InstancedMesh(shared.box, material, matrices.length);
    mesh.name = name;
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }
}

function batchStaticMeshes(root: THREE.Object3D) {
  type Batch = { geometry: THREE.BufferGeometry; material: THREE.Material; meshes: THREE.Mesh[]; cast: boolean; receive: boolean };
  const batches = new Map<string, Batch>();
  root.updateMatrixWorld(true);
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || object instanceof THREE.InstancedMesh || object.userData.noBatch) return;
    if (Array.isArray(object.material)) return;
    if (![shared.box, shared.cylinder, shared.sphere, shared.cone].includes(object.geometry)) return;
    const key = `${object.geometry.uuid}:${object.material.uuid}:${object.castShadow ? 1 : 0}:${object.receiveShadow ? 1 : 0}`;
    const batch: Batch = batches.get(key) ?? {
      geometry: object.geometry,
      material: object.material,
      meshes: [] as THREE.Mesh[],
      cast: object.castShadow,
      receive: object.receiveShadow,
    };
    batch.meshes.push(object);
    batches.set(key, batch);
  });

  const rootInverse = root.matrixWorld.clone().invert();
  let batchIndex = 0;
  for (const batch of batches.values()) {
    if (batch.meshes.length < 2) continue;
    const mesh = new THREE.InstancedMesh(batch.geometry, batch.material, batch.meshes.length);
    mesh.name = `Static architecture batch ${++batchIndex}`;
    mesh.castShadow = batch.cast;
    mesh.receiveShadow = batch.receive;
    batch.meshes.forEach((source, index) => {
      mesh.setMatrixAt(index, new THREE.Matrix4().multiplyMatrices(rootInverse, source.matrixWorld));
      source.removeFromParent();
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
    root.add(mesh);
  }
}

function addParkingDeck(
  parent: THREE.Object3D,
  colliders: Collider[],
  args: { x: number; z: number; width: number; depth: number; levels: number; name: string; accent: string },
  materials: { concrete: THREE.Material; dark: THREE.Material; solar: THREE.Material },
) {
  const group = new THREE.Group();
  parent.add(group);
  const floorStep = 3.8;
  for (let level = 0; level < args.levels; level += 1) {
    const y = level === 0 ? -0.28 : 0.28 + level * floorStep;
    addBox(group, colliders, [args.width, 0.55, args.depth], [args.x, y, args.z], {
      material: materials.concrete,
      receive: true,
      collider: level === 0 ? undefined : { minLevel: 99 },
    });
    addBox(group, colliders, [args.width, 0.32, 0.45], [args.x, y + 1.45, args.z - args.depth / 2], { material: materials.dark, collider: level === 0 ? { minLevel: 0 } : undefined });
    addBox(group, colliders, [args.width, 0.32, 0.45], [args.x, y + 1.45, args.z + args.depth / 2], { material: materials.dark, collider: level === 0 ? { minLevel: 0 } : undefined });
    for (let xIndex = -2; xIndex <= 2; xIndex += 1) {
      for (const zSide of [-1, 1]) {
        addBox(group, colliders, [0.7, floorStep, 0.7], [args.x + (xIndex * args.width) / 5, y + floorStep / 2, args.z + zSide * (args.depth / 2 - 3)], { material: materials.concrete, collider: level === 0 ? { minLevel: 0 } : undefined });
      }
    }
    if (level > 0 && level % 2 === 0) {
      addBox(group, colliders, [args.width * 0.56, 0.42, 7], [args.x, y + 1.1, args.z], {
        material: materials.concrete,
        rotation: [0, 0, 0.12],
      });
    }
  }
  addLabel(
    group,
    args.name,
    [args.x, args.levels * floorStep * 0.56, args.z + args.depth / 2 + 0.35],
    [Math.min(args.width * 0.55, 70), 10],
    0,
    "rgba(37,43,42,.94)",
    args.accent,
    `${args.levels} LEVELS · PARKING`,
  );

  const roofY = (args.levels - 1) * floorStep + 2.5;
  for (let i = -2; i <= 2; i += 1) {
    addBox(group, colliders, [args.width / 7, 0.22, args.depth * 0.62], [args.x + i * (args.width / 6), roofY + 1.7, args.z], {
      material: materials.solar,
      rotation: [-0.08, 0, 0],
    });
    addBox(group, colliders, [0.25, 3.4, 0.25], [args.x + i * (args.width / 6), roofY, args.z], { material: materials.dark });
  }
}

export function buildAlaMoanaWorld(scene: THREE.Scene): WorldBuild {
  const colliders: Collider[] = [];
  const animated: Array<(elapsed: number, delta: number) => void> = [];
  const root = new THREE.Group();
  root.name = "Ala Moana Center";
  scene.add(root);

  const materials = {
    cream: mat("#d8c9ae", 0.82),
    pale: mat("#eee4cf", 0.72),
    concrete: mat("#8f918d", 0.95),
    concreteLight: mat("#b9b7ae", 0.92),
    dark: mat("#252b2b", 0.72, 0.18),
    wood: mat("#72503b", 0.7),
    terracotta: mat("#9a553f", 0.86),
    glass: mat("#7395a1", 0.08, 0.08, { transparent: false, opacity: 0.42, depthWrite: true, alphaHash: true }),
    lava: mat("#242522", 1),
    leaf: mat("#24553b", 0.9),
    leafLight: mat("#4f7c42", 0.95),
    ti: mat("#873f49", 0.88),
    trunk: mat("#735740", 1),
    water: mat("#12586a", 0.08, 0.15, { transparent: true, opacity: 0.82, emissive: "#063b45", emissiveIntensity: 0.32 }),
    road: mat("#3e4648", 1),
    roadLine: mat("#efe6c7", 0.9),
    sidewalk: mat("#b9ad96", 0.96),
    stage: mat("#6b3328", 0.65),
    curtain: mat("#7f1e22", 0.86),
    solar: mat("#20384a", 0.28, 0.45),
    diningLight: new THREE.MeshBasicMaterial({ color: "#ffd59a", toneMapped: false }),
  };

  scene.background = new THREE.Color("#93bdd2");
  scene.fog = new THREE.FogExp2("#b7cad0", 0.00155);

  const hemi = new THREE.HemisphereLight("#c7e6ff", "#6a4b32", 2.25);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight("#ffe6b1", 3.6);
  sun.position.set(-170, 260, 150);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.camera.left = -380;
  sun.shadow.camera.right = 380;
  sun.shadow.camera.top = 250;
  sun.shadow.camera.bottom = -250;
  sun.shadow.bias = -0.00035;
  scene.add(sun);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(900, 24, 14),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        topColor: { value: new THREE.Color("#4d9fca") },
        horizonColor: { value: new THREE.Color("#f5c98a") },
        bottomColor: { value: new THREE.Color("#d9e6e3") },
      },
      vertexShader: "varying vec3 vWorldPosition; void main(){ vec4 wp=modelMatrix*vec4(position,1.0); vWorldPosition=wp.xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "uniform vec3 topColor; uniform vec3 horizonColor; uniform vec3 bottomColor; varying vec3 vWorldPosition; void main(){ float h=normalize(vWorldPosition).y; vec3 c=mix(horizonColor,topColor,smoothstep(0.0,.62,h)); c=mix(bottomColor,c,smoothstep(-.18,.08,h)); gl_FragColor=vec4(c,1.0); }",
    }),
  );
  scene.add(sky);

  addBox(root, colliders, [940, 0.5, 540], [0, -0.35, 0], { material: materials.sidewalk, receive: true });
  addBox(root, colliders, [940, 0.12, 260], [0, -0.02, 530], { material: materials.water });
  addBox(root, colliders, [940, 0.2, 142], [0, 0.01, 318], { material: mat("#63805f", 1) });
  addBox(root, colliders, [940, 0.25, 18], [0, 0.04, 394], { material: mat("#d7c58f", 1) });

  // Major roads and their lane markings.
  for (const [x, z, w, d, r] of [
    [0, -212, 860, 34, 0],
    [-20, -145, 790, 20, 0],
    [0, 220, 860, 38, 0],
    [-424, 0, 32, 450, 0],
    [376, 15, 28, 310, -0.18],
  ] as Array<[number, number, number, number, number]>) {
    addBox(root, colliders, [w, 0.16, d], [x, 0.01, z], { material: materials.road, rotation: [0, r, 0] });
  }
  for (let x = -380; x <= 380; x += 30) {
    addRoadLine(root, x, -212, 13, 0.34, materials.roadLine);
    addRoadLine(root, x, 220, 13, 0.34, materials.roadLine);
  }
  for (let z = -185; z <= 190; z += 28) addRoadLine(root, -424, z, 0.34, 12, materials.roadLine);
  for (let x = -350; x <= 330; x += 14) {
    if (Math.abs(x) % 42 < 14) addRoadLine(root, x, -145, 7, 0.22, materials.roadLine);
  }

  addLabel(root, "KAPIʻOLANI BLVD", [-340, 1.4, -197], [30, 4.5], 0, "rgba(34,64,54,.9)", "#fff");
  addLabel(root, "KONA STREET", [285, 1.4, -133], [25, 4], Math.PI, "rgba(34,64,54,.9)", "#fff");
  addLabel(root, "ALA MOANA BLVD", [245, 1.4, 199], [33, 4.5], Math.PI, "rgba(34,64,54,.9)", "#fff");
  addLabel(root, "PIʻIKOI STREET", [-408, 1.4, 120], [28, 4], Math.PI / 2, "rgba(34,64,54,.9)", "#fff");

  // Koʻolau-inspired distant ridge and Honolulu skyline context.
  const ridgeMaterial = mat("#4d725d", 1);
  for (let i = 0; i < 17; i += 1) {
    const mountain = new THREE.Mesh(shared.cone, ridgeMaterial);
    mountain.position.set(-520 + i * 65, 45, -510 - (i % 3) * 32);
    mountain.scale.set(65 + (i % 4) * 14, 105 + (i % 5) * 18, 65 + (i % 4) * 14);
    mountain.rotation.y = i * 0.47;
    root.add(mountain);
  }
  for (let i = 0; i < 26; i += 1) {
    const height = 30 + ((i * 31) % 95);
    addBox(root, colliders, [20 + (i % 3) * 7, height, 18 + (i % 4) * 6], [-430 + i * 34, height / 2, 380 + (i % 5) * 22], {
      material: i % 3 ? materials.concreteLight : materials.pale,
    });
  }
  // Two unmistakable neighboring vertical landmarks.
  addBox(root, colliders, [54, 88, 44], [22, 44, -285], { material: materials.concreteLight, cast: true });
  for (let level = 8; level < 82; level += 7) addBox(root, colliders, [55, 0.45, 45], [22, level, -285], { material: materials.dark });
  const roundTop = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 7, 24), materials.dark);
  roundTop.position.set(22, 91.5, -285);
  root.add(roundTop);
  addLabel(root, "ALA MOANA BUILDING", [22, 50, -262.6], [31, 7], 0, "rgba(36,46,45,.95)", "#e8d19d");

  addBox(root, colliders, [58, 116, 74], [446, 58, 26], { material: materials.pale, cast: true });
  for (let level = 7; level < 110; level += 5) addBox(root, colliders, [59, 0.3, 75], [446, level, 26], { material: materials.glass });
  addLabel(root, "ALA MOANA HOTEL", [416.5, 65, 26], [31, 7], Math.PI / 2, "rgba(229,224,210,.95)", "#4c676d");

  // Open-air floor plates. The center opening remains visible through the upper levels.
  for (let level = 0; level <= 2; level += 1) {
    const y = level * LEVEL_HEIGHT - 0.28;
    addBox(root, colliders, [300, 0.6, 58], [-180, y, 0], { material: materials.pale, receive: true });
    addBox(root, colliders, [300, 0.6, 58], [180, y, 0], { material: materials.pale, receive: true });
    addBox(root, colliders, [64, 0.6, 12], [0, y, -22], { material: materials.pale, receive: true });
    addBox(root, colliders, [64, 0.6, 12], [0, y, 22], { material: materials.pale, receive: true });
    addBox(root, colliders, [78, 0.6, 105], [95, y, -77], { material: materials.pale, receive: true });
    if (level < 2) addBox(root, colliders, [150, 0.6, 90], [-5, y, 73], { material: materials.pale, receive: true });
    if (level === 1) {
      addBox(root, colliders, [130, 0.6, 52], [215, y, -87], { material: materials.pale, receive: true });
      addBox(root, colliders, [22, 0.6, 20], [144, y, -105], { material: materials.pale, receive: true });
    }
    for (let x = -300; x <= 300; x += 38) {
      addBox(root, colliders, [0.65, 8.5, 0.65], [x, y + 4.25, -16.5], { material: materials.cream, cast: true, collider: { minLevel: level } });
      addBox(root, colliders, [0.65, 8.5, 0.65], [x, y + 4.25, 16.5], { material: materials.cream, cast: true, collider: { minLevel: level } });
    }
  }
  for (const level of [1, 2]) {
    addBox(root, colliders, [112, 0.6, 40], [-180, level * LEVEL_HEIGHT - 0.28, 47.5], { material: materials.pale, receive: true });
  }
  addBox(root, colliders, [225, 0.6, 102], [190, 3 * LEVEL_HEIGHT - 0.28, 55], { material: materials.pale, receive: true });
  addBox(root, colliders, [5, 0.6, 18], [303.5, 3 * LEVEL_HEIGHT - 0.28, 5], { material: materials.pale, receive: true });

  const walkableZones: WalkableZone[] = [
    { level: 0, x: -15, z: 2, halfWidth: 425, halfDepth: 228, rotation: 0 },
    ...[1, 2].flatMap((level) => [
      { level, x: -180, z: 0, halfWidth: 150, halfDepth: 29, rotation: 0 },
      { level, x: 180, z: 0, halfWidth: 150, halfDepth: 29, rotation: 0 },
      { level, x: 0, z: -22, halfWidth: 32, halfDepth: 6, rotation: 0 },
      { level, x: 0, z: 22, halfWidth: 32, halfDepth: 6, rotation: 0 },
      { level, x: 95, z: -77, halfWidth: 39, halfDepth: 52.5, rotation: 0 },
    ]),
    { level: 1, x: -5, z: 73, halfWidth: 75, halfDepth: 45, rotation: 0 },
    { level: 1, x: -180, z: 47.5, halfWidth: 56, halfDepth: 20, rotation: 0 },
    { level: 1, x: 215, z: -87, halfWidth: 65, halfDepth: 26, rotation: 0 },
    { level: 1, x: 144, z: -105, halfWidth: 11, halfDepth: 10, rotation: 0 },
    { level: 2, x: -180, z: 47.5, halfWidth: 56, halfDepth: 20, rotation: 0 },
    { level: 3, x: 190, z: 55, halfWidth: 112.5, halfDepth: 51, rotation: 0 },
    { level: 3, x: 303.5, z: 5, halfWidth: 2.5, halfDepth: 9, rotation: 0 },
  ];

  // Every current directory placement now has an open doorway, authored shell,
  // merchandise, fixtures and an archetype-specific or reference-led interior.
  const interiors = buildDetailedInteriors(root, storefronts, colliders);
  addDiningFurniture(root, colliders, {
    level: 0, x1: -65, x2: 45, zRows: [66, 80, 94], aisleX: -18, aisleZ: 80, name: "Makai Market",
  }, { table: materials.pale, chair: materials.dark, light: materials.diningLight });
  addDiningFurniture(root, colliders, {
    level: 1, x1: 165, x2: 264, zRows: [-99, -87, -75], aisleX: 215, aisleZ: -87, name: "The Lanai",
  }, { table: materials.wood, chair: materials.dark, light: materials.diningLight });

  // The broad anchors are assembled as stacked interiors. These lower podiums
  // and vacant shells preserve their recognizable exterior mass without
  // putting one impassable collider through every retail floor.
  addBox(root, colliders, [68, 8.4, 68], [-338.5, 4.2, 0], { material: materials.concreteLight, cast: true, collider: { minLevel: 0 } });
  addLabel(root, "NORDSTROM", [-303.9, 17, 0], [38, 8], Math.PI / 2, "rgba(235,232,218,.9)", "#ffffff", "ʻEWA WING");

  for (let z = -48; z <= 58; z += 10) addBox(root, colliders, [0.38, 25, 2.3], [374.2, 16, z], { material: materials.pale });
  addLabel(root, "macy's", [302.2, 17, 5], [38, 9], -Math.PI / 2, "rgba(219,207,183,.96)", "#a81f2a", "DIAMOND HEAD WING");

  addBox(root, colliders, [104, 8.4, 64], [-180, 4.2, 81], { material: materials.concreteLight, cast: true, collider: { minLevel: 0 } });
  addLabel(root, "Bloomingdale's", [-180, 16.5, 48.6], [50, 9], Math.PI, "rgba(224,220,210,.96)", "#171b1c", "ʻEWA · MAKAI");

  addBox(root, colliders, [94, 18, 72], [20, 18, 106], { material: materials.cream, cast: true, collider: { minLevel: 1, maxLevel: 2 } });
  addBox(root, colliders, [100, 1.35, 78], [20, 27.7, 106], { material: materials.terracotta, rotation: [0, 0, 0.03] });
  addLabel(root, "FORMER NEIMAN MARCUS", [20, 16.5, 69.6], [54, 8], Math.PI, "rgba(224,211,181,.96)", "#5e4936", "VACANT · CLOSED MAY 2026");

  addBox(root, colliders, [110, 8.4, 60], [96, 4.2, -148], { material: materials.pale, cast: true, collider: { minLevel: 0 } });
  addLabel(root, "TARGET", [96, 18, -111.6], [47, 10], 0, "rgba(238,235,221,.96)", "#cc2936", "MAUKA WING");
  addLabel(root, "FORMER SAKS OFF 5TH", [96, 5.2, -117.7], [42, 6.5], 0, "rgba(215,211,200,.96)", "#5b5e5b", "VACANT · CLOSED FEB 2026");

  addLabel(root, "FOODLAND FARMS", [-307.1, 5.2, 72], [31, 7], Math.PI / 2, "rgba(43,87,53,.96)", "#ffffff");

  // Centerstage, translucent gable and the vertical heart of the mall.
  addBox(root, colliders, [42, 0.8, 18], [0, 0.55, 29], { material: materials.stage, cast: true, collider: { minLevel: 0 } });
  addBox(root, colliders, [40, 7.5, 1.1], [0, 4.3, 38], { material: materials.curtain, cast: true, collider: { minLevel: 0 } });
  addLabel(root, "ALA MOANA CENTERSTAGE", [0, 9.3, 37.35], [35, 4.5], Math.PI, "rgba(58,38,31,.98)", "#f7e3bd");
  for (const x of [-28, 28]) {
    for (const z of [-25, 34]) addBox(root, colliders, [1.3, 30, 1.3], [x, 15, z], { material: materials.cream, cast: true });
  }
  const roofGlass = mat("#d9ebdf", 0.14, 0.04, { transparent: true, opacity: 0.66, emissive: "#c59d67", emissiveIntensity: 0.16, side: THREE.DoubleSide });
  addBox(root, colliders, [32, 0.7, 68], [-13.2, 31.4, 4.5], { material: roofGlass, rotation: [0, 0, -0.39] });
  addBox(root, colliders, [32, 0.7, 68], [13.2, 31.4, 4.5], { material: roofGlass, rotation: [0, 0, 0.39] });
  for (let z = -24; z <= 34; z += 9.7) {
    addBox(root, colliders, [31, 0.52, 0.62], [0, 36.25, z], { material: materials.dark });
  }
  for (let row = 0; row < 3; row += 1) {
    const bench = addBox(root, colliders, [21, 0.55, 2.2], [0, 0.62, 7.5 + row * 4.1], { material: materials.wood, collider: { minLevel: 0 } });
    bench.castShadow = true;
  }
  const stageLight = new THREE.PointLight("#ffbe75", 48, 56, 1.6);
  stageLight.position.set(0, 14, 18);
  root.add(stageLight);

  // Balcony glass around Centerstage.
  for (let level = 1; level <= 2; level += 1) {
    const y = level * LEVEL_HEIGHT + 1.15;
    addBox(root, colliders, [66, 1.75, 0.22], [0, y, -15], { material: materials.glass, collider: { minLevel: level } });
    addBox(root, colliders, [0.22, 1.75, 30], [-33, y, 0], { material: materials.glass, collider: { minLevel: level } });
    addBox(root, colliders, [0.22, 1.75, 30], [33, y, 0], { material: materials.glass, collider: { minLevel: level } });
  }

  // Escalators and glass elevator cores at four useful circulation points.
  for (const [coreX, coreZ] of [[-125, -2], [0, -22], [95, -15], [185, 0]] as Array<[number, number]>) {
    const shaftZ = coreX === 0 ? coreZ + 10 : coreZ;
    addBox(root, colliders, [8, 28, 8], [coreX + 10, 14, shaftZ], { material: materials.glass, collider: { minLevel: 0, maxLevel: 3 } });
    for (let level = 0; level < 3; level += 1) {
      const ramp = addBox(root, colliders, [3.4, 0.65, 20], [coreX, level * LEVEL_HEIGHT + 4.5, coreZ], {
        material: materials.dark,
        rotation: [-0.42, 0, 0],
      });
      ramp.castShadow = true;
      addBox(root, colliders, [0.22, 1.1, 20], [coreX - 1.8, level * LEVEL_HEIGHT + 5.2, coreZ], { material: materials.glass, rotation: [-0.42, 0, 0] });
      addBox(root, colliders, [0.22, 1.1, 20], [coreX + 1.8, level * LEVEL_HEIGHT + 5.2, coreZ], { material: materials.glass, rotation: [-0.42, 0, 0] });
    }
  }

  // Koi water garden, lava-rock edges and animated fish.
  for (const [x, z, w, d] of [[75, 3, 26, 8], [98, -1, 23, 10], [120, 3, 18, 8]] as Array<[number, number, number, number]>) {
    addBox(root, colliders, [w, 0.35, d], [x, LEVEL_HEIGHT + 0.05, z], { material: materials.lava, collider: { minLevel: 1 } });
    const water = addBox(root, colliders, [w - 2, 0.11, d - 2], [x, LEVEL_HEIGHT + 0.27, z], { material: materials.water });
    water.userData.noBatch = true;
    animated.push((elapsed) => { water.position.y = LEVEL_HEIGHT + 0.27 + Math.sin(elapsed * 1.4 + x) * 0.025; });
  }
  for (let i = 0; i < 16; i += 1) {
    const fish = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), mat(i % 3 ? "#df6c2c" : "#f4eee3", 0.46));
    fish.scale.set(1.8, 0.22, 0.7);
    root.add(fish);
    animated.push((elapsed) => {
      const segment = i % 3;
      const centerX = [75, 98, 120][segment];
      const centerZ = [3, -1, 3][segment];
      const radiusX = [10, 8, 6][segment];
      const angle = elapsed * (0.32 + (i % 4) * 0.04) + i * 1.71;
      fish.position.set(centerX + Math.cos(angle) * radiusX, LEVEL_HEIGHT + 0.42, centerZ + Math.sin(angle) * 2.2);
      fish.rotation.y = -angle + Math.PI / 2;
    });
  }

  // Landmark objects: living waters, guardian, pumpkin and ALOHA sign.
  const fountain = new THREE.Group();
  fountain.position.set(175, 0, 11);
  root.add(fountain);
  for (let i = 0; i < 5; i += 1) {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(3.8 - i * 0.52, 4.4 - i * 0.52, 0.7, 16), materials.dark);
    bowl.position.y = 0.6 + i * 1.7;
    fountain.add(bowl);
  }
  colliders.push({ x: 175, z: 11, halfWidth: 4.8, halfDepth: 4.8, rotation: 0, minLevel: 0, maxLevel: 0, label: "Waiola fountain" });
  const guardian = new THREE.Mesh(new THREE.TorusKnotGeometry(2.1, 0.6, 54, 8), mat("#71523d", 0.38, 0.72));
  guardian.position.set(-235, LEVEL_HEIGHT + 3.2, 8);
  guardian.scale.set(1, 1.35, 1);
  root.add(guardian);
  colliders.push({ x: -235, z: 8, halfWidth: 2.8, halfDepth: 2.8, rotation: 0, minLevel: 1, maxLevel: 1, label: "Kiaʻi sculpture" });
  const pumpkin = new THREE.Mesh(new THREE.SphereGeometry(2.7, 20, 12), mat("#d9a431", 0.38, 0.35));
  pumpkin.position.set(-170, LEVEL_HEIGHT + 2.7, 10);
  pumpkin.scale.set(1, 0.88, 1);
  root.add(pumpkin);
  colliders.push({ x: -170, z: 10, halfWidth: 3, halfDepth: 3, rotation: 0, minLevel: 1, maxLevel: 1, label: "Pumpkin sculpture" });
  for (let i = 0; i < 12; i += 1) {
    const dot = new THREE.Mesh(shared.sphere, materials.dark);
    const angle = (i / 12) * Math.PI * 2;
    dot.position.set(-170 + Math.sin(angle) * 2.55, LEVEL_HEIGHT + 2.7 + Math.sin(i * 2.2) * 1.5, 10 + Math.cos(angle) * 2.55);
    dot.scale.setScalar(0.16 + (i % 3) * 0.08);
    root.add(dot);
  }
  addLabel(root, "A L O H A", [40, LEVEL_HEIGHT * 2 + 4, 4], [32, 7], Math.PI / 2, "rgba(42,114,103,.95)", "#ffe39a");

  // Irregular tropical landscaping along the main promenade and arrival edges.
  const palmMaterials = { trunk: materials.trunk, leaf: materials.leaf };
  for (const [x, z, y, h] of [
    [-260, 11, 0, 14], [-205, -10, LEVEL_HEIGHT, 17], [-150, 12, LEVEL_HEIGHT, 19], [-82, -7, 0, 13],
    [48, 12, 0, 14], [135, -10, LEVEL_HEIGHT, 16], [230, 12, 0, 15], [285, -9, LEVEL_HEIGHT, 18],
    [-350, 150, 0, 16], [-295, 174, 0, 15], [-235, 183, 0, 16], [-120, 180, 0, 14],
    [72, 183, 0, 15], [155, 185, 0, 17], [265, 180, 0, 16], [335, 145, 0, 14],
    [-360, 292, 0, 16], [-280, 330, 0, 17], [-185, 285, 0, 15], [-65, 350, 0, 18],
    [65, 292, 0, 16], [175, 345, 0, 17], [280, 286, 0, 16], [360, 350, 0, 15],
  ] as Array<[number, number, number, number]>) addPalm(root, colliders, x, z, y, h, palmMaterials);

  for (const [x, z, y, w, d, level] of [
    [-220, 11, LEVEL_HEIGHT, 18, 6, 1], [-145, -10, LEVEL_HEIGHT, 24, 7, 1], [-92, 10, LEVEL_HEIGHT, 16, 6, 1],
    [58, 10, 0, 18, 7, 0], [135, -10, 0, 20, 6, 0], [225, 10, LEVEL_HEIGHT, 17, 6, 1],
    [145, 62, LEVEL_HEIGHT * 3, 22, 8, 3], [220, 60, LEVEL_HEIGHT * 3, 26, 8, 3],
  ] as Array<[number, number, number, number, number, number]>) {
    addPlanter(root, colliders, x, z, y, w, d, { lava: materials.lava, leaf: materials.leafLight, accent: materials.ti }, level);
  }

  // Parking is deliberately massive: it defines the center's real silhouette.
  addParkingDeck(root, colliders, { x: -205, z: -105, width: 245, depth: 65, levels: 9, name: "MAUKA ʻEWA", accent: "#f4ca6b" }, materials);
  addParkingDeck(root, colliders, { x: 85, z: -181, width: 145, depth: 50, levels: 4, name: "TARGET GARAGE", accent: "#e15b5b" }, materials);
  addParkingDeck(root, colliders, { x: 240, z: -95, width: 155, depth: 60, levels: 3, name: "MAUKA GARAGE", accent: "#78c7bd" }, materials);
  addParkingDeck(root, colliders, { x: -285, z: 140, width: 145, depth: 62, levels: 3, name: "ʻEWA MAKAI", accent: "#e4a26d" }, materials);
  addParkingDeck(root, colliders, { x: -70, z: 148, width: 105, depth: 55, levels: 3, name: "MAKAI WEST", accent: "#94b7d7" }, materials);
  addParkingDeck(root, colliders, { x: 190, z: 142, width: 180, depth: 58, levels: 3, name: "MAKAI EAST", accent: "#b9d27c" }, materials);

  // Park Lane's low residential blocks rise directly from the makai parking podium.
  for (let i = 0; i < 7; i += 1) {
    const x = -330 + i * 58;
    const height = 28 + (i % 3) * 5;
    addBox(root, colliders, [43, height, 28], [x, 13 + height / 2, 174], { material: i % 2 ? materials.cream : materials.pale, cast: true });
    addBox(root, colliders, [37, 0.35, 29], [x, 16 + height, 174], { material: materials.dark });
  }
  addLabel(root, "PARK LANE ALA MOANA", [-150, 28, 188.2], [48, 7], Math.PI, "rgba(222,211,187,.94)", "#53665c");

  // Level-2 hotel skybridge on the Diamond Head edge.
  addBox(root, colliders, [61, 3.2, 8], [394, LEVEL_HEIGHT + 1.6, 8], { material: materials.glass });
  addBox(root, colliders, [61, 0.45, 8.5], [394, LEVEL_HEIGHT - 0.15, 8], { material: materials.pale });

  // Pedestrian bridges from the Ewa expansion into the nine-level garage.
  for (const level of [1, 2]) {
    addBox(root, colliders, [16, 3.1, 49], [-180, level * LEVEL_HEIGHT + 1.5, -58], { material: materials.glass });
    addBox(root, colliders, [17, 0.5, 50], [-180, level * LEVEL_HEIGHT - 0.15, -58], { material: materials.pale });
  }

  // Ground parking aisles, striping and a representative variety of cars.
  const carColors = ["#d8d7ce", "#2a373d", "#9a3030", "#587590", "#d3b65d", "#5e6664"];
  const carBodyMaterials = carColors.map((color) => mat(color, 0.3, 0.2));
  const carRoofMaterial = mat("#9cb3bd", 0.18, 0.15, { transparent: false, opacity: 0.82, depthWrite: true, alphaHash: true });
  const parkingBands = [
    { x1: -380, x2: -260, z: 178, rot: Math.PI / 2 },
    { x1: -135, x2: 120, z: 178, rot: Math.PI / 2 },
    { x1: 270, x2: 355, z: 176, rot: Math.PI / 2 },
    { x1: 285, x2: 350, z: -45, rot: 0 },
  ];
  let carIndex = 0;
  for (const band of parkingBands) {
    for (let x = band.x1; x <= band.x2; x += 12) {
      addRoadLine(root, x, band.z, 0.16, 11, materials.roadLine, 0);
      if ((carIndex + Math.round(x)) % 3 !== 0) {
        const body = carBodyMaterials[carIndex++ % carBodyMaterials.length];
        addCar(root, colliders, x + 4.8, band.z, 0.1, band.rot, { body, roof: carRoofMaterial });
      }
    }
  }

  // Hawaiian-inspired wayfinding pylons.
  for (const [x, z, title, detail, rot] of [
    [-92, -18, "ʻEWA", "NORDSTROM · PARKING", 0],
    [78, 18, "DIAMOND HEAD", "MACY'S · CENTER COURT", Math.PI],
    [94, -18, "MAUKA", "TARGET · THE LANAI", 0],
    [-18, 65, "MAKAI", "FOOD COURT · ALA MOANA BLVD", Math.PI],
  ] as Array<[number, number, string, string, number]>) {
    addBox(root, colliders, [1.2, 9, 1.2], [x, 4.5, z], { material: materials.dark, collider: { minLevel: 0 } });
    addLabel(root, title, [x, 7.2, z + (rot === 0 ? 0.7 : -0.7)], [15, 5], rot, "rgba(29,47,45,.97)", "#f5d995", detail);
  }

  const zonesByLevel = Array.from({ length: 4 }, (_, level) => interiors.zones
    .filter((zone) => zone.level === level)
    .sort((a, b) => a.width * a.depth - b.width * b.depth));
  const findInterior = (level: number, x: number, z: number) => {
    const levelZones = zonesByLevel[level] ?? [];
    for (const zone of levelZones) {
      if (pointInRect({
        x: zone.x,
        z: zone.z,
        halfWidth: zone.width / 2,
        halfDepth: zone.depth / 2,
        rotation: zone.rotation,
      }, x, z, 0.24)) return zone;
    }
    return null;
  };
  const isWalkable = (level: number, x: number, z: number) => {
    if (findInterior(level, x, z)) return true;
    return walkableZones.some((zone) => zone.level === level && pointInRect(zone, x, z, 0.32));
  };
  const colliderCellSize = 24;
  const colliderIndex = Array.from({ length: 4 }, () => new Map<string, Collider[]>());
  colliders.forEach((collider) => {
    const cosine = Math.abs(Math.cos(collider.rotation));
    const sine = Math.abs(Math.sin(collider.rotation));
    const extentX = collider.halfWidth * cosine + collider.halfDepth * sine;
    const extentZ = collider.halfWidth * sine + collider.halfDepth * cosine;
    for (let level = Math.max(0, collider.minLevel); level <= Math.min(3, collider.maxLevel); level += 1) {
      for (let cellX = Math.floor((collider.x - extentX) / colliderCellSize); cellX <= Math.floor((collider.x + extentX) / colliderCellSize); cellX += 1) {
        for (let cellZ = Math.floor((collider.z - extentZ) / colliderCellSize); cellZ <= Math.floor((collider.z + extentZ) / colliderCellSize); cellZ += 1) {
          const key = `${cellX}:${cellZ}`;
          const bucket = colliderIndex[level].get(key);
          if (bucket) bucket.push(collider);
          else colliderIndex[level].set(key, [collider]);
        }
      }
    }
  });
  const collides = (level: number, x: number, z: number, radius = 0.46) => {
    const levelIndex = colliderIndex[level];
    if (!levelIndex) return false;
    const minCellX = Math.floor((x - radius) / colliderCellSize);
    const maxCellX = Math.floor((x + radius) / colliderCellSize);
    const minCellZ = Math.floor((z - radius) / colliderCellSize);
    const maxCellZ = Math.floor((z + radius) / colliderCellSize);
    for (let cellX = minCellX; cellX <= maxCellX; cellX += 1) {
      for (let cellZ = minCellZ; cellZ <= maxCellZ; cellZ += 1) {
        const bucket = levelIndex.get(`${cellX}:${cellZ}`);
        if (bucket?.some((collider) => circleIntersectsRect(collider, x, z, radius))) return true;
      }
    }
    return false;
  };

  batchStaticMeshes(root);

  const timeStyles = {
    day: { bg: "#91c2d6", fog: "#bfd4d7", hemi: 2.4, sun: 3.8, sunColor: "#fff1c7", top: "#4d9fca", horizon: "#f2d2a0", bottom: "#dbe9e4" },
    dusk: { bg: "#315a78", fog: "#7f94a0", hemi: 1.45, sun: 2.15, sunColor: "#ffbc7d", top: "#123c68", horizon: "#d47b6a", bottom: "#5b7280" },
    night: { bg: "#07192b", fog: "#183043", hemi: 0.68, sun: 0.42, sunColor: "#91b9df", top: "#041a38", horizon: "#263f58", bottom: "#122837" },
  };
  const setTime = (mode: keyof typeof timeStyles) => {
    const style = timeStyles[mode];
    scene.background = new THREE.Color(style.bg);
    if (scene.fog instanceof THREE.FogExp2) scene.fog.color.set(style.fog);
    hemi.intensity = style.hemi;
    sun.intensity = style.sun;
    sun.color.set(style.sunColor);
    const shader = sky.material as THREE.ShaderMaterial;
    shader.uniforms.topColor.value.set(style.top);
    shader.uniforms.horizonColor.value.set(style.horizon);
    shader.uniforms.bottomColor.value.set(style.bottom);
    stageLight.intensity = mode === "day" ? 16 : mode === "dusk" ? 52 : 74;
    interiors.setLightMode(mode);
  };
  setTime("dusk");

  return {
    colliders,
    interiorZones: interiors.zones,
    animated,
    isWalkable,
    collides,
    findInterior,
    setActiveLevel: interiors.setActiveLevel,
    setTime,
    dispose: () => {
      scene.remove(root, sky, hemi, sun);
      const disposedGeometries = new Set<THREE.BufferGeometry>();
      const disposedMaterials = new Set<THREE.Material>();
      const disposedTextures = new Set<THREE.Texture>();
      const collectMesh = (object: THREE.Object3D) => {
        if (object instanceof THREE.Mesh) {
          disposedGeometries.add(object.geometry);
          if (object instanceof THREE.InstancedMesh) object.dispose();
          const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
          objectMaterials.forEach((material) => {
            for (const value of Object.values(material)) {
              if (value instanceof THREE.Texture) disposedTextures.add(value);
            }
            disposedMaterials.add(material);
          });
        }
      };
      root.traverse(collectMesh);
      collectMesh(sky);
      disposedTextures.forEach((texture) => texture.dispose());
      disposedMaterials.forEach((material) => material.dispose());
      disposedGeometries.forEach((geometry) => geometry.dispose());
      root.clear();
    },
  };
}
