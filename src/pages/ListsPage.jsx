import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { getAnimeByIds } from '../lib/anilist'

const LISTS = [
  { key: 'watching', label: 'Viendo', icon: '👁' },
  { key: 'pending', label: 'Pendiente', icon: '⏳' },
  { key: 'completed', label: 'Terminado', icon: '✅' },
  { key: 'dropped', label: 'Abandonado', icon: '💔' },
]

export default function ListsPage() {
  const { user } = useAuth()
  const [activeList, setActiveList] = useState('watching')
  const [entries, setEntries] = useState([])
  const [animeMap, setAnimeMap] = useState({})
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    if (!user) return
    setLoading(true)

    const { data } = await supabase
      .from('user_anime')
      .select('*')
      .eq('user_id', user.id)
      .order('added_at', { ascending: false })

    if (!data?.length) {
      setEntries([])
      setAnimeMap({})
      setLoading(false)
      return
    }

    setEntries(data)
    const ids = data.map(e => e.anime_id)
    const animeList = await getAnimeByIds(ids)
    setAnimeMap(Object.fromEntries(animeList.map(a => [a.id, a])))
    setLoading(false)
  }

  useEffect(() => { loadData() }, [user])

  const incrementEpisode = async (entry) => {
    const anime = animeMap[entry.anime_id]
    const maxEps = anime?.episodes || 9999
    if (entry.episodes_watched >= maxEps) return
    const newEps = entry.episodes_watched + 1
    const newList = newEps === anime?.episodes ? 'completed' : entry.list

    setEntries(prev => prev.map(e =>
      e.id === entry.id ? { ...e, episodes_watched: newEps, list: newList } : e
    ))

    await supabase
      .from('user_anime')
      .update({ episodes_watched: newEps, list: newList })
      .eq('id', entry.id)
  }

  const counts = Object.fromEntries(LISTS.map(l => [l.key, entries.filter(e => e.list === l.key).length]))
  const filtered = entries.filter(e => e.list === activeList)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-white mb-5">Mis Listas</h1>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-slate-900 border border-slate-800 rounded-xl p-1">
        {LISTS.map(list => (
          <button
            key={list.key}
            onClick={() => setActiveList(list.key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              activeList === list.key
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>{list.icon}</span>
            <span className="hidden sm:inline">{list.label}</span>
            {counts[list.key] > 0 && (
              <span className={`text-xs rounded-full px-1.5 py-0.5 leading-none ${
                activeList === list.key ? 'bg-white/20 text-white' : 'bg-slate-700 text-slate-300'
              }`}>
                {counts[list.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* List content */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <p className="text-4xl mb-3">{LISTS.find(l => l.key === activeList)?.icon}</p>
          <p>No tienes anime en esta lista todavía.</p>
          <Link to="/search" className="mt-3 inline-block text-indigo-400 hover:text-indigo-300 text-sm transition-colors">
            Buscar anime →
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map(entry => {
            const anime = animeMap[entry.anime_id]
            if (!anime) return null
            const title = anime.title.english || anime.title.romaji
            const totalEps = anime.episodes
            const progress = totalEps ? Math.round((entry.episodes_watched / totalEps) * 100) : null

            return (
              <div
                key={entry.id}
                className="bg-slate-900 border border-slate-800 rounded-xl flex gap-3 p-3 hover:border-slate-700 transition-colors"
              >
                {/* Cover */}
                <Link to={`/anime/${anime.id}`} className="shrink-0">
                  <img
                    src={anime.coverImage?.large}
                    alt={title}
                    className="w-14 h-20 object-cover rounded-lg"
                    loading="lazy"
                  />
                </Link>

                {/* Content */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <Link
                      to={`/anime/${anime.id}`}
                      className="text-white font-medium text-sm leading-snug hover:text-indigo-300 transition-colors line-clamp-2"
                    >
                      {title}
                    </Link>
                    {anime.genres?.length > 0 && (
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{anime.genres.slice(0, 3).join(', ')}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 mt-2">
                    {/* Episode progress */}
                    <div className="flex items-center gap-1.5 flex-1 min-w-0">
                      <span className="text-xs text-slate-400 shrink-0">
                        {entry.episodes_watched}{totalEps ? `/${totalEps}` : ''} eps
                      </span>
                      {progress !== null && (
                        <div className="flex-1 bg-slate-800 rounded-full h-1.5 min-w-[40px]">
                          <div
                            className="bg-indigo-500 h-1.5 rounded-full"
                            style={{ width: `${Math.min(100, progress)}%` }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Score */}
                    {entry.score && (
                      <span className="text-xs text-yellow-400 font-medium shrink-0">★ {entry.score}</span>
                    )}

                    {/* +1 episode button */}
                    {activeList !== 'completed' && activeList !== 'dropped' && (
                      <button
                        onClick={() => incrementEpisode(entry)}
                        disabled={totalEps && entry.episodes_watched >= totalEps}
                        className="shrink-0 w-7 h-7 bg-slate-800 hover:bg-indigo-600 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 hover:text-white rounded-lg text-sm font-bold transition-colors border border-slate-700 hover:border-indigo-500 flex items-center justify-center"
                        title="Episodio visto"
                      >
                        +
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
