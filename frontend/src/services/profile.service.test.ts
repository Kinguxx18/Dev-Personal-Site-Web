import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProfile } from './profile.service.ts'

afterEach(() => vi.unstubAllGlobals())

const about = { name: 'Jeramy Mairena', title: 'Full Stack Developer', description: 'Bio' }
const cv = { url: '/cv/My-CV-1a2b3c4d.pdf' }
const contact = { intro: 'Hi', email: '', linkedinUrl: '', githubUrl: '' }

describe('fetchProfile', () => {
  it('returns the first About and Contact records and the traits', async () => {
    const trait = { id: '1', title: 'Coffee', description: 'Daily', icon: 'coffee' }
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ data: { abouts: [{ ...about, cv }], contacts: [contact], traits: [trait] } })),
    )

    await expect(fetchProfile()).resolves.toEqual({
      about: { ...about, cvUrl: 'http://localhost:3000/cv/My-CV-1a2b3c4d.pdf' },
      contact,
      traits: [trait],
    })
  })

  it('has no CV link when no file was uploaded', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ data: { abouts: [{ ...about, cv: null }], contacts: [], traits: [] } })),
    )

    expect((await fetchProfile()).about?.cvUrl).toBeNull()
  })

  it('returns nulls and no traits when nothing was entered in Keystone', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ data: { abouts: [], contacts: [], traits: [] } })))

    await expect(fetchProfile()).resolves.toEqual({ about: null, contact: null, traits: [] })
  })
})
