import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthForm from '../components/AuthForm'

export default function RegisterPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (email, password) => {
    setLoading(true)
    setError('')
    const { error: err } = await signUp(email, password)
    if (err) {
      setError(err.message)
    } else {
      setSuccess(true)
    }
    setLoading(false)
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-sm text-center">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
            <div className="text-4xl mb-4">✉️</div>
            <h2 className="text-lg font-semibold text-white mb-2">Confirma tu email</h2>
            <p className="text-slate-400 text-sm mb-6">
              Te hemos enviado un enlace de confirmación. Revisa tu bandeja de entrada para activar tu cuenta.
            </p>
            <Link
              to="/login"
              className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors text-sm"
            >
              Volver al login
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-1">AniTrack</h1>
          <p className="text-slate-400 text-sm">Tu lista de anime personal</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-6">Crear cuenta</h2>
          <AuthForm mode="register" onSubmit={handleSubmit} loading={loading} error={error} />

          <p className="text-center text-slate-400 text-sm mt-6">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
