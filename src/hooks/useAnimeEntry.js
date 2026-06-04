import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useAnimeEntry(animeId) {
  const { user } = useAuth()
  const [entry, setEntry] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchEntry = useCallback(async () => {
    if (!user || !animeId) return
    const { data } = await supabase
      .from('user_anime')
      .select('*')
      .eq('user_id', user.id)
      .eq('anime_id', animeId)
      .maybeSingle()
    setEntry(data)
    setLoading(false)
  }, [user, animeId])

  useEffect(() => { fetchEntry() }, [fetchEntry])

  const upsert = async (fields) => {
    const { error } = await supabase
      .from('user_anime')
      .upsert(
        { ...fields, user_id: user.id, anime_id: animeId },
        { onConflict: 'user_id,anime_id' }
      )
    if (!error) await fetchEntry()
    return { error }
  }

  const remove = async () => {
    const { error } = await supabase
      .from('user_anime')
      .delete()
      .eq('user_id', user.id)
      .eq('anime_id', animeId)
    if (!error) setEntry(null)
    return { error }
  }

  return { entry, loading, upsert, remove }
}
