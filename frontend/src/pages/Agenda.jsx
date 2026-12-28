import { useFetch } from '../hooks/useFetch'
import { usePageMeta } from '../hooks/usePageMeta'
import { ErrorState, SkeletonGrid } from '../components/StateBlock'
import { formatTanggal } from '../lib/format'
import Reveal from '../components/Reveal'
import AnimatedHeading from '../components/AnimatedHeading'
import { useSpotlight } from '../hooks/useSpotlight'
import { MapPin } from 'lucide-react'

function KartuAgenda({ item, selesai }) {
  const { ref, onPointerMove } = useSpotlight()
  return (
    <article
      ref={ref}
      onPointerMove={onPointerMove}
      className="spotlight card-hover flex h-full flex-col justify-between gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg"
    >
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className={`badge ${selesai ? 'badge-blue' : 'badge-green'}`}>
            {selesai ? 'Selesai' : 'Akan Datang'}
          </span>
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

function BlokAgenda({ state, judul, badge, selesai, kolom }) {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex items-center gap-gutter-sm">
        <AnimatedHeading
          teks={judul}
          className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg"
        />
        {badge}
      </div>
      {state.loading && <SkeletonGrid />}
      {state.error && <ErrorState error={state.error} onRetry={state.reload} />}
      {state.data && state.data.length === 0 && (
        <p className="font-body text-body-md text-on-surface-variant">
          {selesai ? 'Belum ada agenda yang tercatat.' : 'Belum ada agenda terjadwal.'}
        </p>
      )}
      {state.data && state.data.length > 0 && (
        <div className={`grid grid-cols-1 items-stretch gap-gutter-lg ${kolom}`}>
          {state.data.map((item, i) => (
            <Reveal key={item.id} delay={(i % 3) * 80} className="h-full">
              <KartuAgenda item={item} selesai={selesai} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Agenda() {
  usePageMeta('Agenda', 'Agenda kegiatan akan datang dan sudah terlaksana.')
  const akanDatang = useFetch('/api/agenda/?waktu=akan-datang')
  const selesai = useFetch('/api/agenda/?waktu=selesai')

  const jumlahAkanDatang = akanDatang.data?.length ?? 0

  return (
    <>
      <section className="pola-geometris border-b border-outline-variant bg-primary-tint py-section-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-sm px-gutter-md md:px-page-margin">
          <AnimatedHeading
            as="h1"
            teks="Agenda Kegiatan"
            className="font-display text-display-lg-mobile text-on-surface md:text-display-lg"
          />
          <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
            Jadwal kegiatan sekolah yang akan datang dan catatan kegiatan yang telah
            terlaksana.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-gutter-md py-section-sm md:px-page-margin">
        <BlokAgenda
          state={akanDatang}
          judul="Akan Datang"
          selesai={false}
          kolom="md:grid-cols-3"
          badge={
            jumlahAkanDatang > 0 ? (
              <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-primary px-gutter-sm font-label text-label-sm text-on-primary">
                {jumlahAkanDatang}
              </span>
            ) : null
          }
        />
      </section>

      <section className="border-t border-outline-variant bg-surface-container-low py-section-sm">
        <div className="mx-auto max-w-7xl px-gutter-md md:px-page-margin">
          <BlokAgenda
            state={selesai}
            judul="Sudah Terlaksana"
            selesai
            kolom="md:grid-cols-2"
            badge={<span className="badge badge-blue">Arsip</span>}
          />
        </div>
      </section>
    </>
  )
}