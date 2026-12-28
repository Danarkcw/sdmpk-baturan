import { Suspense, lazy } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import Layout from './components/Layout'
import { SkeletonHalaman } from './components/StateBlock'

const Beranda = lazy(() => import('./pages/Beranda'))
const Profil = lazy(() => import('./pages/Profil'))
const Layanan = lazy(() => import('./pages/Layanan'))
const LayananDetail = lazy(() => import('./pages/LayananDetail'))
const Berita = lazy(() => import('./pages/Berita'))
const BeritaDetail = lazy(() => import('./pages/BeritaDetail'))
const Agenda = lazy(() => import('./pages/Agenda'))
const Kontak = lazy(() => import('./pages/Kontak'))
const Masuk = lazy(() => import('./pages/Masuk'))
const Kelola = lazy(() => import('./pages/Kelola'))
const NotFound = lazy(() => import('./pages/NotFound'))

function Halaman({ children }) {
  const kurangi = useReducedMotion()
  return (
    <motion.div
      initial={kurangi ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={kurangi ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function HalamanRoute({ children }) {
  return (
    <Halaman>
      <Suspense fallback={<SkeletonHalaman />}>{children}</Suspense>
    </Halaman>
  )
}

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence
      mode="wait"
      initial={false}
      onExitComplete={() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' })}
    >
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <HalamanRoute>
              <Beranda />
            </HalamanRoute>
          }
        />
        <Route
          path="/profil"
          element={
            <HalamanRoute>
              <Profil />
            </HalamanRoute>
          }
        />
        <Route
          path="/layanan"
          element={
            <HalamanRoute>
              <Layanan />
            </HalamanRoute>
          }
        />
        <Route
          path="/layanan/:slug"
          element={
            <HalamanRoute>
              <LayananDetail />
            </HalamanRoute>
          }
        />
        <Route
          path="/berita"
          element={
            <HalamanRoute>
              <Berita />
            </HalamanRoute>
          }
        />
        <Route
          path="/berita/:slug"
          element={
            <HalamanRoute>
              <BeritaDetail />
            </HalamanRoute>
          }
        />
        <Route
          path="/agenda"
          element={
            <HalamanRoute>
              <Agenda />
            </HalamanRoute>
          }
        />
        <Route
          path="/kontak"
          element={
            <HalamanRoute>
              <Kontak />
            </HalamanRoute>
          }
        />
        <Route
          path="/masuk"
          element={
            <HalamanRoute>
              <Masuk />
            </HalamanRoute>
          }
        />
        <Route
          path="/kelola"
          element={
            <HalamanRoute>
              <Kelola />
            </HalamanRoute>
          }
        />
        <Route
          path="*"
          element={
            <HalamanRoute>
              <NotFound />
            </HalamanRoute>
          }
        />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <Layout>
      <AnimatedRoutes />
    </Layout>
  )
}