/**
 * Animated hero figures of the service pages (`ui/HeroFigure.astro`), our own motion (the live
 * site's figures are static). A service without an entry shows its `heroImage` as a still picture.
 * Layers and boxes come from `scripts/split-hero-figure.mjs` (boxes in % of the square canvas).
 */
import type { ImageMetadata } from 'astro';
import websiteBody from '../assets/images/services/website-design-services/body-r3.png';
import websiteSphereTop from '../assets/images/services/website-design-services/sphere-top-r3.png';
import websiteSphereBottom from '../assets/images/services/website-design-services/sphere-bottom-r3.png';
import websiteCore from '../assets/images/services/website-design-services/core-r3.png';
import websiteCoreRing from '../assets/images/services/website-design-services/core-ring-r3.png';
import mobileRodBottom from '../assets/images/services/mobile-application-design/rod-bottom-r7.png';
import mobileRodTop from '../assets/images/services/mobile-application-design/rod-top-r7.png';
import mobileDisc from '../assets/images/services/mobile-application-design/disc-r7.png';
import mobileSphereTop from '../assets/images/services/mobile-application-design/sphere-top-r7.png';
import mobileSphereBottom from '../assets/images/services/mobile-application-design/sphere-bottom-r7.png';
import whiteBody from '../assets/images/services/white-label/body-r1.png';
import whiteSphere from '../assets/images/services/white-label/sphere-r1.png';
import whiteBubble from '../assets/images/services/white-label/bubble-r1.png';
import brandBody from '../assets/images/services/branding-and-identity/body-r1.png';
import brandSphere from '../assets/images/services/branding-and-identity/sphere-r1.png';
import brandDiscs from '../assets/images/services/branding-and-identity/discs-r1.png';
import uxBody from '../assets/images/services/user-experience-expertise/body-r8.png';
import uxRing from '../assets/images/services/user-experience-expertise/ring-r4.png';
import uxCover from '../assets/images/services/user-experience-expertise/cover-r5.png';
import uxSphere1 from '../assets/images/services/user-experience-expertise/sphere-1-r2.png';
import uxSphere2 from '../assets/images/services/user-experience-expertise/sphere-2-r2.png';
import webflowBody from '../assets/images/services/webflow-development/body-r1.png';
import webflowSphere1 from '../assets/images/services/webflow-development/sphere-1-r1.png';
import webflowSphere2 from '../assets/images/services/webflow-development/sphere-2-r1.png';
import webBody from '../assets/images/services/web-application-design/body-r4.png';
import webSphereTop from '../assets/images/services/web-application-design/sphere-top-r4.png';
import webSphereBottom from '../assets/images/services/web-application-design/sphere-bottom-r4.png';
import gmBody from '../assets/images/services/graphics-and-motion/body-r1.png';
import gmSphere1 from '../assets/images/services/graphics-and-motion/sphere-1-r1.png';
import gmSphere2 from '../assets/images/services/graphics-and-motion/sphere-2-r1.png';
import gmRingOuter from '../assets/images/services/graphics-and-motion/ring-outer-r1.png';
import gmRingInner from '../assets/images/services/graphics-and-motion/ring-inner-r1.png';
import aiBody from '../assets/images/services/ai-design.png';
import type { ServiceSlug } from './services';

/** Drift from the rest position and back. */
export interface Float {
  /** Offset at the far point, design px of the 1440 frame (the figure is 600). */
  x: number;
  y: number;
  /** One way, seconds (a full cycle is twice this). */
  seconds: number;
  /** Rotation at the far point, degrees (optional). */
  r?: number;
  /** Ballistic easing (fast launch, slow at the top, accelerating fall) for things lifting off a surface. */
  arc?: boolean;
}

/** A ring turning about its centre (scaled along the rod axis, `axis` = rod angle from vertical, degrees). */
export interface Tilt {
  axis: number;
  /** Scale along the axis at the far point (1 = rest). */
  scale: number;
  seconds: number;
  /** Centre of the turn, % of the layer. */
  origin: { x: number; y: number };
}

/** A round face turning clockwise: an ellipse on the canvas (centre and long radius in %, short / long, tilt). */
export interface Spin {
  x: number;
  y: number;
  radius: number;
  flatten: number;
  angle: number;
  /** One turn. */
  seconds: number;
}

