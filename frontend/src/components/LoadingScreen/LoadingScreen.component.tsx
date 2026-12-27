import { useEffect, useState } from 'react'
import Logo from '../Logo/Logo.component'

const MIN_MS = 2000
// If the server never answers, the page shows its own loading or error message.
const MAX_MS = 10000
const FADE_MS = 300 // same as the transition in loading-screen.css

type LoadingScreenProps = {
  ready: boolean
}

// Covers the site when a visitor arrives or changes page: at least MIN_MS, and
// longer only while the profile is still loading.
function LoadingScreen({ ready }: LoadingScreenProps) {
  const [minReached, setMinReached] = useState(false)
  const [maxReached, setMaxReached] = useState(false)
  const [gone, setGone] = useState(false)
  const leaving = (ready && minReached) || maxReached

  useEffect(() => {
    const min = setTimeout(() => setMinReached(true), MIN_MS)
    const max = setTimeout(() => setMaxReached(true), MAX_MS)
    return () => {
      clearTimeout(min)
      clearTimeout(max)
    }
  }, [])

  useEffect(() => {
    if (!leaving) return
    const fade = setTimeout(() => setGone(true), FADE_MS)
    return () => clearTimeout(fade)
  }, [leaving])

  if (gone) return null

  return (
    <div className={`loading-screen ${leaving ? 'loading-screen--leaving' : ''}`} role="status">
      <div className="loading-screen__orbit">
        <Logo className="loading-screen__logo" />
      </div>
      <p className="loading-screen__text">Loading</p>
    </div>
  )
}

export default LoadingScreen
