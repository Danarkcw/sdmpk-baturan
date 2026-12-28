# PRD & Rencana Proyek v1.0 – Website SD Muhammadiyah PK Baturan

*Tugas 2 Pemrograman Web berbasis Framework (TIF1336) · Danar Tri Prayoga · Disusun 12 Desember 2026 · Tenggat 29 Desember 2026*

> Dokumen ini **menggantikan draf 0.1**. Draf 0.1 memuat fitur yang tidak diminta ketentuan (galeri/album, peran admin, endpoint auth sendiri, dsb.) dan nama endpoint yang berbeda dari README tugas. Versi ini disusun langsung dari README Tugas 2 dan dipetakan ke rubrik penilaian.
>
> Semua isian bertanda **[ISI]** harus berasal dari data riil bersumber. Tidak ada data sekolah yang dikarang di sini.

## 1. Ringkasan proyek

| Hal | Isi |
|---|---|
| Objek | SD Muhammadiyah PK Baturan, Desa Baturan, Kec. Colomadu, Kab. Karanganyar |
| Jenis (field `jenis`) | AUM pendidikan |
| Organisasi induk | **[ISI]** PCM/PDM induk, harus dikonfirmasi dari sumber resmi |
| Bentuk sistem | Arsitektur terpisah: **Backend** Django + DRF (REST API + admin) dan **Frontend** React yang mengambil data dari API |
| Domain | Domain pribadi `forcehope.my.id` (sudah aktif, Exabytes); website di subdomain, bukan domain resmi sekolah |
| Status website | Karya tugas kuliah, bukan website resmi sekolah, kecuali ada persetujuan tertulis pengurus |

**Tujuan:** memperkenalkan sekolah, menampilkan program/layanan, membagikan berita dan agenda, menerima pesan masyarakat, dan memungkinkan pengurus mengelola isi tanpa menyentuh kode.

## 2. Keputusan teknis

| Keputusan | Pilihan | Alasan |
|---|---|---|
| Backend | Python 3.12+, Django 6.x, DRF 3.17+, uv (`pyproject.toml` + `uv.lock` di-commit) | Wajib |
| Paket wajib | django-cors-headers, drf-spectacular, simplejwt (atau TokenAuthentication), dj-database-url, WhiteNoise, Gunicorn, django-storages | Wajib / dibutuhkan Bagian C–D |
| Auth | Token lewat header `Authorization` (bukan cookie) | FE dan BE beda domain |
| Database | SQLite (lokal), PostgreSQL Supabase/Neon (produksi) | Wajib |
| Frontend | **Usulan: Vite + React + React Router** | Lebih sedikit jebakan dibanding Next.js (dua URL API di Docker, build statis, API "tidur"). Alternatif: Next.js App Router, **keputusan akhir ada pada Anda** |
| Hosting | FE di Vercel; BE di Render; DB di Neon atau Supabase | Sama seperti Tugas 1; Django di Vercel dibatasi request 4,5 MB |
| Media permanen | Supabase Storage (S3, via django-storages), atau Cloudinary/R2 | Gambar harus tetap ada setelah redeploy |
| Repo | Satu monorepo: `backend/`, `frontend/`, `compose.yaml`, `README.md` | Wajib |

## 3. Struktur repo

```
backend/
  manage.py, pyproject.toml, uv.lock, Dockerfile, .dockerignore, .env.example
  config/            # settings (env-based), urls, wsgi
  web/               # app: models, serializers, views, permissions, throttles, filters,
                     #      admin.py, tests/, management/commands/seed_data.py
frontend/
  package.json, lockfile, Dockerfile, .dockerignore, .env.example
  src/ (pages, components, api client, auth)
compose.yaml
README.md
```

## 4. Model data (Bagian A1)

