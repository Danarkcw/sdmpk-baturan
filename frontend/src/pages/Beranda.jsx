import { Link } from 'react-router-dom'
import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useFetch } from '../hooks/useFetch'
import { usePageMeta } from '../hooks/usePageMeta'
import { formatTanggal } from '../lib/format'
import { ErrorState, SkeletonGrid, SkeletonHalaman } from '../components/StateBlock'
import Reveal from '../components/Reveal'
import AnimatedCounter from '../components/AnimatedCounter'
import AnimatedHeading from '../components/AnimatedHeading'
import { useSpotlight } from '../hooks/useSpotlight'
import { ArrowRight, BookOpen, Code2, Globe, MapPin } from 'lucide-react'

const IKON_LAYANAN = [
  { Ikon: BookOpen, kotak: 'bg-primary-container text-on-primary-container' },
  { Ikon: Code2, kotak: 'bg-secondary-container text-on-secondary-container' },
  { Ikon: Globe, kotak: 'bg-tertiary-container text-on-tertiary-container' },
]

const SUMBER_ANGKA = ['Sumber: Dapodik Kemendikdasmen', 'Sumber: Dapodik', 'Sumber: arsip sekolah']

function Sampul({ src, label, zoom, utuh }) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        className={`${utuh ? 'h-auto w-full object-contain' : 'aspect-video w-full object-cover'} ${
          zoom ? 'transition-transform duration-image ease-smooth group-hover:scale-[1.08]' : ''
        }`}
      />
    )
  }
  return (
    <div className="flex aspect-video w-full items-center justify-center bg-primary-container font-title text-title-md text-on-primary-container">
      {label}
    </div>
  )
}

