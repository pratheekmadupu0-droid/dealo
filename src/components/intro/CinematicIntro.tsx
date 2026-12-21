"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { Volume2, VolumeX, SkipForward } from "lucide-react";
import { useIntro } from "./IntroContext";

const SESSION_KEY = "dealo_intro_seen_v1";

export interface CinematicIntroProps {
  videoSrc?: string;
  mobileVideoSrc?: string;
  posterSrc?: string;
}

/**
 * Full-screen first-visit brand video introduction:
 * - Plays once per browser session via sessionStorage on `/`
 * - Muted inline autoplay with discreet Skip Intro and Sound Toggle
 * - Preserves original aspect ratio inside a seamless #080811 canvas
 * - Coordinates a 950ms GSAP masked exit reveal into the interactive 3D hero
 * - Immediately bypasses on reduced-motion, playback errors, or autoplay blocks
 */
export function CinematicIntro({
  videoSrc = process.env.NEXT_PUBLIC_INTRO_VIDEO_URL || "/videos/dealo-intro.mp4",
  mobileVideoSrc = process.env.NEXT_PUBLIC_INTRO_MOBILE_VIDEO_URL || "",
  posterSrc = "/images/hero-editorial.jpg",
}: CinematicIntroProps) {
  const pathname = usePathname();
  const { setIntroActive, markHeroRevealReady } = useIntro();
  const [visible, setVisible] = useState(false);
  const [muted, setMuted] = useState(true);
  const [activeSrc, setActiveSrc] = useState(videoSrc);

  const overlayRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const exitingRef = useRef(false);

  const completeTransition = useCallback(
    (instant = false) => {
      if (exitingRef.current) return;
      exitingRef.current = true;

      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      }

      if (instant || !overlayRef.current) {
        setVisible(false);
        setIntroActive(false);
        markHeroRevealReady();
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          setVisible(false);
          setIntroActive(false);
          markHeroRevealReady();
        },
      });

      tl.to(overlayRef.current, {
        opacity: 0,
        scale: 1.03,
        duration: 0.95,
        ease: "power3.inOut",
      });
    },
    [markHeroRevealReady, setIntroActive]
  );

  const startIntro = useCallback(() => {
    if (typeof window === "undefined") return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      window.sessionStorage.setItem(SESSION_KEY, "1");
      setVisible(false);
      setIntroActive(false);
      markHeroRevealReady();
      return;
    }

    const isMobile = window.innerWidth < 768;
    const chosen = isMobile && mobileVideoSrc ? mobileVideoSrc : videoSrc;
    setActiveSrc(chosen);
    exitingRef.current = false;
    setIntroActive(true);
    setVisible(true);
  }, [markHeroRevealReady, mobileVideoSrc, setIntroActive, videoSrc]);

  useEffect(() => {
    if (pathname !== "/") return;

    const frame = requestAnimationFrame(() => {
      const alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === "1";
      if (!alreadySeen) {
        startIntro();
      } else {
        setIntroActive(false);
        markHeroRevealReady();
      }
    });

    const handleReplay = () => {
      startIntro();
    };
    window.addEventListener("dealo:replay-intro", handleReplay);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("dealo:replay-intro", handleReplay);
    };
  }, [pathname, startIntro, markHeroRevealReady, setIntroActive]);

  useEffect(() => {
    if (!visible || !videoRef.current) return;
    const vid = videoRef.current;
    vid.currentTime = 0;
    vid.muted = true;
    setMuted(true);

    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Autoplay blocked by browser policy -> reveal website immediately
        completeTransition(true);
      });
    }
  }, [visible, activeSrc, completeTransition]);

  function toggleAudio() {
    if (!videoRef.current) return;
    const nextMuted = !muted;
    videoRef.current.muted = nextMuted;
    setMuted(nextMuted);
  }

  if (!visible) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-label="Dealo brand introduction"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080811] overflow-hidden"
    >
      <video
        ref={videoRef}
        src={activeSrc}
        poster={posterSrc}
        muted={muted}
        playsInline
        preload="auto"
        controls={false}
        disablePictureInPicture
        onEnded={() => completeTransition(false)}
        onError={() => completeTransition(true)}
        className="h-full w-full object-contain"
      />

      {/* Discreet Controls */}
      <div className="absolute bottom-6 right-6 flex items-center gap-2.5 z-10">
        <button
          type="button"
          onClick={toggleAudio}
          aria-label={muted ? "Unmute introduction" : "Mute introduction"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-pure/20 bg-[#080811]/70 text-pure backdrop-blur-md hover:border-lavender transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => completeTransition(false)}
          className="inline-flex items-center gap-1.5 rounded-full border border-pure/20 bg-[#080811]/70 px-4 py-2 text-xs font-semibold text-pure backdrop-blur-md hover:border-lavender transition-colors cursor-pointer"
        >
          Skip Intro
          <SkipForward className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
