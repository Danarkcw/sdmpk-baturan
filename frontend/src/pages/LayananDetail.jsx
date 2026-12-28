import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useFetch } from '../hooks/useFetch'
import { usePageMeta } from '../hooks/usePageMeta'
import { ErrorState, Loading } from '../components/StateBlock'
import Lightbox from '../components/Lightbox'
import NotFound from './NotFound'

export default function LayananDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const kurangi = useReducedMotion()
  const [pratinjau, setPratinjau] = useState(null)
  const { data, loading, error, reload } = useFetch(`/api/layanan/${slug}/`)

  usePageMeta(loading ? 'Layanan' : (data?.nama ?? 'Layanan'), data?.ringkasan)

  if (loading) return <Loading />
  if (error) {
    if (error.status === 404) return <NotFound />
    return <ErrorState error={error} onRetry={reload} />
  }

  return (
    <>
      {data.gambar && (
        <motion.button
          type="button"
          layoutId={kurangi ? undefined : 'layanan-gambar'}
          onClick={() => setPratinjau({ url: data.gambar, alt: data.nama })}
          className="group block w-full cursor-zoom-in overflow-hidden border-0 bg-transparent p-0"
          aria-label={`Perbesar gambar ${data.nama}`}
        >
          <div className="max-h-[340px] overflow-hidden">
            <img
              src={data.gambar}
              alt=""
              className="w-full object-cover transition-transform duration-image ease-smooth group-hover:scale-[1.06]"
            />
          </div>
        </motion.button>
      )}
      <section className="pola-geometris border-b border-outline-variant bg-primary-tint py-section-sm">
        <div className="mx-auto max-w-7xl px-gutter-md md:px-page-margin">
          <nav aria-label="Breadcrumb" className="mb-gutter-lg">
            <Link
              to="/layanan"
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:underline"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              Kembali ke daftar layanan
            </Link>
          </nav>
          <h1 className="font-display text-balance text-display-lg-mobile text-on-surface md:text-display-lg">
            {data.nama}
          </h1>
          <p className="mt-gutter-sm font-body text-body-lg text-on-surface-variant">
            {data.ringkasan}
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-4xl px-gutter-md py-section-sm md:px-page-margin">
        <div className="flex flex-col gap-gutter-md font-body text-body-lg text-on-surface">
          {data.deskripsi.split('\n').filter(Boolean).map((paragraf, i) => (
            <p key={i} className="text-pretty">
              {paragraf}
            </p>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-outline mt-gutter-lg"
          onClick={() => navigate(-1)}
        >
          Kembali
        </button>
      </div>

      <Lightbox
        item={pratinjau}
        layoutId="layanan-gambar"
        tutup={() => setPratinjau(null)}
      />
    </>
  )
}