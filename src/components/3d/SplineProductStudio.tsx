"use client";

import React, { lazy, Suspense, useState } from "react";
import type { Application } from "@splinetool/runtime";
import { ThreeDProductScene } from "./ThreeDProductScene";

const Spline = lazy(() => import("@splinetool/react-spline"));

interface SplineProductStudioProps {
  className?: string;
  scrollProgress?: number;
  paused?: boolean;
}

/**
 * Loads an exported Spline scene when NEXT_PUBLIC_SPLINE_SCENE_URL is configured
 * (accessing named objects HeroPhone, HeroLaptop, HeroHeadphones, DealoSymbol, PriceTag, HeroCamera),
 * otherwise renders Dealo's optimized React Three Fiber studio using local public/models/*.glb assets.
 */
export function SplineProductStudio({
  className,
  scrollProgress = 0,
  paused = false,
}: SplineProductStudioProps) {
  const splineSceneUrl = process.env.NEXT_PUBLIC_SPLINE_SCENE_URL?.trim();
  const [splineError, setSplineError] = useState(false);

  if (!splineSceneUrl || splineError) {
    return (
      <ThreeDProductScene
        mode="hero-studio"
        className={className}
        scrollProgress={scrollProgress}
        paused={paused}
      />
    );
  }

  function onSplineLoad(splineApp: Application) {
    try {
      const phone = splineApp.findObjectByName("HeroPhone");
      if (phone) {
        phone.position.y += 4;
      }
    } catch {
      // Scene loaded without named helper object
    }
  }

  return (
    <div className={className}>
      <Suspense
        fallback={
          <ThreeDProductScene
            mode="hero-studio"
            className={className}
            scrollProgress={scrollProgress}
            paused={paused}
          />
        }
      >
        <Spline
          scene={splineSceneUrl}
          onLoad={onSplineLoad}
          onError={() => setSplineError(true)}
        />
      </Suspense>
    </div>
  );
}
