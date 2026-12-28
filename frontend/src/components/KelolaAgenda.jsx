import { useCallback, useEffect, useState } from 'react'
import { ApiError, apiDelete, apiGet, apiPatch, apiPost } from '../lib/api'
import { formatTanggalWaktu } from '../lib/format'
import { useToast } from './Toast'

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
    nama_kegiatan: '',
    waktu_mulai: sekarangLokal(),
    tempat: '',
    keterangan: '',
  }
}

export default function KelolaAgenda({ token, onAuthError }) {
  const toast = useToast()
  const [daftar, setDaftar] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formTerbuka, setFormTerbuka] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(formAwal)
  const [formError, setFormError] = useState({})
  const [pesanForm, setPesanForm] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  const tanganiError = useCallback(
    (err) => {
      if (err instanceof ApiError && err.status === 401) {
        onAuthError?.()
        return true
      }
      return false
    },
    [onAuthError],
  )

  const muat = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiGet('/api/kelola/agenda/', token)
      setDaftar(Array.isArray(data) ? data : data.results ?? [])
    } catch (err) {
      if (!tanganiError(err)) {
        setError('Agenda gagal dimuat. Coba lagi.')
      }
    } finally {
      setLoading(false)
    }
  }, [token, tanganiError])

  useEffect(() => {
    muat()
  }, [muat])

  const bukaTambah = () => {
    setEditId(null)
    setForm(formAwal())
    setFormError({})
    setPesanForm('')
    setFormTerbuka(true)
  }

  const bukaEdit = (item) => {
    setEditId(item.id)
    setForm({
      nama_kegiatan: item.nama_kegiatan,
      waktu_mulai: keInputLokal(item.waktu_mulai),
      tempat: item.tempat ?? '',
      keterangan: item.keterangan ?? '',
    })
    setFormError({})
    setPesanForm('')
    setFormTerbuka(true)
  }

  const tutupForm = () => {
    setFormTerbuka(false)
    setEditId(null)
    setFormError({})
  }

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const simpan = async (e) => {
    e.preventDefault()
    setFormError({})
    setPesanForm('')
    setMenyimpan(true)
    try {
      if (editId) {
        await apiPatch(`/api/kelola/agenda/${editId}/`, form, { token })
        toast?.sukses('Agenda berhasil diperbarui.')
      } else {
        await apiPost('/api/kelola/agenda/', form, { token })
        toast?.sukses('Agenda baru berhasil disimpan.')
      }
      tutupForm()
      await muat()
    } catch (err) {
      if (!tanganiError(err)) {
        if (err instanceof ApiError && err.status === 400 && err.body) {
          setFormError(err.body)
        } else {
          setPesanForm('Agenda gagal disimpan. Coba lagi.')
          toast?.galat('Agenda gagal disimpan.')
        }
      }
    } finally {
      setMenyimpan(false)
    }
  }

  const hapus = async (item) => {
    if (!window.confirm(`Hapus agenda "${item.nama_kegiatan}"?`)) return
    try {
      await apiDelete(`/api/kelola/agenda/${item.id}/`, token)
      toast?.sukses('Agenda berhasil dihapus.')
      await muat()
    } catch (err) {
      if (!tanganiError(err)) {
        setError('Agenda gagal dihapus.')
        toast?.galat('Agenda gagal dihapus.')
      }
    }
  }

  return (
    <div className="flex animate-fade-up flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <h2 className="font-headline text-headline-md text-on-surface">Agenda</h2>
        <button type="button" className="btn btn-primary btn-sm" onClick={bukaTambah}>
          Tambah Agenda
        </button>
      </div>

      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}
      {loading && (
        <p className="font-body text-body-md text-on-surface-variant">Memuat agenda…</p>
      )}

      {!loading && formTerbuka && (
        <form
          onSubmit={simpan}
          className="flex flex-col gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-lg"
        >
          <h3 className="font-title text-title-md text-on-surface">
            {editId ? 'Ubah Agenda' : 'Agenda Baru'}
          </h3>
          <div className="field">
            <label htmlFor="agenda-nama">Nama Kegiatan</label>
            <input
              id="agenda-nama"
              name="nama_kegiatan"
              className="input"
              value={form.nama_kegiatan}
              onChange={ubah}
              required
            />
            {formError.nama_kegiatan && (
              <p className="font-body text-body-sm text-error">
                {formError.nama_kegiatan[0]}
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
            <div className="field">
              <label htmlFor="agenda-waktu">Waktu Mulai</label>
              <input
                id="agenda-waktu"
                name="waktu_mulai"
                type="datetime-local"
                className="input"
                value={form.waktu_mulai}
                onChange={ubah}
                required
              />
              {formError.waktu_mulai && (
                <p className="font-body text-body-sm text-error">
                  {formError.waktu_mulai[0]}
                </p>
              )}
            </div>
            <div className="field">
              <label htmlFor="agenda-tempat">Tempat</label>
              <input
                id="agenda-tempat"
                name="tempat"
                className="input"
                value={form.tempat}
                onChange={ubah}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="agenda-keterangan">Keterangan</label>
            <textarea
              id="agenda-keterangan"
              name="keterangan"
              rows="3"
              className="input"
              value={form.keterangan}
              onChange={ubah}
            />
          </div>
          {pesanForm && (
            <p className="notice notice-error" role="alert">
              {pesanForm}
            </p>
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

      {!loading && (
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Kegiatan</th>
                <th>Waktu</th>
                <th>Tempat</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((item) => (
                <tr key={item.id}>
                  <td>{item.nama_kegiatan}</td>
                  <td className="whitespace-nowrap">{formatTanggalWaktu(item.waktu_mulai)}</td>
                  <td>{item.tempat || '-'}</td>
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
              {daftar.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-on-surface-variant">
                    Belum ada agenda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
