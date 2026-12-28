import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { MapPin, Clock, Phone, CheckCircle, Camera } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useFetch } from '../hooks/useFetch'
import { usePageMeta } from '../hooks/usePageMeta'
import { apiPost } from '../lib/api'
import { ErrorState, Loading } from '../components/StateBlock'
import Reveal from '../components/Reveal'
import { useToast } from '../components/Toast'

const KOSONG = { nama: '', email: '', subjek: '', pesan: '' }
const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function ledakkanKonfeti() {
  const confetti = (await import('canvas-confetti')).default
  confetti({
    particleCount: 90,
    spread: 70,
    origin: { y: 0.7 },
    colors: ['#0F5132', '#C1FFD5', '#0039B5', '#D97707'],
  })
}

export default function Kontak() {
  usePageMeta('Kontak', 'Alamat, kontak, dan formulir pesan untuk SD Muhammadiyah PK Baturan.')
  const { data: profil, loading, error, reload } = useFetch('/api/profil/')
  const toast = useToast()
  const kurangi = useReducedMotion()
  const [berhasil, setBerhasil] = useState('')
  const [errorKirim, setErrorKirim] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: KOSONG })

  const submit = async (data) => {
    setBerhasil('')
    setErrorKirim('')
    try {
      await apiPost('/api/pesan/', data)
      reset()
      setBerhasil('Terima kasih! Pesan Anda sudah terkirim.')
      toast?.sukses('Pesan Anda sudah terkirim.')
      if (!kurangi) ledakkanKonfeti()
    } catch (err) {
      if (err.status === 400 && err.body) {
        Object.entries(err.body).forEach(([kunci, nilai]) => {
          const pesan = Array.isArray(nilai) ? nilai[0] : String(nilai)
          if (kunci === 'non_field_errors' || kunci === 'detail') {
            setErrorKirim(pesan)
          } else {
            setError(kunci, { type: 'server', message: pesan })
          }
        })
      } else if (err.status === 429) {
        setErrorKirim('Terlalu banyak pesan dikirim. Coba lagi dalam beberapa waktu.')
        toast?.galat('Terlalu banyak pesan dikirim. Coba lagi nanti.')
      } else {
        setErrorKirim('Pesan gagal terkirim. Pastikan API dapat diakses lalu coba lagi.')
        toast?.galat('Pesan gagal terkirim. Periksa koneksi lalu coba lagi.')
      }
    }
  }

  return (
    <>
      <section className="pola-geometris border-b border-outline-variant bg-primary-tint py-section-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-sm px-gutter-md md:px-page-margin">
          <h1 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
            Kontak Sekolah
          </h1>
          <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
            Sampaikan pertanyaan, saran, atau permohonan informasi kepada pengurus SD
            Muhammadiyah PK Baturan.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-md py-section-sm md:px-page-margin lg:grid-cols-12">
        <aside className="flex flex-col gap-gutter-lg lg:col-span-5">
          <Reveal>
            <article className="card-hover flex flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-xl">
              <h2 className="font-headline text-headline-md text-on-surface">
                Informasi Lokasi
              </h2>
              {loading && <Loading label="Memuat profil…" />}
              {error && <ErrorState error={error} onRetry={reload} />}
              {profil && (
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex items-start gap-gutter-sm">
                    <MapPin size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-on-surface">Alamat</span>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {profil.alamat || 'Belum tersedia'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-gutter-sm">
                    <Clock size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-on-surface">
                        Jam Buka Sekolah
                      </span>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {profil.jam_buka || 'Belum tersedia'}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Jam buka menurut panel informasi Google. Jam layanan tata usaha
                        belum terkonfirmasi.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-gutter-sm">
                    <Phone size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-on-surface">
                        Telepon &amp; Email Sekretariat
                      </span>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {profil.telepon || 'Telepon: Belum tersedia'}
                      </p>
                      {profil.telepon_humas && (
                        <p className="font-body text-body-md text-on-surface-variant">
                          Humas:{' '}
                          <a
                            href={`tel:${profil.telepon_humas.replace(/[^\d+]/g, '')}`}
                            className="font-label text-label-md text-primary hover:underline"
                          >
                            {profil.telepon_humas}
                          </a>
                        </p>
                      )}
                      <p className="font-body text-body-md text-on-surface-variant">
                        {profil.email || 'Email: Belum tersedia'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </article>
          </Reveal>

          <Reveal delay={80}>
            <article className="card-hover flex flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-xl">
              <div className="flex items-center gap-gutter-sm">
                <Camera size={20} aria-hidden="true" className="shrink-0 text-primary" />
                <h2 className="font-headline text-headline-md text-on-surface">Media Sosial</h2>
              </div>
              <p className="font-body text-body-md text-on-surface-variant">
                Tangkapan layar arsip profil media sosial sekolah. Informasi terbaru dapat
                diikuti melalui akun resmi Instagram sekolah.
              </p>
              <a
                href="https://www.instagram.com/sdmuhprogramkhususbaturan/"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Buka Instagram resmi SD Muhammadiyah PK Baturan"
                className="mx-auto block w-full max-w-[240px] overflow-hidden rounded-lg border border-outline-variant"
              >
                <img
                  src="/instagram-media-sosial.png"
                  alt="Tangkapan layar arsip profil Instagram SD Muhammadiyah PK Baturan"
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full"
                />
              </a>
              <a
                href="https://www.instagram.com/sdmuhprogramkhususbaturan/"
                target="_blank"
                rel="noreferrer noopener"
                className="text-center font-label text-label-md text-primary hover:underline"
              >
                Buka @sdmuhprogramkhususbaturan
              </a>
            </article>
          </Reveal>
        </aside>

        <Reveal delay={100} className="lg:col-span-7">
          <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-xl">
            <h2 className="mb-gutter-sm font-headline text-headline-md text-on-surface">
              Kirim Pesan
            </h2>
            <p className="mb-gutter-lg font-body text-body-sm text-on-surface-variant">
              Pesan akan diteruskan ke dashboard pengurus. Minimal panjang pesan adalah 20
              karakter.
            </p>

            {berhasil && (
              <div
                role="status"
                className="mb-gutter-lg flex items-center gap-gutter-sm rounded border border-primary bg-primary-tint p-gutter-md text-on-primary-container"
              >
                <CheckCircle size={20} aria-hidden="true" className="shrink-0 text-primary" />
                <p className="font-body text-body-md">{berhasil}</p>
              </div>
            )}
            {errorKirim && (
              <p className="notice notice-error mb-gutter-lg" role="alert">
                {errorKirim}
              </p>
            )}

            <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-gutter-md" noValidate>
              <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
                <div className="field">
                  <label htmlFor="nama">Nama Lengkap</label>
                  <input
                    id="nama"
                    className="input"
                    placeholder="Masukkan nama Anda"
                    {...register('nama', { required: 'Nama wajib diisi.' })}
                  />
                  {errors.nama && (
                    <p className="font-body text-body-sm text-error">{errors.nama.message}</p>
                  )}
                </div>
                <div className="field">
                  <label htmlFor="email">Alamat Email</label>
                  <input
                    id="email"
                    type="email"
                    className="input"
                    placeholder="nama@email.com"
                    {...register('email', {
                      required: 'Email wajib diisi.',
                      pattern: { value: POLA_EMAIL, message: 'Format email tidak valid.' },
                    })}
                  />
                  {errors.email && (
                    <p className="font-body text-body-sm text-error">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="field">
                <label htmlFor="subjek">Subjek</label>
                <input
                  id="subjek"
                  className="input"
                  placeholder="Contoh: Informasi program tahfidz"
                  {...register('subjek', { required: 'Subjek wajib diisi.' })}
                />
                {errors.subjek && (
                  <p className="font-body text-body-sm text-error">{errors.subjek.message}</p>
                )}
              </div>

              <div className="field">
                <label htmlFor="pesan">Isi Pesan (minimal 20 karakter)</label>
                <textarea
                  id="pesan"
                  rows="4"
                  className="input"
                  placeholder="Tuliskan pertanyaan atau pesan Anda secara lengkap…"
                  {...register('pesan', {
                    required: 'Pesan wajib diisi.',
                    minLength: { value: 20, message: 'Minimal 20 karakter.' },
                  })}
                />
                {errors.pesan && (
                  <p className="font-body text-body-sm text-error">{errors.pesan.message}</p>
                )}
              </div>

              <div className="pt-gutter-sm">
                <button
                  className="btn btn-primary px-gutter-xl py-gutter-md"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Mengirim…' : 'Kirim pesan'}
                </button>
              </div>
            </form>
          </div>
        </Reveal>
      </section>
    </>
  )
}