| Model | Field minimal |
|---|---|
| **Profil** (hanya 1 baris) | nama, nama_singkat, jenis (pilihan: PRM / AUM pendidikan / AUM kesehatan / AUM sosial / AUM ekonomi / AUM lainnya), organisasi_induk, tagline, tentang, sejarah, visi, misi (satu per baris), alamat, telepon, email, jam_layanan (opsional), gambar_utama, **tiga angka penting** (label + nilai ×3) |
| **Pengurus** | nama, jabatan, periode, foto, urutan |
| **Layanan/Program** | nama, slug (unik, otomatis), ringkasan, deskripsi, gambar, urutan. Untuk sekolah: jenjang/kelas, ekstrakurikuler, program keislaman, dsb. |
| **Berita** | judul, slug (unik, otomatis), ringkasan, isi, gambar_sampul, tanggal_terbit, status (draf/terbit) |
| **Agenda** | nama_kegiatan, waktu_mulai, tempat, keterangan |
| **PesanMasuk** | nama, email, subjek, pesan, waktu_kirim, sudah_dibaca |
| **TautanTerkait** | nama, url, urutan. Isi: website PCM/PDM induk, PP Muhammadiyah (`muhammadiyah.or.id`); semua URL harus bisa dibuka |

Catatan data:
- **Tiga angka penting** harus riil. Contoh yang mungkin tersedia dari sumber resmi: jumlah siswa, jumlah guru, jumlah rombel. Jika tidak ada sumbernya, tulis "belum tersedia", **jangan karang**.
- Tidak ada model Galeri/Album, karena tidak diminta ketentuan. Foto kegiatan hanya melalui gambar Berita/Layanan, dan **tanpa wajah anak yang dapat dikenali** tanpa izin tertulis sekolah.

## 5. Spesifikasi API (Bagian A2)

Semua di bawah `/api/`, keluaran JSON.

**Publik**

| Endpoint | Perilaku |
|---|---|
| `GET /api/profil/` | Satu objek (bukan list) |
| `GET /api/pengurus/` | Urut berdasarkan `urutan` |
| `GET /api/layanan/`, `GET /api/layanan/<slug>/` | Daftar dan detail |
| `GET /api/berita/` | Hanya yang terbit, **6 per halaman** (`?page=`), pencarian `?search=` pada judul dan isi |
| `GET /api/berita/<slug>/` | Draf atau bertanggal masa depan → **404** |
| `GET /api/agenda/?waktu=akan-datang` / `?waktu=selesai` | Mendatang: urut terdekat. Selesai: urut terbaru |
| `GET /api/tautan/` | Tautan terkait |
| `POST /api/pesan/` | 201 jika valid, 400 dengan error per field; throttling (mis. 5 pesan/jam per IP); validasi pesan min. 20 karakter |

**Auth & kelola (hanya staf, `is_staff=True`)**

| Endpoint | Perilaku |
|---|---|
| `POST /api/auth/token/` (+ `/token/refresh/` jika JWT) | Login, mengembalikan token |
| `/api/kelola/berita/` | CRUD lengkap termasuk draf; unggah gambar sampul (`multipart/form-data`) |
| `/api/kelola/pesan/` | Daftar (terbaru di atas) dan tandai sudah dibaca; tidak bisa membuat/mengubah isi pesan |

**Dokumentasi:** `GET /api/schema/` dan `GET /api/docs/` (drf-spectacular).

## 6. Konsep DRF yang harus ada di kode (Bagian A4)

- [x] ModelSerializer di setiap resource + minimal satu `validate_<field>`/`validate()`
- [x] URL gambar di respons berupa **URL absolut**
- [x] ViewSet + Router; publik memakai `ReadOnlyModelViewSet` atau sejenisnya
- [x] PageNumberPagination (6/halaman) pada berita
- [x] SearchFilter (atau django-filter) pada berita; filter `waktu` pada agenda
- [x] Permission: publik baca saja, kelola khusus staf, **plus minimal satu custom permission class**
- [x] Throttling pada `POST /api/pesan/`
- [x] CORS hanya domain FE dari env (**bukan** `CORS_ALLOW_ALL_ORIGINS=True`)
- [x] Custom manager/QuerySet untuk berita terbit, dipakai di endpoint publik
- [x] Slug otomatis tetap unik jika judul sama
- [x] Management command `seed_data` yang mengisi **data riil** + gambarnya ke DB kosong
- [x] Minimal **6 test** `APITestCase` (17 test lulus 28 Des 2026):
  1. semua endpoint publik 200;
  2. berita draf/masa depan tidak muncul di list, detailnya 404;
  3. `POST /api/pesan/` valid → 201 dan tersimpan;
  4. `POST /api/pesan/` tidak valid → 400;
  5. `/api/kelola/berita/` tanpa token → 401;
  6. staf dengan token membuat berita → 201 (non-staf → 403).

