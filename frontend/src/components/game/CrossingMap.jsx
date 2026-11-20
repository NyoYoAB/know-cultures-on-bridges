import { mapLabel } from './labels.js'

/**
 * Small map of the crossing grid.
 * Props: rows, cols, cells [{ row, col, letter ('' when empty), crossing (bool), blankIds: string[] }],
 *        activeBlankId, glow (array of "row,col" keys that light up in order, for the end of a level).
 * A crossing cell has a diamond mark and a thick edge (shape, not only colour). Filled cells show the letter.
 * For a screen reader the map is one image with a summary: the same letters are in the blanks themselves.
 */
export default function CrossingMap({ rows, cols, cells, activeBlankId = null, glow = [], ...rest }) {
  const byKey = new Map(cells.map((c) => [`${c.row},${c.col}`, c]))
  const filled = cells.filter((c) => c.letter).length
  const crossings = cells.filter((c) => c.crossing).length
  return (
    <div
      className="kc-map"
      role="img"
      aria-label={mapLabel({ rows, cols, filled, crossings })}
      style={{ '--kc-map-cols': cols, '--kc-map-rows': rows }}
      data-testid="crossing-map"
      {...rest}
    >
      {Array.from({ length: rows * cols }, (_, k) => {
        const row = Math.floor(k / cols)
        const col = k % cols
        const key = `${row},${col}`
        const c = byKey.get(key)
        if (!c) return <span key={key} className="kc-cell kc-cell--void" />
        const order = glow.indexOf(key)
        return (
          <span
            key={key}
            className="kc-cell"
            data-filled={c.letter ? 'true' : undefined}
            data-crossing={c.crossing || undefined}
            data-active={activeBlankId && c.blankIds?.includes(activeBlankId) ? 'true' : undefined}
            data-glow={order >= 0 ? 'true' : undefined}
            style={order >= 0 ? { '--kc-glow-i': order } : undefined}
          >
            {c.letter ? c.letter.toUpperCase() : ''}
          </span>
        )
      })}
    </div>
  )
}
