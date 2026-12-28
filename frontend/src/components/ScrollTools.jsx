import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { ArrowUp } from 'lucide-react'

const KELILING = 2 * Math.PI * 20

export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const kurangi = useReducedMotion()
  const spring = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-40 h-0.5 origin-left bg-primary"
      style={{ scaleX: kurangi ? scrollYProgress : spring }}
    />
  )
}

export function BackToTop() {
  const { scrollYProgress } = useScroll()
  const kurangi = useReducedMotion()
  const [tampil, setTampil] = useState(false)

  useEffect(() => {
    const onScroll = () => setTampil(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const offset = useTransform(scrollYProgress, (v) => KELILING * (1 - v))

  const naik = () => window.scrollTo({ top: 0, behavior: kurangi ? 'auto' : 'smooth' })

  return (
    <AnimatePresence>
      {tampil && (
        <motion.button
          type="button"
          onClick={naik}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed right-gutter-lg bottom-gutter-lg z-40 flex h-12 w-12 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-primary shadow-lift-sm transition-shadow duration-hover hover:shadow-lift"
          aria-label="Kembali ke atas"
        >
          <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" className="absolute inset-0 -rotate-90">
            <circle cx="24" cy="24" r="20" fill="none" stroke="#DCE5DB" strokeWidth="2" />
            <motion.circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="#0F5132"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={KELILING}
              style={{ strokeDashoffset: kurangi ? undefined : offset }}
            />
          </svg>
          <ArrowUp size={20} aria-hidden="true" className="relative" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}