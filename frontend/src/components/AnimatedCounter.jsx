import { useEffect, useMemo, useRef, useState } from 'react'

const DURASI_DEFAULT = 1400
const KURANGI_GERAK =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
const ADA_PENGAMAT = typeof IntersectionObserver !== 'undefined'

function pisahkanNilai(value) {
  const teks = (value ?? '').trim()
  const cocok = teks.match(/(\d[\d.,]*)/)
  if (!cocok) return null
  const angka = cocok[1]
  const mulai = cocok.index
  const digit = angka.replace(/\D/g, '')
  if (!digit) return null
  const target = parseInt(digit, 10)
  if (!Number.isFinite(target)) return null
  let pemisah = ''
  if (/^\d{1,3}(\.\d{3})+$/.test(angka)) pemisah = '.'
  else if (/^\d{1,3}(,\d{3})+$/.test(angka)) pemisah = ','
  else if (/\d[.,]\d/.test(angka)) return null
  return {
    target,
    awalan: teks.slice(0, mulai),
    akhiran: teks.slice(mulai + angka.length),
    pemisah,
  }
}

function formatAngka(n, pemisah) {
  if (!pemisah) return String(n)
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, pemisah)
}

export default function AnimatedCounter({ value, duration = DURASI_DEFAULT, delay = 0 }) {
  const info = useMemo(() => pisahkanNilai(value), [value])
  const simpul = useRef(null)
  const selesai = useRef(false)
  const [aktif, setAktif] = useState(false)
  const [progres, setProgres] = useState(() =>
    KURANGI_GERAK || !ADA_PENGAMAT ? 1 : 0,
  )

  useEffect(() => {
    if (!info || selesai.current) return
    if (KURANGI_GERAK || !ADA_PENGAMAT) {
      selesai.current = true
      return
    }
    const el = simpul.current
    if (!el) return
    const pengamat = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !selesai.current) {
          selesai.current = true
          pengamat.disconnect()
          window.setTimeout(() => setAktif(true), delay)
        }
      },
      { threshold: 0.4 },
    )
    pengamat.observe(el)
    return () => pengamat.disconnect()
  }, [info, delay])

  useEffect(() => {
    if (!aktif || !info) return
    let frame
    const awal = performance.now()
    const tick = (sekarang) => {
      const p = Math.min(1, (sekarang - awal) / duration)
      setProgres(1 - Math.pow(1 - p, 3))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [aktif, info, duration])

  if (!info) return <>{value || 'Belum tersedia'}</>

  const angka = Math.round(info.target * progres)
  const tampil = info.awalan + formatAngka(angka, info.pemisah) + info.akhiran

  return (
    <span ref={simpul}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="tabular-nums">
        {tampil}
      </span>
    </span>
  )
}