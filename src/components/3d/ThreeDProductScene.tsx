"use client";

import React, { Component, Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import { ProductModel } from "./ProductModel";

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function canUseWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

/**
 * Abstract metallic interlocking violet sculpture inspired by the Dealo handshake.
 * Represents buyer & seller convergence with physically realistic reflections.
 */
function DealoInterlockingSymbol({
  position,
  reducedMotion,
  scale = 1,
}: {
  position: [number, number, number];
  reducedMotion: boolean;
  scale?: number;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ref.current || reducedMotion) return;
    const t = state.clock.getElapsedTime();
    ref.current.rotation.y = Math.sin(t * 0.45) * 0.14;
    ref.current.position.y = position[1] + Math.sin(t * 0.9) * 0.028;
  });

  return (
    <group ref={ref} name="DealoSymbol" position={position} scale={scale}>
      {/* Left interlocking arch (Electric Violet metallic) */}
      <mesh rotation={[0.35, 0.3, -0.45]} castShadow>
        <torusGeometry args={[0.34, 0.068, 28, 72, Math.PI * 1.45]} />
        <meshPhysicalMaterial
          color="#6500FF"
          metalness={0.82}
          roughness={0.18}
          clearcoat={0.95}
          clearcoatRoughness={0.12}
          envMapIntensity={1.6}
        />
      </mesh>
      {/* Right interlocking arch (Soft Lavender brushed metal) */}
      <mesh position={[0.16, 0.04, 0.05]} rotation={[-0.35, -0.35, 2.55]} castShadow>
        <torusGeometry args={[0.34, 0.064, 28, 72, Math.PI * 1.45]} />
        <meshPhysicalMaterial
          color="#C2A7FF"
          metalness={0.88}
          roughness={0.22}
          clearcoat={0.85}
          envMapIntensity={1.5}
        />
      </mesh>
    </group>
  );
}

/**
 * Scroll-linked subtle camera framing rig inside the hero scene.
 */
function HeroCameraRig({
  scrollProgress,
  isMobile,
}: {
  scrollProgress: number;
  isMobile: boolean;
}) {
  useFrame((state) => {
    const baseZ = isMobile ? 3.55 : 4.65;
    const baseY = isMobile ? 0.85 : 1.05;
    const targetX = isMobile ? 0 : -0.55 + scrollProgress * 0.45;
    const targetY = baseY - scrollProgress * 0.22;
    const targetZ = baseZ - scrollProgress * 0.55;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.06);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.06);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.06);
    state.camera.lookAt(isMobile ? 0 : 0.45, -0.08, 0);
  });
  return null;
}

/**
 * Two complementary metallic forms joining together to symbolize Dealo Connect
 * (customer budget + seller quotation locking into agreement).
 */
