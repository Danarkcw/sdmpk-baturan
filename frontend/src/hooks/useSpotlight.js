import { useCallback, useRef } from 'react'

export function useSpotlight() {
  const ref = useRef(null)

  const onPointerMove = useCallback((e) => {
    if (e.pointerType !== 'mouse') return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }, [])

  return { ref, onPointerMove }
}