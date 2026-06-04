import { Link } from 'react-router-dom'

const FORMAT_LABEL = {
  TV: 'TV', MOVIE: 'Película', OVA: 'OVA', ONA: 'ONA',
  SPECIAL: 'Especial', TV_SHORT: 'Corto', MUSIC: 'Música',
}

export default function AnimeCard({ anime }) {
  const title = anime.title.english || anime.title.romaji
  const score = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null

  return (
    <Link
      to={`/anime/${anime.id}`}
      className="group bg-slate-900 rounded-xl overflow-hidden border border-slate-800 hover:border-indigo-500/50 transition-all hover:shadow-lg hover:shadow-indigo-500/10 block"
    >
      <div className="relative aspect-2/3 overflow-hidden bg-slate-800">
        {anime.coverImage?.large ? (
          <img
            src={anime.coverImage.large}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs">Sin imagen</div>
        )}
        {score && (
          <span className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm text-yellow-400 text-xs font-bold px-1.5 py-0.5 rounded">
            ★ {score}
          </span>
        )}
      </div>
      <div className="p-2.5">
        <h3 className="text-sm font-medium text-white leading-snug line-clamp-2 mb-0.5">{title}</h3>
        <p className="text-xs text-slate-500">
          {[anime.episodes ? `${anime.episodes} eps` : '? eps', FORMAT_LABEL[anime.format]].filter(Boolean).join(' · ')}
        </p>
      </div>
    </Link>
  )
}
