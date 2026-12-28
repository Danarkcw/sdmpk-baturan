import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAuth } from '../AuthContext'
import { usePageMeta } from '../hooks/usePageMeta'
import { useToast } from '../components/Toast'
import { ApiError } from '../lib/api'

export default function Masuk() {
  usePageMeta('Masuk', 'Halaman login pengurus SD Muhammadiyah PK Baturan.')
  const { login, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  if (isLoggedIn) return <Navigate to="/kelola" replace />

  const submit = async ({ username, password }) => {
    setError('')
    try {
      await login(username, password)
      navigate('/kelola', { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError('Username atau password salah.')
        toast?.galat('Username atau password salah.')
      } else {
        setError('Gagal masuk. Periksa koneksi atau API lalu coba lagi.')
        toast?.galat('Gagal masuk. Periksa koneksi lalu coba lagi.')
      }
    }
  }

  return (
    <div className="pola-geometris flex min-h-[70vh] flex-1 items-center justify-center px-gutter-md py-section-lg">
      <div className="w-full max-w-md animate-fade-up rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-xl">
        <h1 className="font-display text-headline-lg-mobile text-on-surface md:text-headline-lg">
          Masuk Dashboard
        </h1>
        <p className="mt-gutter-xs mb-gutter-lg font-body text-body-md text-on-surface-variant">
          Halaman ini khusus pengurus (staf) sekolah.
        </p>
        {error && (
          <p className="notice notice-error mb-gutter-lg" role="alert">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-gutter-md" noValidate>
          <div className="field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              className="input"
              autoComplete="username"
              {...register('username', { required: 'Username wajib diisi.' })}
            />
            {errors.username && (
              <p className="font-body text-body-sm text-error">{errors.username.message}</p>
            )}
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input"
              autoComplete="current-password"
              {...register('password', { required: 'Password wajib diisi.' })}
            />
            {errors.password && (
              <p className="font-body text-body-sm text-error">{errors.password.message}</p>
            )}
          </div>
          <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Memproses…' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  )
}