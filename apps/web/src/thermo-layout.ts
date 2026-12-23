// ─────────────────────────────────────────────────────────────
// thermo-layout.ts — placement des étiquettes de jalons sur le tube.
// Pur (aucun DOM) : évite que 0 / 29,8 / 37 °C se superposent.
// ─────────────────────────────────────────────────────────────

const LABEL_GAP_PX = 18;

/** Position CSS du i-ème jalon : sa hauteur en % du tube, repoussée vers le haut pour
 *  rester à au moins 18 px de chacun des précédents. En %, elle suit le tube quand la
 *  fenêtre change de hauteur. `heights` : % croissants. */
export function labelBottom(heights: number[], i: number): string {
  return `max(${heights.slice(0, i + 1).map((h, j) => `${h.toFixed(2)}% + ${(i - j) * LABEL_GAP_PX}px`).join(', ')})`;
}

/** Format français : 29.8 → "29,8". */
export function formatDegrees(t: number): string {
  return String(t).replace('.', ',');
}
