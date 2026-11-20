// Sky look per time of day. Pure data: the draw code is in sky.js.
// Time of day follows the world bible: dawn, golden afternoon, sunset, blue hour, night.

export const SKY_BY_TIME = {
  dawn: { body: 'sun', x: 1150, y: 455, radius: 64, color: '#fff1d0', glow: 1.0, stars: 0, clouds: 4, cloudColor: '#ffffff', cloudAlpha: 0.55 },
  afternoon: { body: 'sun', x: 1180, y: 215, radius: 52, color: '#fffbe6', glow: 0.8, stars: 0, clouds: 5, cloudColor: '#ffffff', cloudAlpha: 0.7 },
  sunset: { body: 'sun', x: 760, y: 400, radius: 112, color: '#ffd28a', glow: 1.3, stars: 0, clouds: 4, cloudColor: '#ffb27a', cloudAlpha: 0.55 },
  'blue-hour': { body: 'moon', x: 1250, y: 190, radius: 42, color: '#f4f7fa', glow: 0.7, stars: 28, clouds: 3, cloudColor: '#c9d5df', cloudAlpha: 0.5 },
  night: { body: 'moon', x: 1120, y: 180, radius: 48, color: '#fdf2d2', glow: 0.9, stars: 70, clouds: 2, cloudColor: '#3d4a7a', cloudAlpha: 0.45 },
}

export function skyFor(timeOfDay) {
  const sky = SKY_BY_TIME[timeOfDay]
  if (!sky) throw new Error(`Unknown time of day: ${timeOfDay}`)
  return sky
}

/** Number of clouds that move, by tier. The low tier keeps a still sky. */
export function cloudMotion(tier, reducedMotion) {
  return !reducedMotion && tier.ambientDrift
}
