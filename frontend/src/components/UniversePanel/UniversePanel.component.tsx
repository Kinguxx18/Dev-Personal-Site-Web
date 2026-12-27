import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { CelestialBody } from '../../universe/bodies.js'

type UniversePanelProps = {
  body: CelestialBody
  onStep: (offset: number) => void
  onClose: () => void
}

// Facts about the open body. The page gives it a `key` per body, so each one
// mounts again, plays the entrance and moves the focus to its name.
function UniversePanel({ body, onStep, onClose }: UniversePanelProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <section className="universe-panel" aria-labelledby="universe-panel-title">
      <p className="universe-panel__kind">{body.kind}</p>
      <h2 id="universe-panel-title" ref={titleRef} className="universe-panel__title" tabIndex={-1}>
        {body.name}
      </h2>
      <p>{body.text}</p>
      <dl className="universe-panel__facts">
        {body.facts.map(([label, value]) => (
          <div key={label} className="universe-panel__fact">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>{body.scale}</p>
      <p className="universe-panel__sound">{body.sound}</p>

      <div className="universe-panel__actions">
        <button type="button" className="button button--secondary" onClick={() => onStep(-1)} aria-label="Previous body">
          <ArrowLeft aria-hidden="true" />
        </button>
        <button type="button" className="button button--secondary" onClick={() => onStep(1)} aria-label="Next body">
          <ArrowRight aria-hidden="true" />
        </button>
        <button type="button" className="button" onClick={onClose}>
          Back to space
        </button>
      </div>
    </section>
  )
}

export default UniversePanel
