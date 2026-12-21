"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export interface ProductModelProps {
  modelPath: string;
  targetSize?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  floatAmplitude?: number;
  floatSpeed?: number;
  floatPhase?: number;
  reducedMotion?: boolean;
  revealDelaySec?: number;
  name?: string;
}

/**
 * Reusable normalized GLTF/GLB product model component:
 * - Centers X/Z pivot and grounds the base at Y = 0 using world-space Box3
 * - Normalizes disparate authoring scales to exact studio proportions
 * - Smoothly eases into studio position once mounted without continuous fast spinning
 */
export function ProductModel({
  modelPath,
  targetSize = 1.2,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  floatAmplitude = 0.032,
  floatSpeed = 0.9,
  floatPhase = 0,
  reducedMotion = false,
  revealDelaySec = 0,
  name,
}: ProductModelProps) {
  const { scene } = useGLTF(modelPath);
  const groupRef = useRef<THREE.Group>(null);
  const startTimeRef = useRef<number | null>(null);

  const { clonedScene, normalizedScale, centerOffset } = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = true;
        const mat = mesh.material;
        if (mat && !Array.isArray(mat) && "envMapIntensity" in mat) {
          (mat as THREE.MeshStandardMaterial).envMapIntensity = 1.35;
        }
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetSize / maxDim;

    return {
      clonedScene: clone,
      normalizedScale: scale,
      centerOffset: new THREE.Vector3(
        -center.x * scale,
        -box.min.y * scale,
        -center.z * scale
      ),
    };
  }, [scene, targetSize]);

  useFrame((state) => {
    if (!groupRef.current) return;
    if (reducedMotion) {
      groupRef.current.position.set(position[0], position[1], position[2]);
      groupRef.current.rotation.set(rotation[0], rotation[1], rotation[2]);
      return;
    }

    const t = state.clock.getElapsedTime();
    if (startTimeRef.current === null) {
      startTimeRef.current = t;
    }
    const elapsed = Math.max(0, t - startTimeRef.current - revealDelaySec);
    const enterProgress = Math.min(1, elapsed / 1.0);
    const easedEnter = 1 - Math.pow(1 - enterProgress, 3);

    const riseOffset = (1 - easedEnter) * -0.32;
    const floatY =
      enterProgress >= 1 && floatAmplitude > 0
        ? Math.sin(t * floatSpeed + floatPhase) * floatAmplitude
        : 0;

    groupRef.current.position.y = position[1] + riseOffset + floatY;
    groupRef.current.rotation.y =
      rotation[1] +
      (1 - easedEnter) * -0.22 +
      Math.sin(t * floatSpeed * 0.5 + floatPhase) * 0.045;
  });

  return (
    <group ref={groupRef} name={name} position={position} rotation={rotation}>
      <primitive
        object={clonedScene}
        scale={normalizedScale}
        position={[centerOffset.x, centerOffset.y, centerOffset.z]}
      />
    </group>
  );
}
