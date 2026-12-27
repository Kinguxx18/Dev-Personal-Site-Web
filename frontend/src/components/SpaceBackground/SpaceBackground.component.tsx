import { useEffect, useRef } from 'react'

// Canvas behind the whole site. The same one draws the stars of the portfolio
// pages and the Universe page, so the animation between them has no cut.
function SpaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let detach: (() => void) | undefined
    let cancelled = false

    // Loaded apart so it does not delay the content.
    import('../../universe/scene.js').then(
      ({ Scene }) => {
        if (!cancelled && canvasRef.current) detach = Scene.attach(canvasRef.current)
      },
      () => {
        // Without the stars the site still works on its plain background.
      },
    )

    return () => {
      cancelled = true
      detach?.()
    }
  }, [])

  return <canvas ref={canvasRef} className="space-background" aria-hidden="true" />
}

export default SpaceBackground
