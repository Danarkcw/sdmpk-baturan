import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'

const MetaContext = createContext(null)

const JUDUL_DASAR = 'SD Muhammadiyah PK Baturan'

export function MetaProvider({ children }) {
  const [meta, setMeta] = useState({ judul: '', deskripsi: '' })
  const nilai = useMemo(() => ({ setMeta }), [])
  const judul = meta.judul ? `${meta.judul} | ${JUDUL_DASAR}` : JUDUL_DASAR

  return (
    <MetaContext.Provider value={nilai}>
      <Helmet>
        <title>{judul}</title>
        {meta.deskripsi ? <meta name="description" content={meta.deskripsi} /> : null}
      </Helmet>
      {children}
    </MetaContext.Provider>
  )
}

export function usePageMeta(judul, deskripsi) {
  const setMeta = useContext(MetaContext)?.setMeta

  useEffect(() => {
    setMeta?.({ judul, deskripsi })
  }, [judul, deskripsi, setMeta])
}