/** Small stable numbers from a string, so each Pansy on a page blinks on her own rhythm without hydration mismatches. */
export function blinkRhythm(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  const r1 = ((h >>> 0) % 1000) / 1000;
  const r2 = ((Math.imul(h, 2654435761) >>> 0) % 1000) / 1000;
  return { period: 3.8 + r1 * 3.4, delay: -r2 * 6 };
}
