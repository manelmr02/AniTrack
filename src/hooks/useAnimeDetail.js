import { useState, useEffect } from 'react'
import { getAnimeById } from '../lib/anilist'

export function useAnimeDetail(id) {
  const [anime, setAnime] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setAnime(null)
    getAnimeById(id)
      .then(data => { setAnime(data); setError(null) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [id])

  return { anime, loading, error }
}
