export interface GeneratingOrbProps {
  /** "css" (layered gradients) or "canvas" (2D canvas). */
  renderer?: "css" | "canvas";
  /** Diameter in px. */
  size?: number;
  /** How strong the rim light and inner shading are (0–2). */
  depth?: number;
  /** Rotation speed multiplier of the light inside the orb. */
  speed?: number;
  /** Length of one text wave in ms. */
  duration?: number;
  /** Delay between letters in ms. */
  stagger?: number;
  /** Peak scale of a letter as the wave passes. */
  pop?: number;
  /** Opacity of letters at rest (0–1). */
  restOpacity?: number;
  /** Text size relative to the orb (1 = size / 10). */
  textSize?: number;
  /** Letter spacing in em. */
  tracking?: number;
  text?: string;
  showText?: boolean;
  highlightColor?: string;
  haloColor?: string;
  coreColor?: string;
  haloColorAlt?: string;
  coreColorAlt?: string;
  textColor?: string;
  playback?: "play" | "pause";
  className?: string;
}

export const ORB_DEFAULTS = {
  size: 240,
  depth: 1,
  speed: 1,
  duration: 2000,
  stagger: 100,
  pop: 1.15,
  restOpacity: 0.4,
  textSize: 1,
  tracking: 0,
  text: "Generating",
  showText: true,
  highlightColor: "#ffffff",
  haloColor: "#ad5fff",
  coreColor: "#471eec",
  haloColorAlt: "#d60a47",
  coreColorAlt: "#311e80",
  textColor: "#ffffff",
  playback: "play" as const,
};
