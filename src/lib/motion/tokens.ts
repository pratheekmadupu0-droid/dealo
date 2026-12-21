/**
 * Shared Motion & GSAP timing tokens for Dealo ("THE ART OF THE DEAL").
 * Keep interactive UI transitions fast (150-320ms) and reserve longer
 * timelines exclusively for GSAP cinematic storytelling.
 */
export const MOTION_DURATION = {
  fast: 0.16,
  normal: 0.24,
  emphasis: 0.34,
} as const;

export const MOTION_EASE = {
  out: [0.22, 1, 0.36, 1] as const,
  inOut: [0.4, 0, 0.2, 1] as const,
};

export const GSAP_TIMING = {
  heroReveal: 0.85,
  sectionReveal: 0.72,
  stagger: 0.1,
} as const;
