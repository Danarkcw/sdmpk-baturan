import { useEffect, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'

export default function Lightbox({ item, tutup, layoutId }) {
  const kurangi = useReducedMotion()
  const tombolRef = useRef(null)
  const tutupRef = useRef(tutup)

  useEffect(() => {
    tutupRef.current = tutup
  }, [tutup])

  useEffect(() => {
    if (!item) return
    const onKey = (e) => {
      if (e.key === 'Escape') tutupRef.current?.()
    }
    document.addEventListener('keydown', onKey)
    const sebelumnya = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const fokusSebelumnya = document.activeElement
    tombolRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = sebelumnya
      fokusSebelumnya?.focus?.()
    }
  }, [item?.url])

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-gutter-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={tutup}
          role="dialog"
          aria-modal="true"
          aria-label={item.alt || 'Pratinjau gambar'}
        >
          <motion.div
            layoutId={kurangi ? undefined : layoutId}
            className="relative max-h-[86vh] max-w-5xl overflow-hidden rounded-xl bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={item.url}
              alt={item.alt || ''}
              className="max-h-[86vh] w-auto object-contain"
            />
            <button
              ref={tombolRef}
              type="button"
              onClick={tutup}
              className="absolute top-gutter-sm right-gutter-sm inline-flex h-10 w-10 items-center justify-center rounded-full border border-surface-container-lowest bg-black/60 text-surface-container-lowest transition-colors hover:bg-black/85"
              aria-label="Tutup pratinjau"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}