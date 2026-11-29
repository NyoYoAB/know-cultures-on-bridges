import { useEffect, useRef, useState } from 'react'
import { useSettings } from './useSettings.js'

/**
 * Starts the PixiJS scene inside the container (ADR-0002) and keeps it in step with the settings.
 * Returns { engine, anchors, failed }. If WebGL is not available, `failed` is true and the
 * level stays playable: the DOM layer does not need the canvas.
 * The scene code is loaded on demand, so it is not part of the first JS budget.
 */
export function useScene(containerRef, worldId) {
  const { settings } = useSettings()
  const [engine, setEngine] = useState(null)
  const [anchors, setAnchors] = useState([])
  const [failed, setFailed] = useState(false)
  const initial = useRef(settings)

  useEffect(() => {
    let cancelled = false
    let created = null
    let off = () => {}
    const container = containerRef.current
    if (!container) return undefined
    import('../scene/engine/index.js')
      .then(({ createSceneEngine }) =>
        createSceneEngine(container, { quality: initial.current.quality, reducedMotion: initial.current.reducedMotion }),
      )
      .then(async (e) => {
        created = e
        if (cancelled) {
          e.destroy()
          return
        }
        off = e.onAnchors(setAnchors)
        await e.loadWorld(worldId)
        if (!cancelled) setEngine(e)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
      off()
      created?.destroy()
      setEngine(null)
      setAnchors([])
    }
  }, [containerRef, worldId])

  useEffect(() => {
    engine?.setReducedMotion(settings.reducedMotion)
  }, [engine, settings.reducedMotion])

  useEffect(() => {
    engine?.setQuality(settings.quality)
  }, [engine, settings.quality])

  return { engine, anchors, failed }
}
