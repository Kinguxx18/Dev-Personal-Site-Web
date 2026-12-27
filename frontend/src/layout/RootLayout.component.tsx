import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import LoadingScreen from '../components/LoadingScreen/LoadingScreen.component'
import SpaceBackground from '../components/SpaceBackground/SpaceBackground.component'
import { useAsyncData } from '../hooks/useAsyncData.hook.ts'
import { fetchProfile } from '../services/profile.service.ts'

// Everything that stays while moving between the portfolio pages and Universe.
function RootLayout() {
  // Loaded once for the whole site: MainLayout and its pages read it through
  // useProfile(), and it is still there when coming back from Universe.
  const profile = useAsyncData(fetchProfile)

  return (
    <>
      <LoadingScreen ready={profile.status !== 'loading'} />
      <SpaceBackground />
      <Suspense>
        <Outlet context={profile} />
      </Suspense>
    </>
  )
}

export default RootLayout