/** A layer's box in % of the figure's canvas. */
export interface Box {
  src: ImageMetadata;
  x: number;
  y: number;
  width: number;
}

export interface HeroFigureData {
  /** Rings baked into the body that spin: light turns round each, kept inside its `mask` (`scripts/make-ring-masks.mjs`). */
  rings?: (Spin & { mask: ImageMetadata })[];
  /** The main shape: a layer as large as the canvas. */
  body: ImageMetadata;
  float?: Float;
  /** Shapes around the body, each with its own drift; `inside` = in the body group (moves with it, drift relative to it). */
  parts: (Box & { float?: Float; inside?: 'front' | 'behind'; tilt?: Tilt; spin?: Spin })[];
}

export const HERO_FIGURES: Partial<Record<ServiceSlug, HeroFigureData>> = {
  'website-design-services': {
    body: websiteBody,
    float: { x: 0, y: -18, seconds: 3.6, r: 1 },
    parts: [
      // The orange core turns a little and back (a full turn put the light underneath and looked pasted in); the piece of ring crossing it stays still above. `scripts/split-core-spin.mjs`.
      { src: websiteCore, x: 33.875, y: 32.4167, width: 23.3333, inside: 'front', float: { x: 0, y: 0, r: 20, seconds: 3 } },
      { src: websiteCoreRing, x: 33.875, y: 32.4167, width: 23.3333, inside: 'front' },
      { src: websiteSphereTop, x: 60.2917, y: 8.75, width: 9.375, float: { x: 12, y: -34, seconds: 3.2 } },
      { src: websiteSphereBottom, x: 10, y: 88.7917, width: 4.5417, float: { x: -10, y: -30, seconds: 3.9 } },
    ],
  },
  // The disc spins clockwise about the rod. A plain white disc looks the same at every angle, so the spin is shown by
  // soft light and shade (`spin`) running round its top face. Layers: `scripts/split-disc-tilt.mjs`.
  'mobile-application-design': {
    body: mobileRodBottom,
    float: { x: 0, y: -17, seconds: 3.8, r: -1 },
    parts: [
      { src: mobileDisc, x: 12.5667, y: 27.5333, width: 78.9, inside: 'front', spin: { x: 50.985, y: 50.439, radius: 42.2, flatten: 0.3134, angle: -27.2, seconds: 6 } },
      { src: mobileRodTop, x: 28.2333, y: 7.4333, width: 23.3667, inside: 'front' },
      // Rests on the disc: lifts a little.
      { src: mobileSphereTop, x: 42.5, y: 8.2, width: 31.3667, inside: 'front', float: { x: 0, y: -8, seconds: 3, arc: true } },
      // Behind the disc: drifts up into it.
      { src: mobileSphereBottom, x: 34.1667, y: 65.1, width: 22.6, inside: 'behind', float: { x: 5, y: -14, seconds: 4.2 } },
    ],
  },
  // Rod through two rings and a half-sphere: the rings stay in the body (a ring sliding along the rod always left a
  // seam), the end spheres slide outward along the rod (axis (0.617, -0.787) up-right; 1 design px = 5 canvas px)
  // and uncover the rod drawn in behind them.
  'web-application-design': {
    body: webBody,
    float: { x: 0, y: -17, seconds: 3.8, r: -1 },
    parts: [
      { src: webSphereTop, x: 74.1667, y: 7.8667, width: 10.6, inside: 'front', float: { x: 53.7, y: -68.5, seconds: 1.8 } },
      { src: webSphereBottom, x: 20.6333, y: 79.6667, width: 7.5667, inside: 'front', float: { x: -8, y: 10.2, seconds: 1.3 } },
    ],
  },
  // Bowl with a trumpet stem (body), the orange sphere resting in it (lifts, the bowl under it is rebuilt) and a
  // glass bubble that floats freely over the background. `scripts/split-bowl-figure.mjs`.
  'white-label': {
    body: whiteBody,
    float: { x: 0, y: -28, seconds: 3.8, r: 1 },
    parts: [
      { src: whiteSphere, x: 54.7, y: 52.6333, width: 18.2667, inside: 'front', float: { x: 0, y: -11, seconds: 2.8, arc: true } },
      { src: whiteBubble, x: 60.8, y: 12.6333, width: 8.5333, float: { x: 22, y: -48, seconds: 4.4, r: 12 } },
    ],
  },
  // Three discs and a sphere: the small disc (body) drifts up-left and the sphere lifts off it, the glass + big white
  // discs drift the other way, so the gap between them keeps opening and closing. `scripts/split-discs-figure.mjs`.
  'branding-and-identity': {
    body: brandBody,
    float: { x: -15, y: -21, seconds: 3.8, r: -2 },
    parts: [
      { src: brandSphere, x: 18.1333, y: 15.8, width: 19.2, inside: 'front', float: { x: 0, y: -11, seconds: 2.8, arc: true } },
      { src: brandDiscs, x: 22.5667, y: 27.3667, width: 68.8, float: { x: 14, y: 18, seconds: 4.8, r: 1.5 } },
    ],
  },
  // Two white half-spheres with a glass ring and an orange ring (one body: translucent glass overlaps the halves) and two small
  // spheres floating over the background, which drift freely. `scripts/split-free-parts.mjs`.
  'user-experience-expertise': {
    body: uxBody,
    float: { x: 0, y: -18, seconds: 4.2, r: 1.2 },
    parts: [
      // The orange ring slides along the stem and sways; the dome patch above keeps it passing behind. `scripts/split-orange-ring.mjs`.
      { src: uxRing, x: 0, y: 0, width: 100, inside: 'front', float: { x: -14, y: 24, r: 4, seconds: 2.2 } },
      { src: uxCover, x: 0, y: 0, width: 100, inside: 'front' },
      { src: uxSphere1, x: 75.5333, y: 80.3333, width: 9.1333, float: { x: 14, y: 24, seconds: 4.6, r: 20 } },
      { src: uxSphere2, x: 18.8, y: 10.9333, width: 6, float: { x: -16, y: -30, seconds: 4.2, r: -25 } },
    ],
  },
  // Two white half-spheres and a thin ring (one body: the ring crosses both halves) with two small spheres floating free.
  // `scripts/split-free-parts.mjs webflow-development r1`.
  'webflow-development': {
    body: webflowBody,
    float: { x: 0, y: -18, seconds: 4.4, r: 1.2 },
    parts: [
      { src: webflowSphere1, x: 8.5667, y: 7.4, width: 9.6, float: { x: -16, y: -30, seconds: 4.2, r: -25 } },
      { src: webflowSphere2, x: 84.2, y: 87.7, width: 5.4, float: { x: 18, y: 28, seconds: 4.8, r: 25 } },
    ],
  },
  // A white sphere inside glass orbits with two small spheres floating free (Figma render 462:21656). Layers from
  // `graphics-and-motion/` (positions measured against the render, exact at rest). Same motion family as Webflow / UX Expertise.
  'graphics-and-motion': {
    body: gmBody,
    // The glass rings overlap the sphere and each other, so the render is not cut: light running round them shows the spin.
    rings: [
      { mask: gmRingOuter, x: 50.052, y: 49.12, radius: 53.571, flatten: 0.315, angle: -37.2, seconds: 5 },
      { mask: gmRingInner, x: 50.621, y: 49.741, radius: 33.696, flatten: 0.321, angle: -12, seconds: 3.8 },
    ],
    float: { x: 0, y: -18, seconds: 4.4, r: 1.2 },
    parts: [
      { src: gmSphere1, x: 15.6667, y: 18.6, width: 10.4333, float: { x: -16, y: -30, seconds: 4.2, r: -25 } },
      { src: gmSphere2, x: 77.2, y: 75.5667, width: 7.4667, float: { x: 18, y: 28, seconds: 4.8, r: 25 } },
    ],
  },
  // A cluster of touching spheres, moved whole: pulling them apart showed rebuilt areas (rejected by the owner), so the
  // untouched render floats and sways. Separate sphere motion needs the designer's own layers.
  'ai-design': {
    body: aiBody,
    float: { x: 0, y: -24, seconds: 4.2, r: 5 },
    parts: [],
  },
};
