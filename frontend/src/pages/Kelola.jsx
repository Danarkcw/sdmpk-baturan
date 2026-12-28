import { useCallback, useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { usePageMeta } from '../hooks/usePageMeta'
import { ApiError, apiDelete, apiGet, apiPatch, apiPost } from '../lib/api'
import { formatTanggalWaktu } from '../lib/format'
import KelolaAgenda from '../components/KelolaAgenda'
import KelolaLayanan from '../components/KelolaLayanan'
import Pagination from '../components/Pagination'
import { useToast } from '../components/Toast'

function sekarangLokal() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`
}

function keInputLokal(iso) {
  if (!iso) return sekarangLokal()
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return sekarangLokal()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`
}

function formAwal() {
  return {
    judul: '',
    ringkasan: '',
    isi: '',
    tanggal_terbit: sekarangLokal(),
    status: 'draf',
  }
}

const PAGE_SIZE = 10

export default function Kelola() {
  usePageMeta(
    'Kelola',
    'Dashboard pengurus untuk mengelola berita, agenda, layanan, dan pesan.',
  )
  const { token, isLoggedIn, logout } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const [berita, setBerita] = useState([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [pesan, setPesan] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [formTerbuka, setFormTerbuka] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(formAwal)
  const [file, setFile] = useState(null)
  const [formError, setFormError] = useState({})
  const [pesanForm, setPesanForm] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  const tanganiSesi = useCallback(() => {
    logout()
    navigate('/masuk', { replace: true })
  }, [logout, navigate])

  const tanganiError = useCallback(
    (err) => {
      if (err instanceof ApiError && err.status === 401) {
        tanganiSesi()
        return true
      }
      if (err instanceof ApiError && err.status === 403) {
        setError('Akun ini tidak memiliki akses pengurus (bukan staf).')
        return true
      }
      return false
    },
    [tanganiSesi],
  )

  const muat = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [dataBerita, dataPesan] = await Promise.all([
        apiGet(`/api/kelola/berita/?page=${page}`, token),
        apiGet('/api/kelola/pesan/', token),
      ])
      setBerita(dataBerita.results)
      setCount(dataBerita.count)
      setPesan(dataPesan.results ?? dataPesan)
    } catch (err) {
      if (!tanganiError(err)) {
        setError('Data dashboard gagal dimuat. Coba lagi.')
      }
    } finally {
      setLoading(false)
    }
  }, [page, token, tanganiError])

  useEffect(() => {
    if (isLoggedIn) muat()
  }, [isLoggedIn, muat])

  if (!isLoggedIn) return <Navigate to="/masuk" replace />

  const bukaTambah = () => {
    setEditId(null)
    setForm(formAwal())
    setFile(null)
    setFormError({})
    setPesanForm('')
    setFormTerbuka(true)
  }

  const bukaEdit = (item) => {
    setEditId(item.id)
    setForm({
      judul: item.judul,
      ringkasan: item.ringkasan ?? '',
      isi: item.isi ?? '',
      tanggal_terbit: keInputLokal(item.tanggal_terbit),
      status: item.status,
    })
    setFile(null)
    setFormError({})
    setPesanForm('')
    setFormTerbuka(true)
  }

  const tutupForm = () => {
    setFormTerbuka(false)
    setEditId(null)
    setFile(null)
    setFormError({})
  }

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const simpan = async (e) => {
    e.preventDefault()
    setFormError({})
    setPesanForm('')
    setMenyimpan(true)
    const data = new FormData()
    data.append('judul', form.judul)
    data.append('ringkasan', form.ringkasan)
    data.append('isi', form.isi)
    data.append('tanggal_terbit', form.tanggal_terbit)
    data.append('status', form.status)
    if (file) data.append('gambar_sampul_upload', file)

    try {
      if (editId) {
        await apiPatch(`/api/kelola/berita/${editId}/`, data, { token })
        toast?.sukses('Berita berhasil diperbarui.')
      } else {
        await apiPost('/api/kelola/berita/', data, { token })
        toast?.sukses('Berita baru berhasil disimpan.')
      }
      tutupForm()
      await muat()
    } catch (err) {
      if (!tanganiError(err)) {
        if (err instanceof ApiError && err.status === 400 && err.body) {
          setFormError(err.body)
        } else {
          setPesanForm('Berita gagal disimpan. Coba lagi.')
          toast?.galat('Berita gagal disimpan.')
        }
      }
    } finally {
      setMenyimpan(false)
    }
  }

  const hapus = async (item) => {
    if (!window.confirm(`Hapus berita "${item.judul}"?`)) return
    try {
      await apiDelete(`/api/kelola/berita/${item.id}/`, token)
      toast?.sukses('Berita berhasil dihapus.')
      await muat()
    } catch (err) {
      if (!tanganiError(err)) {
        setError('Berita gagal dihapus.')
        toast?.galat('Berita gagal dihapus.')
      }
    }
  }

  const tandaiDibaca = async (item) => {
    try {
      await apiPost(`/api/kelola/pesan/${item.id}/tandai-dibaca/`, {}, { token })
      toast?.sukses('Pesan ditandai sudah dibaca.')
      setPesan((daftar) =>
        daftar.map((p) => (p.id === item.id ? { ...p, sudah_dibaca: true } : p)),
      )
    } catch (err) {
      if (!tanganiError(err)) {
        setError('Pesan gagal ditandai.')
        toast?.galat('Pesan gagal ditandai.')
      }
    }
  }

  const keluar = () => {
    logout()
    navigate('/masuk', { replace: true })
  }

  const belumDibaca = pesan.filter((p) => !p.sudah_dibaca).length

  return (
    <>
      <section className="pola-geometris pola-geometris--terang bg-primary py-section-sm text-on-primary">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-gutter-md px-gutter-md md:px-page-margin">
          <div>
            <h1 className="font-display text-headline-lg-mobile md:text-headline-lg">
              Dashboard Pengurus
            </h1>
            <p className="mt-gutter-xs font-body text-body-md text-primary-container">
              Kelola berita, agenda, layanan, dan pesan masuk sekolah.
            </p>
          </div>
          <button type="button" className="btn btn-light" onClick={keluar}>
            Keluar
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-gutter-md py-section-sm md:px-page-margin">
        {error && (
          <p className="notice notice-error mb-gutter-lg" role="alert">
            {error}
          </p>
        )}
        {loading && (
          <p className="font-body text-body-md text-on-surface-variant">
            Memuat dashboard…
          </p>
        )}

        {!loading && (
          <div className="flex flex-col gap-gutter-xl">
            <div className="flex animate-fade-up flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                <h2 className="font-headline text-headline-md text-on-surface">Berita</h2>
                <button type="button" className="btn btn-primary btn-sm" onClick={bukaTambah}>
                  Tambah Berita
                </button>
              </div>

              {formTerbuka && (
                <form onSubmit={simpan} className="flex flex-col gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-lg">
                  <h3 className="font-title text-title-md text-on-surface">
                    {editId ? 'Ubah Berita' : 'Berita Baru'}
                  </h3>
                  <div className="field">
                    <label htmlFor="judul">Judul</label>
                    <input id="judul" name="judul" className="input" value={form.judul} onChange={ubah} required />
                    {formError.judul && (
                      <p className="font-body text-body-sm text-error">{formError.judul[0]}</p>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="ringkasan">Ringkasan</label>
                    <textarea
                      id="ringkasan"
                      name="ringkasan"
                      rows="2"
                      className="input"
                      value={form.ringkasan}
                      onChange={ubah}
                    />
                    {formError.ringkasan && (
                      <p className="font-body text-body-sm text-error">{formError.ringkasan[0]}</p>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="isi">Isi Berita</label>
                    <textarea id="isi" name="isi" rows="6" className="input" value={form.isi} onChange={ubah} required />
                    {formError.isi && (
                      <p className="font-body text-body-sm text-error">{formError.isi[0]}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
                    <div className="field">
                      <label htmlFor="tanggal_terbit">Tanggal Terbit</label>
                      <input
                        id="tanggal_terbit"
                        name="tanggal_terbit"
                        type="datetime-local"
                        className="input"
                        value={form.tanggal_terbit}
                        onChange={ubah}
                        required
                      />
                      {formError.tanggal_terbit && (
                        <p className="font-body text-body-sm text-error">
                          {formError.tanggal_terbit[0]}
                        </p>
                      )}
                    </div>
                    <div className="field">
                      <label htmlFor="status">Status</label>
                      <select id="status" name="status" className="input" value={form.status} onChange={ubah}>
                        <option value="draf">Draf</option>
                        <option value="terbit">Terbit</option>
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="gambar">Gambar Sampul (opsional)</label>
                    <input
                      id="gambar"
                      type="file"
                      accept="image/*"
                      className="input"
                      onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />
                    {formError.gambar_sampul_upload && (
                      <p className="font-body text-body-sm text-error">
                        {formError.gambar_sampul_upload[0]}
                      </p>
                    )}
                  </div>
                  {pesanForm && (
                    <p className="notice notice-error" role="alert">{pesanForm}</p>
                  )}
                  <div className="flex flex-wrap gap-gutter-sm">
                    <button className="btn btn-primary btn-sm" type="submit" disabled={menyimpan}>
                      {menyimpan ? 'Menyimpan…' : 'Simpan'}
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={tutupForm}>
                      Batal
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Judul</th>
                      <th>Tanggal</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {berita.map((item) => (
                      <tr key={item.id}>
                        <td>{item.judul}</td>
                        <td className="whitespace-nowrap">{formatTanggalWaktu(item.tanggal_terbit)}</td>
                        <td>
                          <span className={`badge ${item.status === 'terbit' ? 'badge-green' : 'badge-gray'}`}>
                            {item.status}
                          </span>
                        </td>
                        <td>
                          <div className="flex gap-gutter-sm">
                            <button
                              type="button"
                              className="font-label text-label-md text-primary hover:underline"
                              onClick={() => bukaEdit(item)}
                            >
                              Ubah
                            </button>
                            <button
                              type="button"
                              className="font-label text-label-md text-error hover:underline"
                              onClick={() => hapus(item)}
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {berita.length === 0 && (
                      <tr>
                        <td colSpan="4" className="text-on-surface-variant">
                          Belum ada berita.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <Pagination
                count={count}
                page={page}
                pageSize={PAGE_SIZE}
                onChange={setPage}
              />
            </div>

            <KelolaAgenda token={token} onAuthError={tanganiSesi} />

            <KelolaLayanan token={token} onAuthError={tanganiSesi} />

            <div className="flex animate-fade-up flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-on-surface">Pesan Masuk</h2>
                {belumDibaca > 0 && (
                  <span className="badge badge-orange">{belumDibaca} baru</span>
                )}
              </div>
              <div className="flex flex-col gap-gutter-md">
                {pesan.map((item) => (
                  <article
                    key={item.id}
                    className={`flex flex-col gap-gutter-sm rounded border border-outline-variant p-gutter-md ${
                      item.sudah_dibaca
                        ? 'bg-surface-container-lowest'
                        : 'border-l-4 border-l-tertiary-accent bg-surface-container-lowest'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-gutter-md">
                      <div className="flex flex-col gap-gutter-xs">
                        <h3 className="font-title text-title-md text-on-surface">{item.subjek}</h3>
                        <p className="font-label text-label-sm text-on-surface-variant">
                          {item.nama} · {item.email} · {formatTanggalWaktu(item.waktu_kirim)}
                        </p>
                      </div>
                      {item.sudah_dibaca ? (
                        <span className="badge badge-gray">Sudah dibaca</span>
                      ) : (
                        <span className="badge badge-orange">Belum dibaca</span>
                      )}
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant">{item.pesan}</p>
                    {!item.sudah_dibaca && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm self-start"
                        onClick={() => tandaiDibaca(item)}
                      >
                        Tandai sudah dibaca
                      </button>
                    )}
                  </article>
                ))}
                {pesan.length === 0 && (
                  <p className="font-body text-body-md text-on-surface-variant">
                    Belum ada pesan masuk.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  )
}