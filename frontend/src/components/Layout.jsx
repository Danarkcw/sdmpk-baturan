import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useFetch } from '../hooks/useFetch'
import { useScrollDirection } from '../hooks/useScrollDirection'
import { BackToTop, ScrollProgress } from './ScrollTools'

const menu = [
  { ke: '/', label: 'Beranda' },
  { ke: '/profil', label: 'Profil' },
  { ke: '/layanan', label: 'Layanan' },
  { ke: '/berita', label: 'Berita' },
  { ke: '/agenda', label: 'Agenda' },
  { ke: '/kontak', label: 'Kontak' },
]

function Header() {
  const [terbuka, setTerbuka] = useState(false)
  const [menyusut, setMenyusut] = useState(false)
  const sembunyi = useScrollDirection()
  const kurangi = useReducedMotion()
  const tutup = () => setTerbuka(false)

  useEffect(() => {
    const onScroll = () => setMenyusut(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-30 border-b border-outline-variant bg-surface-container-lowest/95 backdrop-blur-sm transition-all duration-hover ${
        menyusut ? 'shadow-lift-sm' : ''
      } ${sembunyi && !terbuka ? '-translate-y-full' : 'translate-y-0'}`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-gutter-md px-gutter-md md:px-page-margin">
        <Link to="/" className="flex shrink-0 items-center gap-gutter-sm" onClick={tutup}>
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-primary-tint"
            aria-hidden="true"
          >
            <img
              src="/logo-muhammadiyah.svg"
              alt=""
              className="h-6 w-6 object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-title text-label-lg leading-none text-on-surface">
              SD Muh PK Baturan
            </span>
            <span className="font-label text-label-sm text-on-surface-variant">
              Colomadu · Karanganyar
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-gutter-lg md:flex"
        >
          {menu.map((item) => (
            <NavLink
              key={item.ke}
              to={item.ke}
              end={item.ke === '/'}
              className={({ isActive }) =>
                `relative py-gutter-xs font-label text-label-lg transition-colors duration-state-change ${
                  isActive
                    ? 'text-primary'
                    : 'link-underline text-on-surface-variant hover:text-primary'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId={kurangi ? undefined : 'nav-indikator'}
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-primary"
                      transition={{ type: 'spring', stiffness: 350, damping: 32 }}
                    />
                  )}
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded border border-outline-variant bg-surface-container-lowest text-on-surface transition-colors duration-state-change hover:bg-surface-container-low md:hidden"
            aria-label={terbuka ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={terbuka}
            aria-controls="menu-seluler"
            onClick={() => setTerbuka((v) => !v)}
          >
            {terbuka ? (
              <X size={18} aria-hidden="true" />
            ) : (
              <Menu size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <nav
        id="menu-seluler"
        aria-label="Menu seluler"
        hidden={!terbuka}
        className="border-t border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-md md:hidden"
      >
        <div className="flex flex-col gap-gutter-sm">
          {menu.map((item) => (
            <NavLink
              key={item.ke}
              to={item.ke}
              end={item.ke === '/'}
              onClick={tutup}
              className={({ isActive }) =>
                isActive
                  ? 'py-gutter-xs font-label text-label-lg text-primary'
                  : 'py-gutter-xs font-label text-label-lg text-on-surface-variant'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  )
}

function Footer() {
  const { data: profil } = useFetch('/api/profil/')
  const { data: tautan } = useFetch('/api/tautan/')

  return (
    <footer className="bg-primary text-on-primary">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md py-section-sm md:px-page-margin">
        <div className="grid grid-cols-1 gap-gutter-xl md:grid-cols-12">
          <div className="flex flex-col gap-gutter-sm md:col-span-5">
            <h2 className="font-title text-title-lg text-on-primary">
              {profil?.nama ?? 'SD Muhammadiyah PK Baturan'}
            </h2>
            {profil?.alamat && (
              <p className="font-body text-body-sm text-primary-container">{profil.alamat}</p>
            )}
            <p className="font-body text-body-sm text-primary-container">
              {profil?.jam_buka
                ? `Jam buka sekolah: ${profil.jam_buka} (menurut Google; layanan TU belum terkonfirmasi)`
                : 'Jam buka sekolah: Belum tersedia'}
            </p>
            {profil?.telepon && (
              <p className="font-body text-body-sm text-primary-container">
                Telepon: {profil.telepon}
              </p>
            )}
            {profil?.telepon_humas && (
              <p className="font-body text-body-sm text-primary-container">
                Humas: {profil.telepon_humas}
              </p>
            )}
            {profil?.email && (
              <p className="font-body text-body-sm text-primary-container">
                Email: {profil.email}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-gutter-sm md:col-span-3">
            <h3 className="font-title text-label-lg text-on-primary">Navigasi</h3>
            <ul className="flex flex-col gap-gutter-xs">
              <li>
                <Link
                  to="/profil"
                  className="inline-block font-body text-body-sm text-primary-container transition-all duration-hover hover:translate-x-1 hover:text-on-primary"
                >
                  Profil Sekolah
                </Link>
              </li>
              <li>
                <Link
                  to="/layanan"
                  className="inline-block font-body text-body-sm text-primary-container transition-all duration-hover hover:translate-x-1 hover:text-on-primary"
                >
                  Layanan &amp; Program
                </Link>
              </li>
              <li>
                <Link
                  to="/berita"
                  className="inline-block font-body text-body-sm text-primary-container transition-all duration-hover hover:translate-x-1 hover:text-on-primary"
                >
                  Berita
                </Link>
              </li>
              <li>
                <Link
                  to="/agenda"
                  className="inline-block font-body text-body-sm text-primary-container transition-all duration-hover hover:translate-x-1 hover:text-on-primary"
                >
                  Agenda
                </Link>
              </li>
              <li>
                <Link
                  to="/kontak"
                  className="inline-block font-body text-body-sm text-primary-container transition-all duration-hover hover:translate-x-1 hover:text-on-primary"
                >
                  Kontak
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-gutter-sm md:col-span-4">
            <h3 className="font-title text-label-lg text-on-primary">Tautan Terkait</h3>
            <ul className="flex flex-col gap-gutter-xs">
              {(tautan ?? []).map((item) => (
                <li key={item.id}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-block font-body text-body-sm text-primary-container transition-all duration-hover hover:translate-x-1 hover:text-on-primary"
                  >
                    {item.nama}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-xs border-t border-primary-hover pt-gutter-lg">
          <p className="font-body text-body-sm text-primary-container">
            Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework,
            bukan website resmi SD Muhammadiyah PK Baturan.
          </p>
          <p className="font-label text-label-sm text-primary-container">
            Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia
            Commons, lisensi CC BY-SA 4.0.
          </p>
          <p className="font-label text-label-sm text-primary-container">
            Foto kegiatan berasal dari berkas tim dan sumber yang dicantumkan pada
            berita; ilustrasi netral dibuat sendiri oleh tim untuk gambar tanpa foto.
          </p>
          <p className="font-label text-label-sm text-primary-container">
            © {new Date().getFullYear()} Tim Tugas 2 TIF1336 · SD Muhammadiyah PK Baturan
          </p>
        </div>
      </div>
    </footer>
  )
}

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollProgress />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <BackToTop />
    </div>
  )
}
