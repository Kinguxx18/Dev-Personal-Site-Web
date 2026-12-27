import { useOutletContext } from 'react-router-dom'
import type { Profile } from '../types/profile.types.ts'
import type { AsyncResult } from './useAsyncData.hook.ts'

// RootLayout loads the profile once and shares it through the <Outlet> context
// with MainLayout, which passes it on, so About and Contact do not fetch it again.
export function useProfile(): AsyncResult<Profile> {
  return useOutletContext<AsyncResult<Profile>>()
}
