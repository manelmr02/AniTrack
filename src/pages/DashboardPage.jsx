import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { getAnimeByIds } from '../lib/anilist'

const STAT_CARDS = [
  { key: 'watching', label: 'Viendo', icon: '👁', color: 'border-blue-500/40 bg-blue-500/10' },
  { key: 'pending', label: 'Pendiente', icon: '⏳', color: 'border-amber-500/40 bg-amber-500/10' },
  { key: 'completed', label: 'Terminado', icon: '✅', color: 'border-green-500/40 bg-green-500/10' },
  { key: 'dropped', label: 'Abandonado', icon: '💔', color: 'border-red-500/40 bg-red-500/10' },
]

export default function DashboardPage() {
  const { user } = useAuth()
  const [entries, setEntries] = useState([])
  const [animeMap, setAnimeMap] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const load = async () => {
      const { data } = await supabase
        .from('user_anime')
        .select('*')
        .eq('user_id', user.id)

      if (!data?.length) {
        setEntries([])
        setLoading(false)
        return
      }

      setEntries(data)
      const ids = data.map(e => e.anime_id)
      const animeList = await getAnimeByIds(ids)
      setAnimeMap(Object.fromEntries(animeList.map(a => [a.id, a])))
      setLoading(false)
    }
    load()
  }, [user])

  const counts = Object.fromEntries(STAT_CARDS.map(s => [s.key, entries.filter(e => e.list === s.key).length]))
  const totalEpisodes = entries.reduce((acc, e) => acc + e.episodes_watched, 0)
  const scoredEntries = entries.filter(e => e.score)
  const avgScore = scoredEntries.length
    ? (scoredEntries.reduce((acc, e) => acc + e.score, 0) / scoredEntries.length).toFixed(1)
    : null

  const genreCount = {}
  entries.forEach(e => {
    animeMap[e.anime_id]?.genres?.forEach(g => {
      genreCount[g] = (genreCount[g] || 0) + 1
    })
  })
  const topGenres = Object.entries(genreCount).sort((a, b) => b[1] - a[1]).slice(0, 8)
  const maxGenreCount = topGenres[0]?.[1] || 1

  const recentEntries = [...entries]
    .sort((a, b) => new Date(b.added_at) - new Date(a.added_at))
    .slice(0, 5)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const isEmpty = entries.length === 0

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-0.5 truncate">{user?.email}</p>
      </div>

      {isEmpty ? (
        <div className="text-center py-20 text-slate-500">
          <p className="text-5xl mb-4">📊</p>
          <p className="mb-3">Añade anime a tus listas para ver estadísticas.</p>
          <Link to="/search" className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors">
            Buscar anime →
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Status stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STAT_CARDS.map(s => (
              <div key={s.key} className={`rounded-xl border p-4 ${s.color}`}>
                <p className="text-2xl mb-1">{s.icon}</p>
                <p className="text-2xl font-bold text-white">{counts[s.key]}</p>
                <p className="text-xs text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Episode & score stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <p className="text-slate-400 text-xs mb-1">Episodios vistos</p>
              <p className="text-3xl font-bold text-white">{totalEpisodes.toLocaleString()}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <p className="text-slate-400 text-xs mb-1">Puntuación media</p>
              {avgScore ? (
                <p className="text-3xl font-bold text-yellow-400">★ {avgScore}</p>
              ) : (
                <p className="text-slate-500 text-sm mt-2">Sin puntuaciones</p>
              )}
            </div>
          </div>

          {/* Top genres */}
          {topGenres.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-white mb-4">Géneros más vistos</h2>
              <div className="flex flex-col gap-2.5">
                {topGenres.map(([genre, count]) => (
                  <div key={genre} className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 w-24 shrink-0 text-right truncate">{genre}</span>
                    <div className="flex-1 bg-slate-800 rounded-full h-2">
                      <div
                        className="bg-indigo-500 h-2 rounded-full transition-all"
                        style={{ width: `${(count / maxGenreCount) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500 w-5 text-right shrink-0">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recently added */}
          {recentEntries.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-white mb-4">Añadidos recientemente</h2>
              <div className="flex flex-col gap-2">
                {recentEntries.map(entry => {
                  const anime = animeMap[entry.anime_id]
                  if (!anime) return null
                  const title = anime.title.english || anime.title.romaji
                  return (
                    <Link
                      key={entry.id}
                      to={`/anime/${anime.id}`}
                      className="flex items-center gap-3 hover:bg-slate-800 rounded-lg p-1.5 -mx-1.5 transition-colors"
                    >
                      <img
                        src={anime.coverImage?.large}
                        alt={title}
                        className="w-9 h-12 object-cover rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{title}</p>
                        <p className="text-xs text-slate-500">
                          {entry.episodes_watched}{anime.episodes ? `/${anime.episodes}` : ''} eps
                          {entry.score ? ` · ★ ${entry.score}` : ''}
                        </p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
