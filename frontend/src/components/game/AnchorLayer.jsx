/**
 * DOM layer over the scene canvas. It places children on the anchor rectangles that the scene engine publishes
 * (engine.onAnchors, CSS px inside the scene container). The layer fills the same box as the canvas.
 * Props: anchors [{ id, kind, x, y, width, height }], render(anchor) -> node or null, className.
 * Sentences get a panel that follows the sentence anchor; blanks follow the planks.
 * The layer itself ignores pointer events, only its children take them, so the scene stays untouched.
 */
export default function AnchorLayer({ anchors, render, className = '' }) {
  return (
    <div className={`kc-anchors ${className}`.trim()}>
      {anchors.map((a) => {
        const child = render(a)
        if (!child) return null
        return (
          <div
            key={a.id}
            className="kc-anchor"
            data-kind={a.kind}
            style={{ transform: `translate(${a.x}px, ${a.y}px)`, width: a.width, minHeight: a.height }}
          >
            {child}
          </div>
        )
      })}
    </div>
  )
}
