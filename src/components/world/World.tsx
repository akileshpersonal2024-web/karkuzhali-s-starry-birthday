import { Environment, Lightformer, Stars } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { useJourney } from "@/lib/journey";
import { seeded } from "@/lib/seeded";

import { FloatingIsland, StationScenes } from "./Stations";
import { COLORS, STATIONS } from "./stations";

/** The point the camera is looking at; the moonlight follows it so shadows stay sharp. */
const rigLook = new THREE.Vector3(0, 0.6, 0);
const FLY_SPEED = 1.7;
const PARALLAX_X = 0.7;
const PARALLAX_Y = 0.4;

function CameraRig() {
  const step = useJourney((state) => state.step);
  const reducedMotion = useJourney((state) => state.reducedMotion);
  const started = useRef(false);
  const wantedPosition = useMemo(() => new THREE.Vector3(), []);
  const wantedLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const station = STATIONS[step] ?? STATIONS[0];
    if (!station) return;
    const aspect = state.size.width / state.size.height;
    // On tall phone screens the camera backs away so the scene still fits.
    const pull = aspect < 1 ? 1 + (1 - aspect) * 1.5 : 1;
    const sway = reducedMotion ? 0 : 1;
    wantedPosition.set(
      station.center[0] + station.cam[0] * pull + state.pointer.x * PARALLAX_X * sway,
      station.center[1] + station.cam[1] * pull + state.pointer.y * PARALLAX_Y * sway,
      station.center[2] + station.cam[2] * pull,
    );
    wantedLook.set(
      station.center[0] + station.look[0],
      station.center[1] + station.look[1],
      station.center[2] + station.look[2],
    );
    const ease = !started.current || reducedMotion ? 1 : 1 - Math.exp(-FLY_SPEED * Math.min(delta, 0.05));
    started.current = true;
    state.camera.position.lerp(wantedPosition, ease);
    rigLook.lerp(wantedLook, ease);
    state.camera.lookAt(rigLook);
  });
  return null;
}

function Moonlight() {
  const light = useRef<THREE.DirectionalLight>(null);
  useFrame(() => {
    const current = light.current;
    if (!current) return;
    current.position.set(rigLook.x + 9, rigLook.y + 15, rigLook.z + 8);
    current.target.position.copy(rigLook);
    current.target.updateMatrixWorld();
  });
  return (
    <directionalLight
      ref={light}
      color="#cfe0ff"
      intensity={2.4}
      castShadow
      shadow-mapSize={[1024, 1024]}
      shadow-normalBias={0.05}
      shadow-camera-left={-14}
      shadow-camera-right={14}
      shadow-camera-top={14}
      shadow-camera-bottom={-14}
      shadow-camera-near={1}
      shadow-camera-far={60}
    />
  );
}

/** Stars and the big moon travel with the camera, so the sky is always there. */
function NightSky() {
  const group = useRef<THREE.Group>(null);
  const moon = useRef<THREE.Group>(null);
  const aspect = useThree((state) => state.size.width / state.size.height);
  useFrame((state) => {
    group.current?.position.copy(state.camera.position);
    moon.current?.position.set(Math.min(52, 62 * aspect * 0.6), 40, -165);
  });
  return (
    <group ref={group}>
      <Stars radius={150} depth={60} count={3500} factor={5} saturation={0.4} fade speed={0.6} />
      <group ref={moon}>
        <mesh>
          <sphereGeometry args={[15, 48, 48]} />
          <meshBasicMaterial color={[1.5, 1.38, 1.05]} fog={false} toneMapped={false} />
        </mesh>
        <mesh position={[-5, 4, 13.6]} rotation={[-0.25, -0.35, 0]}>
          <circleGeometry args={[2.6, 32]} />
          <meshBasicMaterial color={[1.25, 1.1, 0.75]} fog={false} toneMapped={false} />
        </mesh>
        <mesh position={[4.5, -5, 13.2]} rotation={[0.35, 0.3, 0]}>
          <circleGeometry args={[1.7, 32]} />
          <meshBasicMaterial color={[1.25, 1.1, 0.75]} fog={false} toneMapped={false} />
        </mesh>
        <mesh scale={1.35}>
          <sphereGeometry args={[15, 32, 32]} />
          <meshBasicMaterial
            color={COLORS.cream}
            transparent
            opacity={0.07}
            fog={false}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>
      </group>
    </group>
  );
}

const OCEAN_SIZE = 640;
const OCEAN_SEGMENTS = 110;
const OCEAN_CELL = OCEAN_SIZE / OCEAN_SEGMENTS;