## 7. Panel admin (Bagian A3)

- Semua model terdaftar dengan `list_display` informatif, plus `search_fields`/`list_filter` bila relevan.
- Profil: tidak bisa ditambah jika sudah ada satu baris, tidak bisa dihapus.
- Berita dan Layanan: `prepopulated_fields` untuk slug; Berita memakai `date_hierarchy`.
- Pesan masuk: **baca saja**.
- Judul admin diganti, mis. "Admin Website SD Muhammadiyah PK Baturan".

## 8. Konfigurasi environment (Bagian A5)

Variabel: `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS`, `DATABASE_URL` (kosong → SQLite), kunci object storage. Sertakan `backend/.env.example` (tanpa nilai rahasia) dan masukkan `.env` ke `.gitignore`. Frontend: `VITE_API_URL` (atau `NEXT_PUBLIC_API_URL` + `API_INTERNAL_URL` bila Next.js) dengan `frontend/.env.example`. **Tidak ada rahasia di riwayat commit** (−10 jika ada).

## 9. Frontend

### 9.1 Halaman publik (Bagian B1)

| URL | Isi |
|---|---|
| `/` | Hero dengan gambar utama, tiga angka penting, 3 layanan/program, 3 berita terbaru, 3 agenda mendatang |
| `/profil` | Tentang, sejarah, visi, misi (daftar bernomor), kartu pengurus (foto, jabatan, periode) |
| `/layanan`, `/layanan/:slug` | Kartu program; detail |
| `/berita` | Daftar, navigasi halaman, kotak pencarian; halaman dan kata kunci tercermin di URL (`/berita?page=2&q=...`) |
| `/berita/:slug` | Detail + beberapa berita lain |
| `/agenda` | Akan datang dan sudah terlaksana, dipisah |
| `/kontak` | Alamat, jam layanan, peta (opsional), formulir ke `POST /api/pesan/`; error validasi di bawah field; sukses → formulir dikosongkan + pesan sukses |
| lainnya | Halaman 404 buatan sendiri; slug tidak ada juga menampilkan 404 |

### 9.2 Dashboard pengurus (Bagian B2)

| URL | Isi |
|---|---|
| `/masuk` | Login ke `POST /api/auth/token/`, pesan gagal jelas |
| `/kelola` | Hanya setelah login (jika belum → `/masuk`). Tabel berita (termasuk draf), tambah/ubah/hapus dengan unggah gambar, daftar pesan dengan penanda belum dibaca, tombol tandai sudah dibaca, tombol keluar |

README wajib menjelaskan **di mana token disimpan**, risikonya (mis. XSS), dan perilaku saat token kedaluwarsa.

### 9.3 Ketentuan umum (Bagian B3)

- Satu layout: header (logo, nama singkat, menu responsif) dan footer (nama, alamat, kontak resmi sekretariat, **Tautan terkait dari API**, keterangan tugas kuliah, atribusi logo dan foto).
- Setiap fetch punya state **loading** dan **error**.
- Setiap halaman punya `<title>` dan meta deskripsi yang sesuai (mis. judul berita di halaman detail).
- URL API dari env, **tidak ditulis langsung di kode**.

### 9.4 Footer wajib

- "Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi SD Muhammadiyah PK Baturan." (ganti hanya jika ada persetujuan tertulis pengurus).
- Atribusi logo persis: "Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0". Logo tidak boleh diubah.
- Logo sekolah hanya dengan izin; foto dari sumber lain wajib diberi kredit.

