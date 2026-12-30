/**
 * Pansy, the pansy-flower mascot (Dec 2026 art). Each piece of art is a transparent image plus two
 * blink overlays of the same size (eyes half shut, eyes shut) that PansyPose fades in to make her blink.
 * The blinks were made from the closed-eye frames of Ras's animation clip.
 * `eyes` are the eye centres as fractions of the image, used to frame her face in round avatars.
 */
export const PANSY_ART = {
  wave: { width: 486, height: 538, eyes: [[0.3477, 0.2974], [0.4856, 0.2918]] },
  think: { width: 348, height: 531, eyes: [[0.3362, 0.3126], [0.5287, 0.2938]] },
  present: { width: 368, height: 536, eyes: [[0.3505, 0.3302], [0.5217, 0.2836]] },
  cheer: { width: 506, height: 720, eyes: [[0.4211, 0.2909], [0.5879, 0.3162]] },
  front: { width: 393, height: 720, eyes: [[0.3702, 0.2958], [0.5982, 0.2994]] },
  pot: { width: 376, height: 720, eyes: [[0.2537, 0.2782], [0.4458, 0.2965]] },
} as const;

export type PansyArtName = keyof typeof PANSY_ART;

/** The wave art also has a short intro clip (waves and winks, then settles on the still). */
export const PANSY_WAVE_INTRO = "/pansy/pansy-wave-intro.webm";

function art(name: PansyArtName, alt: string) {
  const a = PANSY_ART[name];
  return {
    art: name,
    src: `/pansy/pansy-${name}.webp`,
    blinkHalf: `/pansy/pansy-${name}-blink-half.webp`,
    blink: `/pansy/pansy-${name}-blink.webp`,
    width: a.width,
    height: a.height,
    eyes: a.eyes,
    alt,
  };
}

/** The poses the apps ask for, each mapped to the art that fits it best. */
export const PANSY_POSES = {
  welcome: art("wave", "Pansy waving hello"),
  presenting: art("present", "Pansy showing you the way"),
  thinking: art("think", "Pansy thinking it through"),
  explaining: art("present", "Pansy explaining with an open hand"),
  encouraging: art("front", "Pansy smiling, cheering you on"),
  celebrating: art("cheer", "Pansy celebrating with both arms up"),
  savings: art("pot", "Pansy holding a potted pansy, watching it grow"),
  calculator: art("present", "Pansy, your guide, ready to help with the numbers"),
  laptop: art("present", "Pansy, your guide, ready to help you learn"),
  chart: art("present", "Pansy pointing you to your progress"),
  garden: art("pot", "Pansy holding her potted pansy"),
  certificate: art("cheer", "Pansy celebrating your certificate"),
} as const;

export type PansyPoseName = keyof typeof PANSY_POSES;
