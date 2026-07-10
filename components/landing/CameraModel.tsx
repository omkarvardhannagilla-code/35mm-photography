"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface Props {
  scrollProgress: React.MutableRefObject<number>;
  onShutter: () => void;
  shutterFired: boolean;
  lensZoom: boolean;
}

/**
 * A stylised vintage 35mm SLR built entirely from primitives —
 * no external model files, so the site ships with zero binary assets.
 */
export default function CameraModel({ scrollProgress, onShutter, shutterFired, lensZoom }: Props) {
  const group = useRef<THREE.Group>(null);
  const shutterBtn = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const pressT = useRef(0);

  const materials = useMemo(() => {
    const body = new THREE.MeshStandardMaterial({ color: "#171512", roughness: 0.55, metalness: 0.35 });
    const leather = new THREE.MeshStandardMaterial({ color: "#241f19", roughness: 0.95, metalness: 0.05 });
    const chrome = new THREE.MeshStandardMaterial({ color: "#b9b2a4", roughness: 0.25, metalness: 0.9 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: "#0c1420", roughness: 0.05, metalness: 0.4,
      clearcoat: 1, clearcoatRoughness: 0.08,
    });
    const red = new THREE.MeshStandardMaterial({
      color: "#d9331f", roughness: 0.3, metalness: 0.2,
      emissive: new THREE.Color("#d9331f"), emissiveIntensity: 0.35,
    });
    return { body, leather, chrome, glass, red };
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    const p = scrollProgress.current; // 0..1 over the story

    if (lensZoom) {
      // face the viewer dead-on while the lens fills the screen
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, 0, 4, delta);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, 0, 4, delta);
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, 0, 4, delta);
    } else {
      // cinematic scroll choreography: slow orbit + gentle float
      const targetY = p * Math.PI * 2.2 + state.clock.elapsedTime * 0.04;
      const targetX = Math.sin(p * Math.PI) * 0.28;
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 3, delta);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 3, delta);
      group.current.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.05 - p * 0.15;
    }

    // shutter press animation
    const target = shutterFired ? 1 : hovered ? 0.25 : 0;
    pressT.current = THREE.MathUtils.damp(pressT.current, target, 14, delta);
    if (shutterBtn.current) {
      shutterBtn.current.position.y = 0.86 - pressT.current * 0.05;
    }
    materials.red.emissiveIntensity = 0.35 + (hovered ? 0.5 : 0) + Math.sin(state.clock.elapsedTime * 2.4) * 0.12;
  });

  return (
    <group ref={group} dispose={null}>
      {/* main body */}
      <mesh material={materials.body} castShadow>
        <boxGeometry args={[2.6, 1.5, 0.9]} />
      </mesh>
      {/* leatherette front + back panels */}
      <mesh material={materials.leather} position={[0, -0.08, 0.455]}>
        <boxGeometry args={[2.45, 1.1, 0.02]} />
      </mesh>
      <mesh material={materials.leather} position={[0, -0.08, -0.455]}>
        <boxGeometry args={[2.45, 1.1, 0.02]} />
      </mesh>
      {/* top plate */}
      <mesh material={materials.chrome} position={[0, 0.78, 0]}>
        <boxGeometry args={[2.62, 0.14, 0.92]} />
      </mesh>
      {/* prism hump */}
      <mesh material={materials.chrome} position={[0, 0.98, 0]}>
        <boxGeometry args={[0.8, 0.34, 0.7]} />
      </mesh>
      <mesh material={materials.body} position={[0, 1.02, 0.36]}>
        <boxGeometry args={[0.5, 0.2, 0.02]} />
      </mesh>

      {/* lens barrel */}
      <group position={[0, -0.05, 0.75]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh material={materials.chrome}>
          <cylinderGeometry args={[0.52, 0.56, 0.25, 48]} />
        </mesh>
        <mesh material={materials.body} position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.46, 0.5, 0.5, 48]} />
        </mesh>
        {/* focus ring knurling */}
        <mesh material={materials.leather} position={[0, 0.32, 0]}>
          <cylinderGeometry args={[0.475, 0.475, 0.2, 48]} />
        </mesh>
        {/* front element */}
        <mesh material={materials.glass} position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.36, 0.4, 0.08, 48]} />
        </mesh>
        <mesh material={materials.glass} position={[0, 0.6, 0]}>
          <sphereGeometry args={[0.34, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
        </mesh>
      </group>

      {/* film advance lever + rewind knob */}
      <mesh material={materials.chrome} position={[1.05, 0.9, 0]}>
        <cylinderGeometry args={[0.16, 0.18, 0.1, 24]} />
      </mesh>
      <mesh material={materials.chrome} position={[-1.05, 0.9, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.14, 24]} />
      </mesh>
      {/* shutter speed dial */}
      <mesh material={materials.chrome} position={[0.62, 0.9, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.08, 24]} />
      </mesh>

      {/* THE red shutter button */}
      <mesh
        ref={shutterBtn}
        material={materials.red}
        position={[1.05, 0.86, 0.28]}
        onClick={(e) => {
          e.stopPropagation();
          onShutter();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <cylinderGeometry args={[0.09, 0.09, 0.09, 24]} />
      </mesh>
      {/* button collar */}
      <mesh material={materials.chrome} position={[1.05, 0.82, 0.28]}>
        <cylinderGeometry args={[0.12, 0.12, 0.04, 24]} />
      </mesh>

      {/* viewfinder window */}
      <mesh material={materials.glass} position={[0.75, 0.35, 0.46]}>
        <boxGeometry args={[0.28, 0.18, 0.02]} />
      </mesh>
      {/* self-timer lever */}
      <mesh material={materials.chrome} position={[-0.75, -0.25, 0.47]} rotation={[0, 0, 0.5]}>
        <boxGeometry args={[0.08, 0.34, 0.04]} />
      </mesh>
      {/* strap lugs */}
      <mesh material={materials.chrome} position={[1.32, 0.3, 0]}>
        <torusGeometry args={[0.08, 0.03, 8, 16]} />
      </mesh>
      <mesh material={materials.chrome} position={[-1.32, 0.3, 0]}>
        <torusGeometry args={[0.08, 0.03, 8, 16]} />
      </mesh>
    </group>
  );
}
