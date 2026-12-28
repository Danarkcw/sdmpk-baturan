import { useCallback, useEffect, useState } from 'react'
import { apiGet } from '../lib/api'

export function useFetch(path, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [penandaUlang, setPenandaUlang] = useState(0)

  const reload = useCallback(() => setPenandaUlang((n) => n + 1), [])

  useEffect(() => {
    if (!path) {
      setLoading(false)
      return undefined
    }
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    apiGet(path)
      .then((hasil) => {
        if (!controller.signal.aborted) setData(hasil)
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, penandaUlang, ...deps])

  return { data, loading, error, reload }
}