// Query only from effects and event handlers. Static rendering has no window.
let reduced;
let allowed;
export function reducedMotion() {
  return (reduced ??= window.matchMedia("(prefers-reduced-motion: reduce)"));
}
export function motionAllowed() {
  return (allowed ??= window.matchMedia("(prefers-reduced-motion: no-preference)"));
}

// Web Animations uses milliseconds. These preserve the existing timings.
export const timing = {
  disclosure: { duration: 180, easing: "cubic-bezier(.24,.72,.2,1)" },
  selection: { duration: 240, easing: "cubic-bezier(.2,.8,.2,1)" },
  counterStep: { duration: 220 },
};

// Motion uses seconds. Presets for discrete controls, not scroll timelines.
// Do not mount a spring when reducedMotion().matches is true.
export const springs = {
  release: { type: "spring", duration: 0.24, bounce: 0 },
  indicator: { type: "spring", duration: 0.32, bounce: 0 },
  panel: { type: "spring", duration: 0.38, bounce: 0 },
};
