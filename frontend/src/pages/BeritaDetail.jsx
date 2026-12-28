import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useFetch } from '../hooks/useFetch'
import { usePageMeta } from '../hooks/usePageMeta'
import { ErrorState, SkeletonHalaman } from '../components/StateBlock'
import { formatTanggal } from '../lib/format'
import NotFound from './NotFound'
import Reveal from '../components/Reveal'
import AnimatedHeading from '../components/AnimatedHeading'
import Lightbox from '../components/Lightbox'
import { useSpotlight } from '../hooks/useSpotlight'

function KartuTerkait({ item }) {
  const { ref, onPointerMove } = useSpotlight()
  return (
    <Link
      ref={ref}
      onPointerMove={onPointerMove}
      to={`/berita/${item.slug}`}
      className="spotlight card-hover group flex h-full flex-col gap-gutter-xs rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg"
    >
      <span className="font-label text-label-sm text-primary">
        {formatTanggal(item.tanggal_terbit)}
      </span>
      <h3 className="font-title text-title-md text-on-surface transition-colors duration-state-change group-hover:text-primary">
        {item.judul}
      </h3>
      <p className="font-body text-body-sm text-on-surface-variant">{item.ringkasan}</p>
    </Link>
  )
}

export default function BeritaDetail() {
  const { slug } = useParams()
  const { data, loading, error, reload } = useFetch(`/api/berita/${slug}/`)
  const lainnya = useFetch('/api/berita/')
  const kurangi = useReducedMotion()
  const [pratinjau, setPratinjau] = useState(null)

  usePageMeta(loading ? 'Berita' : (data?.judul ?? 'Berita'), data?.ringkasan)

  if (loading) return <SkeletonHalaman />
  if (error) {
    if (error.status === 404) return <NotFound />
    return <ErrorState error={error} onRetry={reload} />
  }

  const baris = (data.isi ?? '').split('\n').map((s) => s.trim()).filter(Boolean)
  const sumberTeks = baris.find((b) => b.startsWith('Sumber:'))
  const sumberTautan = Array.isArray(data.sumber)
    ? data.sumber.filter((item) => item?.nama && item?.url)
    : []
  const paragraf = baris.filter((b) => !b.startsWith('Sumber:'))
  const terkait = (lainnya.data?.results ?? []).filter((b) => b.slug !== slug).slice(0, 2)

  return (
    <>
      <section className="pola-geometris border-b border-outline-variant bg-primary-tint py-section-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-md px-gutter-md md:px-page-margin">
          <nav aria-label="Breadcrumb">
            <Link
              to="/berita"
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:underline"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              Kembali ke daftar berita
            </Link>
          </nav>

          <header className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="badge badge-green" role="status">
                Terbit
              </span>
              <time className="font-label text-label-md text-on-surface-variant">
                {formatTanggal(data.tanggal_terbit)}
              </time>
            </div>
            <AnimatedHeading
              as="h1"
              teks={data.judul}
              className="font-display text-balance text-display-lg-mobile text-on-surface md:text-display-lg"
            />
          </header>
        </div>
      </section>

      <article className="mx-auto flex max-w-4xl flex-col gap-gutter-lg px-gutter-md py-section-sm md:px-page-margin">
        {data.gambar_sampul && (
          <motion.button
            type="button"
            layoutId={kurangi ? undefined : 'sampul-detail'}
            onClick={() => setPratinjau({ url: data.gambar_sampul, alt: data.judul })}
            className="group block w-full cursor-zoom-in overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest"
            aria-label="Perbesar gambar berita"
          >
            <img
              src={data.gambar_sampul}
              alt=""
              loading="lazy"
              decoding="async"
              className="aspect-video w-full object-cover transition-transform duration-image ease-smooth group-hover:scale-[1.04]"
            />
          </motion.button>
        )}

        {data.ringkasan && (
          <p className="font-body text-body-lg text-on-surface-variant">{data.ringkasan}</p>
        )}

        <div className="flex max-w-prose flex-col gap-gutter-md font-body text-body-lg text-on-surface">
          {paragraf.map((teks, i) => (
            <p key={i} className="text-pretty">
              {teks}
            </p>
          ))}
        </div>

        {(sumberTautan.length > 0 || sumberTeks) && (
          <div className="flex max-w-prose flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-lg">
            <h2 className="font-title text-title-md text-on-surface">Sumber</h2>
            {sumberTautan.length > 0 ? (
              <ul className="flex list-disc list-inside flex-col gap-gutter-xs font-body text-body-md text-on-surface-variant">
                {sumberTautan.map((item) => (
                  <li key={item.url}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-primary underline underline-offset-2 hover:no-underline"
                    >
                      {item.nama}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-body text-body-sm text-on-surface-variant">{sumberTeks}</p>
            )}
          </div>
        )}
      </article>

      <section
        aria-labelledby="heading-berita-lain"
        className="border-t border-outline-variant bg-surface-container-low py-section-sm"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-gutter-md md:px-page-margin">
          <h2 id="heading-berita-lain" className="font-headline text-headline-md text-on-surface">
            Berita Lainnya
          </h2>
          {terkait.length === 0 && (
            <p className="font-body text-body-md text-on-surface-variant">
              Belum ada berita lain.
            </p>
          )}
          {terkait.length > 0 && (
            <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2">
              {terkait.map((item, i) => (
                <Reveal key={item.id} delay={i * 100} className="h-full">
                  <KartuTerkait item={item} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <Lightbox item={pratinjau} layoutId="sampul-detail" tutup={() => setPratinjau(null)} />
    </>
  )
}