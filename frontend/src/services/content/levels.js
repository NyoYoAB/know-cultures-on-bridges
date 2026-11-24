import { contentOrder } from '../../game/core/index.js'

// All level files ship inside the app (ADR-0003), so play works offline. Files live in content/worlds/wN/.
const modules = import.meta.glob('../../../../content/worlds/*/*.json', { eager: true, import: 'default' })

/** @type {import('../../game/core/types.js').Level[]} */
export const allLevels = contentOrder(Object.values(modules))

const byId = new Map(allLevels.map((l) => [l.id, l]))

export const getLevel = (id) => byId.get(id) ?? null
