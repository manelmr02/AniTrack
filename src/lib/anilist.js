const ENDPOINT = 'https://graphql.anilist.co'

const MEDIA_FIELDS = `
  id
  title { romaji english native }
  coverImage { large extraLarge }
  description(asHtml: false)
  episodes
  averageScore
  genres
  format
  status
  seasonYear
`

async function gql(query, variables = {}) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables }),
  })
  const json = await res.json()
  if (json.errors) throw new Error(json.errors[0].message)
  return json.data
}

export async function searchAnime(search) {
  const data = await gql(
    `query ($search: String) {
      Page(perPage: 20) {
        media(search: $search, type: ANIME, sort: POPULARITY_DESC) { ${MEDIA_FIELDS} }
      }
    }`,
    { search }
  )
  return data.Page.media
}

export async function getAnimeById(id) {
  const data = await gql(
    `query ($id: Int) {
      Media(id: $id, type: ANIME) { ${MEDIA_FIELDS} }
    }`,
    { id }
  )
  return data.Media
}

export async function getTopAnime() {
  const data = await gql(
    `{ Page(perPage: 30) {
        media(type: ANIME, sort: SCORE_DESC, format_in: [TV, MOVIE, OVA, ONA]) { ${MEDIA_FIELDS} }
      }
    }`
  )
  return data.Page.media
}

export async function getAnimeByIds(ids) {
  if (!ids.length) return []
  const data = await gql(
    `query ($ids: [Int]) {
      Page(perPage: 50) {
        media(id_in: $ids, type: ANIME) { ${MEDIA_FIELDS} }
      }
    }`,
    { ids }
  )
  return data.Page.media
}
