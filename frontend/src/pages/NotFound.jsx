import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { usePageMeta } from '../hooks/usePageMeta'

export default function NotFound() {
  usePageMeta('Halaman Tidak Ditemukan', 'Halaman yang Anda cari tidak ditemukan.')
  return (
    <div className="pola-geometris flex min-h-[60vh] flex-1 items-center justify-center px-gutter-md py-section-lg">
      <section className="flex w-full max-w-xl animate-fade-up flex-col items-center gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-xl text-center">
        <div className="flex h-16 w-16 animate-float items-center justify-center rounded-full border border-outline-variant bg-primary-tint text-primary">
          <Compass size={32} aria-hidden="true" />
        </div>
        <span className="badge badge-blue" role="status">
          Kesalahan 404
        </span>
        <h1 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-pretty font-body text-body-md text-on-surface-variant">
          Tautan yang Anda buka mungkin telah dipindahkan, belum tersedia, atau alamat URL
          tidak sesuai.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-sm">
          <Link to="/" className="btn btn-primary px-gutter-lg py-gutter-sm text-label-lg">
            Kembali ke beranda
          </Link>
          <Link to="/berita" className="btn btn-outline px-gutter-lg py-gutter-sm text-label-lg">
            Lihat berita
          </Link>
        </div>
      </section>
    </div>
  )
}