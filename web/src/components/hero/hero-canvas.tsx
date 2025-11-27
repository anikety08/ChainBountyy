"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import { Suspense } from "react";

function FloatingShape() {
  return (
    <mesh rotation={[0.3, 0.4, 0.2]}>
      <torusKnotGeometry args={[1.4, 0.35, 256, 32]} />
      <meshStandardMaterial
        color="#a855f7"
        metalness={0.8}
        roughness={0.2}
        emissive="#6c2bd9"
        emissiveIntensity={0.4}
      />
    </mesh>
  );
}

export function HeroCanvas() {
  return (
    <div className="h-[360px] w-full">
      <Canvas camera={{ position: [0, 0, 4], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[5, 5, 5]} intensity={0.8} />
        <Suspense fallback={null}>
          <FloatingShape />
          <Environment preset="city" />
        </Suspense>
        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.8} />
      </Canvas>
    </div>
  );
}

