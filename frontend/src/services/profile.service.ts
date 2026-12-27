import type { About, ContactDetails, Profile, Trait } from '../types/profile.types.ts'
import { GRAPHQL_URL } from '../config/env.config.ts'
import { graphqlRequest } from './graphql.service.ts'

// One request for everything the layout, About and Contact pages need.
const PROFILE_QUERY = `
  query Profile {
    abouts(take: 1) {
      name
      title
      description
      cv {
        url
      }
    }
    contacts(take: 1) {
      intro
      email
      linkedinUrl
      githubUrl
    }
    traits(orderBy: { order: asc }) {
      id
      title
      description
      icon
    }
  }
`

type AboutResponse = Omit<About, 'cvUrl'> & { cv: { url: string } | null }

type ProfileResponse = {
  abouts: AboutResponse[] | null
  contacts: ContactDetails[] | null
  traits: Trait[] | null
}

// Keystone returns the CV as a path of its own server ("/cv/name.pdf").
function toAbout({ cv, ...about }: AboutResponse): About {
  const keystoneUrl = GRAPHQL_URL.replace(/\/api\/graphql$/, '')
  return { ...about, cvUrl: cv ? keystoneUrl + cv.url : null }
}

// Keystone has no "single record" list type, so About and Contact are normal
// lists that the admin fills with one record each. The query asks for at most
// one (take: 1) and this mapping turns the arrays into a record or null, so
// the rest of the app works with Profile and never sees the raw GraphQL shape.
export async function fetchProfile(signal?: AbortSignal): Promise<Profile> {
  const data = await graphqlRequest<ProfileResponse>(PROFILE_QUERY, signal)
  const about = data.abouts?.[0]
  return {
    about: about ? toAbout(about) : null,
    contact: data.contacts?.[0] ?? null,
    traits: data.traits ?? [],
  }
}
