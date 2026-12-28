export function Loading({ label = 'Memuat data…' }) {
  return (
    <div className="flex flex-col items-center gap-gutter-sm py-gutter-xl text-on-surface-variant" role="status">
      <span className="spinner" aria-hidden="true" />
      <p className="font-body text-body-sm">{label}</p>
    </div>
  )
}

export function ErrorState({ error, onRetry, label }) {
  let pesan = label ?? 'Data gagal dimuat. Silakan coba lagi.'
  if (error?.status === 404) pesan = 'Data tidak ditemukan.'
  else if (error?.status >= 500) pesan = 'Server sedang bermasalah. Coba beberapa saat lagi.'
  else if (error?.message?.includes('fetch')) {
    pesan = 'API tidak dapat dihubungi. Periksa koneksi atau server API.'
  }
  return (
    <div className="flex flex-col items-center gap-gutter-sm py-gutter-xl text-center" role="alert">
      <p className="font-body text-body-md text-error">{pesan}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          Coba lagi
        </button>
      )}
    </div>
  )
}

export function Skeleton({ className = '' }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />
}

export function SkeletonTeks({ baris = 3, className = '' }) {
  return (
    <div className={`flex flex-col gap-gutter-xs ${className}`} aria-hidden="true">
      {Array.from({ length: baris }).map((_, i) => (
        <div
          key={i}
          className={`skeleton h-3 ${i === baris - 1 ? 'w-2/3' : 'w-full'}`}
        />
      ))}
    </div>
  )
}

export function SkeletonKartuBerita() {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest"
      aria-hidden="true"
    >
      <div className="skeleton aspect-video w-full rounded-none" />
      <div className="flex flex-col gap-gutter-sm p-gutter-lg">
        <div className="skeleton h-3 w-1/3" />
        <div className="skeleton h-5 w-5/6" />
        <SkeletonTeks baris={2} />
      </div>
    </div>
  )
}

export function SkeletonKartuLayanan() {
  return (
    <div
      className="flex h-full flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg"
      aria-hidden="true"
    >
      <div className="skeleton h-12 w-12 rounded-md" />
      <div className="skeleton h-5 w-3/4" />
      <SkeletonTeks baris={2} />
    </div>
  )
}

export function SkeletonStat() {
  return (
    <div
      className="flex h-full flex-col gap-gutter-xs rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg"
      aria-hidden="true"
    >
      <div className="skeleton h-3 w-1/3" />
      <div className="skeleton h-7 w-2/3" />
      <div className="skeleton h-3 w-1/2" />
    </div>
  )
}

export function SkeletonGrid({ jumlah = 3, jenis = 'berita' }) {
  const Kartu = jenis === 'layanan' ? SkeletonKartuLayanan : SkeletonKartuBerita
  return (
    <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
      {Array.from({ length: jumlah }).map((_, i) => (
        <Kartu key={i} />
      ))}
    </div>
  )
}

export function SkeletonHalaman() {
  return (
    <div className="mx-auto max-w-7xl px-gutter-md py-section-sm md:px-page-margin">
      <div className="mb-gutter-xl flex flex-col gap-gutter-sm">
        <div className="skeleton h-8 w-2/3 max-w-md" />
        <div className="skeleton h-4 w-1/2 max-w-sm" />
      </div>
      <SkeletonGrid />
    </div>
  )
}