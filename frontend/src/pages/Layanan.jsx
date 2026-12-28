import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useFetch } from '../hooks/useFetch'
import { usePageMeta } from '../hooks/usePageMeta'
import { ErrorState, SkeletonGrid } from '../components/StateBlock'
import Reveal from '../components/Reveal'
import AnimatedHeading from '../components/AnimatedHeading'
import { useSpotlight } from '../hooks/useSpotlight'

function KartuLayanan({ item }) {
  const { ref, onPointerMove } = useSpotlight()
  return (
    <article
      ref={ref}
      onPointerMove={onPointerMove}
      className="spotlight card-hover group flex h-full flex-col justify-between overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest"
    >
      <div>
        {item.gambar ? (
          <img
            src={item.gambar}
            alt=""
            loading="lazy"
            decoding="async"
            className="aspect-video w-full object-cover transition-transform duration-image ease-smooth group-hover:scale-[1.08]"
          />
        ) : (
          <div className="flex aspect-video w-full items-center justify-center bg-primary-container font-title text-title-md text-on-primary-container">
            {item.nama}
          </div>
        )}
        <div className="flex flex-col gap-gutter-sm p-gutter-lg">
          <span className="badge badge-green self-start">Program</span>
          <h2 className="font-headline text-headline-md text-on-surface">
            <Link
              to={`/layanan/${item.slug}`}
              className="transition-colors duration-state-change hover:text-primary"
            >
              {item.nama}
            </Link>
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">{item.ringkasan}</p>
        </div>
      </div>
      <footer className="flex items-center justify-between border-t border-outline-variant px-gutter-lg py-gutter-md">
        <span className="font-label text-label-md text-on-surface-variant">Layanan &amp; Program</span>
        <Link
          to={`/layanan/${item.slug}`}
          className="group inline-flex items-center gap-gutter-xs font-label text-label-md text-primary"
        >
          Lihat detail
          <ArrowRight
            size={18}
            aria-hidden="true"
            className="transition-transform duration-hover ease-smooth group-hover:translate-x-1"
          />
        </Link>
      </footer>
    </article>
  )
}

export default function Layanan() {
  usePageMeta(
    'Layanan & Program',
    'Daftar layanan dan program unggulan SD Muhammadiyah PK Baturan.',
  )
  const { data, loading, error, reload } = useFetch('/api/layanan/')

  return (
    <>
      <section className="pola-geometris border-b border-outline-variant bg-primary-tint py-section-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-sm px-gutter-md md:px-page-margin">
          <AnimatedHeading
            as="h1"
            teks="Layanan & Program Sekolah"
            className="font-display text-display-lg-mobile text-on-surface md:text-display-lg"
          />
          <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
            Program pembinaan akademik, keislaman, dan literasi teknologi untuk siswa SD
            Muhammadiyah PK Baturan.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-gutter-md py-section-sm md:px-page-margin">
        {loading && <SkeletonGrid jenis="layanan" />}
        {error && <ErrorState error={error} onRetry={reload} />}
        {data && data.length === 0 && (
          <p className="font-body text-body-md text-on-surface-variant">
            Belum ada program yang dipublikasikan.
          </p>
        )}
        {data && data.length > 0 && (
          <div className="grid grid-cols-1 items-stretch gap-gutter-xl md:grid-cols-2">
            {data.map((item, i) => (
              <Reveal key={item.id} delay={(i % 2) * 100} className="h-full">
                <KartuLayanan item={item} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </>
  )
}