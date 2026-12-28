import { useEffect, useRef, useState } from 'react'

export function useScrollDirection({ ambang = 120, jarak = 6 } = {}) {
  const [sembunyi, setSembunyi] = useState(false)
  const posisi = useRef(0)
  const ambangRef = useRef(ambang)
  const jarakRef = useRef(jarak)

  useEffect(() => {
    ambangRef.current = ambang
    jarakRef.current = jarak
  }, [ambang, jarak])

  useEffect(() => {
    let terjadwal = false
    const onScroll = () => {
      if (terjadwal) return
      terjadwal = true
      requestAnimationFrame(() => {
        terjadwal = false
        const y = window.scrollY
        const turun = y > posisi.current + jarakRef.current
        const naik = y < posisi.current - jarakRef.current
        posisi.current = y
        setSembunyi((sebelum) => {
          if (turun && y > ambangRef.current) return true
          if (naik) return false
          return sebelum
        })
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return sembunyi
}