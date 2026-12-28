import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

const GAYA = {
  sukses: {
    Ikon: CheckCircle,
    kelas: 'border-primary bg-primary-tint text-on-primary-container',
  },
  galat: {
    Ikon: AlertCircle,
    kelas: 'border-error bg-error-container text-on-error-container',
  },
  info: {
    Ikon: Info,
    kelas: 'border-outline-variant bg-surface-container-lowest text-on-surface',
  },
}

export function ToastProvider({ children }) {
  const [daftar, setDaftar] = useState([])

  const hapus = useCallback((id) => {
    setDaftar((d) => d.filter((t) => t.id !== id))
  }, [])

  const tambah = useCallback(
    (pesan, tipe = 'info', durasi = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
      setDaftar((d) => [...d, { id, pesan, tipe }])
      window.setTimeout(() => hapus(id), durasi)
    },
    [hapus],
  )

  const toast = useMemo(
    () => ({
      sukses: (p) => tambah(p, 'sukses'),
      galat: (p) => tambah(p, 'galat'),
      info: (p) => tambah(p, 'info'),
    }),
    [tambah],
  )

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-gutter-sm p-gutter-md"
        aria-live="polite"
        aria-atomic="false"
      >
        <AnimatePresence>
          {daftar.map((t) => {
            const gaya = GAYA[t.tipe] ?? GAYA.info
            const Ikon = gaya.Ikon
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.95 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className={`pointer-events-auto flex w-full max-w-md items-center gap-gutter-sm rounded-lg border p-gutter-md shadow-lift-lg ${gaya.kelas}`}
                role="status"
              >
                <Ikon size={20} aria-hidden="true" className="shrink-0" />
                <p className="font-body text-body-md">{t.pesan}</p>
                <button
                  type="button"
                  onClick={() => hapus(t.id)}
                  className="ml-auto shrink-0 opacity-60 transition-opacity hover:opacity-100"
                  aria-label="Tutup notifikasi"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}