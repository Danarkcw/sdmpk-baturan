import { useFetch } from '../hooks/useFetch'
import { usePageMeta } from '../hooks/usePageMeta'
import { ErrorState, SkeletonHalaman } from '../components/StateBlock'
import Reveal from '../components/Reveal'
import AnimatedHeading from '../components/AnimatedHeading'
import { useSpotlight } from '../hooks/useSpotlight'
import { User } from 'lucide-react'

const JENIS_LABEL = {
  PRM: 'PRM',
  AUM_PENDIDIKAN: 'AUM Pendidikan Dasar',
  AUM_KESEHATAN: 'AUM Kesehatan',
  AUM_SOSIAL: 'AUM Sosial',
  AUM_EKONOMI: 'AUM Ekonomi',
  AUM_LAINNYA: 'AUM Lainnya',
}

function KartuPengurus({ orang }) {
  const { ref, onPointerMove } = useSpotlight()
  return (
    <article
      ref={ref}
      onPointerMove={onPointerMove}
      className="spotlight card-hover group flex h-full items-center gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg"
    >
      {orang.foto ? (
        <img src={orang.foto} alt="" className="h-14 w-14 shrink-0 rounded-full object-cover" />
      ) : (
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container transition-transform duration-hover ease-smooth group-hover:scale-110">
          <User size={24} aria-hidden="true" />
        </div>
      )}
      <div className="flex flex-col gap-gutter-xs">
        <h3 className="font-title text-title-md text-on-surface">{orang.nama}</h3>
        <p className="font-label text-label-md text-primary">{orang.jabatan}</p>
        {orang.periode && (
          <p className="font-body text-body-sm text-on-surface-variant">{orang.periode}</p>
        )}
      </div>
    </article>
  )
}

