import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useFetch } from '../hooks/useFetch'
import { usePageMeta } from '../hooks/usePageMeta'
import { ErrorState, SkeletonGrid } from '../components/StateBlock'
import { formatTanggal } from '../lib/format'
import Pagination from '../components/Pagination'
import Reveal from '../components/Reveal'
import AnimatedHeading from '../components/AnimatedHeading'
import Lightbox from '../components/Lightbox'
import { useSpotlight } from '../hooks/useSpotlight'

function KartuBerita({ item, onBuka }) {
  const { ref, onPointerMove } = useSpotlight()
  const kurangi = useReducedMotion()

  return (
    <article
      ref={ref}
      onPointerMove={onPointerMove}
      className="spotlight card-hover group flex h-full flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest"
    >
      {item.gambar_sampul ? (
        <motion.button
          type="button"
          layoutId={kurangi ? undefined : `sampul-berita-${item.id}`}
          onClick={() => onBuka(item)}
          className="block w-full cursor-zoom-in overflow-hidden"
          aria-label={`Perbesar gambar: ${item.judul}`}
        >
          <img
            src={item.gambar_sampul}
            alt=""
            loading="lazy"
            decoding="async"
            className="aspect-video w-full object-cover transition-transform duration-image ease-smooth group-hover:scale-[1.08]"
          />
        </motion.button>
      ) : (
        <div className="flex aspect-video w-full items-center justify-center bg-primary-container font-title text-title-md text-on-primary-container">
          Berita
        </div>
      )}
      <div className="flex flex-1 flex-col gap-gutter-sm p-gutter-lg">
        <p className="font-label text-label-sm text-primary">
          {formatTanggal(item.tanggal_terbit)}
        </p>
        <h2 className="font-title text-title-lg text-on-surface transition-colors duration-state-change group-hover:text-primary">
          <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">{item.ringkasan}</p>
      </div>
    </article>
  )
}

export default function Berita() {
  usePageMeta('Berita', 'Berita dan kegiatan terbaru SD Muhammadiyah PK Baturan.')
  const urlParams = new URLSearchParams(window.location.search)
  const [page, setPage] = useState(Number(urlParams.get('page')) || 1)
  const [q, setQ] = useState(urlParams.get('q') ?? '')
  const [pratinjau, setPratinjau] = useState(null)

  const path = `/api/berita/?page=${page}${q ? `&search=${encodeURIComponent(q)}` : ''}`
  const { data, loading, error, reload } = useFetch(path, [page, q])

  useEffect(() => {
    const params = new URLSearchParams()
    if (page > 1) params.set('page', page)
    if (q) params.set('q', q)
    const string = params.toString()
    window.history.replaceState(null, '', `/berita${string ? `?${string}` : ''}`)
  }, [page, q])

  const submitCari = (e) => {
    e.preventDefault()
    setPage(1)
  }

  const gantiHalaman = (n) => {
    setPage(n)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <section className="pola-geometris border-b border-outline-variant bg-primary-tint py-section-sm">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-gutter-lg px-gutter-md md:flex-row md:items-end md:px-page-margin">
          <div className="flex flex-col gap-gutter-sm">
            <AnimatedHeading
              as="h1"
              teks="Berita Sekolah"
              className="font-display text-display-lg-mobile text-on-surface md:text-display-lg"
            />
            <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
              Liputan kegiatan pembelajaran, pengabdian, dan sinergi SD Muhammadiyah PK
              Baturan.
            </p>
          </div>

          <form onSubmit={submitCari} role="search" className="flex w-full items-center gap-gutter-sm md:w-96">
            <label htmlFor="cari-berita" className="sr-only">
              Cari berita
            </label>
            <div className="relative flex-1">
              <Search
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-on-surface-variant"
              />
              <input
                id="cari-berita"
                type="search"
                value={q}
                placeholder="Cari judul atau isi berita…"
                onChange={(e) => setQ(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface-container-lowest py-gutter-sm pl-10 pr-gutter-md font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <button type="submit" className="btn btn-primary px-gutter-md py-gutter-sm text-label-md">
              Cari
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md py-section-sm md:px-page-margin">
        {loading && <SkeletonGrid />}
        {error && <ErrorState error={error} onRetry={reload} />}
        {data && (
          <p className="font-body text-body-sm text-on-surface-variant">
            Menampilkan {data.count} berita
            {q ? ` untuk pencarian "${q}"` : ''} (maksimal 6 per halaman)
          </p>
        )}
        {data && data.results.length === 0 && (
          <p className="font-body text-body-md text-on-surface-variant">
            Tidak ada berita{q ? ` untuk "${q}"` : ''}. Coba kata kunci lain.
          </p>
        )}
        {data && data.results.length > 0 && (
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
            {data.results.map((item, i) => (
              <Reveal key={item.id} delay={(i % 3) * 80} className="h-full">
                <KartuBerita item={item} onBuka={setPratinjau} />
              </Reveal>
            ))}
          </div>
        )}
        {data && (
          <Pagination count={data.count} page={page} pageSize={6} onChange={gantiHalaman} />
        )}
      </section>

      <Lightbox
        item={pratinjau ? { url: pratinjau.gambar_sampul, alt: pratinjau.judul } : null}
        layoutId={pratinjau ? `sampul-berita-${pratinjau.id}` : undefined}
        tutup={() => setPratinjau(null)}
      />
    </>
  )
}