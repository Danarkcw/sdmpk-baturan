# Frontend — Website SD Muhammadiyah PK Baturan

Frontend Vite + React untuk website SD Muhammadiyah PK Baturan (Tugas 2 TIF1336).
Dokumentasi lengkap proyek (arsitektur, data, env, cara menjalankan, Docker) ada di
[`../README.md`](../README.md).

## Menjalankan

```bash
cp .env.example .env   # isi VITE_API_URL, mis. http://localhost:8000
npm install
npm run dev            # http://localhost:5173
npm run build          # hasil build di dist/
npm run lint           # oxlint
```

Halaman publik: `/`, `/profil`, `/layanan`, `/berita`, `/agenda`, `/kontak`.
Dashboard pengurus: `/masuk` dan `/kelola` (tidak ditautkan di navigasi publik).
