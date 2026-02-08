"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";

// Smooth lerp helper
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function Sphere() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();
  const targetPos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0 });
  const targetRotation = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    if (!meshRef.current) return;

    // Mouse position in world space
    const mx = (state.pointer.x * viewport.width) / 2;
    const my = (state.pointer.y * viewport.height) / 2;

    // Smooth follow mouse position
    targetPos.current.x = mx * 0.3;
    targetPos.current.y = my * 0.3;
    currentPos.current.x = lerp(currentPos.current.x, targetPos.current.x, 0.05);
    currentPos.current.y = lerp(currentPos.current.y, targetPos.current.y, 0.05);

    meshRef.current.position.x = currentPos.current.x;
    meshRef.current.position.y = currentPos.current.y;

    // Tilt toward mouse
    targetRotation.current.x = my * 0.15;
    targetRotation.current.y = mx * 0.15;
    meshRef.current.rotation.x = lerp(
      meshRef.current.rotation.x,
      targetRotation.current.x + state.clock.elapsedTime * 0.15,
      0.06
    );
    meshRef.current.rotation.y = lerp(
      meshRef.current.rotation.y,
      targetRotation.current.y + state.clock.elapsedTime * 0.2,
      0.06
    );

    // Subtle scale pulse
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.03;
    meshRef.current.scale.setScalar(1.8 * pulse);
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1, 1]} />
      <MeshDistortMaterial
        color="#03C75A"
        roughness={0.2}
        metalness={0.8}
        distort={0.35}
        speed={2}
        transparent
        opacity={0.85}
      />
    </mesh>
  );
}

function FloatingRing({
  basePosition,
  color,
  size,
  mouseInfluence,
  rotationSpeed,
}: {
  basePosition: [number, number, number];
  color: string;
  size: number;
  mouseInfluence: number;
  rotationSpeed: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();
  const currentPos = useRef({ x: basePosition[0], y: basePosition[1] });

  useFrame((state) => {
    if (!meshRef.current) return;

    const mx = (state.pointer.x * viewport.width) / 2;
    const my = (state.pointer.y * viewport.height) / 2;

    // Float + follow mouse with offset
    const floatX = basePosition[0] + Math.sin(state.clock.elapsedTime * 0.5 + basePosition[0]) * 0.3;
    const floatY = basePosition[1] + Math.cos(state.clock.elapsedTime * 0.4 + basePosition[1]) * 0.3;

    const targetX = floatX + mx * mouseInfluence;
    const targetY = floatY + my * mouseInfluence;

    currentPos.current.x = lerp(currentPos.current.x, targetX, 0.04);
    currentPos.current.y = lerp(currentPos.current.y, targetY, 0.04);

    meshRef.current.position.x = currentPos.current.x;
    meshRef.current.position.y = currentPos.current.y;
    meshRef.current.position.z = basePosition[2];

    meshRef.current.rotation.x = state.clock.elapsedTime * rotationSpeed;
    meshRef.current.rotation.z = state.clock.elapsedTime * rotationSpeed * 0.7;

    // Tilt toward mouse
    meshRef.current.rotation.y = lerp(
      meshRef.current.rotation.y,
      mx * 0.1,
      0.03
    );
  });

  return (
    <mesh ref={meshRef} scale={size}>
      <torusGeometry args={[1, 0.15, 16, 32]} />
      <meshStandardMaterial
        color={color}
        roughness={0.3}
        metalness={0.7}
        transparent
        opacity={0.6}
      />
    </mesh>
  );
}

function Particles() {
  const count = 60;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { viewport } = useThree();
  const mouseSmooth = useRef({ x: 0, y: 0 });

  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      temp.push({
        position: [
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 6,
        ] as [number, number, number],
        speed: 0.2 + Math.random() * 0.5,
        offset: Math.random() * Math.PI * 2,
        mouseWeight: 0.05 + Math.random() * 0.15,
      });
    }
    return temp;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;

    const mx = (state.pointer.x * viewport.width) / 2;
    const my = (state.pointer.y * viewport.height) / 2;
    mouseSmooth.current.x = lerp(mouseSmooth.current.x, mx, 0.03);
    mouseSmooth.current.y = lerp(mouseSmooth.current.y, my, 0.03);

    const dummy = new THREE.Object3D();
    particles.forEach((p, i) => {
      dummy.position.set(
        p.position[0] +
          Math.sin(state.clock.elapsedTime * p.speed + p.offset) * 0.3 +
          mouseSmooth.current.x * p.mouseWeight,
        p.position[1] +
          Math.cos(state.clock.elapsedTime * p.speed + p.offset) * 0.3 +
          mouseSmooth.current.y * p.mouseWeight,
        p.position[2]
      );
      dummy.scale.setScalar(
        0.03 + Math.sin(state.clock.elapsedTime + p.offset) * 0.015
      );
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshStandardMaterial
        color="#03C75A"
        emissive="#03C75A"
        emissiveIntensity={0.5}
        transparent
        opacity={0.5}
      />
    </instancedMesh>
  );
}

function MouseLight() {
  const lightRef = useRef<THREE.PointLight>(null);
  const { viewport } = useThree();
  const currentPos = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    if (!lightRef.current) return;
    const x = (state.pointer.x * viewport.width) / 2;
    const y = (state.pointer.y * viewport.height) / 2;
    currentPos.current.x = lerp(currentPos.current.x, x, 0.08);
    currentPos.current.y = lerp(currentPos.current.y, y, 0.08);
    lightRef.current.position.set(currentPos.current.x, currentPos.current.y, 3);
  });

  return <pointLight ref={lightRef} intensity={15} color="#03C75A" distance={8} />;
}

export default function HeroScene() {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} color="#ffffff" />
        <MouseLight />

        <Sphere />
        <FloatingRing basePosition={[-2.5, 1.5, -1]} color="#03C75A" size={0.5} mouseInfluence={0.2} rotationSpeed={0.3} />
        <FloatingRing basePosition={[2.8, -1.2, -0.5]} color="#00e676" size={0.4} mouseInfluence={0.15} rotationSpeed={0.25} />
        <FloatingRing basePosition={[-1.5, -2, -1.5]} color="#69f0ae" size={0.35} mouseInfluence={0.25} rotationSpeed={0.35} />
        <Particles />
      </Canvas>
    </div>
  );
}
