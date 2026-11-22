// Bridge ids in content (from the world bible) -> bridge types the scene engine can draw.
// One map for the app and the content validator. Until the scene has its own look for each bible
// bridge (follow-up F-23), several ids share the closest engine type.
/** The bridge types the scene engine can draw. The scene imports this list from here. */
export const BRIDGE_TYPES = Object.freeze(['stone-arch', 'wooden-zigzag', 'rope', 'suspension', 'covered-wooden', 'many-arched-stone'])

/** @type {Readonly<Record<string, string>>} */
export const BRIDGE_ENGINE_TYPE = Object.freeze({
  // w1 Lantern Gardens
  'moon-arch': 'stone-arch',
  'zigzag-wood': 'wooden-zigzag',
  'lantern-wood': 'wooden-zigzag',
  'covered-wind-rain': 'covered-wooden',
  // w2 Old Stone Crossings
  'stone-arch-roman': 'many-arched-stone',
  'covered-wood-alpine': 'covered-wooden',
  drawbridge: 'suspension',
  'canal-step': 'stone-arch',
  // w3 Sunlit Gorges
  'rope-gorge': 'rope',
  'ferry-dock': 'wooden-zigzag',
  'steel-arch-falls': 'stone-arch',
  'cable-stayed-city': 'suspension',
  // w4
  'grass-rope-andes': 'rope',
  'suspension-fog': 'suspension',
  'steel-truss-rail': 'many-arched-stone',
  'log-forest': 'wooden-zigzag',
  // w5
  'many-arch-stone': 'many-arched-stone',
  'living-root': 'rope',
  'monsoon-causeway': 'many-arched-stone',
  'lantern-boat': 'wooden-zigzag',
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

