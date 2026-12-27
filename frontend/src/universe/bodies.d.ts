export type CelestialBody = {
  id: string
  name: string
  kind: string
  short: string
  text: string
  facts: [label: string, value: string][]
  scale: string
  sound: string
  // Only the Milky Way has it: where the Solar System marker goes.
  sun?: [radius: number, angle: number]
}

export const BODIES: CelestialBody[]
export const SOURCES: [title: string, url: string][]
