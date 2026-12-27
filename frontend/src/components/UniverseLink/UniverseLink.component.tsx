import { Orbit } from 'lucide-react'
import { useRef, type MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { loadUniverse } from '../../pages/Universe/universe.lazy.ts'
import { PATHS } from '../../routes/paths'

const loadTransition = () => import('../../universe/transition.js')

// Starts the download before the click. A failure is handled on the click.
function preload() {
  Promise.all([loadTransition(), loadUniverse()]).catch(() => {})
}

// Navbar button that plays the black hole animation before opening Universe.
function UniverseLink() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const busy = useRef(false)

  async function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Ctrl, Cmd or Shift + click keep opening a new tab or window.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    if (busy.current) return
    busy.current = true

    try {
      const [transition] = await Promise.all([loadTransition(), loadUniverse()])
      await transition.capture()
      navigate(PATHS.universe, { state: { from: pathname } })
    } catch {
      window.location.assign(PATHS.universe)
    } finally {
      busy.current = false
    }
  }

  return (
    <Link
      to={PATHS.universe}
      className="navbar__link navbar__link--universe"
      onClick={handleClick}
      onPointerEnter={preload}
      onFocus={preload}
    >
      <Orbit className="navbar__icon" aria-hidden="true" />
      Universe
    </Link>
  )
}

export default UniverseLink
