// Bridge ids in content (from the world bible) -> bridge types the scene engine can draw.
// One map for the app and the content validator. Ids that have their own look in the scene are engine types and pass through; the rest share the closest type.
/** The bridge types the scene engine can draw. The scene imports this list from here. */
export const BRIDGE_TYPES = Object.freeze([
  'stone-arch',
  'wooden-zigzag',
  'rope',
  'suspension',
  'covered-wooden',
  'many-arched-stone',
  'moon-arch',
  'lantern-wood',
  'covered-wood-alpine',
  'drawbridge',
  'canal-step',
  'ferry-dock',
  'steel-arch-falls',
  'cable-stayed-city',
  'grass-rope-andes',
  'steel-truss-rail',
  'log-forest',
  'many-arch-stone',
  'living-root',
  'monsoon-causeway',
  'lantern-boat',
])

/** @type {Readonly<Record<string, string>>} */
export const BRIDGE_ENGINE_TYPE = Object.freeze({
  // w1 Lantern Gardens
  'zigzag-wood': 'wooden-zigzag',
  'covered-wind-rain': 'covered-wooden',
  // w2 Old Stone Crossings
  'stone-arch-roman': 'many-arched-stone',
  // w3 Sunlit Gorges
  'rope-gorge': 'rope',
  // w4
  'suspension-fog': 'suspension',
})

/**
 * The engine type for a content bridge id. Engine types pass through unchanged; unknown ids return null.
 * @param {string} id
 * @returns {string | null}
 */
export function engineBridgeType(id) {
  if (Object.hasOwn(BRIDGE_ENGINE_TYPE, id)) return BRIDGE_ENGINE_TYPE[id]
  return BRIDGE_TYPES.includes(id) ? id : null
}

