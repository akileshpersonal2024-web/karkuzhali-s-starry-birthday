import { useCursor } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { CANDLE_COUNT, GARDEN_RADIUS, useJourney, type FlowerColor } from "@/lib/journey";
import { WISHES } from "@/lib/messages";
import { PHOTOS, type Photo } from "@/lib/photos";
import { seeded } from "@/lib/seeded";

import { COLORS, STATIONS, type Vec3 } from "./stations";

const FLOWER_HEX: Record<FlowerColor, string> = {
  red: COLORS.red,
  blue: COLORS.blue,
  pink: COLORS.pink,
  gold: COLORS.gold,
};
const FLOWER_ORDER: FlowerColor[] = ["red", "blue", "pink", "blue", "red", "gold"];
const PETAL_ANGLES = [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI) / 3);

/* ---------- shared little things ---------- */

function useHeartGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.5);
    shape.bezierCurveTo(-0.95, 0.1, -0.5, 0.8, 0, 0.3);
    shape.bezierCurveTo(0.5, 0.8, 0.95, 0.1, 0, -0.5);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelSize: 0.06,
      bevelThickness: 0.06,
      bevelSegments: 3,
    });
    geometry.center();
    return geometry;
  }, []);
}

function makeSparkTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, "rgba(255,255,255,1)");
    glow.addColorStop(0.35, "rgba(255,255,255,0.6)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(canvas);
}

let sharedSpark: THREE.Texture | null = null;
function sparkTexture() {
  sharedSpark ??= makeSparkTexture();
  return sharedSpark;
}

/**
 * Drifting golden specks. Drawn as soft dots from a small picture rather than a formula,
 * so no speck can ever turn infinitely bright and blank out the glow pass.
 */
function Fireflies({
  count,
  scale,
  position = [0, 0, 0],
  size = 4,
  speed = 0.4,
  color = COLORS.gold,
}: {
  count: number;
  scale: Vec3;
  position?: Vec3;
  size?: number;
  speed?: number;
  color?: string;
}) {
  const layers = useRef<THREE.Group>(null);
  const geometries = useMemo(() => {
    const random = seeded(count * 31 + Math.round(scale[0] * 7 + scale[2] * 3));
    return [0, 1].map((layer) => {
      const amount = Math.ceil(count / 2);
      const points = new Float32Array(amount * 3);
      for (let i = 0; i < amount; i += 1) {
        points[i * 3] = (random() - 0.5) * scale[0];
        points[i * 3 + 1] = (random() - 0.5) * scale[1];
        points[i * 3 + 2] = (random() - 0.5) * scale[2];
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(points, 3));
      geometry.userData = { layer };
      return geometry;
    });
  }, [count, scale[0], scale[1], scale[2]]);
  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries]);
  const tint = useMemo(() => new THREE.Color(color).multiplyScalar(1.6), [color]);

  useFrame((state) => {
    const time = state.clock.elapsedTime * speed;
    layers.current?.children.forEach((layer, i) => {
      const direction = i === 0 ? 1 : -1;
      layer.position.y = Math.sin(time * 1.3 + i * 2) * 0.35;
      layer.rotation.y = Math.sin(time * 0.4 + i) * 0.12 * direction;
      const material = (layer as THREE.Points).material as THREE.PointsMaterial;
      material.opacity = 0.55 + 0.4 * Math.sin(time * 2.2 + i * Math.PI);
    });
  });

  return (
    <group ref={layers} position={position}>
      {geometries.map((geometry, i) => (
        <points key={i} geometry={geometry}>
          <pointsMaterial
            size={0.045 * size}
            map={sparkTexture()}
            color={tint}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </points>
      ))}
    </group>
  );
}

/** Several copies of one shape, each moved, turned and stretched, joined into a single shape so it draws in one go. */
function joinShapes(base: THREE.BufferGeometry, placements: { position: Vec3; rotation?: Vec3; scale?: Vec3 }[]) {
  const dummy = new THREE.Object3D();
  const parts = placements.map((placement) => {
    dummy.position.set(...placement.position);
    dummy.rotation.set(...(placement.rotation ?? [0, 0, 0]));
    dummy.scale.set(...(placement.scale ?? [1, 1, 1]));
    dummy.updateMatrix();
    return base.clone().applyMatrix4(dummy.matrix);
  });
  const joined = mergeGeometries(parts) ?? base.clone();
  parts.forEach((part) => part.dispose());
  base.dispose();
  return joined;
}

let faceShapes: { dark: THREE.BufferGeometry; cheeks: THREE.BufferGeometry } | null = null;
function getFaceShapes() {
  if (!faceShapes) {
    const eyes = joinShapes(new THREE.SphereGeometry(0.085, 12, 12), [{ position: [-0.32, 0, 0] }, { position: [0.32, 0, 0] }]);
    const smile = joinShapes(new THREE.TorusGeometry(0.13, 0.03, 8, 20, Math.PI), [
      { position: [0, -0.1, 0], rotation: [0, 0, Math.PI] },
    ]);
    const dark = mergeGeometries([eyes, smile]) ?? eyes;
    const cheeks = joinShapes(new THREE.SphereGeometry(0.12, 12, 12), [
      { position: [-0.55, -0.14, -0.03], scale: [1, 0.7, 0.4] },
      { position: [0.55, -0.14, -0.03], scale: [1, 0.7, 0.4] },
    ]);
    faceShapes = { dark, cheeks };
  }
  return faceShapes;
}