### 9.5 Rancangan visual (ringkas)

Mobile-first dan bersih. Warna utama hijau tua `#0F5132` dengan aksen biru/kuning emas, latar `#FAFAF7`, teks `#1F2937` (kontras minimal 4.5:1). Font humanis (mis. Nunito/Poppins untuk judul, Inter untuk isi). Komponen: header responsif, hero, kartu (berita/layanan/pengurus/agenda), badge, paginasi, form dengan pesan error per field, skeleton loading, halaman 404, tabel dan modal konfirmasi hapus di dashboard.

### 9.6 Jebakan yang harus dihindari (Bagian B4)

- Variabel `VITE_*`/`NEXT_PUBLIC_*` ditanam saat build; di Docker kirim lewat build args.
- SPA Vite butuh fallback ke `index.html` (nginx, `vercel.json` rewrite) agar refresh `/berita/xyz` tidak 404.
- Jika Next.js: dua URL API (internal dan publik) dan hindari build statis untuk data yang berubah.
- Batas request 4,5 MB bila Django di Vercel; kompres gambar atau batasi ukuran di FE.

## 10. Docker (Bagian C)

- `backend/Dockerfile`: Python slim, dependensi via **uv** dari `uv.lock`, `collectstatic` saat build, **Gunicorn** pada `PORT` (default 8000), **user non-root**, file statis via **WhiteNoise**.
- `frontend/Dockerfile`: multi-stage; Vite → nginx dengan fallback SPA (Next.js → `output: "standalone"`, `node server.js`).
- `.dockerignore` di tiap folder: `.venv/`, `node_modules/`, `.next/`, `dist/`, `.git/`, `.env`, `db.sqlite3`, `media/`, `staticfiles/`, `__pycache__/`.
- `compose.yaml`: `db` (postgres:17, named volume, healthcheck `pg_isready`), `api` (membaca `.env`, menunggu db sehat, `migrate` sebelum Gunicorn, `media/` di volume), `web` (port 3000, `depends_on: api`).

**Cek lulus:** `docker compose up --build` dari clone bersih jalan; `seed_data` dan `createsuperuser` via `docker compose exec`; login dan tambah berita bergambar berhasil; admin tetap bergaya dengan `DEBUG=False`; data dan gambar tetap ada setelah `down` lalu `up`.

## 11. Deployment dan domain (Bagian D)

| Komponen | Rencana |
|---|---|
| Frontend | Vercel, Root Directory `frontend/`, subdomain mis. `sdmuh-baturan.forcehope.my.id` (record CNAME dari Vercel di DNS Manager Exabytes) |
| Backend | Render, Root Directory `backend/`, env diisi di dashboard |
| Database | PostgreSQL (Neon/Supabase), berisi data riil dari `seed_data` |
| Media | Supabase Storage / Cloudinary / R2 lewat django-storages |
| API di subdomain sendiri (bonus +2) | mis. `api.sdmuh-baturan.forcehope.my.id` dengan HTTPS |

**Catatan domain:** domain `forcehope.my.id` atas nama pribadi, aktif sampai 02/12/2027; Registrar Lock ON; zona DNS sudah dibuat. Catat registrar, nama domain, dan **tabel record DNS** di README. Jangan memakai domain yang meniru nama/domain resmi sekolah (−5).

**Syarat deployment (D3):**
- [ ] FE via HTTPS di domain sendiri; API via HTTPS dan `/api/docs/` terbuka
- [ ] `DEBUG=False`; URL tak ada → 404 biasa, bukan halaman kuning Django
- [ ] Semua rahasia di env platform
- [ ] `CORS_ALLOWED_ORIGINS` hanya domain FE (dan localhost untuk dev)
- [ ] DB produksi PostgreSQL berisi data riil
- [ ] Login `/kelola` produksi berhasil; berita baru langsung tampil di beranda
- [ ] Gambar unggahan tetap ada setelah redeploy
- [ ] Pesan dari formulir kontak tersimpan dan terlihat

