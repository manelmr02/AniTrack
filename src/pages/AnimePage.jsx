import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAnimeDetail } from '../hooks/useAnimeDetail'
import { useAnimeEntry } from '../hooks/useAnimeEntry'

const LIST_OPTIONS = [
  { value: 'watching', label: 'Viendo' },
  { value: 'pending', label: 'Pendiente' },
  { value: 'completed', label: 'Terminado' },
  { value: 'dropped', label: 'Abandonado' },
]

const FORMAT_LABEL = {
  TV: 'TV', MOVIE: 'Película', OVA: 'OVA', ONA: 'ONA',
  SPECIAL: 'Especial', TV_SHORT: 'TV Corto', MUSIC: 'Música',
}

const STATUS_LABEL = {
  FINISHED: 'Finalizado', RELEASING: 'En emisión',
  NOT_YET_RELEASED: 'No emitido', CANCELLED: 'Cancelado', HIATUS: 'En pausa',
}

const EMPTY_FORM = { list: 'pending', episodesWatched: 0, score: '', notes: '' }

export default function AnimePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { anime, loading: animeLoading, error } = useAnimeDetail(Number(id))
  const { entry, loading: entryLoading, upsert, remove } = useAnimeEntry(Number(id))

  const [form, setForm] = useState(EMPTY_FORM)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [descExpanded, setDescExpanded] = useState(false)

  useEffect(() => {
    if (entry) {
      setForm({
        list: entry.list,
        episodesWatched: entry.episodes_watched,
        score: entry.score ?? '',
        notes: entry.notes ?? '',
      })
      setShowForm(true)
    }
  }, [entry])

  const handleSave = async () => {
    setSaving(true)
    setSaved(false)
    await upsert({
      list: form.list,
      episodes_watched: Number(form.episodesWatched),
      score: form.score !== '' ? Number(form.score) : null,
      notes: form.notes || null,
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleRemove = async () => {
    await remove()
    setForm(EMPTY_FORM)
    setShowForm(false)
  }

  const setEps = (val) => {
    const max = anime?.episodes || 9999
    setForm(f => ({ ...f, episodesWatched: Math.max(0, Math.min(max, val)) }))
  }

  const markComplete = () => {
    if (!anime?.episodes) return
    setForm(f => ({ ...f, episodesWatched: anime.episodes, list: 'completed' }))
  }

  if (animeLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !anime) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 text-center text-slate-400">
        <p className="text-4xl mb-3">😕</p>
        <p>No se pudo cargar este anime.</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-indigo-400 hover:text-indigo-300 text-sm">← Volver</button>
      </div>
    )
  }

  const title = anime.title.english || anime.title.romaji
  const altTitle = anime.title.romaji !== title ? anime.title.romaji : anime.title.native
  const rawDesc = anime.description?.replace(/<[^>]*>/g, '') ?? ''
  const shortDesc = rawDesc.length > 350 ? rawDesc.slice(0, 350) + '...' : rawDesc
  const desc = descExpanded ? rawDesc : shortDesc

  const meta = [
    anime.format && (FORMAT_LABEL[anime.format] || anime.format),
    anime.seasonYear,
    anime.episodes && `${anime.episodes} eps`,
    anime.status && (STATUS_LABEL[anime.status] || anime.status),
  ].filter(Boolean)

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <button
        onClick={() => navigate(-1)}
        className="text-slate-400 hover:text-white transition-colors mb-6 flex items-center gap-1 text-sm"
      >
        ← Volver
      </button>

      {/* Hero */}
      <div className="flex flex-col sm:flex-row gap-6 mb-8">
        <div className="shrink-0 w-40 sm:w-44 mx-auto sm:mx-0 self-start">
          <img
            src={anime.coverImage?.extraLarge || anime.coverImage?.large}
            alt={title}
            className="w-full rounded-xl shadow-2xl shadow-black/50"
          />
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1 leading-tight">{title}</h1>
          {altTitle && <p className="text-slate-400 text-sm mb-3">{altTitle}</p>}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-4 text-sm text-slate-400">
            {anime.averageScore && (
              <span className="text-yellow-400 font-semibold text-base">★ {(anime.averageScore / 10).toFixed(1)}</span>
            )}
            {meta.map((m, i) => (
              <span key={i}>{m}</span>
            ))}
          </div>

          {anime.genres?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {anime.genres.map(g => (
                <span key={g} className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full px-2.5 py-0.5">
                  {g}
                </span>
              ))}
            </div>
          )}

          {rawDesc && (
            <div>
              <p className="text-slate-300 text-sm leading-relaxed">{desc}</p>
              {rawDesc.length > 350 && (
                <button
                  onClick={() => setDescExpanded(e => !e)}
                  className="text-indigo-400 hover:text-indigo-300 text-xs mt-1.5 transition-colors"
                >
                  {descExpanded ? 'Ver menos' : 'Ver más'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tracking */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h2 className="text-base font-semibold text-white mb-4">Mi seguimiento</h2>

        {!showForm && !entryLoading && (
          <button
            onClick={() => setShowForm(true)}
            className="w-full py-3 rounded-xl border-2 border-dashed border-slate-700 hover:border-indigo-500 text-slate-400 hover:text-indigo-400 transition-colors text-sm font-medium"
          >
            + Añadir a mis listas
          </button>
        )}

        {showForm && (
          <div className="flex flex-col gap-4">
            {/* Status */}
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">Estado</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {LIST_OPTIONS.map(o => (
                  <button
                    key={o.value}
                    onClick={() => setForm(f => ({ ...f, list: o.value }))}
                    className={`py-2 rounded-lg text-sm font-medium transition-colors border ${
                      form.list === o.value
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:border-slate-600'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Episodes */}
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">
                Episodios vistos{anime.episodes ? ` / ${anime.episodes}` : ''}
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEps(form.episodesWatched - 1)}
                  className="w-9 h-9 bg-slate-800 rounded-lg text-white hover:bg-slate-700 transition-colors flex items-center justify-center text-lg font-medium border border-slate-700"
                >−</button>
                <input
                  type="number"
                  min={0}
                  max={anime.episodes || 9999}
                  value={form.episodesWatched}
                  onChange={e => setEps(Number(e.target.value))}
                  className="w-20 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm text-center focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={() => setEps(form.episodesWatched + 1)}
                  className="w-9 h-9 bg-slate-800 rounded-lg text-white hover:bg-slate-700 transition-colors flex items-center justify-center text-lg font-medium border border-slate-700"
                >+</button>
                {anime.episodes && form.episodesWatched < anime.episodes && (
                  <button
                    onClick={markComplete}
                    className="text-xs text-slate-500 hover:text-indigo-400 transition-colors ml-1"
                  >
                    Marcar completo
                  </button>
                )}
              </div>
              {anime.episodes && (
                <div className="mt-2 bg-slate-800 rounded-full h-1.5">
                  <div
                    className="bg-indigo-500 h-1.5 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (form.episodesWatched / anime.episodes) * 100)}%` }}
                  />
                </div>
              )}
            </div>

            {/* Score */}
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">
                Mi puntuación{form.score !== '' ? ` — ${form.score}/10` : ''}
              </label>
              <div className="flex gap-1.5 flex-wrap">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                  <button
                    key={n}
                    onClick={() => setForm(f => ({ ...f, score: f.score === n ? '' : n }))}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors border ${
                      form.score === n
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:border-slate-600'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">Notas (opcional)</label>
              <textarea
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="Tus notas sobre este anime..."
                rows={2}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none transition-colors"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <button
                onClick={handleSave}
                disabled={saving}
                className={`flex-1 font-medium rounded-lg py-2.5 text-sm transition-colors ${
                  saved
                    ? 'bg-green-600 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white'
                }`}
              >
                {saving ? 'Guardando...' : saved ? '✓ Guardado' : entry ? 'Actualizar' : 'Añadir a lista'}
              </button>
              {entry && (
                <button
                  onClick={handleRemove}
                  className="px-4 bg-slate-800 hover:bg-red-950 hover:text-red-400 text-slate-400 rounded-lg py-2.5 text-sm transition-colors border border-slate-700"
                >
                  Eliminar
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
