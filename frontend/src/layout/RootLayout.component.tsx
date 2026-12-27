import { Suspense, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import LoadingScreen from '../components/LoadingScreen/LoadingScreen.component'
import SpaceBackground from '../components/SpaceBackground/SpaceBackground.component'
import { useAsyncData } from '../hooks/useAsyncData.hook.ts'
import { PATHS } from '../routes/paths'
import { fetchProfile } from '../services/profile.service.ts'

// Everything that stays while moving between the portfolio pages and Universe.
function RootLayout() {
  // Loaded once for the whole site: MainLayout and its pages read it through
  // useProfile(), and it is still there when coming back from Universe.
  const profile = useAsyncData(fetchProfile)

  // A new key starts the loading screen again on every page change, except to
  // and from Universe, which has its own transition.
  const { pathname } = useLocation()
  const [page, setPage] = useState({ pathname, loads: 1 })
  if (pathname !== page.pathname) {
    const isUniverse = pathname === PATHS.universe || page.pathname === PATHS.universe
    setPage({ pathname, loads: isUniverse ? page.loads : page.loads + 1 })
  }

  return (
    <>
      <LoadingScreen key={page.loads} ready={profile.status !== 'loading'} />
      <SpaceBackground />
      <Suspense>
        <Outlet context={profile} />
      </Suspense>
    </>
  )
}

export default RootLayout