**Peringatan Render gratis:** API bisa "tidur" dan lambat pada request pertama. Pastikan FE menangani state loading/error dan tidak gagal build bila API tidur.

## 12. Data riil dan etika (wajib)

1. Kumpulkan data dari: Dapodik/referensi.data.kemendikdasmen.go.id (NPSN, alamat, status, akreditasi), situs/medsos resmi sekolah atau PCM/PDM, berita (Suara Muhammadiyah/media lokal), publikasi UMS, dan wawancara pengurus bila bisa.
2. **Catat sumber setiap data** di README: tabel *data → sumber → tanggal diambil*.
3. Data yang tidak ditemukan: kosongkan atau tulis "belum tersedia". **Jangan mengarang** (−10).
4. **Tidak boleh** menampilkan nomor HP pribadi, alamat rumah, NIK, atau data pribadi lain; pakai kontak resmi sekretariat.
5. **Tidak boleh** foto anak/siswa dengan wajah dapat dikenali tanpa izin tertulis sekolah; **tidak boleh** data siswa (nama, foto, kondisi) (−10).
6. Jangan menyalin foto atau ulasan Google Maps orang lain sebagai konten; jangan scraping otomatis.
7. Bonus +5 (persetujuan) hanya jika ada bukti persetujuan pengurus dengan kontak yang bisa dikonfirmasi dosen. Domain resmi atas nama sekolah (+3) tidak diupayakan kecuali pengurus setuju.

| Data | Sumber rencana | Status |
|---|---|---|
| Nama resmi, NPSN, alamat, status, akreditasi | Dapodik / kemendikdasmen | [ISI] |
| Organisasi induk (PCM/PDM) | Sumber resmi Muhammadiyah | [ISI] |
| Sejarah, visi, misi, tagline | Situs/medsos resmi, publikasi | [ISI] |
| Tiga angka penting | Dapodik / sumber resmi | [ISI] |
| Pengurus/kepala sekolah | Sumber resmi (hanya yang dipublikasikan) | [ISI] |
| Program/layanan | Sumber resmi | [ISI] |
| Berita dan agenda | Medsos resmi, media | [ISI] |
| Kontak resmi | Sumber resmi sekretariat | [ISI] |

## 13. Rencana kerja (12–29 Desember 2026)

| Tanggal | Target | Bagian |
|---|---|---|
| 12–13 Des | Setup monorepo, uv, proyek Django, model, migrasi, admin, `.env.example` | A1, A3, A5 |
| 14–16 Des | ViewSet + Router, serializer + validasi, pagination, search, filter `waktu`, permission (+custom), throttling, auth token, kelola, drf-spectacular | A2, A4 |
| 16–17 Des | **6 test** + `seed_data` dengan data riil; kumpulkan data sambil jalan | A4 |
| 17–20 Des | Frontend: layout, halaman publik, integrasi API, 404, loading/error, `<title>` | B1, B3 |
| 20–22 Des | `/masuk`, `/kelola`, unggah gambar, penjelasan penyimpanan token | B2 |
| 22–24 Des | Dockerfile BE/FE, `compose.yaml`, uji dari clone bersih | C |
| 24–26 Des | Deploy BE, DB, storage; deploy FE; subdomain + HTTPS; CORS; uji produksi | D |
| 26–27 Des | (Opsional bonus) GitHub Actions: test backend + build frontend; API di subdomain | Bonus |
| 27–28 Des | README lengkap, diagram arsitektur, video demo 5–10 menit, slide PDF | E |
| 28 Des | Latihan presentasi (5 menit + 5 tanya jawab) | E |
| **29 Des** | Kumpulkan di Classroom, **hadir presentasi** | – |

Prioritas jika waktu mepet: A (30) → B (25) → D (20) → C (10) → E (15). Bonus terakhir.

## 14. Pemetaan rubrik

