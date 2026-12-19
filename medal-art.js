// Vite fingerprints these for the web build. The standalone build embeds them.
const artwork = {
  bronze: new URL('./medals/bronze.webp', import.meta.url).href,
  silver: new URL('./medals/silver.webp', import.meta.url).href,
  gold: new URL('./medals/gold.webp', import.meta.url).href,
  diamond: new URL('./medals/diamond.webp', import.meta.url).href,
}

export function medalArt(tier) {
  return Object.hasOwn(artwork, tier) ? artwork[tier] : ''
}
