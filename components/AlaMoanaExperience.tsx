"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  destinations,
  landmarks,
  LEVEL_HEIGHT,
  levelNames,
  nestedVenues,
  researchSources,
  storefronts,
  uniqueTenantCount,
  type Destination,
} from "../lib/mallData";
import { getInteriorProfile, interiorArchetypeLabels } from "../lib/interiorData";
import { localToWorld, nearestStoreEntrance } from "../lib/spatial";
import { buildAlaMoanaWorld, type WorldBuild } from "../lib/worldBuilder";

type TimeMode = "day" | "dusk" | "night";

type Player = {
  x: number;
  z: number;
  level: number;
  yaw: number;
  pitch: number;
  jump: number;
  jumpVelocity: number;
};

type DirectoryEntry = Destination & { source: "landmark" | "store" | "nested"; storeIndex?: number };
type ContextAction = { key: string; label: string; run: () => void };

const EYE_HEIGHT = 1.72;
const PLAYER_RADIUS = 0.46;

function compassLabel(yaw: number) {
  const normalized = ((yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const index = Math.round(normalized / (Math.PI / 4)) % 8;
  return ["MAUKA · N", "MAUKA / ʻEWA", "ʻEWA · W", "MAKAI / ʻEWA", "MAKAI · S", "MAKAI / DH", "DIAMOND HEAD · E", "MAUKA / DH"][index];
}

function currentArea(player: Player, world?: WorldBuild | null) {
  const interior = world?.findInterior(player.level, player.x, player.z);
  if (interior) return interior.name;
  const sameLevel = landmarks.filter((item) => item.level === player.level);
  for (const item of sameLevel) {
    if (Math.hypot(player.x - item.x, player.z - item.z) < item.radius) return item.name;
  }
  if (player.level === 3) return "Hoʻokipa Terrace";
  if (player.z < -32) return "Mauka Wing";
  if (player.z > 42) return "Makai Side";
  if (player.x < -70) return "ʻEwa Wing";
  if (player.x > 70) return "Diamond Head Wing";
  return "Center Court";
}

function findSafeDestination(world: WorldBuild | null, level: number, x: number, z: number) {
  if (!world) return { x, z };
  const isSafe = (candidateX: number, candidateZ: number) => (
    world.isWalkable(level, candidateX, candidateZ) &&
    !world.collides(level, candidateX, candidateZ, PLAYER_RADIUS)
  );
  if (isSafe(x, z)) return { x, z };
  for (let radius = 0.8; radius <= 18; radius += 0.8) {
    for (let spoke = 0; spoke < 24; spoke += 1) {
      const angle = (spoke / 24) * Math.PI * 2;
      const candidateX = x + Math.cos(angle) * radius;
      const candidateZ = z + Math.sin(angle) * radius;
      if (isSafe(candidateX, candidateZ)) return { x: candidateX, z: candidateZ };
    }
  }
  const fallback = level === 3 ? { x: 185, z: 18 } : { x: 0, z: level === 0 ? -8 : -22 };
  return isSafe(fallback.x, fallback.z) ? fallback : { x, z };
}

function MiniMap({ x, z, yaw, level, expanded }: { x: number; z: number; yaw: number; level: number; expanded?: boolean }) {
  const mapX = ((x + 440) / 850) * 360;
  const mapY = ((z + 232) / 470) * 210;
  const rotation = (yaw * 180) / Math.PI;
  return (
    <svg className={expanded ? "site-map site-map--expanded" : "site-map"} viewBox="0 0 360 210" role="img" aria-label={`Site map, ${levelNames[level]}`}>
      <rect width="360" height="210" rx="13" fill="#102124" />
      <path d="M8 20H352M8 182H352M18 6V204M338 10L350 180" stroke="#526265" strokeWidth="9" opacity=".62" />
      <path d="M14 40H340" stroke="#718185" strokeWidth="4" opacity=".55" />
      <g opacity={level === 0 ? 1 : .36}>
        <rect x="33" y="113" width="57" height="29" rx="3" fill="#6b716c" />
        <rect x="103" y="117" width="45" height="24" rx="3" fill="#6b716c" />
        <rect x="221" y="116" width="75" height="28" rx="3" fill="#6b716c" />
        <rect x="44" y="48" width="102" height="34" rx="3" fill="#727872" />
        <rect x="204" y="39" width="64" height="31" rx="3" fill="#727872" />
        <rect x="277" y="58" width="50" height="38" rx="3" fill="#727872" />
      </g>
      <g opacity={level < 3 ? 1 : .25}>
        <path d="M48 93H319" stroke="#e0caa2" strokeWidth="24" strokeLinecap="square" />
        <path d="M194 94V50" stroke="#e0caa2" strokeWidth="26" />
        <path d="M126 94V125" stroke="#e0caa2" strokeWidth="24" />
        <rect x="34" y="76" width="25" height="40" fill="#d7d1c1" />
        <rect x="312" y="70" width="27" height="48" fill="#d7d1c1" />
        <rect x="91" y="108" width="52" height="36" fill="#d7d1c1" />
        <rect x="174" y="111" width="48" height="40" fill="#d7d1c1" />
        <rect x="169" y="33" width="54" height="27" fill="#d7d1c1" />
      </g>
      {level === 3 && <path d="M214 94H318V145H216Z" fill="#ddbb8a" stroke="#f4ddbb" strokeWidth="3" />}
      <circle cx="180" cy="98" r="7" fill="#e88369" opacity=".85" />
      <g transform={`translate(${Math.max(6, Math.min(354, mapX))} ${Math.max(6, Math.min(204, mapY))}) rotate(${rotation})`}>
        <circle r="7" fill="#fff9e8" stroke="#e76e55" strokeWidth="3" />
        <path d="M0-13L5-3H-5Z" fill="#e76e55" />
      </g>
      <text x="16" y="17" fill="#e7d9b8" fontSize="8" fontWeight="700">MAUKA · KAPIʻOLANI</text>
      <text x="16" y="203" fill="#e7d9b8" fontSize="8" fontWeight="700">MAKAI · ALA MOANA BLVD</text>
      <text x="18" y="101" fill="#e7d9b8" fontSize="7" fontWeight="700" transform="rotate(-90 18 101)">ʻEWA</text>
      <text x="350" y="107" fill="#e7d9b8" fontSize="7" fontWeight="700" textAnchor="end" transform="rotate(90 350 107)">DIAMOND HEAD</text>
    </svg>
  );
}

export default function AlaMoanaExperience() {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<WorldBuild | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const keysRef = useRef(new Set<string>());
  const playerRef = useRef<Player>({ x: -15, z: 176, level: 0, yaw: 0, pitch: -0.03, jump: 0, jumpVelocity: 0 });
  const startedRef = useRef(false);
  const travelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ambienceRef = useRef<{ context: AudioContext; gain: GainNode } | null>(null);
  const touchRef = useRef({ moveId: -1, lookId: -1, moveStartX: 0, moveStartY: 0, lookX: 0, lookY: 0, moveX: 0, moveY: 0 });
  const joystickKnobRef = useRef<HTMLDivElement>(null);
  const uiRef = useRef({ directoryOpen: false, mapOpen: false, aboutOpen: false, paused: false, transitioning: false });
  const actionRef = useRef<ContextAction | null>(null);

  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [selectedStart, setSelectedStart] = useState("centerstage");
  const [hud, setHud] = useState({ x: -15, z: 176, yaw: 0, level: 0, area: "Ala Moana Boulevard" });
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [query, setQuery] = useState("");
  const [timeMode, setTimeMode] = useState<TimeMode>("dusk");
  const [soundOn, setSoundOn] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [nearAction, setNearAction] = useState<string | null>(null);
  const [toast, setToast] = useState<{ title: string; detail: string } | null>(null);
  const [isTouch, setIsTouch] = useState(false);

  const directoryEntries = useMemo<DirectoryEntry[]>(() => {
    const storeEntries: DirectoryEntry[] = storefronts.map((store, index) => {
      const entry = localToWorld(store, 0, 2.8);
      const profile = getInteriorProfile(store);
      return {
        id: `store-${index}`,
        name: store.name,
        detail: `${levelNames[store.level]} · ${store.wing} · ${interiorArchetypeLabels[profile.archetype]} · enterable`,
        level: store.level,
        x: entry.x,
        z: entry.z,
        yaw: store.rotation,
        category: store.category === "food" ? "dining" : "wing",
        source: "store",
        storeIndex: index,
      };
    });
    const nestedEntries: DirectoryEntry[] = nestedVenues.flatMap((venue, index) => {
      const parent = storefronts.find((store) => store.name === venue.parent && store.level === venue.parentLevel);
      if (!parent) return [];
      const entry = localToWorld(parent, venue.offsetU, venue.offsetV + 2.45);
      return [{
        id: `venue-${index}`,
        name: venue.name,
        detail: `${levelNames[parent.level]} · inside ${venue.parent} · ${venue.detail}`,
        level: parent.level,
        x: entry.x,
        z: entry.z,
        yaw: parent.rotation,
        category: venue.category === "food" ? "dining" : "wing",
        source: "nested" as const,
      }];
    });
    return [
      ...destinations.map((item) => ({ ...item, source: "landmark" as const })),
      ...storeEntries,
      ...nestedEntries,
    ];
  }, []);

  const filteredDirectory = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    const entries = needle
      ? directoryEntries.filter((item) => `${item.name} ${item.detail}`.toLocaleLowerCase().includes(needle))
      : directoryEntries;
    return entries.slice(0, needle ? 80 : 55);
  }, [directoryEntries, query]);

  const stopAmbience = useCallback(() => {
    const ambience = ambienceRef.current;
    if (!ambience) return;
    ambience.gain.gain.setTargetAtTime(0, ambience.context.currentTime, 0.15);
    window.setTimeout(() => ambience.context.close().catch(() => undefined), 450);
    ambienceRef.current = null;
  }, []);

  const startAmbience = useCallback(() => {
    if (ambienceRef.current || typeof AudioContext === "undefined") return;
    const context = new AudioContext();
    const gain = context.createGain();
    gain.gain.value = 0.035;
    gain.connect(context.destination);
    const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i += 1) channel[i] = (Math.random() * 2 - 1) * (0.65 + Math.sin(i / 4200) * 0.2);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 470;
    source.connect(lowpass).connect(gain);
    source.start();
    ambienceRef.current = { context, gain };
  }, []);

  const setPlayerDestination = useCallback((destination: Pick<Destination, "x" | "z" | "yaw" | "level">) => {
    const player = playerRef.current;
    const safe = findSafeDestination(worldRef.current, destination.level, destination.x, destination.z);
    player.x = safe.x;
    player.z = safe.z;
    player.yaw = destination.yaw;
    player.pitch = -0.03;
    player.level = destination.level;
    player.jump = 0;
    player.jumpVelocity = 0;
    worldRef.current?.setActiveLevel(player.level);
    const camera = cameraRef.current;
    if (camera) {
      camera.position.set(player.x, player.level * LEVEL_HEIGHT + EYE_HEIGHT, player.z);
      camera.rotation.set(player.pitch, player.yaw, 0, "YXZ");
    }
  }, []);

  const travelTo = useCallback((destination: Pick<Destination, "x" | "z" | "yaw" | "level" | "name" | "detail">) => {
    setTransitioning(true);
    if (travelTimerRef.current) clearTimeout(travelTimerRef.current);
    travelTimerRef.current = setTimeout(() => {
      setPlayerDestination(destination);
      setDirectoryOpen(false);
      setMapOpen(false);
      setPaused(false);
      setToast({ title: destination.name, detail: destination.detail });
      setTransitioning(false);
      window.setTimeout(() => setToast(null), 3900);
    }, 280);
  }, [setPlayerDestination]);

  const moveLevel = useCallback((targetLevel: number) => {
    const current = playerRef.current;
    const safeTarget = Math.max(0, Math.min(3, targetLevel));
    if (safeTarget === current.level) return;
    const landings = safeTarget === 3
      ? [{ x: 185, z: 7 }]
      : [{ x: -125, z: -2 }, { x: 0, z: -22 }, { x: 95, z: -15 }, { x: 185, z: 0 }];
    const landing = landings.sort((a, b) => Math.hypot(current.x - a.x, current.z - a.z) - Math.hypot(current.x - b.x, current.z - b.z))[0];
    const defaultPoint = { ...landing, yaw: current.yaw };
    travelTo({ ...defaultPoint, level: safeTarget, name: levelNames[safeTarget], detail: "Arrived via the nearest vertical circulation core" });
  }, [travelTo]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    setIsTouch(window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(69, mount.clientWidth / mount.clientHeight, 0.12, 1500);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 800 ? 1.35 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = "world-canvas";
    renderer.domElement.setAttribute("aria-label", "Walkable 3D recreation of Ala Moana Center");
    renderer.domElement.setAttribute("tabindex", "0");
    mount.appendChild(renderer.domElement);

    rendererRef.current = renderer;
    sceneRef.current = scene;
    cameraRef.current = camera;
    canvasRef.current = renderer.domElement;
    const world = buildAlaMoanaWorld(scene);
    worldRef.current = world;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    setPlayerDestination(destinations.find((item) => item.id === "makai-arrival")!);

    const onResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 800 ? 1.35 : 1.75));
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((event.target as HTMLElement)?.tagName)) return;
      keysRef.current.add(event.code);
      if (event.code === "Space") event.preventDefault();
      if (event.code === "KeyM") {
        document.exitPointerLock?.();
        setMapOpen((value) => !value);
      }
      if (event.code === "KeyF") {
        document.exitPointerLock?.();
        setDirectoryOpen((value) => !value);
      }
      if (event.code === "Escape") setPaused(true);
      if (event.code === "KeyE" && actionRef.current && !event.repeat) {
        event.preventDefault();
        actionRef.current.run();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => keysRef.current.delete(event.code);
    const resetInputs = () => {
      keysRef.current.clear();
      const touch = touchRef.current;
      touch.moveId = -1;
      touch.lookId = -1;
      touch.moveX = 0;
      touch.moveY = 0;
      if (joystickKnobRef.current) joystickKnobRef.current.style.transform = "translate(0,0)";
    };
    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") resetInputs();
    };
    const onPointerLock = () => {
      const locked = document.pointerLockElement === renderer.domElement;
      setPointerLocked(locked);
      if (!locked && startedRef.current) setPaused(true);
    };
    const onMouseMove = (event: MouseEvent) => {
      if (document.pointerLockElement !== renderer.domElement || !startedRef.current) return;
      const player = playerRef.current;
      player.yaw -= event.movementX * 0.00215;
      player.pitch = Math.max(-1.35, Math.min(1.32, player.pitch - event.movementY * 0.0019));
    };
    const onCanvasPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "touch") {
        if (startedRef.current && !uiRef.current.paused) renderer.domElement.requestPointerLock().catch(() => undefined);
        return;
      }
      renderer.domElement.setPointerCapture(event.pointerId);
      const state = touchRef.current;
      if (event.clientX < window.innerWidth * 0.48 && state.moveId === -1) {
        state.moveId = event.pointerId;
        state.moveStartX = event.clientX;
        state.moveStartY = event.clientY;
      } else if (state.lookId === -1) {
        state.lookId = event.pointerId;
        state.lookX = event.clientX;
        state.lookY = event.clientY;
      }
    };
    const onCanvasPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !startedRef.current) return;
      const state = touchRef.current;
      if (state.moveId === event.pointerId) {
        const dx = event.clientX - state.moveStartX;
        const dy = event.clientY - state.moveStartY;
        const length = Math.max(1, Math.hypot(dx, dy));
        const limit = 46;
        const scale = Math.min(1, limit / length);
        state.moveX = (dx * scale) / limit;
        state.moveY = (dy * scale) / limit;
        if (joystickKnobRef.current) joystickKnobRef.current.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
      } else if (state.lookId === event.pointerId) {
        const player = playerRef.current;
        const dx = event.clientX - state.lookX;
        const dy = event.clientY - state.lookY;
        player.yaw -= dx * 0.006;
        player.pitch = Math.max(-1.35, Math.min(1.32, player.pitch - dy * 0.005));
        state.lookX = event.clientX;
        state.lookY = event.clientY;
      }
    };
    const onCanvasPointerUp = (event: PointerEvent) => {
      const state = touchRef.current;
      if (state.moveId === event.pointerId) {
        state.moveId = -1;
        state.moveX = 0;
        state.moveY = 0;
        if (joystickKnobRef.current) joystickKnobRef.current.style.transform = "translate(0,0)";
      }
      if (state.lookId === event.pointerId) state.lookId = -1;
    };
    const requestLock = () => {
      if (startedRef.current && !window.matchMedia("(pointer: coarse)").matches && !uiRef.current.paused) renderer.domElement.requestPointerLock().catch(() => undefined);
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("blur", resetInputs);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    document.addEventListener("visibilitychange", onVisibilityChange);
    document.addEventListener("pointerlockchange", onPointerLock);
    document.addEventListener("mousemove", onMouseMove);
    renderer.domElement.addEventListener("pointerdown", onCanvasPointerDown);
    renderer.domElement.addEventListener("pointermove", onCanvasPointerMove);
    renderer.domElement.addEventListener("pointerup", onCanvasPointerUp);
    renderer.domElement.addEventListener("pointercancel", onCanvasPointerUp);
    renderer.domElement.addEventListener("click", requestLock);

    const clock = new THREE.Clock();
    let frame = 0;
    let lastHud = 0;
    let lastNear = "";
    let lastLandmark = "";
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const player = playerRef.current;
      const ui = uiRef.current;
      const modalOpen = ui.directoryOpen || ui.mapOpen || ui.aboutOpen || ui.paused;
      if (startedRef.current && !modalOpen && !ui.transitioning) {
        const keys = keysRef.current;
        let inputX = 0;
        let inputZ = 0;
        if (keys.has("KeyW") || keys.has("ArrowUp")) inputZ -= 1;
        if (keys.has("KeyS") || keys.has("ArrowDown")) inputZ += 1;
        if (keys.has("KeyA") || keys.has("ArrowLeft")) inputX -= 1;
        if (keys.has("KeyD") || keys.has("ArrowRight")) inputX += 1;
        inputX += touchRef.current.moveX;
        inputZ += touchRef.current.moveY;
        const inputLength = Math.hypot(inputX, inputZ);
        let moving = false;
        if (inputLength > 0.06) {
          inputX /= Math.max(1, inputLength);
          inputZ /= Math.max(1, inputLength);
          const speed = (keys.has("ShiftLeft") || keys.has("ShiftRight") ? 15.5 : 8.4) * delta;
          const sin = Math.sin(player.yaw);
          const cos = Math.cos(player.yaw);
          const dx = (inputX * cos + inputZ * sin) * speed;
          const dz = (-inputX * sin + inputZ * cos) * speed;
          const substeps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.24));
          const stepX = dx / substeps;
          const stepZ = dz / substeps;
          for (let step = 0; step < substeps; step += 1) {
            const beforeX = player.x;
            const beforeZ = player.z;
            const nextX = player.x + stepX;
            if (world.isWalkable(player.level, nextX, player.z) && !world.collides(player.level, nextX, player.z, PLAYER_RADIUS)) player.x = nextX;
            const nextZ = player.z + stepZ;
            if (world.isWalkable(player.level, player.x, nextZ) && !world.collides(player.level, player.x, nextZ, PLAYER_RADIUS)) player.z = nextZ;
            moving ||= player.x !== beforeX || player.z !== beforeZ;
          }
        }
        if ((keys.has("Space") || keys.has("KeyJ")) && player.jump === 0) {
          player.jumpVelocity = 5.7;
          player.jump = 0.01;
        }
        if (player.jump > 0 || player.jumpVelocity > 0) {
          player.jumpVelocity -= 13.5 * delta;
          player.jump += player.jumpVelocity * delta;
          if (player.jump <= 0) {
            player.jump = 0;
            player.jumpVelocity = 0;
          }
        }
        const bob = moving && player.jump === 0 ? Math.sin(elapsed * 10) * 0.045 : 0;
        camera.position.set(player.x, player.level * LEVEL_HEIGHT + EYE_HEIGHT + player.jump + bob, player.z);
        camera.rotation.set(player.pitch, player.yaw, 0, "YXZ");
      }

      world.animated.forEach((callback) => callback(elapsed, delta));
      renderer.render(scene, camera);

      if (elapsed - lastHud > 0.16) {
        lastHud = elapsed;
        const area = currentArea(player, world);
        setHud({ x: player.x, z: player.z, yaw: player.yaw, level: player.level, area });
        const cores = [[-125, -2], [0, -22], [95, -15], [185, 0]];
        const nearCore = cores
          .map(([x, z], index) => ({ index, distance: Math.hypot(player.x - x, player.z - z) }))
          .sort((a, b) => a.distance - b.distance)[0];
        let contextAction: ContextAction | null = null;
        if (nearCore && nearCore.distance < 10.5) {
          const nextLevel = player.level === 3 ? 2 : player.level + 1;
          contextAction = {
            key: `core-${nearCore.index}-${player.level}`,
            label: `E · Ride to ${levelNames[nextLevel]}`,
            run: () => moveLevel(nextLevel),
          };
        } else {
          const nearbyStore = nearestStoreEntrance(storefronts, player.level, player.x, player.z);
          if (nearbyStore) {
            const zone = world.interiorZones.find((item) => item.id === `store-${nearbyStore.index}`);
            if (zone) {
              contextAction = {
                key: `store-${nearbyStore.index}`,
                label: `E · Enter ${zone.name}`,
                run: () => {
                  setPlayerDestination({ level: zone.level, x: zone.insideX, z: zone.insideZ, yaw: storefronts[nearbyStore.index].rotation });
                  setToast({ title: zone.name, detail: zone.signature });
                },
              };
            }
          }
        }
        const actionKey = contextAction?.key ?? "";
        actionRef.current = contextAction;
        if (actionKey !== lastNear) {
          lastNear = actionKey;
          setNearAction(contextAction?.label ?? null);
        }
        const landmark = landmarks.find((item) => item.level === player.level && Math.hypot(player.x - item.x, player.z - item.z) < Math.min(10, item.radius * 0.45));
        if (landmark && landmark.name !== lastLandmark) {
          lastLandmark = landmark.name;
          setToast({ title: landmark.name, detail: landmark.detail });
        } else if (!landmark) {
          lastLandmark = "";
        }
      }
    };
    requestAnimationFrame(() => setReady(true));
    animate();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("blur", resetInputs);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("pointerlockchange", onPointerLock);
      document.removeEventListener("mousemove", onMouseMove);
      renderer.domElement.removeEventListener("pointerdown", onCanvasPointerDown);
      renderer.domElement.removeEventListener("pointermove", onCanvasPointerMove);
      renderer.domElement.removeEventListener("pointerup", onCanvasPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onCanvasPointerUp);
      renderer.domElement.removeEventListener("click", requestLock);
      world.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      stopAmbience();
    };
    // Scene construction is intentionally one-time; UI state is read through refs and setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    startedRef.current = started;
  }, [started]);

  useEffect(() => {
    uiRef.current = { directoryOpen, mapOpen, aboutOpen, paused, transitioning };
    if (directoryOpen || mapOpen || aboutOpen || paused || transitioning) {
      keysRef.current.clear();
      touchRef.current.moveX = 0;
      touchRef.current.moveY = 0;
      if (joystickKnobRef.current) joystickKnobRef.current.style.transform = "translate(0,0)";
    }
  }, [directoryOpen, mapOpen, aboutOpen, paused, transitioning]);

  useEffect(() => {
    worldRef.current?.setTime(timeMode);
  }, [timeMode]);

  useEffect(() => {
    if (!started) return;
    if (soundOn) startAmbience();
    else stopAmbience();
  }, [soundOn, started, startAmbience, stopAmbience]);

  const begin = () => {
    const spawn = destinations.find((item) => item.id === selectedStart) ?? destinations[0];
    setPlayerDestination(spawn);
    setStarted(true);
    setPaused(false);
    startedRef.current = true;
    if (!isTouch) canvasRef.current?.requestPointerLock().catch(() => undefined);
  };

  const resume = () => {
    setPaused(false);
    if (!isTouch) canvasRef.current?.requestPointerLock().catch(() => undefined);
  };

  const showLandmark = () => {
    const nearest = landmarks
      .filter((item) => item.level === playerRef.current.level)
      .sort((a, b) => Math.hypot(playerRef.current.x - a.x, playerRef.current.z - a.z) - Math.hypot(playerRef.current.x - b.x, playerRef.current.z - b.z))[0];
    if (nearest) {
      setToast({ title: nearest.name, detail: nearest.detail });
      window.setTimeout(() => setToast(null), 5000);
    }
  };

  return (
    <main className="experience-shell">
      <div ref={mountRef} className="world-mount" />
      <div className={`scene-fade ${transitioning ? "scene-fade--active" : ""}`} />

      {!ready && (
        <section className="loading-screen" aria-live="polite">
          <div className="loading-mark"><span>A</span><i /></div>
          <p>Building Oʻahu&apos;s open-air center</p>
          <div className="loading-track"><i /></div>
          <small>{uniqueTenantCount} current tenants · {storefronts.length} enterable store floors · four levels, parking and grounds</small>
        </section>
      )}

      {ready && !started && (
        <section className="welcome-panel">
          <div className="welcome-copy">
            <p className="eyebrow">OʻAHU · HAWAIʻI · UNOFFICIAL RECREATION</p>
            <h1>ALA MOANA</h1>
            <p className="welcome-deck">
              Walk a researched, full-site interpretation of the world&apos;s largest open-air shopping center—from Ala Moana Boulevard through Centerstage, the koi gardens, four retail levels, detailed shops and the parking decks.
            </p>
            <div className="start-grid" role="radiogroup" aria-label="Starting point">
              {[
                ["centerstage", "Centerstage", "Start at the heart"],
                ["makai-arrival", "Makai arrival", "Walk in from the boulevard"],
                ["ewa-garden", "ʻEwa Wing", "Start by the garden court"],
              ].map(([id, title, detail]) => (
                <button key={id} className={selectedStart === id ? "start-card start-card--selected" : "start-card"} onClick={() => setSelectedStart(id)} role="radio" aria-checked={selectedStart === id}>
                  <strong>{title}</strong><span>{detail}</span>
                </button>
              ))}
            </div>
            <button className="enter-button" onClick={begin}>Enter the center <span>→</span></button>
            <div className="welcome-notes">
              <span>WASD to walk</span><span>Mouse to look</span><span>E to enter stores</span><span>Shift to move faster</span><span>M for map</span>
            </div>
          </div>
          <div className="welcome-map-wrap">
            <MiniMap x={selectedStart === "makai-arrival" ? -15 : selectedStart === "ewa-garden" ? -150 : 0} z={selectedStart === "makai-arrival" ? 176 : selectedStart === "ewa-garden" ? 1 : -8} yaw={selectedStart === "makai-arrival" ? 0 : Math.PI} level={selectedStart === "ewa-garden" ? 1 : 0} expanded />
            <div className="model-stats">
              <div><strong>4</strong><span>walkable levels</span></div>
              <div><strong>{uniqueTenantCount}</strong><span>current tenants</span></div>
              <div><strong>{storefronts.length}</strong><span>store floors</span></div>
            </div>
            <p>Built from current directories, level maps, aerials, architecture references and publicly available storefront photography.</p>
          </div>
        </section>
      )}

      {started && (
        <>
          <header className="hud-top">
            <div className="brand-lockup">
              <button className="brand-button" onClick={() => setPaused(true)} aria-label="Open pause menu"><span className="brand-a">A</span></button>
              <div><strong>ALA MOANA</strong><span>{hud.area}</span></div>
            </div>
            <div className="hud-actions">
              <button onClick={() => setDirectoryOpen(true)}>Directory <kbd>F</kbd></button>
              <button onClick={() => setMapOpen(true)}>Map <kbd>M</kbd></button>
              <button onClick={() => { setSoundOn((value) => !value); }} aria-pressed={soundOn}>{soundOn ? "Sound on" : "Sound off"}</button>
            </div>
          </header>

          <aside className="minimap-panel">
            <div className="minimap-heading"><span>{levelNames[hud.level]}</span><button onClick={() => setMapOpen(true)} aria-label="Expand map">↗</button></div>
            <MiniMap x={hud.x} z={hud.z} yaw={hud.yaw} level={hud.level} />
            <div className="level-dots" aria-label="Quick level travel">
              {levelNames.map((name, index) => <button key={name} className={hud.level === index ? "active" : ""} onClick={() => moveLevel(index)} title={name}>{index + 1}</button>)}
            </div>
          </aside>

          <div className="compass"><span>{compassLabel(hud.yaw)}</span><i style={{ transform: `rotate(${hud.yaw}rad)` }}>↑</i></div>

          {!isTouch && !pointerLocked && !paused && <button className="relock-hint" onClick={() => canvasRef.current?.requestPointerLock().catch(() => undefined)}>Click to look around</button>}

          {nearAction && (
            <button className="interaction-prompt" onClick={() => actionRef.current?.run()}>{nearAction}</button>
          )}

          {toast && (
            <button className="landmark-toast" onClick={() => setToast(null)}>
              <span>YOU&apos;RE NEAR</span><strong>{toast.title}</strong><p>{toast.detail}</p>
            </button>
          )}

          {isTouch && (
            <>
              <div className="touch-joystick" aria-hidden="true"><div ref={joystickKnobRef} /></div>
              <div className="touch-look-label">DRAG TO LOOK</div>
              <button className="touch-jump" onClick={() => { keysRef.current.add("KeyJ"); window.setTimeout(() => keysRef.current.delete("KeyJ"), 120); }}>JUMP</button>
              <button className="touch-info" onClick={showLandmark}>INFO</button>
            </>
          )}
        </>
      )}

      {started && paused && !directoryOpen && !mapOpen && !aboutOpen && (
        <section className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Paused">
          <div className="pause-card">
            <p className="eyebrow">EXPLORATION PAUSED</p>
            <h2>{hud.area}</h2>
            <p>{levelNames[hud.level]} · {compassLabel(hud.yaw)}</p>
            <div className="time-switch" aria-label="Time of day">
              {(["day", "dusk", "night"] as TimeMode[]).map((mode) => <button key={mode} className={timeMode === mode ? "active" : ""} onClick={() => setTimeMode(mode)}>{mode}</button>)}
            </div>
            <button className="enter-button" onClick={resume}>Resume walking <span>→</span></button>
            <div className="pause-grid">
              <button onClick={() => setDirectoryOpen(true)}>Open directory</button>
              <button onClick={() => setMapOpen(true)}>Open site map</button>
              <button onClick={() => setAboutOpen(true)}>About this recreation</button>
              <button onClick={() => { setStarted(false); startedRef.current = false; setPaused(false); document.exitPointerLock?.(); }}>Return to entrance</button>
            </div>
          </div>
        </section>
      )}

      {directoryOpen && (
        <section className="drawer drawer--directory" role="dialog" aria-modal="true" aria-label="Ala Moana directory">
          <header><div><p className="eyebrow">WAYFINDING</p><h2>Directory</h2></div><button className="close-button" onClick={() => setDirectoryOpen(false)} aria-label="Close directory">×</button></header>
          <label className="search-box"><span>⌕</span><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search stores, dining or landmarks" /></label>
          {!query && <div className="directory-section-label">Landmarks & quick travel</div>}
          <div className="directory-list">
            {filteredDirectory.map((item) => (
              <button key={item.id} onClick={() => travelTo(item)}>
                <span className={`directory-icon directory-icon--${item.category}`}>{item.level + 1}</span>
                <span><strong>{item.name}</strong><small>{item.detail}</small></span><i>→</i>
              </button>
            ))}
          </div>
          <footer>{filteredDirectory.length} shown · {directoryEntries.length} searchable destinations</footer>
        </section>
      )}

      {mapOpen && (
        <section className="modal-backdrop modal-backdrop--map" role="dialog" aria-modal="true" aria-label="Site map">
          <div className="map-card">
            <header><div><p className="eyebrow">FULL SITE</p><h2>You are at {hud.area}</h2></div><button className="close-button" onClick={() => setMapOpen(false)} aria-label="Close map">×</button></header>
            <div className="map-layout">
              <MiniMap x={hud.x} z={hud.z} yaw={hud.yaw} level={hud.level} expanded />
              <aside>
                <h3>Choose a level</h3>
                {levelNames.map((name, index) => <button key={name} className={hud.level === index ? "active" : ""} onClick={() => moveLevel(index)}><span>{index + 1}</span>{name}<i>→</i></button>)}
                <p>ʻEwa is airport-side. Diamond Head is Waikīkī-side. Mauka faces the mountains; makai faces the ocean.</p>
              </aside>
            </div>
            <div className="map-destinations">
              {destinations.slice(0, 10).map((item) => <button key={item.id} onClick={() => travelTo(item)}><strong>{item.name}</strong><span>{item.detail}</span></button>)}
            </div>
          </div>
        </section>
      )}

      {aboutOpen && (
        <section className="modal-backdrop" role="dialog" aria-modal="true" aria-label="About this recreation">
          <div className="about-card">
            <header><div><p className="eyebrow">RESEARCH NOTES</p><h2>An interpretive digital twin</h2></div><button className="close-button" onClick={() => setAboutOpen(false)} aria-label="Close">×</button></header>
            <p>This is an unofficial, hand-built spatial interpretation designed for recognition and exploration—not a survey-grade model. The footprint, anchors, wings, parking massing, direction system and landmarks follow public references. Every current directory tenant is represented; every standalone placement has an enterable, furnished interior, while in-anchor cafés and restaurants appear as detailed nested venues. Prominent stores use hand-authored cues derived from official imagery, local reporting, and public Google Images/Yelp photography used only as visual reference.</p>
            <div className="about-columns">
              <div><h3>Snapshot</h3><ul><li>{uniqueTenantCount} current/open tenant names reconciled to the official directory</li><li>{storefronts.length} enterable store floors plus {nestedVenues.length} in-anchor venue vignettes</li><li>Reference-led hero interiors plus category-specific fixtures for every tenant</li><li>Former Neiman Marcus shell shown vacant</li><li>Collision-safe doors, rails, planters, landmarks and circulation zones</li></ul></div>
              <div><h3>Primary references</h3><ul className="source-list">{researchSources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a></li>)}</ul></div>
            </div>
            <p className="legal-note">All retailer names and Ala Moana Center references identify real-world locations for wayfinding context. This fan-built project is not affiliated with or endorsed by the center, its owner, or its tenants.</p>
          </div>
        </section>
      )}

      {started && <button className="corner-credit" onClick={() => { setAboutOpen(true); setPaused(true); }}>Research & credits</button>}
    </main>
  );
}