let petalShape: THREE.BufferGeometry | null = null;
function getPetalShape() {
  petalShape ??= joinShapes(
    new THREE.SphereGeometry(1, 14, 10),
    PETAL_ANGLES.map((angle) => ({
      position: [Math.sin(angle) * 0.27, Math.cos(angle) * 0.27, 0] as Vec3,
      rotation: [0, 0, -angle] as Vec3,
      scale: [0.17, 0.27, 0.07] as Vec3,
    })),
  );
  return petalShape;
}

/** A cute face: two eyes, a smile and rosy cheeks, drawn on the front (+z) of something. */
function Face({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  const shapes = getFaceShapes();
  return (
    <group position={position} scale={scale}>
      <mesh geometry={shapes.dark}>
        <meshStandardMaterial color="#0b0d24" roughness={0.3} />
      </mesh>
      <mesh geometry={shapes.cheeks}>
        <meshStandardMaterial color={COLORS.pink} roughness={0.8} />
      </mesh>
    </group>
  );
}

export function Flower({
  position,
  color,
  height = 1.4,
  delay = 0,
  grow = false,
  detailed = true,
}: {
  position: Vec3;
  color: string;
  height?: number;
  delay?: number;
  grow?: boolean;
  /** Faraway flowers skip the leaf, the face and the shadow. */
  detailed?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const born = useRef<number | null>(null);
  useFrame((state) => {
    const current = group.current;
    if (!current) return;
    const time = state.clock.elapsedTime;
    current.rotation.z = Math.sin(time * 1.3 + delay) * 0.09;
    if (grow) {
      born.current ??= time;
      const age = Math.min(1, (time - born.current) / 0.7);
      // Overshoots a little, then settles: a springy pop out of the ground.
      current.scale.setScalar(age < 1 ? Math.max(0.03, age * (1 + 0.35 * Math.sin(age * Math.PI))) : 1);
    }
  });
  return (
    <group ref={group} position={position} scale={grow ? 0.03 : 1}>
      <mesh position={[0, height / 2, 0]} castShadow={detailed}>
        <cylinderGeometry args={[0.035, 0.05, height, 8]} />
        <meshStandardMaterial color={COLORS.leaf} roughness={0.7} />
      </mesh>
      {detailed ? (
        <mesh position={[0.16, height * 0.45, 0]} rotation={[0, 0, -0.9]} scale={[0.28, 0.1, 0.05]}>
          <sphereGeometry args={[1, 12, 12]} />
          <meshStandardMaterial color={COLORS.leaf} roughness={0.7} />
        </mesh>
      ) : null}
      <group position={[0, height, 0.02]} rotation={[-0.35, 0, 0]}>
        <mesh geometry={getPetalShape()} castShadow={detailed}>
          <meshStandardMaterial color={color} roughness={0.45} emissive={color} emissiveIntensity={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.05]} scale={[1, 1, 0.5]}>
          <sphereGeometry args={[0.17, 20, 16]} />
          <meshStandardMaterial color={COLORS.gold} roughness={0.5} emissive={COLORS.gold} emissiveIntensity={0.25} />
        </mesh>
        {detailed ? <Face position={[0, 0.01, 0.135]} scale={0.26} /> : null}
      </group>
    </group>
  );
}

export function FloatingIsland({
  position,
  radius,
  flowers = 3,
  waterfall = false,
  seed = 1,
  detailed = false,
}: {
  position: Vec3;
  radius: number;
  flowers?: number;
  waterfall?: boolean;
  seed?: number;
  detailed?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const spots = useMemo(() => {
    const random = seeded(seed);
    return Array.from({ length: flowers }, (_, i) => {
      const angle = random() * Math.PI * 2;
      const reach = random() * radius * 0.65;
      return {
        id: i,
        position: [Math.cos(angle) * reach, 0.12, Math.sin(angle) * reach] as Vec3,
        color: FLOWER_HEX[FLOWER_ORDER[(i + seed) % FLOWER_ORDER.length] ?? "red"],
        height: 1 + random() * 0.9,
        delay: random() * 6,
      };
    });
  }, [flowers, radius, seed]);
  useFrame((state) => {
    if (group.current) group.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5 + seed) * 0.35;
  });
  return (
    <group ref={group} position={position}>
      <mesh position={[0, -radius * 0.8, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[radius, radius * 1.6, 7]} />
        <meshStandardMaterial color={COLORS.rock} roughness={0.95} flatShading />
      </mesh>
      <mesh receiveShadow>
        <cylinderGeometry args={[radius * 1.04, radius * 0.98, 0.3, 7]} />
        <meshStandardMaterial color="#2f9a63" roughness={0.9} flatShading />
      </mesh>
      {waterfall ? (
        <mesh position={[radius * 0.85, -3.6, radius * 0.35]}>
          <boxGeometry args={[0.5, 7, 0.08]} />
          <meshBasicMaterial color={[0.6, 1.1, 1.6]} transparent opacity={0.55} depthWrite={false} toneMapped={false} />
        </mesh>
      ) : null}
      {spots.map((spot) => (
        <Flower key={spot.id} position={spot.position} color={spot.color} height={spot.height} delay={spot.delay} detailed={detailed} />
      ))}
    </group>
  );
}

function Station({ index, children }: { index: number; children: ReactNode }) {
  const step = useJourney((state) => state.step);
  const station = STATIONS[index];
  // Only the pages around the current one are drawn; the next ones glow in the distance.
  if (!station || index < step - 1 || index > step + 2) return null;
  return <group position={station.center}>{children}</group>;
}

function useIsCurrent(index: number) {
  return useJourney((state) => state.step === index);
}

/* ---------- 0: the portal that holds the countdown ---------- */

const portalVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const portalFragment = /* glsl */ `
  uniform float uTime;
  uniform float uOpen;
  uniform vec3 uA;
  uniform vec3 uB;
  uniform vec3 uC;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float a = atan(p.y, p.x + 0.00001);
    float swirl = sin(a * 3.0 + r * 9.0 - uTime * 1.6) * 0.5 + 0.5;
    float swirl2 = sin(a * 5.0 - r * 6.0 + uTime * 1.1) * 0.5 + 0.5;
    vec3 color = mix(uA, uB, swirl);
    color = mix(color, uC, swirl2 * 0.45);
    float core = 1.0 - smoothstep(0.0, 0.6, r);
    color += uC * core * (0.5 + uOpen * 1.5);
    float alpha = (1.0 - smoothstep(0.55, 1.0, r)) * (0.55 + 0.35 * swirl);
    gl_FragColor = vec4(color * (1.0 + uOpen * 0.8), alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const RINGS = [
  { radius: 3.1, color: COLORS.gold, tilt: [0.2, 0, 0] as Vec3, speed: 0.25 },
  { radius: 3.5, color: COLORS.red, tilt: [-0.5, 0.4, 0] as Vec3, speed: -0.4 },
  { radius: 3.95, color: COLORS.blue, tilt: [0.6, -0.5, 0] as Vec3, speed: 0.55 },
];

function Portal() {
  const open = useJourney((state) => state.unlocked);
  const rings = useRef<THREE.Group>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpen: { value: 0 },
      uA: { value: new THREE.Color(COLORS.blue) },
      uB: { value: new THREE.Color(COLORS.red) },
      uC: { value: new THREE.Color(COLORS.gold) },
    }),
    [],
  );
  useFrame((state, delta) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uOpen.value += ((open ? 1 : 0) - uniforms.uOpen.value) * Math.min(1, delta * 2);
    rings.current?.children.forEach((ring, i) => {
      ring.rotation.z += (RINGS[i]?.speed ?? 0.3) * delta * (open ? 2.2 : 1);
    });
  });
  return (
    <group>
      <mesh>
        <circleGeometry args={[3, 64]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={portalVertex}
          fragmentShader={portalFragment}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <group ref={rings}>
        {RINGS.map((ring) => (
          <group key={ring.radius} rotation={ring.tilt}>
            <mesh>
              <torusGeometry args={[ring.radius, 0.07, 16, 120]} />
              <meshStandardMaterial
                color={ring.color}
                emissive={ring.color}
                emissiveIntensity={2.2}
                metalness={0.6}
                roughness={0.3}
              />
            </mesh>
            <mesh position={[ring.radius, 0, 0]}>
              <sphereGeometry args={[0.2, 16, 16]} />
              <meshStandardMaterial color={COLORS.cream} emissive={COLORS.cream} emissiveIntensity={3} />
            </mesh>
          </group>
        ))}
      </group>
      <pointLight color={COLORS.gold} intensity={40} distance={30} />
      <Fireflies count={70} scale={[11, 9, 5]} size={5} speed={0.5} color={COLORS.gold} />
    </group>
  );
}

/* ---------- 1: the celestial ocean she arrives at ---------- */

function OceanLiner({ position }: { position: Vec3 }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.7) * 0.25;
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.02;
  });
  return (
    <group ref={group} position={position} rotation={[0, -0.5, 0]} scale={1.5}>
      <mesh>
        <boxGeometry args={[12, 1.5, 2.2]} />
        <meshStandardMaterial color="#141a45" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.6, 0]}>
        <boxGeometry args={[12.05, 0.4, 2.25]} />
        <meshStandardMaterial color={COLORS.red} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[8, 0.8, 1.6]} />
        <meshStandardMaterial color={COLORS.cream} roughness={0.7} />
      </mesh>
      {[0.3, 1.15].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[y > 1 ? 7.4 : 10.6, 0.14, y > 1 ? 1.64 : 2.24]} />
          <meshBasicMaterial color={[2.4, 1.8, 0.8]} toneMapped={false} />
        </mesh>
      ))}
      {[-2.4, 0, 2.4].map((x) => (
        <mesh key={x} position={[x, 2.2, 0]} rotation={[0, 0, -0.08]}>
          <cylinderGeometry args={[0.38, 0.42, 1.4, 16]} />
          <meshStandardMaterial color={COLORS.red} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function WelcomeScene() {
  return (
    <group>
      <FloatingIsland position={[-9.5, -1.5, -5]} radius={3.4} flowers={5} waterfall seed={11} detailed />
      <FloatingIsland position={[10, 1, -9]} radius={2.8} flowers={4} seed={23} detailed />
      <FloatingIsland position={[2, 6.5, -22]} radius={2.2} flowers={3} waterfall seed={37} />
      <OceanLiner position={[3, -6.1, -46]} />
      <Fireflies count={60} scale={[26, 12, 16]} size={4} speed={0.4} color={COLORS.gold} />
    </group>
  );
}

/* ---------- 2: the memory gallery ---------- */

const GALLERY_RADIUS = 5;
const FRAME_HEIGHT = 2.7;

function makePlaceholderTexture(index: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createLinearGradient(0, 0, 512, 512);
    gradient.addColorStop(0, "#1b2a6b");
    gradient.addColorStop(1, "#5a1f4d");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 512, 512);
    context.strokeStyle = "rgba(255, 241, 208, 0.75)";
    context.lineWidth = 8;
    context.setLineDash([22, 16]);
    context.strokeRect(28, 28, 456, 456);
    context.setLineDash([]);
    context.lineWidth = 10;
    context.strokeRect(186, 176, 140, 100);
    context.beginPath();
    context.arc(256, 226, 28, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = "#fff1d0";
    context.textAlign = "center";
    context.font = "600 40px system-ui, sans-serif";
    context.fillText(`Photo ${index + 1}`, 256, 350);
    context.font = "30px system-ui, sans-serif";
    context.fillText("goes here", 256, 396);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function PhotoFrame({ photo, index, angle }: { photo: Photo; index: number; angle: number }) {
  const current = useIsCurrent(2);
  const selected = useJourney((state) => state.photo === index);
  const setPhoto = useJourney((state) => state.setPhoto);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered && current);
  const inner = useRef<THREE.Group>(null);
  const [picture, setPicture] = useState<{ texture: THREE.Texture; aspect: number } | null>(null);

  useEffect(() => {
    let texture: THREE.Texture | null = null;
    let cancelled = false;
    if (photo.src) {
      new THREE.TextureLoader().load(photo.src, (loaded) => {
        if (cancelled) return loaded.dispose();
        loaded.colorSpace = THREE.SRGBColorSpace;
        const image = loaded.image as { width: number; height: number };
        texture = loaded;
        setPicture({ texture: loaded, aspect: image.width / Math.max(1, image.height) });
      });
    } else {
      texture = makePlaceholderTexture(index);
      setPicture({ texture, aspect: 1 });
    }
    return () => {
      cancelled = true;
      texture?.dispose();
    };
  }, [photo.src, index]);

  // Very wide or very tall photos are shown a little cropped so every frame fits the ring.
  const aspect = Math.min(1.25, Math.max(0.72, picture?.aspect ?? 1));
  const width = FRAME_HEIGHT * aspect;
  useLayoutEffect(() => {
    if (!picture) return;
    const scale = aspect / picture.aspect;
    picture.texture.repeat.set(Math.min(1, scale), Math.min(1, 1 / scale));
    picture.texture.offset.set((1 - picture.texture.repeat.x) / 2, (1 - picture.texture.repeat.y) / 2);
  }, [picture, aspect]);

  useFrame((state) => {
    if (!inner.current) return;
    inner.current.position.y = Math.sin(state.clock.elapsedTime * 0.8 + index * 1.3) * 0.18;
    const wanted = selected ? 1.12 : 1;
    inner.current.scale.setScalar(inner.current.scale.x + (wanted - inner.current.scale.x) * 0.12);
  });

  return (
    <group position={[Math.sin(angle) * GALLERY_RADIUS, 0, Math.cos(angle) * GALLERY_RADIUS]} rotation={[0, angle, 0]}>
      <group
        ref={inner}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          if (!current) return;
          event.stopPropagation();
          setPhoto(index);
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <mesh castShadow>
          <boxGeometry args={[width + 0.36, FRAME_HEIGHT + 0.36, 0.16]} />
          <meshStandardMaterial
            color={COLORS.gold}
            metalness={0.85}
            roughness={0.28}
            emissive={COLORS.gold}
            emissiveIntensity={selected ? 0.5 : hovered ? 0.3 : 0.08}
          />
        </mesh>
        <mesh position={[0, 0, 0.085]}>
          <planeGeometry args={[width + 0.12, FRAME_HEIGHT + 0.12]} />
          <meshStandardMaterial color={COLORS.cream} roughness={0.9} />
        </mesh>
        {picture ? (
          <mesh position={[0, 0, 0.095]}>
            <planeGeometry args={[width, FRAME_HEIGHT]} />
            <meshBasicMaterial map={picture.texture} toneMapped={false} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
}

function GalleryScene() {
  const photo = useJourney((state) => state.photo);
  const ring = useRef<THREE.Group>(null);
  const turn = useRef(0);
  const count = Math.max(1, PHOTOS.length);
  useFrame((_, delta) => {
    if (!ring.current) return;
    const wanted = (-photo * Math.PI * 2) / count;
    // Take the short way round the ring.
    const gap = Math.atan2(Math.sin(wanted - turn.current), Math.cos(wanted - turn.current));
    turn.current += gap * Math.min(1, delta * 4);
    ring.current.rotation.y = turn.current;
  });
  return (
    <group>
      <group ref={ring}>
        {PHOTOS.map((item, i) => (
          <PhotoFrame key={i} photo={item} index={i} angle={(i * Math.PI * 2) / count} />
        ))}
      </group>
      <mesh position={[0, -3.2, 0]} receiveShadow>
        <cylinderGeometry args={[6.6, 6.2, 0.4, 48]} />
        <meshStandardMaterial color="#141a4a" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, -3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6.6, 0.09, 12, 96]} />
        <meshStandardMaterial color={COLORS.gold} emissive={COLORS.gold} emissiveIntensity={1.6} />
      </mesh>
      <pointLight position={[0, 1.5, 8.5]} color="#ffe2b0" intensity={45} distance={16} />
      <Fireflies count={50} scale={[14, 7, 14]} size={4} speed={0.3} color={COLORS.gold} />
    </group>
  );
}

/* ---------- 3: the cake ---------- */

const CAKE_TOP = 2.65;

function Candle({ index }: { index: number }) {
  const current = useIsCurrent(3);
  const lit = useJourney((state) => state.candles[index] ?? false);
  const toggleCandle = useJourney((state) => state.toggleCandle);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered && current);
  const flame = useRef<THREE.Mesh>(null);
  const angle = (index / CANDLE_COUNT) * Math.PI * 2 + Math.PI / 2;
  useFrame((state) => {
    if (!flame.current) return;
    const flicker = 1 + Math.sin(state.clock.elapsedTime * 11 + index * 2.1) * 0.12;
    flame.current.scale.set(0.11 * flicker, 0.2 * (2 - flicker), 0.11 * flicker);
  });
  return (
    <group
      position={[Math.cos(angle) * 0.78, CAKE_TOP, Math.sin(angle) * 0.78]}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        if (!current) return;
        event.stopPropagation();
        toggleCandle(index);
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 0.8, 12]} />
        <meshStandardMaterial color={index % 2 === 0 ? COLORS.red : COLORS.blue} roughness={0.5} />
      </mesh>
      {[0.2, 0.42, 0.64].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.07, 12]} />
          <meshStandardMaterial color={COLORS.cream} roughness={0.5} />
        </mesh>
      ))}
      {lit ? (
        <mesh ref={flame} position={[0, 1.0, 0]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial color={[3.2, 2.1, 0.7]} toneMapped={false} />
        </mesh>
      ) : (
        <mesh position={[0, 0.84, 0]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial color="#2a2a3a" />
        </mesh>
      )}
      {/* A generous invisible target so the candle is easy to tap. */}
      <mesh position={[0, 0.6, 0]} visible={false}>
        <cylinderGeometry args={[0.3, 0.3, 1.5, 8]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
}

const DRIPS = Array.from({ length: 14 }, (_, i) => ({
  angle: (i / 14) * Math.PI * 2,
  length: 0.28 + ((i * 7) % 5) * 0.09,
}));

function CakeScene() {
  const litCount = useJourney((state) => state.candles.filter(Boolean).length);
  const cake = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (cake.current) cake.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.22;
  });
  return (
    <group>
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <cylinderGeometry args={[3.3, 3.5, 0.4, 48]} />
        <meshStandardMaterial color={COLORS.cream} roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.3, 0.08, 12, 96]} />
        <meshStandardMaterial color={COLORS.gold} emissive={COLORS.gold} emissiveIntensity={1.4} />
      </mesh>
      <group ref={cake}>
        <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.1, 2.1, 1.4, 48]} />
          <meshStandardMaterial color={COLORS.blue} roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.42, 0]} castShadow>
          <cylinderGeometry args={[2.16, 2.16, 0.16, 48]} />
          <meshStandardMaterial color={COLORS.cream} roughness={0.6} />
        </mesh>
        {DRIPS.map((drip) => (
          <mesh
            key={drip.angle}
            position={[Math.cos(drip.angle) * 2.12, 1.4 - drip.length / 2, Math.sin(drip.angle) * 2.12]}
          >
            <capsuleGeometry args={[0.16, drip.length, 6, 12]} />
            <meshStandardMaterial color={COLORS.cream} roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.3, 1.3, 1.1, 48]} />
          <meshStandardMaterial color={COLORS.cream} roughness={0.6} />
        </mesh>
        <mesh position={[0, 2.57, 0]}>
          <cylinderGeometry args={[1.36, 1.36, 0.16, 48]} />
          <meshStandardMaterial color={COLORS.pink} roughness={0.5} />
        </mesh>
        {DRIPS.filter((_, i) => i % 2 === 0).map((drip) => (
          <mesh
            key={drip.angle}
            position={[Math.cos(drip.angle) * 1.32, 2.5 - drip.length / 2, Math.sin(drip.angle) * 1.32]}
          >
            <capsuleGeometry args={[0.14, drip.length, 6, 12]} />
            <meshStandardMaterial color={COLORS.pink} roughness={0.5} />
          </mesh>
        ))}
        <Face position={[0, 0.72, 2.1]} scale={1.5} />
        {Array.from({ length: CANDLE_COUNT }, (_, i) => (
          <Candle key={i} index={i} />
        ))}
        <pointLight position={[0, 4, 0]} color="#ffc266" intensity={litCount * 9} distance={12} />
      </group>
      <Fireflies count={40} scale={[9, 7, 9]} position={[0, 3, 0]} size={4} speed={0.4} color={COLORS.gold} />
    </group>
  );
}

/* ---------- 4: the gift ---------- */

const BURST = [
  { x: -1.9, y: 3.4, z: 0.6, heart: true, color: COLORS.red },
  { x: -0.9, y: 4.4, z: -0.4, heart: false, color: COLORS.gold },
  { x: 0, y: 5.0, z: 0.5, heart: true, color: COLORS.pink },
  { x: 0.9, y: 4.3, z: -0.5, heart: false, color: COLORS.blue },
  { x: 1.9, y: 3.3, z: 0.6, heart: true, color: COLORS.red },
  { x: -2.6, y: 2.2, z: -0.3, heart: false, color: COLORS.gold },
  { x: 2.6, y: 2.1, z: -0.3, heart: false, color: COLORS.gold },
];

function GiftScene() {
  const current = useIsCurrent(4);
  const open = useJourney((state) => state.giftOpen);
  const toggleGift = useJourney((state) => state.toggleGift);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered && current);
  const box = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const burst = useRef<THREE.Group>(null);
  const amount = useRef(0);
  const heart = useHeartGeometry();

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    amount.current += ((open ? 1 : 0) - amount.current) * Math.min(1, delta * 3);
    const t = amount.current;
    if (box.current) box.current.rotation.z = open ? 0 : Math.sin(time * 5) * 0.035 * (Math.sin(time * 0.9) > 0 ? 1 : 0);
    if (lid.current) {
      lid.current.position.set(t * 1.9, 2.3 + t * 1.5, -t * 0.6);
      lid.current.rotation.z = -t * 0.75;
    }
    burst.current?.children.forEach((child, i) => {
      const spark = BURST[i];
      if (!spark) return;
      child.position.set(spark.x * t, 1.4 + spark.y * t + Math.sin(time * 1.4 + i) * 0.18 * t, spark.z * t);
      child.rotation.y = time * 0.9 + i;
      child.visible = t > 0.03;
      child.scale.setScalar(Math.max(0.03, t) * 0.55);
    });
  });

  return (
    <group>
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <cylinderGeometry args={[3, 3.2, 0.4, 48]} />
        <meshStandardMaterial color="#141a4a" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3, 0.08, 12, 96]} />
        <meshStandardMaterial color={COLORS.gold} emissive={COLORS.gold} emissiveIntensity={1.4} />
      </mesh>
      <group
        ref={box}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          if (!current) return;
          event.stopPropagation();
          toggleGift();
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 2.1, 2.8]} />
          <meshStandardMaterial color={COLORS.blue} roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[0.55, 2.12, 2.83]} />
          <meshStandardMaterial color={COLORS.gold} roughness={0.35} metalness={0.4} />
        </mesh>
        <Face position={[0, 1.0, 1.43]} scale={1.3} />
        <group ref={lid} position={[0, 2.3, 0]}>
          <mesh castShadow>
            <boxGeometry args={[3.1, 0.55, 3.1]} />
            <meshStandardMaterial color={COLORS.red} roughness={0.5} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.55, 0.57, 3.13]} />
            <meshStandardMaterial color={COLORS.gold} roughness={0.35} metalness={0.4} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.42, 0.55, 0]} rotation={[0, 0, side * 0.5]}>
              <torusGeometry args={[0.36, 0.11, 12, 32]} />
              <meshStandardMaterial color={COLORS.gold} roughness={0.35} metalness={0.4} />
            </mesh>
          ))}
        </group>
      </group>
      <group ref={burst}>
        {BURST.map((spark, i) =>
          spark.heart ? (
            <mesh key={i} geometry={heart} visible={false} scale={0.02}>
              <meshStandardMaterial color={spark.color} emissive={spark.color} emissiveIntensity={1.3} roughness={0.4} />
            </mesh>
          ) : (
            <mesh key={i} visible={false} scale={0.02}>
              <octahedronGeometry args={[0.55, 0]} />
              <meshStandardMaterial color={spark.color} emissive={spark.color} emissiveIntensity={2} roughness={0.3} />
            </mesh>
          ),
        )}
      </group>
      <pointLight position={[0, 2.6, 0]} color={COLORS.gold} intensity={open ? 60 : 0} distance={12} />
      <Fireflies count={open ? 80 : 25} scale={[9, 7, 9]} position={[0, 3, 0]} size={5} speed={0.6} color={COLORS.gold} />
    </group>
  );
}

/* ---------- 5: the foodie corner ---------- */

const SPRINKLE_COLORS = [COLORS.blue, COLORS.gold, COLORS.cream, COLORS.red];
const SPRINKLE_COUNT = 46;

function DonutPlanet() {
  const donut = useRef<THREE.Group>(null);
  const moons = useRef<THREE.Group>(null);
  const sprinkles = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = sprinkles.current;
    if (!mesh) return;
    const random = seeded(77);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < SPRINKLE_COUNT; i += 1) {
      const around = random() * Math.PI * 2;
      const across = Math.PI * (0.22 + random() * 0.56);
      const reach = 1.6 + 0.76 * Math.cos(across);
      dummy.position.set(reach * Math.cos(around), reach * Math.sin(around), 0.76 * Math.sin(across) + 0.14);
      dummy.rotation.set(random() * 0.6, random() * 0.6, random() * Math.PI);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.set(SPRINKLE_COLORS[i % SPRINKLE_COLORS.length] ?? COLORS.cream));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    if (donut.current) {
      donut.current.rotation.y = Math.sin(time * 0.5) * 0.45;
      donut.current.position.y = Math.sin(time * 0.8) * 0.25;
    }
    if (moons.current) moons.current.rotation.y = time * 0.35;
  });

  return (
    <group>
      <group ref={donut} rotation={[-0.25, 0, 0.1]}>
        <mesh castShadow>
          <torusGeometry args={[1.6, 0.74, 32, 72]} />
          <meshStandardMaterial color={COLORS.crust} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0, 0.13]} scale={[1, 1, 0.92]}>
          <torusGeometry args={[1.6, 0.74, 32, 72]} />
          <meshStandardMaterial color={COLORS.pink} roughness={0.3} />
        </mesh>
        <instancedMesh ref={sprinkles} args={[undefined, undefined, SPRINKLE_COUNT]}>
          <capsuleGeometry args={[0.045, 0.2, 4, 8]} />
          <meshStandardMaterial roughness={0.4} />
        </instancedMesh>
        <Face position={[0, -1.62, 0.88]} scale={1.05} />
      </group>
      <group ref={moons} rotation={[0.25, 0, 0.15]}>
        {[0, 1, 2].map((i) => {
          const angle = (i / 3) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(angle) * 4.4, 0, Math.sin(angle) * 4.4]}>
              <mesh castShadow>
                <sphereGeometry args={[0.36, 24, 24]} />
                <meshStandardMaterial color={COLORS.red} roughness={0.2} />
              </mesh>
              <mesh position={[0.06, 0.48, 0]} rotation={[0, 0, -0.3]}>
                <cylinderGeometry args={[0.025, 0.025, 0.4, 6]} />
                <meshStandardMaterial color={COLORS.leaf} />
              </mesh>
            </group>
          );
        })}
      </group>
      <pointLight position={[0, 1, 6]} color="#ffe2b0" intensity={35} distance={14} />
      <Fireflies count={45} scale={[12, 7, 8]} size={4} speed={0.4} color={COLORS.gold} />
    </group>
  );
}

/* ---------- 6: the midnight garden ---------- */

const STARTER_FLOWERS = Array.from({ length: 7 }, (_, i) => {
  const angle = (i / 7) * Math.PI * 2 + 0.4;
  return {
    id: i,
    position: [Math.cos(angle) * 4.9, 0.25, Math.sin(angle) * 4.9] as Vec3,
    color: FLOWER_HEX[FLOWER_ORDER[i % FLOWER_ORDER.length] ?? "red"],
    height: 1.1 + (i % 3) * 0.3,
  };
});

function GardenScene() {
  const current = useIsCurrent(6);
  const planted = useJourney((state) => state.planted);
  const plant = useJourney((state) => state.plant);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered && current);
  const center = STATIONS[6]?.center ?? [0, 0, 0];
  return (
    <group>
      <mesh position={[0, -4.6, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[5.9, 9, 9]} />
        <meshStandardMaterial color={COLORS.rock} roughness={0.95} flatShading />
      </mesh>
      <mesh
        receiveShadow
        onClick={(event: ThreeEvent<MouseEvent>) => {
          if (!current) return;
          event.stopPropagation();
          plant(event.point.x - center[0], event.point.z - center[2]);
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <cylinderGeometry args={[6, 5.8, 0.5, 40]} />
        <meshStandardMaterial color="#2f9a63" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[GARDEN_RADIUS + 0.75, GARDEN_RADIUS + 0.85, 64]} />
        <meshBasicMaterial color={[1.6, 1.3, 0.6]} toneMapped={false} />
      </mesh>
      <mesh position={[2.4, 0.27, -1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.1, 32]} />
        <meshStandardMaterial color={COLORS.blue} roughness={0.1} metalness={0.6} emissive={COLORS.blue} emissiveIntensity={0.35} />
      </mesh>
      {STARTER_FLOWERS.map((flower) => (
        <Flower key={flower.id} position={flower.position} color={flower.color} height={flower.height} delay={flower.id} />
      ))}
      {planted.map((flower) => (
        <Flower
          key={flower.id}
          position={[flower.x, 0.25, flower.z]}
          color={FLOWER_HEX[flower.color]}
          height={flower.height}
          delay={flower.id}
          grow
        />
      ))}
      <pointLight position={[0, 3.5, 3]} color="#ffe2b0" intensity={30} distance={14} />
      <Fireflies count={70} scale={[12, 4, 12]} position={[0, 2.4, 0]} size={5} speed={0.7} color={COLORS.gold} />
    </group>
  );
}

/* ---------- 7: lanterns full of wishes ---------- */

const lanternRandom = seeded(1220);
const LANTERN_COLORS = [COLORS.red, COLORS.blue, COLORS.gold, COLORS.pink];
const LANTERNS = WISHES.map((_, i) => ({
  id: i,
  x: -6.5 + (i % 5) * 3.25 + (lanternRandom() - 0.5) * 1.2,
  y: (i < 5 ? 2.6 : -0.4) + (lanternRandom() - 0.5) * 1.3,
  z: -2 + lanternRandom() * 3,
  color: LANTERN_COLORS[i % LANTERN_COLORS.length] ?? COLORS.red,
}));

function Lantern({ lantern, squeeze }: { lantern: (typeof LANTERNS)[number]; squeeze: number }) {
  const current = useIsCurrent(7);
  const selected = useJourney((state) => state.wish === lantern.id);
  const setWish = useJourney((state) => state.setWish);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered && current);
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    const item = group.current;
    if (!item) return;
    const time = state.clock.elapsedTime;
    item.position.y = lantern.y + Math.sin(time * 0.7 + lantern.id * 1.7) * 0.3;
    item.rotation.z = Math.sin(time * 0.6 + lantern.id) * 0.08;
    const wanted = selected ? 1.45 : hovered ? 1.15 : 1;
    item.scale.setScalar(item.scale.x + (wanted - item.scale.x) * 0.12);
  });
  return (
    <group
      ref={group}
      position={[lantern.x * squeeze, lantern.y, lantern.z]}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        if (!current) return;
        event.stopPropagation();
        setWish(lantern.id);
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <mesh>
        <cylinderGeometry args={[0.5, 0.36, 0.95, 20]} />
        <meshStandardMaterial
          color={lantern.color}
          emissive={lantern.color}
          emissiveIntensity={selected ? 2.6 : 0.9}
          roughness={0.6}
        />
      </mesh>
      {[0.52, -0.52].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[y > 0 ? 0.3 : 0.24, y > 0 ? 0.52 : 0.38, 0.1, 20]} />
          <meshStandardMaterial color={COLORS.gold} metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, -0.85, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.55, 6]} />
        <meshStandardMaterial color={COLORS.gold} />
      </mesh>
      {selected ? <pointLight color={lantern.color} intensity={25} distance={9} /> : null}
    </group>
  );
}

function LanternScene() {
  const aspect = useThree((state) => state.size.width / state.size.height);
  // On narrow screens the lanterns bunch up so they all stay in view.
  const squeeze = Math.min(1, Math.max(0.48, aspect * 0.85));
  return (
    <group>
      {LANTERNS.map((lantern) => (
        <Lantern key={lantern.id} lantern={lantern} squeeze={squeeze} />
      ))}
      <Fireflies count={60} scale={[16, 9, 8]} size={4} speed={0.4} color={COLORS.gold} />
    </group>
  );
}

/* ---------- 8: the observatory finale ---------- */

const FIREWORK_BURSTS = 7;
const FIREWORK_SPARKS = 70;
const FIREWORK_PERIOD = 3.1;
const FIREWORK_COLORS = [COLORS.red, COLORS.blue, COLORS.gold, COLORS.pink, COLORS.cream];

function Fireworks() {
  const points = useRef<THREE.Points>(null);
  const sprite = sparkTexture();
  const { geometry, directions } = useMemo(() => {
    const random = seeded(99);
    const total = FIREWORK_BURSTS * FIREWORK_SPARKS;
    const dirs = new Float32Array(total * 3);
    for (let i = 0; i < total; i += 1) {
      const theta = random() * Math.PI * 2;
      const phi = Math.acos(2 * random() - 1);
      const speed = 2.6 + random() * 1.6;
      dirs[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      dirs[i * 3 + 1] = Math.cos(phi) * speed;
      dirs[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
    }
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute("position", new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    buffer.setAttribute("color", new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    return { geometry: buffer, directions: dirs };
  }, []);

  useFrame((state) => {
    const position = geometry.getAttribute("position");
    const color = geometry.getAttribute("color");
    const tint = new THREE.Color();
    for (let burst = 0; burst < FIREWORK_BURSTS; burst += 1) {
      const clock = state.clock.elapsedTime + burst * 0.47;
      const round = Math.floor(clock / FIREWORK_PERIOD);
      const t = clock - round * FIREWORK_PERIOD;
      // Each round the burst jumps to a new spot in the sky.
      const random = seeded(burst * 131 + round * 17);
      const ox = -13 + random() * 26;
      const oy = 5 + random() * 8;
      const oz = -12 + random() * 8;
      tint.set(FIREWORK_COLORS[(burst + round) % FIREWORK_COLORS.length] ?? COLORS.gold);
      const spread = (1 - Math.exp(-2.4 * t)) * 1.5;
      const fade = Math.max(0, 1 - t / 2.5) * 2.4;
      for (let spark = 0; spark < FIREWORK_SPARKS; spark += 1) {
        const i = burst * FIREWORK_SPARKS + spark;
        position.setXYZ(
          i,
          ox + (directions[i * 3] ?? 0) * spread,
          oy + (directions[i * 3 + 1] ?? 0) * spread - 0.5 * t * t,
          oz + (directions[i * 3 + 2] ?? 0) * spread,
        );
        color.setXYZ(i, tint.r * fade, tint.g * fade, tint.b * fade);
      }
    }
    position.needsUpdate = true;
    color.needsUpdate = true;
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        size={0.55}
        map={sprite}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

function ObservatoryScene() {
  const revealed = useJourney((state) => state.revealed);
  const heart = useHeartGeometry();
  const jewel = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!jewel.current) return;
    const time = state.clock.elapsedTime;
    jewel.current.rotation.y = time * 0.8;
    jewel.current.position.y = 2.6 + Math.sin(time * 1.2) * 0.25;
    jewel.current.scale.setScalar((revealed ? 2.5 : 1.7) * (1 + Math.sin(time * 3) * 0.05));
  });
  return (
    <group>
      <mesh position={[0, -0.3, 0]} receiveShadow>
        <cylinderGeometry args={[6.6, 7, 0.6, 48]} />
        <meshStandardMaterial color="#141a4a" roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6.4, 0.12, 12, 96]} />
        <meshStandardMaterial color={COLORS.gold} emissive={COLORS.gold} emissiveIntensity={1.6} />
      </mesh>
      <mesh>
        <sphereGeometry args={[6.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={COLORS.gold} emissive={COLORS.gold} emissiveIntensity={0.9} wireframe />
      </mesh>
      <mesh>
        <sphereGeometry args={[6.25, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color={COLORS.blue}
          transparent
          opacity={0.1}
          roughness={0.05}
          metalness={0.6}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.9, 1.2, 1.1, 24]} />
        <meshStandardMaterial color={COLORS.cream} roughness={0.4} />
      </mesh>
      <mesh ref={jewel} geometry={heart} position={[0, 2.6, 0]} castShadow>
        <meshStandardMaterial
          color={COLORS.red}
          emissive={COLORS.red}
          emissiveIntensity={revealed ? 1.8 : 0.6}
          roughness={0.25}
          metalness={0.2}
        />
      </mesh>
      <pointLight position={[0, 3, 2]} color={COLORS.pink} intensity={revealed ? 70 : 30} distance={16} />
      {revealed ? <Fireworks /> : null}
      <Fireflies count={revealed ? 140 : 50} scale={[16, 10, 14]} position={[0, 4, 0]} size={5} speed={0.6} color={COLORS.gold} />
    </group>
  );
}

export function StationScenes() {
  return (
    <>
      <Station index={0}>
        <Portal />
      </Station>
      <Station index={1}>
        <WelcomeScene />
      </Station>
      <Station index={2}>
        <GalleryScene />
      </Station>
      <Station index={3}>
        <CakeScene />
      </Station>
      <Station index={4}>
        <GiftScene />
      </Station>
      <Station index={5}>
        <DonutPlanet />
      </Station>
      <Station index={6}>
        <GardenScene />
      </Station>
      <Station index={7}>
        <LanternScene />
      </Station>
      <Station index={8}>
        <ObservatoryScene />
      </Station>
    </>
  );
}