const oceanVertex = /* glsl */ `
  uniform float uTime;
  varying float vHeight;
  varying float vDistance;
  varying vec2 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    float h = sin(world.x * 0.16 + uTime * 0.8) * 0.4
            + sin(world.z * 0.21 + uTime * 0.6) * 0.32
            + sin((world.x + world.z) * 0.09 + uTime * 0.42) * 0.5;
    world.y += h;
    vHeight = h;
    vWorld = world.xz;
    vec4 view = viewMatrix * world;
    vDistance = -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

const oceanFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uCrest;
  uniform vec3 uGlint;
  uniform vec3 uFog;
  varying float vHeight;
  varying float vDistance;
  varying vec2 vWorld;
  void main() {
    float crest = smoothstep(-0.9, 1.1, vHeight);
    vec3 color = mix(uDeep, uCrest, crest * crest);
    float ripple = sin(vWorld.x * 1.3 + vWorld.y * 0.7 + uTime * 1.3)
                 * sin(vWorld.y * 2.1 - vWorld.x * 0.9 - uTime * 0.9)
                 * sin((vWorld.x - vWorld.y) * 0.43 + uTime * 0.5);
    float glint = smoothstep(0.7, 1.0, crest) * smoothstep(0.3, 0.9, ripple);
    color += uGlint * glint * 0.45;
    color = mix(color, uFog, smoothstep(70.0, 330.0, vDistance));
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function Ocean() {
  const mesh = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color("#04082a") },
      uCrest: { value: new THREE.Color("#1c56b8") },
      uGlint: { value: new THREE.Color(COLORS.cream) },
      uFog: { value: new THREE.Color(COLORS.night) },
    }),
    [],
  );
  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    // Snap to the grid so the waves stay put while the sheet follows the camera.
    mesh.current?.position.set(
      Math.round(state.camera.position.x / OCEAN_CELL) * OCEAN_CELL,
      -7,
      Math.round(state.camera.position.z / OCEAN_CELL) * OCEAN_CELL,
    );
  });
  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} frustumCulled={false}>
      <planeGeometry args={[OCEAN_SIZE, OCEAN_SIZE, OCEAN_SEGMENTS, OCEAN_SEGMENTS]} />
      <shaderMaterial uniforms={uniforms} vertexShader={oceanVertex} fragmentShader={oceanFragment} />
    </mesh>
  );
}

const islandRandom = seeded(2007);
const DISTANT_ISLANDS = Array.from({ length: 14 }, (_, i) => {
  const side = i % 2 === 0 ? -1 : 1;
  return {
    id: i,
    position: [side * (20 + islandRandom() * 26), -3 + islandRandom() * 13, -12 - i * 36 - islandRandom() * 14] as [
      number,
      number,
      number,
    ],
    radius: 2.2 + islandRandom() * 2.6,
    flowers: 2 + Math.floor(islandRandom() * 3),
    waterfall: islandRandom() > 0.45,
    seed: i * 17 + 3,
  };
});

/** Only the islands near the current page are drawn; the rest are far out in the fog. */
function DistantIslands() {
  const step = useJourney((state) => state.step);
  const here = STATIONS[step]?.center[2] ?? 0;
  return (
    <>
      {DISTANT_ISLANDS.filter((island) => island.position[2] < here + 40 && island.position[2] > here - 190).map(
        (island) => (
          <FloatingIsland key={island.id} {...island} />
        ),
      )}
    </>
  );
}

function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) useJourney.setState({ sceneReady: true });
  });
  // Dev-only check, run after the frame is fully drawn: reports how bright the picture is,
  // so a test can tell a blank frame from a drawn one. See window.__probeFrame in the checks.
  useFrame((state) => {
    if (!import.meta.env.DEV) return;
    const probe = window as unknown as { __probeFrame?: boolean; __probeResult?: number };
    if (!probe.__probeFrame) return;
    probe.__probeFrame = false;
    const canvas = document.createElement("canvas");
    canvas.width = 48;
    canvas.height = 48;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(state.gl.domElement, 0, 0, 48, 48);
    const data = context.getImageData(0, 0, 48, 48).data;
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) sum += (data[i] ?? 0) + (data[i + 1] ?? 0) + (data[i + 2] ?? 0);
    probe.__probeResult = Math.round(sum / (48 * 48));
  }, 2);
  return null;
}

export default function World() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 50, near: 0.5, far: 420, position: [0, 2, 13] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <color attach="background" args={[COLORS.night]} />
      <fog attach="fog" args={[COLORS.night, 70, 400]} />
      <Environment resolution={64} frames={1}>
        <color attach="background" args={["#0a1038"]} />
        <Lightformer form="circle" intensity={3} color={COLORS.cream} position={[6, 6, -8]} scale={5} />
        <Lightformer form="rect" intensity={1.6} color={COLORS.blue} position={[-8, 2, 2]} scale={[6, 10, 1]} />
        <Lightformer form="rect" intensity={1.1} color={COLORS.red} position={[8, -1, 4]} scale={[5, 8, 1]} />
        <Lightformer form="rect" intensity={0.9} color="#3b4fb8" position={[0, 9, 0]} rotation={[Math.PI / 2, 0, 0]} scale={14} />
      </Environment>
      <Moonlight />
      <NightSky />
      <Ocean />
      <DistantIslands />
      <StationScenes />
      <CameraRig />
      <ReadySignal />
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={1} intensity={0.75} />
        <Vignette darkness={0.5} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  );
}
