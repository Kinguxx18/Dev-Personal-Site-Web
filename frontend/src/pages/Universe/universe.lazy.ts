import { lazy } from 'react'

// Universe is only downloaded when it is needed. The router and the navbar
// button share this function; the browser keeps the module after the first call.
export const loadUniverse = () => import('./Universe.component')

export const LazyUniverse = lazy(loadUniverse)
