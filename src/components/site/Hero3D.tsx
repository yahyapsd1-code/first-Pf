"use client";

import { Canvas, useFrame, type RootState } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const PRIMARY = "#e11d2e";
const ACCENT = "#ff4d5e";

type GeoKind = "ico" | "torus" | "octa" | "box";
type ShapeDef = { geo: GeoKind; pos: [number, number, number]; s: number; speed: number };

const SHAPES: ShapeDef[] = [
  { geo: "ico", pos: [-2.4, 0.6, -1], s: 1.1, speed: 1 },
  { geo: "torus", pos: [2.6, -0.4, -1.2], s: 0.9, speed: -1.2 },
  { geo: "octa", pos: [0.2, 1.7, -2], s: 0.7, speed: 0.8 },
  { geo: "box", pos: [-1.6, -1.4, -0.5], s: 0.6, speed: -0.9 },
];

function FloatingShapes() {
  const group = useRef<THREE.Group>(null);
  useFrame((state: RootState) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.rotation.y = t * 0.05 + state.pointer.x * 0.35;
    group.current.rotation.x = -state.pointer.y * 0.22;
    group.current.position.y = Math.sin(t * 0.4) * 0.15;
  });
  return (
    <group ref={group}>
      {SHAPES.map((sh, i) => (
        <FloatingShape key={i} def={sh} />
      ))}
    </group>
  );
}

function FloatingShape({ def }: { def: ShapeDef }) {
  const ref = useRef<THREE.Mesh>(null);
  const { geo, pos, s, speed } = def;
  const color = geo === "ico" || geo === "octa" ? PRIMARY : ACCENT;

  const geometry = useMemo(() => {
    switch (geo) {
      case "ico": return new THREE.IcosahedronGeometry(0.7, 0);
      case "torus": return new THREE.TorusGeometry(0.55, 0.2, 12, 28);
      case "octa": return new THREE.OctahedronGeometry(0.6, 0);
      case "box": return new THREE.BoxGeometry(0.7, 0.7, 0.7);
    }
  }, [geo]);

  const edges = useMemo(() => new THREE.EdgesGeometry(geometry), [geometry]);

  useFrame((state: RootState) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.x = t * 0.2 * speed;
    ref.current.rotation.y = t * 0.25 * speed;
    ref.current.position.y = pos[1] + Math.sin(t * 0.6 + pos[0]) * 0.25;
  });

  return (
    <group position={pos} scale={s}>
      <mesh ref={ref} geometry={geometry}>
        <meshStandardMaterial color={color} transparent opacity={0.07} roughness={0.4} metalness={0.6} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={color} transparent opacity={0.55} />
      </lineSegments>
    </group>
  );
}

function Particles({ count = 260 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let k = 0; k < count; k++) {
      arr[k * 3] = (Math.random() - 0.5) * 16;
      arr[k * 3 + 1] = (Math.random() - 0.5) * 10;
      arr[k * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
    }
    return arr;
  }, [count]);

  useFrame((state: RootState) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.02;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color={ACCENT} transparent opacity={0.7} sizeAttenuation />
    </points>
  );
}

function GridFloor() {
  return (
    <gridHelper args={[40, 40, PRIMARY, "#222228"]} position={[0, -3, 0]}>
      <lineBasicMaterial transparent opacity={0.18} />
    </gridHelper>
  );
}

export default function Hero3D() {
  return (
    <Canvas
      className="!absolute inset-0"
      camera={{ position: [0, 0, 6], fov: 55 }}
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={1.1} color={PRIMARY} />
      <pointLight position={[-6, -2, 2]} intensity={0.8} color={ACCENT} />
      <FloatingShapes />
      <Particles />
      <GridFloor />
    </Canvas>
  );
}
