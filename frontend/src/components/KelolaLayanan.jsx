import { useCallback, useEffect, useState } from 'react'
import { ApiError, apiDelete, apiGet, apiPatch, apiPost } from '../lib/api'
import { useToast } from './Toast'

function formAwal() {
  return {
    nama: '',
    ringkasan: '',
    deskripsi: '',
    urutan: 0,
  }
}

export default function KelolaLayanan({ token, onAuthError }) {
  const toast = useToast()
  const [daftar, setDaftar] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formTerbuka, setFormTerbuka] = useState(false)
  const [editId, setEditId] = useState(null)
  const [gambarLama, setGambarLama] = useState(null)
  const [form, setForm] = useState(formAwal)
  const [file, setFile] = useState(null)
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
      const data = await apiGet('/api/kelola/layanan/', token)
      setDaftar(Array.isArray(data) ? data : data.results ?? [])
    } catch (err) {
      if (!tanganiError(err)) {
        setError('Layanan gagal dimuat. Coba lagi.')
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
    setGambarLama(null)
    setForm(formAwal())
    setFile(null)
    setFormError({})
    setPesanForm('')
    setFormTerbuka(true)
  }

  const bukaEdit = (item) => {
    setEditId(item.id)
    setGambarLama(item.gambar)
    setForm({
      nama: item.nama,
      ringkasan: item.ringkasan ?? '',
      deskripsi: item.deskripsi ?? '',
      urutan: item.urutan ?? 0,
    })
    setFile(null)
    setFormError({})
    setPesanForm('')
    setFormTerbuka(true)
  }

  const tutupForm = () => {
    setFormTerbuka(false)
    setEditId(null)
    setGambarLama(null)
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
    data.append('nama', form.nama)
    data.append('ringkasan', form.ringkasan)
    data.append('deskripsi', form.deskripsi)
    data.append('urutan', form.urutan || 0)
    if (file) data.append('gambar_upload', file)

    try {
      if (editId) {
        await apiPatch(`/api/kelola/layanan/${editId}/`, data, { token })
        toast?.sukses('Layanan berhasil diperbarui.')
      } else {
        await apiPost('/api/kelola/layanan/', data, { token })
        toast?.sukses('Layanan baru berhasil disimpan.')
      }
      tutupForm()
      await muat()
    } catch (err) {
      if (!tanganiError(err)) {
        if (err instanceof ApiError && err.status === 400 && err.body) {
          setFormError(err.body)
        } else {
          setPesanForm('Layanan gagal disimpan. Coba lagi.')
          toast?.galat('Layanan gagal disimpan.')
        }
      }
    } finally {
      setMenyimpan(false)
    }
  }

  const hapus = async (item) => {
    if (!window.confirm(`Hapus layanan "${item.nama}"?`)) return
    try {
      await apiDelete(`/api/kelola/layanan/${item.id}/`, token)
      toast?.sukses('Layanan berhasil dihapus.')
      await muat()
    } catch (err) {
      if (!tanganiError(err)) {
        setError('Layanan gagal dihapus.')
        toast?.galat('Layanan gagal dihapus.')
      }
    }
  }

  return (
    <div className="flex animate-fade-up flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <h2 className="font-headline text-headline-md text-on-surface">Layanan/Program</h2>
        <button type="button" className="btn btn-primary btn-sm" onClick={bukaTambah}>
          Tambah Layanan
        </button>
      </div>

      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}
      {loading && (
        <p className="font-body text-body-md text-on-surface-variant">Memuat layanan…</p>
      )}

      {!loading && formTerbuka && (
        <form
          onSubmit={simpan}
          className="flex flex-col gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-lg"
        >
          <h3 className="font-title text-title-md text-on-surface">
            {editId ? 'Ubah Layanan' : 'Layanan Baru'}
          </h3>
          <div className="field">
            <label htmlFor="layanan-nama">Nama</label>
            <input
              id="layanan-nama"
              name="nama"
              className="input"
              value={form.nama}
              onChange={ubah}
              required
            />
            {formError.nama && (
              <p className="font-body text-body-sm text-error">{formError.nama[0]}</p>
            )}
          </div>
          <div className="field">
            <label htmlFor="layanan-ringkasan">Ringkasan</label>
            <textarea
              id="layanan-ringkasan"
              name="ringkasan"
              rows="2"
              className="input"
              value={form.ringkasan}
              onChange={ubah}
            />
          </div>
          <div className="field">
            <label htmlFor="layanan-deskripsi">Deskripsi</label>
            <textarea
              id="layanan-deskripsi"
              name="deskripsi"
              rows="5"
              className="input"
              value={form.deskripsi}
              onChange={ubah}
            />
          </div>
          <div className="field">
            <label htmlFor="layanan-urutan">Urutan</label>
            <input
              id="layanan-urutan"
              name="urutan"
              type="number"
              min="0"
              className="input"
              value={form.urutan}
              onChange={ubah}
            />
          </div>
          <div className="field">
            <label htmlFor="layanan-gambar">
              Gambar {editId ? '(biarkan kosong jika tidak diganti)' : '(opsional)'}
            </label>
            {gambarLama && (
              <img
                src={gambarLama}
                alt="Gambar layanan saat ini"
                className="mb-gutter-sm h-24 w-auto rounded border border-outline-variant object-cover"
              />
            )}
            <input
              id="layanan-gambar"
              type="file"
              accept="image/*"
              className="input"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            {formError.gambar_upload && (
              <p className="font-body text-body-sm text-error">
                {formError.gambar_upload[0]}
              </p>
            )}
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
                <th>Nama</th>
                <th>Ringkasan</th>
                <th>Urutan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((item) => (
                <tr key={item.id}>
                  <td>{item.nama}</td>
                  <td>{item.ringkasan}</td>
                  <td>{item.urutan}</td>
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
                    Belum ada layanan.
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
