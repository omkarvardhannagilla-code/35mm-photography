"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import CameraModel from "./CameraModel";

interface Props {
  scrollProgress: React.MutableRefObject<number>;
  onShutter: () => void;
  shutterFired: boolean;
  lensZoom: boolean;
}

function Rig({ lensZoom, shutterFired }: { lensZoom: boolean; shutterFired: boolean }) {
  const { camera, pointer } = useThree();
  const zoomT = useRef(0);

  useFrame((_, delta) => {
    zoomT.current = THREE.MathUtils.damp(zoomT.current, lensZoom ? 1 : 0, 2.2, delta);
    const t = zoomT.current;

    if (t > 0.001) {
      // dolly straight into the lens (lens front sits near z ≈ 1.3)
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, 0.12);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, -0.05, 0.12);
      camera.position.z = THREE.MathUtils.lerp(4.6, 1.45, THREE.MathUtils.smoothstep(t, 0, 1));
    } else {
      // subtle parallax with pointer + slight punch-in on shutter
      const targetX = pointer.x * 0.35;
      const targetY = -pointer.y * 0.2;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 2.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 2.5, delta);
      const targetZ = shutterFired ? 3.9 : 4.6;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 3, delta);
    }
    camera.lookAt(0, 0, 0.4);
  });
  return null;
}

export default function CameraScene({ scrollProgress, onShutter, shutterFired, lensZoom }: Props) {
  return (
    <Canvas
      dpr={[1, 1.8]}
      camera={{ position: [0, 0, 4.6], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "auto" }}
    >
      <Suspense fallback={null}>
        {/* warm key, cool rim — the classic film-noir product setup */}
        <ambientLight intensity={0.25} />
        <directionalLight position={[4, 5, 6]} intensity={2.2} color="#ffdfae" castShadow />
        <directionalLight position={[-6, 2, -4]} intensity={1.1} color="#7d92b8" />
        <pointLight position={[0, -2, 3]} intensity={0.5} color="#d9331f" />

        <CameraModel
          scrollProgress={scrollProgress}
          onShutter={onShutter}
          shutterFired={shutterFired}
          lensZoom={lensZoom}
        />
        <ContactShadows position={[0, -1.35, 0]} opacity={0.55} scale={9} blur={2.8} far={3} />
        <Rig lensZoom={lensZoom} shutterFired={shutterFired} />
      </Suspense>
    </Canvas>
  );
}
