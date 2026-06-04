import { useEffect, useState } from 'react'
import { useAnimeSearch } from '../hooks/useAnimeSearch'
import { getTopAnime } from '../lib/anilist'
import AnimeCard from '../components/AnimeCard'

export default function SearchPage() {
  const { query, setQuery, results, loading, error } = useAnimeSearch()
  const [topAnime, setTopAnime] = useState([])
  const [topLoading, setTopLoading] = useState(true)

  useEffect(() => {
    getTopAnime()
      .then(setTopAnime)
      .finally(() => setTopLoading(false))
  }, [])

  const isSearching = query.trim().length > 0
  const displayList = isSearching ? results : topAnime
  const isLoading = isSearching ? loading : topLoading

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="relative mb-6">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg pointer-events-none">🔍</span>
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Busca un anime..."
          autoFocus
          className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-12 py-3.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors text-base"
        />
        {loading && isSearching && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2">
            <span className="block w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </span>
        )}
        {query && !loading && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors text-xl leading-none"
          >×</button>
        )}
      </div>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      {!isSearching && (
        <h2 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wider">
          Mejor puntuados
        </h2>
      )}

      {isSearching && !loading && results.length === 0 && (
        <div className="text-center py-20 text-slate-500">
          <p className="text-5xl mb-4">😕</p>
          <p>No se encontraron resultados para <span className="text-white">"{query}"</span></p>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {displayList.map(anime => <AnimeCard key={anime.id} anime={anime} />)}
        </div>
      )}
    </div>
  )
}