function KartuLayanan({ layanan, indeks }) {
  const { Ikon, kotak } = IKON_LAYANAN[indeks % IKON_LAYANAN.length]
  const { ref, onPointerMove } = useSpotlight()
  return (
    <article
      ref={ref}
      onPointerMove={onPointerMove}
      className="spotlight card-hover group flex h-full flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg"
    >
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-md transition-transform duration-hover ease-smooth group-hover:scale-110 ${kotak}`}
      >
        <Ikon size={24} aria-hidden="true" />
      </div>
      <h3 className="font-title text-title-lg text-on-surface">
        <Link to={`/layanan/${layanan.slug}`} className="transition-colors duration-state-change hover:text-primary">
          {layanan.nama}
        </Link>
      </h3>
      <p className="font-body text-body-md text-on-surface-variant">{layanan.ringkasan}</p>
    </article>
  )
}

function KartuBerita({ berita }) {
  const { ref, onPointerMove } = useSpotlight()
  return (
    <article
      ref={ref}
      onPointerMove={onPointerMove}
      className="spotlight card-hover group flex h-full flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest"
    >
      <Sampul src={berita.gambar_sampul} label="Berita" zoom />
      <div className="flex flex-1 flex-col gap-gutter-sm p-gutter-lg">
        <p className="font-label text-label-sm text-primary">
          {formatTanggal(berita.tanggal_terbit)}
        </p>
        <h3 className="font-title text-title-lg text-on-surface">
          <Link
            to={`/berita/${berita.slug}`}
            className="transition-colors duration-state-change hover:text-primary"
          >
            {berita.judul}
          </Link>
        </h3>
        <p className="font-body text-body-md text-on-surface-variant">{berita.ringkasan}</p>
      </div>
    </article>
  )
}

function KartuAgenda({ item }) {
  const { ref, onPointerMove } = useSpotlight()
  return (
    <article
      ref={ref}
      onPointerMove={onPointerMove}
      className="spotlight card-hover flex h-full flex-col justify-between gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg"
    >
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="badge badge-green">Akan Datang</span>
          <span className="font-label text-label-sm tabular-nums text-on-surface-variant">
            {formatTanggal(item.waktu_mulai)}
          </span>
        </div>
        <h3 className="font-title text-title-lg text-on-surface">{item.nama_kegiatan}</h3>
        {item.keterangan && (
          <p className="font-body text-body-sm text-on-surface-variant">{item.keterangan}</p>
        )}
      </div>
      {item.tempat && (
        <footer className="flex items-center gap-gutter-xs border-t border-outline-variant pt-gutter-sm text-on-surface-variant">
          <MapPin size={18} aria-hidden="true" className="shrink-0" />
          <span className="font-label text-label-md">{item.tempat}</span>
        </footer>
      )}
    </article>
  )
}

function HeadingSection({ judul, deskripsi, ke, labelTautan }) {
  return (
    <Reveal className="mb-gutter-xl">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <AnimatedHeading
            teks={judul}
            className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg"
          />
          {deskripsi && (
            <p className="max-w-prose font-body text-body-md text-on-surface-variant">
              {deskripsi}
            </p>
          )}
        </div>
        <Link
          to={ke}
          className="group inline-flex items-center gap-gutter-xs font-label text-label-lg text-primary"
        >
          <span className="link-underline">{labelTautan}</span>
          <ArrowRight
            size={18}
            aria-hidden="true"
            className="transition-transform duration-hover ease-smooth group-hover:translate-x-1"
          />
        </Link>
      </div>
    </Reveal>
  )
}

export default function Beranda() {
  usePageMeta(
    'Beranda',
    'Profil, program, berita, dan agenda SD Muhammadiyah PK Baturan, Colomadu, Karanganyar.',
  )
  const profil = useFetch('/api/profil/')
  const layanan = useFetch('/api/layanan/')
  const berita = useFetch('/api/berita/')
  const agenda = useFetch('/api/agenda/?waktu=akan-datang')
  const refHero = useRef(null)
  const kurangi = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: refHero,
    offset: ['start start', 'end start'],
  })
  const yGambar = useTransform(scrollYProgress, [0, 1], [0, 60])

  if (profil.loading) return <SkeletonHalaman />
  if (profil.error) return <ErrorState error={profil.error} onRetry={profil.reload} />

  const p = profil.data

  return (
    <>
      <section ref={refHero} className="pola-geometris border-b border-outline-variant bg-primary-tint">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-md py-section-sm md:px-page-margin md:py-section-lg lg:grid-cols-12">
          <div className="flex animate-fade-up flex-col items-start gap-gutter-lg lg:col-span-6">
            <span className="badge badge-blue">AUM Pendidikan · PCM Colomadu</span>
            <AnimatedHeading
              as="h1"
              teks={p.nama}
              className="font-display text-balance text-display-lg-mobile text-on-surface md:text-display-lg"
            />
            <p className="max-w-prose text-pretty font-body text-body-lg text-on-surface-variant">
              {p.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <Link
                to="/layanan"
                className="btn btn-primary px-gutter-lg py-gutter-md text-label-lg"
              >
                Jelajahi program
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/kontak" className="btn btn-outline px-gutter-lg py-gutter-md text-label-lg">
                Kirim pesan
              </Link>
            </div>
          </div>

          <motion.div className="lg:col-span-6" style={{ y: kurangi ? 0 : yGambar }}>
            <motion.div
              className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest"
              initial={kurangi ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              <Sampul src={p.gambar_utama} label="SD Muhammadiyah PK Baturan" utuh />
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section
        aria-labelledby="heading-ringkasan"
        className="mx-auto max-w-7xl px-gutter-md py-section-sm md:px-page-margin"
      >
        <h2 id="heading-ringkasan" className="sr-only">
          Informasi Ringkas Sekolah
        </h2>
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
          {(p.angka_penting ?? []).map((angka, i) => (
            <Reveal key={`${angka.label}-${i}`} delay={i * 80} className="h-full">
              <article className="card-hover flex h-full flex-col gap-gutter-xs rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg">
                <span
                  className={`font-label text-label-md ${
                    i === 0 ? 'text-primary' : i === 1 ? 'text-secondary' : 'text-tertiary'
                  }`}
                >
                  {angka.label}
                </span>
                <p className="font-title text-title-lg text-on-surface">
                  <AnimatedCounter value={angka.nilai || 'Belum tersedia'} delay={i * 120} />
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {SUMBER_ANGKA[i] ?? 'Sumber terverifikasi'}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="heading-layanan"
        className="mx-auto max-w-7xl px-gutter-md py-section-sm md:px-page-margin"
      >
        <HeadingSection
          judul="Program & Layanan"
          deskripsi="Kegiatan pembelajaran dan pembinaan karakter yang memadukan nilai keislaman dengan keterampilan abad ke-21."
          ke="/layanan"
          labelTautan="Lihat semua layanan"
        />
        {layanan.loading && <SkeletonGrid jenis="layanan" />}
        {layanan.error && <ErrorState error={layanan.error} onRetry={layanan.reload} />}
        {layanan.data && (
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
            {layanan.data.slice(0, 3).map((item, i) => (
              <Reveal key={item.id} delay={i * 80} className="h-full">
                <KartuLayanan layanan={item} indeks={i} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section
        aria-labelledby="heading-berita"
        className="border-y border-outline-variant bg-surface-container-low py-section-sm"
      >
        <div className="mx-auto max-w-7xl px-gutter-md md:px-page-margin">
          <HeadingSection
            judul="Berita Terbaru"
            deskripsi="Kabar kegiatan siswa dan kolaborasi pendidikan SD Muhammadiyah PK Baturan."
            ke="/berita"
            labelTautan="Lihat semua berita"
          />
          {berita.loading && <SkeletonGrid />}
          {berita.error && <ErrorState error={berita.error} onRetry={berita.reload} />}
          {berita.data && (
            <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
              {berita.data.results.slice(0, 3).map((item, i) => (
                <Reveal key={item.id} delay={i * 80} className="h-full">
                  <KartuBerita berita={item} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="heading-agenda"
        className="mx-auto max-w-7xl px-gutter-md py-section-sm md:px-page-margin"
      >
        <HeadingSection
          judul="Agenda Kegiatan"
          deskripsi="Jadwal kegiatan sekolah yang akan datang untuk siswa dan wali murid."
          ke="/agenda"
          labelTautan="Lihat semua agenda"
        />
        {agenda.loading && <SkeletonGrid />}
        {agenda.error && <ErrorState error={agenda.error} onRetry={agenda.reload} />}
        {agenda.data && agenda.data.length === 0 && (
          <p className="font-body text-body-md text-on-surface-variant">
            Belum ada agenda terjadwal.
          </p>
        )}
        {agenda.data && agenda.data.length > 0 && (
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
            {agenda.data.slice(0, 3).map((item, i) => (
              <Reveal key={item.id} delay={i * 80} className="h-full">
                <KartuAgenda item={item} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-gutter-md py-section-sm md:px-page-margin">
        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-gutter-lg rounded-lg bg-primary p-gutter-xl text-on-primary md:p-gutter-xl">
            <div>
              <h2 className="font-headline text-headline-md text-on-primary">
                Punya pertanyaan tentang pendaftaran?
              </h2>
              <p className="mt-gutter-xs font-body text-body-md text-primary-container">
                Kirim pesan melalui formulir kontak. Pesan Anda akan dibaca oleh pengurus sekolah.
              </p>
            </div>
            <Link to="/kontak" className="btn btn-light px-gutter-lg py-gutter-md text-label-lg">
              Kirim Pesan
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  )
}