| Komponen | Poin | Dicek lewat |
|---|---|---|
| A. API publik & data riil | 10 | Bagian 5, 12 |
| A. Konsep DRF & test | 12 | Bagian 6 |
| A. Auth, kelola & admin | 5 | Bagian 5, 7 |
| A. Konfigurasi | 3 | Bagian 8 |
| B. Halaman publik | 12 | Bagian 9.1, 9.3 |
| B. Integrasi API | 6 | Bagian 9.3 |
| B. Dashboard pengurus | 7 | Bagian 9.2 |
| C. Docker | 10 | Bagian 10 |
| D. Backend & DB produksi | 8 | Bagian 11 |
| D. Domain & HTTPS | 6 | Bagian 11 |
| D. Media permanen | 3 | Bagian 11 |
| D. Rahasia & environment | 3 | Bagian 8, 11 |
| E. Dokumentasi & video | 5 | Bagian 15 |
| E. Presentasi | 10 | Bagian 16 |

## 15. Daftar isi README dan pengumpulan

README wajib memuat: nama dan NIM; objek (nama, jenis, wilayah, organisasi induk) dan **tabel sumber data** (+ nama pengurus pemberi izin jika ada); kode yang dipakai ulang dari Tugas 1 (jika ada) dan sumbernya; tabel kontribusi (jika berdua); **diagram arsitektur** (browser → FE → API → database dan object storage, lengkap dengan domain dan platform); cara menjalankan lokal (uv, npm/pnpm) dan Docker; URL produksi FE, API, `/api/docs/` dan alasan memilih platform; informasi domain + **tabel record DNS**; daftar env (rujuk `.env.example`) dan penjelasan penyimpanan token; akun demo staf (dikirim terpisah, **jangan di-commit**).

Yang dikumpulkan di Classroom: link repo GitHub, URL produksi (tetap hidup sampai penilaian selesai), video demo 5–10 menit, slide PDF.

Isi video demo: semua halaman publik di domain sendiri termasuk tampilan HP; Swagger UI + satu contoh request; login `/kelola`, tambah berita bergambar, lihat di beranda; kirim pesan kontak (termasuk error validasi) lalu tandai dibaca; `docker compose up --build` dari folder bersih; pengaturan DNS dan env di dashboard (rahasia disamarkan).

## 16. Presentasi (29 Desember)

5 menit presentasi + 5 menit tanya jawab: objek dan cara mengumpulkan data serta izin; **demo langsung** di domain sendiri termasuk `/kelola`; arsitektur dan alasan platform; kendala terbesar dan solusinya. **Hadir adalah syarat wajib**; tanpa kehadiran dan alasan sah, nilai Tugas 2 = 0. Jika berdua, semua anggota wajib berbicara.

## 17. Risiko

| Risiko | Mitigasi |
|---|---|
| Pendaftaran objek terlambat dari batas 8 Des | Pastikan konfirmasi dosen; siapkan objek cadangan |
| Data publik tipis (tanpa kontak sekolah) | Pakai Dapodik dan sumber resmi; tampilkan "belum tersedia"; hubungi sekolah sambil jalan |
| API Render "tidur" | Loading/error di FE; hindari build statis yang bergantung API |
| Waktu tinggal 17 hari | Ikuti urutan prioritas; commit rutin supaya riwayat terlihat |
| Rahasia ke repo | `.gitignore`, `.env.example`, periksa sebelum push |
| Foto anak/data pribadi | Aturan di Bagian 12 |
| Domain tidak aktif saat penilaian | Domain sudah dibayar sampai 02/12/2027; matikan auto-renew tidak masalah |

## 18. Keputusan yang masih terbuka

1. **Frontend:** Vite + React (usulan) atau Next.js?
2. **Sendiri atau berdua?** (jika berdua: tabel kontribusi dan commit dari akun masing-masing)
3. **Object storage:** Supabase Storage, Cloudinary, atau R2?
4. **Bonus yang diambil:** GitHub Actions (+3), API di subdomain (+2), AWS/GCP (opsional, perlu kartu dan perhatian biaya)
5. **Konfirmasi dosen** atas pendaftaran objek