export default function Profil() {
  usePageMeta(
    'Profil',
    'Tentang, sejarah, visi, misi, dan pengurus SD Muhammadiyah PK Baturan.',
  )
  const { data: p, loading, error, reload } = useFetch('/api/profil/')
  const pengurus = useFetch('/api/pengurus/')

  if (loading) return <SkeletonHalaman />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const npsn = (p.angka_penting ?? []).find((a) => a.label === 'NPSN')?.nilai || 'Belum tersedia'

  return (
    <>
      <section className="pola-geometris border-b border-outline-variant bg-primary-tint py-section-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-sm px-gutter-md md:px-page-margin">
          <span className="badge badge-blue self-start">AUM Pendidikan · PCM Colomadu</span>
          <AnimatedHeading
            as="h1"
            teks="Profil Sekolah"
            className="font-display text-display-lg-mobile text-on-surface md:text-display-lg"
          />
          <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
            Mengenal SD Muhammadiyah Program Khusus (PK) Baturan, Kecamatan Colomadu,
            Kabupaten Karanganyar.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-md py-section-sm md:px-page-margin lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-7">
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
              Tentang Sekolah
            </h2>
            <p className="text-pretty font-body text-body-md text-on-surface-variant">
              {p.tentang}
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-lg">
            <h2 className="font-headline text-headline-md text-on-surface">Sejarah Singkat</h2>
            <p className="text-pretty font-body text-body-md text-on-surface-variant">
              {p.sejarah || 'Belum tersedia.'}
            </p>
          </div>
        </div>

        <aside className="flex flex-col gap-gutter-md lg:col-span-5">
          <div className="group overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
            {p.gambar_utama ? (
              <img
                src={p.gambar_utama}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-auto w-full object-contain transition-transform duration-image ease-smooth group-hover:scale-[1.04]"
              />
            ) : (
              <div className="flex aspect-video w-full items-center justify-center bg-primary-container font-title text-title-md text-on-primary-container">
                SD Muhammadiyah PK Baturan
              </div>
            )}
          </div>
          <article className="card-hover flex flex-col gap-gutter-sm rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg">
            <div className="flex items-center gap-gutter-sm">
              <img
                src="/logo-sekolah.jpg"
                alt="Logo SD Muhammadiyah PK Baturan"
                loading="lazy"
                decoding="async"
                className="h-16 w-16 shrink-0 rounded-md object-contain"
              />
              <div className="flex flex-col">
                <h3 className="font-title text-title-md text-on-surface">Identitas Lembaga</h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  SD Muhammadiyah PK Baturan
                </p>
              </div>
            </div>
            <dl className="flex flex-col gap-gutter-xs">
              <div className="flex justify-between gap-gutter-sm border-b border-outline-variant py-gutter-xs">
                <dt className="font-label text-label-md text-on-surface-variant">Jenis</dt>
                <dd className="font-body text-body-sm text-on-surface">
                  {JENIS_LABEL[p.jenis] ?? p.jenis}
                </dd>
              </div>
              <div className="flex justify-between gap-gutter-sm border-b border-outline-variant py-gutter-xs">
                <dt className="font-label text-label-md text-on-surface-variant">
                  Nama Terdaftar
                </dt>
                <dd className="text-right font-body text-body-sm text-on-surface">
                  {p.nama_terdaftar || 'Belum tersedia'}
                </dd>
              </div>
              <div className="flex justify-between gap-gutter-sm border-b border-outline-variant py-gutter-xs">
                <dt className="font-label text-label-md text-on-surface-variant">Akreditasi</dt>
                <dd className="font-body text-body-sm text-on-surface">
                  {p.akreditasi || 'Belum tersedia'}
                </dd>
              </div>
              <div className="flex justify-between gap-gutter-sm border-b border-outline-variant py-gutter-xs">
                <dt className="font-label text-label-md text-on-surface-variant">Induk</dt>
                <dd className="font-body text-body-sm text-on-surface">
                  {p.organisasi_induk || 'Belum tersedia'}
                </dd>
              </div>
              <div className="flex justify-between gap-gutter-sm py-gutter-xs">
                <dt className="font-label text-label-md text-on-surface-variant">NPSN</dt>
                <dd className="font-body text-body-sm text-on-surface">{npsn}</dd>
              </div>
            </dl>
          </article>
        </aside>
      </section>

      <section className="border-y border-outline-variant bg-surface-container-low py-section-sm">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-md md:px-page-margin md:grid-cols-12">
          <Reveal delay={0} className="md:col-span-5">
            <div className="card-hover flex h-full flex-col gap-gutter-sm rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-xl">
              <span className="font-label text-label-md uppercase text-primary">Visi</span>
              <p className="text-pretty font-title text-title-lg text-on-surface">{p.visi}</p>
            </div>
          </Reveal>

          <Reveal delay={100} className="md:col-span-7">
            <div className="card-hover flex h-full flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-xl">
              <span className="font-label text-label-md uppercase text-secondary">Misi</span>
              <ol className="flex list-decimal list-inside flex-col gap-gutter-sm font-body text-body-md text-on-surface-variant">
                {(p.misi_list ?? []).map((misi, i) => (
                  <li key={i}>{misi}</li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-gutter-md py-section-sm md:px-page-margin">
        <div className="mb-gutter-xl flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
            Pimpinan &amp; Pengurus
          </h2>
          <p className="max-w-prose font-body text-body-md text-on-surface-variant">
            Daftar pimpinan dan pengurus yang dipublikasikan melalui sumber resmi.
          </p>
        </div>

        {pengurus.loading && (
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="flex items-center gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg"
              >
                <div className="skeleton h-14 w-14 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-gutter-xs">
                  <div className="skeleton h-4 w-3/4" />
                  <div className="skeleton h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}
        {pengurus.error && <ErrorState error={pengurus.error} onRetry={pengurus.reload} />}
        {pengurus.data && pengurus.data.length === 0 && (
          <p className="font-body text-body-md text-on-surface-variant">
            Data pengurus belum tersedia.
          </p>
        )}
        {pengurus.data && pengurus.data.length > 0 && (
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {pengurus.data.map((orang, i) => (
              <Reveal key={orang.id} delay={i * 80} className="h-full">
                <KartuPengurus orang={orang} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </>
  )
}