function ConnectHandshakeSculpture({ reducedMotion }: { reducedMotion: boolean }) {
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const pulse = Math.sin(t * 0.9) * 0.04;
    if (leftRef.current) {
      leftRef.current.position.x = -0.18 + pulse;
      leftRef.current.rotation.z = -0.35 + Math.sin(t * 0.6) * 0.03;
    }
    if (rightRef.current) {
      rightRef.current.position.x = 0.18 - pulse;
      rightRef.current.rotation.z = 2.75 - Math.sin(t * 0.6) * 0.03;
    }
    if (ringRef.current) {
      ringRef.current.rotation.y = t * 0.25;
      ringRef.current.rotation.x = Math.PI / 2.4;
    }
  });

  return (
    <group name="ConnectHandshake" position={[0, 0.12, 0]} scale={1.2}>
      <group ref={leftRef} position={[-0.18, 0, 0]} rotation={[0.25, 0.2, -0.35]}>
        <mesh castShadow>
          <torusGeometry args={[0.42, 0.072, 32, 80, Math.PI * 1.4]} />
          <meshPhysicalMaterial
            color="#6500FF"
            metalness={0.86}
            roughness={0.16}
            clearcoat={1}
            envMapIntensity={1.7}
          />
        </mesh>
      </group>

      <group ref={rightRef} position={[0.18, 0.04, 0.06]} rotation={[-0.25, -0.25, 2.75]}>
        <mesh castShadow>
          <torusGeometry args={[0.42, 0.07, 32, 80, Math.PI * 1.4]} />
          <meshPhysicalMaterial
            color="#C2A7FF"
            metalness={0.9}
            roughness={0.2}
            clearcoat={0.9}
            envMapIntensity={1.6}
          />
        </mesh>
      </group>

      <mesh ref={ringRef} position={[0, 0.02, 0]}>
        <torusGeometry args={[0.68, 0.012, 16, 96]} />
        <meshStandardMaterial color="#16A34A" emissive="#16A34A" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

export interface ThreeDProductSceneProps {
  mode?: "hero-studio" | "single" | "lens" | "ai-orb" | "connect-handshake";
  singleModelPath?: string;
  singleTargetSize?: number;
  className?: string;
  posterImageSrc?: string;
  posterAlt?: string;
  scrollProgress?: number;
  paused?: boolean;
}

/**
 * Full-bleed Three.js / React Three Fiber studio:
 * - Hero composition: HeroPhone in primary foreground, HeroLaptop & HeroHeadphones at depth,
 *   and DealoSymbol interlocking metallic violet forms (desktop).
 * - Mobile view renders HeroPhone + DealoSymbol cleanly for high performance.
 * - Zero visible box borders; blends into #080811 / #101027 studio atmosphere.
 */
export function ThreeDProductScene({
  mode = "hero-studio",
  singleModelPath = "/models/sneakers.glb",
  singleTargetSize = 1.6,
  className = "h-full w-full",
  posterImageSrc = "/images/hero-editorial.jpg",
  posterAlt = "Dealo 3D product studio",
  scrollProgress = 0,
  paused = false,
}: ThreeDProductSceneProps) {
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setWebglSupported(canUseWebGL());
      if (typeof window !== "undefined") {
        setIsMobile(window.innerWidth < 768);
        if (window.matchMedia) {
          setReducedMotion(
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
          );
        }
      }
    });
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const staticFallback = (
    <div className={`${className} relative overflow-hidden bg-[#080811]`}>
      <img
        src={posterImageSrc}
        alt={posterAlt}
        className="h-full w-full object-cover opacity-55"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#080811] via-[#080811]/75 to-transparent" />
    </div>
  );

  if (webglSupported === false || paused) {
    return staticFallback;
  }

  return (
    <div className={`${className} relative`}>
      <SceneErrorBoundary fallback={staticFallback}>
        {webglSupported === null ? (
          staticFallback
        ) : (
          <Canvas
            shadows="percentage"
            dpr={[1, isMobile ? 1.35 : 1.75]}
            camera={
              mode === "hero-studio"
                ? {
                    position: [isMobile ? 0 : -0.55, isMobile ? 0.85 : 1.05, isMobile ? 3.55 : 4.65],
                    fov: 34,
                    near: 0.1,
                    far: 40,
                  }
                : { position: [0, 0.85, 3.0], fov: 36, near: 0.1, far: 30 }
            }
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            className="h-full w-full"
          >
            {/* Controlled Midnight Studio Lighting + Violet Rim */}
            <ambientLight intensity={0.4} color="#E0E7FF" />
            <directionalLight
              position={[4.2, 6, 4.2]}
              intensity={1.75}
              color="#FFFFFF"
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
            <spotLight
              position={[-3.2, 3.8, -2.5]}
              intensity={4.2}
              angle={0.5}
              penumbra={0.9}
              color="#6500FF"
            />
            <pointLight position={[3.2, 1.5, -2.2]} intensity={2.1} color="#C2A7FF" />

            {/* Procedural Studio Softbox Environment (zero external network fetches) */}
            <Environment resolution={256}>
              <group rotation={[-Math.PI / 3, 0, 0]}>
                <Lightformer
                  form="rect"
                  intensity={2.6}
                  color="#FFFFFF"
                  scale={[9, 4, 1]}
                  position={[0, 5, -2]}
                />
                <Lightformer
                  form="rect"
                  intensity={3.2}
                  color="#6500FF"
                  scale={[7, 3, 1]}
                  position={[-5, 2.5, -2]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="ring"
                  intensity={1.5}
                  color="#C2A7FF"
                  scale={[4, 4, 1]}
                  position={[4, 3, 2]}
                />
              </group>
            </Environment>

            {mode === "hero-studio" && (
              <HeroCameraRig scrollProgress={scrollProgress} isMobile={isMobile} />
            )}

            <Suspense fallback={null}>
              {mode === "hero-studio" && (
                <group
                  position={isMobile ? [0, -0.45, 0] : [1.05, -0.52, 0]}
                  name="HeroStudioGroup"
                >
                  {/* Primary Hero Object: Smartphone */}
                  <ProductModel
                    name="HeroPhone"
                    modelPath="/models/high-end_smartphone_concept.glb"
                    targetSize={isMobile ? 1.15 : 1.05}
                    position={isMobile ? [0.15, 0.02, 0.3] : [-0.42, 0.04, 0.92]}
                    rotation={[0, 0.38, 0]}
                    floatAmplitude={0.036}
                    floatSpeed={1.05}
                    floatPhase={0.3}
                    revealDelaySec={0.45}
                    reducedMotion={reducedMotion}
                  />

                  {/* Interlocking Dealo Violet Sculpture */}
                  <DealoInterlockingSymbol
                    position={isMobile ? [-0.45, 0.52, -0.2] : [-0.75, 0.88, -0.35]}
                    scale={isMobile ? 0.65 : 0.82}
                    reducedMotion={reducedMotion}
                  />

                  {/* Depth Objects (Desktop/Tablet only for fast mobile performance) */}
                  {!isMobile && (
                    <>
                      <ProductModel
                        name="HeroLaptop"
                        modelPath="/models/realistic_laptop_concept.glb"
                        targetSize={1.95}
                        position={[0.45, 0.0, -0.55]}
                        rotation={[0, -0.36, 0]}
                        floatAmplitude={0.022}
                        floatSpeed={0.85}
                        floatPhase={1.2}
                        revealDelaySec={1.1}
                        reducedMotion={reducedMotion}
                      />

                      <ProductModel
                        name="HeroHeadphones"
                        modelPath="/models/headphones.glb"
                        targetSize={1.08}
                        position={[1.38, 0.04, 0.38]}
                        rotation={[0, -0.55, 0]}
                        floatAmplitude={0.028}
                        floatSpeed={0.95}
                        floatPhase={2.2}
                        revealDelaySec={1.4}
                        reducedMotion={reducedMotion}
                      />
                    </>
                  )}
                </group>
              )}

              {mode === "ai-orb" && (
                <group position={[0, -0.1, 0]}>
                  <DealoInterlockingSymbol
                    position={[0, 0.15, 0]}
                    scale={1.45}
                    reducedMotion={reducedMotion}
                  />
                </group>
              )}

              {mode === "connect-handshake" && (
                <ConnectHandshakeSculpture reducedMotion={reducedMotion} />
              )}

              {mode === "lens" && (
                <group position={[0, 0, 0]} rotation={[0.25, -0.35, 0]}>
                  {/* Metallic Violet Camera / Magnifying Lens */}
                  <mesh castShadow>
                    <torusGeometry args={[0.72, 0.11, 32, 80]} />
                    <meshPhysicalMaterial
                      color="#6500FF"
                      metalness={0.88}
                      roughness={0.18}
                      clearcoat={1}
                    />
                  </mesh>
                  <mesh>
                    <cylinderGeometry args={[0.64, 0.64, 0.08, 48]} />
                    <meshPhysicalMaterial
                      color="#C2A7FF"
                      transmission={0.82}
                      opacity={0.75}
                      transparent
                      roughness={0.05}
                      ior={1.52}
                      thickness={0.35}
                    />
                  </mesh>
                </group>
              )}

              {mode === "single" && (
                <group position={[0, -0.45, 0]}>
                  <ProductModel
                    name="SingleShowcase"
                    modelPath={singleModelPath}
                    targetSize={singleTargetSize}
                    position={[0, 0, 0]}
                    rotation={[0, -0.35, 0]}
                    floatAmplitude={0.03}
                    floatSpeed={0.9}
                    reducedMotion={reducedMotion}
                  />
                </group>
              )}

              <ContactShadows
                position={[0, -0.56, 0]}
                opacity={0.55}
                scale={10}
                blur={2.4}
                far={4}
                color="#04040A"
              />
            </Suspense>

            {mode !== "hero-studio" && (
              <OrbitControls
                enableZoom={false}
                enablePan={false}
                autoRotate={!reducedMotion}
                autoRotateSpeed={0.8}
              />
            )}
          </Canvas>
        )}
      </SceneErrorBoundary>
    </div>
  );
}
