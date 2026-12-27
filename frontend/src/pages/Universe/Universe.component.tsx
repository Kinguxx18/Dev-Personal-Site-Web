import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import UniverseCredits from '../../components/UniverseCredits/UniverseCredits.component'
import UniversePanel from '../../components/UniversePanel/UniversePanel.component'
import { PATHS } from '../../routes/paths'
import { Music } from '../../universe/audio/music.js'
import { Sounds } from '../../universe/audio/sounds.js'
import { BODIES } from '../../universe/bodies.js'
import { createGallery, type Gallery } from '../../universe/gallery.js'
import { Scene } from '../../universe/scene.js'
import * as transition from '../../universe/transition.js'

// React draws the buttons and texts; src/universe draws the bodies on the
// canvas of SpaceBackground and moves the labels that follow them.
function Universe() {
  const rootRef = useRef<HTMLElement>(null)
  const galleryRef = useRef<Gallery | null>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const [selected, setSelected] = useState<number | null>(null)
  const [music, setMusic] = useState(false)
  const [sounds, setSounds] = useState(Sounds.isOn)
  const [unsupported, setUnsupported] = useState(false)
  const body = selected === null ? null : BODIES[selected]

  useEffect(() => {
    let active = true
    const gallery = createGallery(rootRef.current!, setSelected)
    galleryRef.current = gallery
    void transition.open()
    void Scene.ready.then((ok) => {
      if (active && !ok) setUnsupported(true)
    })

    return () => {
      active = false
      gallery.destroy()
      void transition.close()
    }
  }, [])

  async function goBack() {
    await transition.leave()
    navigate((location.state as { from?: string } | null)?.from ?? PATHS.about)
  }

  function toggleMusic() {
    Music.set(!music)
    if (!music) Sounds.follow()
    setMusic(!music)
    setSounds(Sounds.isOn())
  }

  function toggleSounds() {
    Sounds.toggle()
    setSounds(Sounds.isOn())
  }

  return (
    <main ref={rootRef} className="universe">
      <header className="universe__header">
        <button type="button" className="button button--secondary universe__back" onClick={goBack}>
          <ArrowLeft className="universe__icon" aria-hidden="true" />
          <span className="universe__back-text">Back</span>
        </button>
        <h1 className="universe__title">Universe</h1>
        <div className="universe__controls">
          <button type="button" className="button button--secondary" aria-pressed={music} onClick={toggleMusic}>
            Music {music ? 'on' : 'off'}
          </button>
          {body && (
            <button type="button" className="button button--secondary" aria-pressed={sounds} onClick={toggleSounds}>
              Sounds {sounds ? 'on' : 'off'}
            </button>
          )}
          <UniverseCredits />
        </div>
      </header>

      <div className="universe__scroller">
        <div className="universe__labels">
          {BODIES.map(({ id, name, short }, index) => (
            <button
              key={id}
              type="button"
              className="universe__body"
              onClick={() => galleryRef.current?.select(index)}
              onFocus={() => galleryRef.current?.reveal(index)}
            >
              <span>
                {name} <small>{short}</small>
              </span>
            </button>
          ))}
        </div>
        <div className="universe__spacer" />
      </div>

      <div className="universe__marker" hidden>
        <span className="universe__marker-label">
          You are here <small>Solar System</small>
        </span>
      </div>

      {unsupported ? (
        <p className="universe__hint" role="alert">
          This page needs WebGL2, which this browser does not support.
        </p>
      ) : (
        <p className="universe__hint">
          <span className="universe__hint-scroll">Scroll down to see them all ↓</span>
          <span className="universe__hint-pick">Choose one to get closer</span>
        </p>
      )}

      {body && (
        <UniversePanel
          key={body.id}
          body={body}
          onStep={(offset) => galleryRef.current?.step(offset)}
          onClose={() => galleryRef.current?.release()}
        />
      )}
    </main>
  )
}

export default Universe
