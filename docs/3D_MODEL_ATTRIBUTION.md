# 3D Model Assets & Visual Attribution

## Local 3D Assets (`public/models/`)
The following user-supplied GLB assets are stored locally in `public/models/` and rendered via `ThreeDProductScene` (`src/components/3d/ThreeDProductScene.tsx`) and `ProductModel` (`src/components/3d/ProductModel.tsx`) with bounding-box normalization (`Box3`), frustum culling, adaptive DPR, and procedural studio lighting:

1. `/models/realistic_laptop_concept.glb` — Center hero studio centerpiece (generic concept ultrabook).
2. `/models/high-end_smartphone_concept.glb` — Left foreground hero studio object (generic concept smartphone).
3. `/models/headphones.glb` — Right foreground hero studio object (generic wireless over-ear headphones).
4. `/models/shopping_bag.glb` — Studio shopping bag accent in hero composition.
5. `/models/sneakers.glb` — 3D visual reference showcase in Dealo Lens (`/lens`).

## Spline Integration
- `src/components/3d/SplineProductStudio.tsx` integrates `@splinetool/react-spline` and `@splinetool/runtime`.
- When `NEXT_PUBLIC_SPLINE_SCENE_URL` is configured, it loads the exported Spline scene using `Spline` with automatic fallback to `ThreeDProductScene` rendering the local `public/models/*.glb` assets.

## Brand Logo
- `public/images/dealo-logo.png` — Original uploaded `Refined Dealo handshake logo.png` preserved without altering proportions, colors (`#5500FF` and `#07112F`), typography, or handshake geometry.

## Accessibility & Performance
- Respects `prefers-reduced-motion: reduce`.
- Provides static poster fallback (`/images/hero-editorial.jpg`) when WebGL is unavailable or while lazy-loading the 3D canvas.
