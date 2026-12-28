# Kebutuhan Data & Pelacak Sumber – Website SD Muhammadiyah PK Baturan

*Tugas 2 TIF1336 · Danar Tri Prayoga · Dibuat 12 Desember 2026 · Status diperbarui 27 Desember 2026*

Dokumen kerja untuk mengumpulkan **data riil bersumber**. Rincian lengkap sumber dan tanggal pengambilan untuk README dicatat di [`README.md`](README.md) (tabel sumber data). Status di bawah sudah disinkronkan dengan tabel tersebut.

## Aturan dasar

1. Tampilkan hanya data yang **ada sumbernya**. Data dikarang dan disajikan seolah riil = **−10**.
2. Data tidak ditemukan → **kosongkan atau tulis "Belum tersedia"**. Jangan menebak, jangan merumuskan sendiri.
3. Data pribadi (HP pribadi, alamat rumah, NIK) **tidak boleh** tampil. Pakai kontak resmi sekretariat atau nomor Humas resmi yang sudah dipublikasikan sekolah.
4. **Foto anak/siswa dengan wajah dapat dikenali** dan data siswa (nama, foto, kondisi) **tidak boleh** tampil tanpa izin tertulis sekolah (−10).
5. Jangan menyalin artikel utuh, foto, atau ulasan milik orang lain. Ringkas dengan kata sendiri, cantumkan sumber dan tautan, beri kredit foto.
6. Jangan scraping otomatis (mis. Google Maps). Salin data yang dibutuhkan secara manual.
7. Di model Django, jadikan field data yang mungkin kosong **opsional** (`blank=True`) agar UI bisa menampilkan "Belum tersedia".

**Sumber yang layak dicari:** Dapodik (referensi.data.kemendikdasmen.go.id), situs/medsos resmi sekolah, situs PCM Colomadu dan PDM Karanganyar (mis. portal Muhammadiyah Karanganyar), Suara Muhammadiyah, media lokal, publikasi UMS, pengurus sekolah (wawancara/tertulis).

**Status:** ☐ belum dicari · ◐ sebagian · ☑ didapat dan terverifikasi · ✖ tidak ada (pakai "Belum tersedia")

---

## 1. Profil (hanya satu baris)

| # | Data | Sumber yang disarankan | Jika tidak ada | Status | Sumber (URL/narasumber) | Tgl diambil |
|---|---|---|---|---|---|---|
| 1.1 | Nama resmi | Dapodik, papan nama | Pakai nama di sumber resmi | ☑ | Dapodik – referensi.data.kemendikdasmen.go.id/satpen/detail/20312247; nama publik "SD Muhammadiyah PK Baturan" dari dokumen data 27 Des 2026 | 27 Des 2026 |
| 1.2 | Nama singkat | Dari nama resmi | Singkat sendiri dan jelas, bukan data | ☑ | Turunan dari nama resmi ("SDMPK Baturan") | 12 Des 2026 |
| 1.3 | Jenis | Pasti: AUM pendidikan | – | ☑ | Ketentuan tugas (pilihan jenis) | 12 Des 2026 |
| 1.4 | Organisasi induk (PCM/PDM) | Situs/medsos PCM Colomadu, PDM Karanganyar | "Belum tersedia" sampai terkonfirmasi | ☑ | Dapodik; kop dokumen asesmen PCM Colomadu | 12 Des 2026 |
| 1.5 | Tagline | Dari sekolah | Kosongkan atau nama sekolah saja | ☑ | Arsip situs resmi (Wayback Machine) | 12 Des 2026 |
| 1.6 | Tentang | Situs/medsos resmi, publikasi, berita | Ringkas dari sumber yang ada, kata sendiri | ☑ | Dua paragraf dari dokumen data 27 Des 2026 (profil + kegiatan 2026) | 27 Des 2026 |
| 1.7 | Sejarah | Sekolah, arsip PCM, publikasi | "Belum tersedia" | ☑ | Arsip situs resmi (Wayback Machine) | 12 Des 2026 |
| 1.8 | Visi | Dokumen resmi, spanduk, medsos resmi | "Belum tersedia" (jangan merumuskan sendiri) | ☑ | Arsip situs resmi (Wayback Machine) | 12 Des 2026 |
| 1.9 | Misi (satu per baris) | Dokumen resmi | "Belum tersedia" | ☑ | Arsip situs resmi (Wayback Machine) | 12 Des 2026 |
| 1.10 | Alamat | Dapodik, sumber resmi | Pakai yang tertera di sumber resmi | ☑ | Dapodik; Data Referensi; dokumen data 27 Des 2026 | 27 Des 2026 |
| 1.11 | Kode pos | Dapodik, sumber resmi | Hilangkan dari tampilan | ☑ | Dapodik/Data Referensi (57171) | 27 Des 2026 |
| 1.12 | Telepon dan email resmi | Sekretariat resmi | "Belum tersedia" (arahkan ke formulir) | ☑ | Dapodik/Data Referensi: (0271) 7653672, sd.muhammadiyah.baturan@gmail.com; Humas resmi 0859 5146 6102 dari panel Google/Instagram | 27 Des 2026 |
| 1.13 | Jam buka sekolah & jam layanan (opsional) | Sekolah, panel informasi Google | Kosongkan | ◐ | Jam buka menurut Google: Senin–Kamis 07.00–15.00, Jumat 07.00–14.00, Sabtu 07.00–10.00, Minggu tutup. Jam layanan tata usaha belum terkonfirmasi | 27 Des 2026 |
| 1.14 | Gambar utama (hero) | Foto asli bersumber/milik sendiri | Gambar netral yang jelas bukan dokumentasi | ☑ | `foto_papan_nama_sekolah.jpg` (berkas tim) dipakai untuk Beranda & Profil; placeholder netral hanya cadangan | 27 Des 2026 |
| 1.15 | **Angka penting 1** (label + nilai) | Dapodik: jumlah siswa | Nilai "Belum tersedia" | ✖ | Jumlah siswa belum tersedia (Dapodik butuh JS); dipakai angka bersumber lain: NPSN | 12 Des 2026 |
| 1.16 | **Angka penting 2** | Dapodik: jumlah guru | Nilai "Belum tersedia" | ✖ | Jumlah guru belum tersedia; dipakai angka bersumber lain: luas tanah 1.750 m² | 12 Des 2026 |
| 1.17 | **Angka penting 3** | Dapodik: jumlah rombel | Nilai "Belum tersedia" | ✖ | Jumlah rombel belum tersedia; dipakai angka bersumber lain: berdiri sejak 1969 (koreksi tim) | 27 Des 2026 |
| 1.18 | NPSN | Dapodik | "Belum tersedia" | ☑ | Dapodik (20312247) | 12 Des 2026 |
| 1.19 | Akreditasi | Sumber resmi | Hilangkan | ☑ | A — Data Referensi Kemendikdasmen; Sekolah Kita; dokumen data 27 Des 2026 | 27 Des 2026 |

Catatan: ketentuan meminta tiga angka penting berupa **label + nilai**. Angka harus riil. Jumlah siswa/guru/rombel belum dikonfirmasi sekolah, sehingga ditampilkan angka riil lain yang bersumber (NPSN, luas tanah, tahun berdiri) — bukan angka tebakan. Angka 144 siswa (Pesantren Ramadan) dan 31 siswa (pelatihan koding) adalah peserta kegiatan, **bukan** total siswa sekolah.

## 2. Pengurus

| # | Data | Sumber | Jika tidak ada | Status | Sumber | Tgl |
|---|---|---|---|---|---|---|
| 2.1 | Kepala sekolah: nama, jabatan, periode | Portal resmi Muhammadiyah Karanganyar, Dapodik, situs sekolah | Tampilkan hanya yang terpublikasi | ◐ | Ejaan berbeda di Muhammadiyah Karanganyar: "Hervian Prasetyo, M.Pd." (13 Mar & 21 Apr 2026) dan "Hervian Prasetya" (1 Des 2026); periode belum tersedia | 27 Des 2026 |
| 2.2 | Pengurus/guru lain: nama, jabatan, periode | Sumber resmi | **Jangan buat kartu** untuk jabatan tanpa sumber | ◐ | Guru lain belum tersedia; data kepala sekolah sebelumnya (H. Bejo Amir) dihapus dari tampilan/seed sesuai keputusan tim | 27 Des 2026 |
| 2.3 | Foto pengurus | Hanya dengan izin | Pakai ikon inisial | ✖ | Tidak ada foto berizin; UI memakai ikon inisial | 12 Des 2026 |
| 2.4 | Urutan tampil | Ditentukan sendiri | – | ☑ | Ditentukan sendiri | 12 Des 2026 |

## 3. Layanan / Program

| # | Data (per program) | Sumber | Jika tidak ada | Status | Sumber | Tgl |
|---|---|---|---|---|---|---|
| 3.1 | Program 1: nama, ringkasan, deskripsi, jenjang | Situs/medsos resmi, berita, brosur | Buat program hanya yang bersumber | ◐ | Arsip situs resmi; status/deskripsi/jadwal terbaru perlu konfirmasi sekolah | 27 Des 2026 |
| 3.2 | Program 2 | idem | idem | ◐ | Arsip situs resmi; perlu konfirmasi | 27 Des 2026 |
| 3.3 | Program 3 | idem | idem | ◐ | Arsip situs resmi; perlu konfirmasi | 27 Des 2026 |
| 3.4 | Program 4 (jika ada) | idem | idem | ◐ | Berita pelatihan koding UMS 2026 (News UMS & Edukreatif); arsip situs resmi | 27 Des 2026 |
| 3.5 | Gambar tiap program | Foto asli dengan kredit | Ikon/gambar netral; jangan foto stok sebagai dokumentasi | ◐ | Berkas dari tim (`gambar/` → `seed_images/`): Tahfidz & BTQ, AIK, Literasi Digital, Tapak Suci, PPDB; Kurikulum SMER tanpa gambar (fallback teks). Izin/kredit & poster PPDB 2023 perlu diverifikasi | 27 Des 2026 |

Catatan: minimal tampilkan **3 program** di Beranda. Kalau yang bersumber kurang dari 3, tampilkan yang ada. (Seed: 6 program.) Program Tapak Suci dan PPDB/SPMB 2027–2028 sudah dirapikan sesuai dokumen data 27 Des 2026; rincian status/jadwal masih menunggu konfirmasi sekolah.

## 4. Berita

| # | Data (per berita) | Sumber | Jika tidak ada | Status | Sumber (URL asli) | Tgl diambil |
|---|---|---|---|---|---|---|
| 4.1 | Berita 1: judul, tanggal terbit, ringkasan, isi, gambar sampul | Portal Muhammadiyah Karanganyar, Suara Muhammadiyah, media lokal, medsos resmi, publikasi UMS | Tampilkan hanya yang ada | ☑ | Kegiatan 11 Mar 2026, terbit 12 Mar 2026 20.29 WIB; News UMS (https://news.ums.ac.id/id/berita/mahasiswa-asing-ums-gaungkan-dakwah-internasional-di-sd-muhammadiyah-pk-baturan-colomadu/); Muhammadiyah Colomadu (https://muhammadiyahcolomadu.or.id/keseruan-siswa-sd-muhammadiyah-pk-baturan-belajar-islam-global-bareng-mahasiswa-luar-negeri) | 27 Des 2026 |
| 4.2 | Berita 2 | idem | idem | ☑ | Kegiatan 17 Apr 2026, terbit 18 Apr 2026 10.16 WIB; News UMS (https://news.ums.ac.id/id/berita/dosen-fki-ums-laksanakan-pengabdian-masyarakat-melalui-pelatihan-coding-berbasis-deep-learning-untuk-siswa-sd/); Edukreatif (https://edukreatif.id/2026/04/21/dosen-fki-ums-gelar-pengabdian-masyarakat-pendampingan-coding-berbasis-deep-learning-bagi-siswa-sd-muhammadiyah-pk-baturan/) | 27 Des 2026 |
| 4.3 | Berita 3 | idem | idem | ☑ | Kegiatan 27 Nov 2026, terbit 1 Des 2026 16.08 WIB; News UMS (https://news.ums.ac.id/id/berita/ums-perkuat-kompetensi-guru-sd-muhammadiyah-pk-baturan-melalui-pembelajaran-deep-learning-berbasis-stem/) | 27 Des 2026 |
| 4.4 | Berita 4+ (opsional) | idem | idem | ✖ | Belum ada sumber berbeda lainnya | 27 Des 2026 |

Aturan berita: **ringkas dengan kata sendiri**, cantumkan **sumber dan tautan asli** di halaman berita, jangan salin artikel utuh, beri kredit untuk foto. Kolom `status` isi `terbit` hanya untuk yang sudah tayang di sumber. Contoh **berita draf** dan **berita bertanggal masa depan** tersedia di test (bukan data seed).

## 5. Agenda

| # | Data | Sumber | Jika tidak ada | Status | Sumber | Tgl |
|---|---|---|---|---|---|---|
| 5.1 | Agenda terlaksana: nama, waktu, tempat, keterangan | Berita yang sudah terbit, medsos resmi | Ambil dari berita bersumber | ☑ | Tiga kegiatan 2026 (11 Mar, 17 Apr, 27 Nov); jam mulai belum tersedia; lihat bagian 4 | 27 Des 2026 |
| 5.2 | Agenda akan datang: nama, waktu, tempat, keterangan | Kalender akademik resmi, pengumuman sekolah | **Jangan tampilkan tanggal tanpa sumber.** Tampilkan "Belum ada agenda terjadwal" | ✖ | Belum ada sumber agenda mendatang; UI menampilkan "Belum ada agenda terjadwal" | 27 Des 2026 |

## 6. Tautan terkait

| # | Data | Sumber | Jika tidak ada | Status | URL | Dicek bisa dibuka? |
|---|---|---|---|---|---|---|
| 6.1 | PP Muhammadiyah | https://muhammadiyah.or.id | – (wajib sesuai ketentuan) | ☑ | https://muhammadiyah.or.id | ☑ 27 Des 2026 |
| 6.2 | Website/medsos PCM Colomadu | Pencarian resmi | Hilangkan jika tidak ada | ☑ | https://muhammadiyahcolomadu.or.id | ☑ 27 Des 2026 |
| 6.3 | Website/medsos PDM Karanganyar | Pencarian resmi | Hilangkan jika tidak ada | ☑ | https://muhammadiyahkaranganyar.or.id/ | ☑ 27 Des 2026 |

Semua URL **harus bisa dibuka**. Tautan media sosial resmi sekolah yang dicantumkan di seed: Instagram `@sdmuhprogramkhususbaturan` (https://www.instagram.com/sdmuhprogramkhususbaturan/), YouTube SDMPK Baturan, dan lokasi Google Maps (https://www.google.com/maps/search/?api=1&query=SD+Muhammadiyah+PK+Baturan+Colomadu). Situs sekolah `sdmuhammadiyah-pkbaturan.sch.id` masih berstatus belum terverifikasi aktif.

## 7. Pesan masuk

Tidak butuh data luar. Datang dari formulir `/kontak`. Siapkan 2–3 pesan contoh **hanya untuk demo** (isi netral, jangan data pribadi nyata), dan hapus setelah demo bila perlu.

## 8. Logo, foto, dan izin

| # | Data | Sumber | Jika tidak ada | Status |
|---|---|---|---|---|
| 8.1 | Logo Muhammadiyah | Wikimedia Commons, **tanpa diubah** | Wajib dipakai, plus atribusi persis di footer | ☑ |
| 8.2 | Atribusi logo (teks persis) | "Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0" | – | ☑ |
| 8.3 | Logo sekolah | Sekolah | **Jangan dipakai tanpa izin.** Pakai teks nama atau ikon netral | ☑ berkas tim `logo_sekolah.jpg` dipakai di Profil; izin tertulis tetap perlu diarsipkan |
| 8.4 | Foto kegiatan | Sekolah atau milik sendiri | Tanpa wajah anak yang dikenali, kecuali izin tertulis | ◐ Berkas dari tim dipakai (termasuk pengganti koding & pesantren, hero papan nama); ada foto siswa & poster PPDB bernomor HP — pastikan izin tertulis dan verifikasi |
| 8.5 | Surat persetujuan website (bonus +5, opsional) | Pengurus | Tidak diambil; bonus saja | ☐ |
| 8.6 | Nama pengurus pemberi izin (jika ada) | Pengurus | Kosongkan di README | ☐ |

## 9. Teks tetap (bukan data sekolah)

- Footer: "Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi SD Muhammadiyah PK Baturan." (ganti hanya dengan persetujuan tertulis pengurus)
- Atribusi logo (lihat 8.2) dan kredit foto.

## 10. Tabel sumber untuk README

Tabel sumber lengkap (data → sumber → tanggal diambil) sudah disalin dan diverifikasi di `README.md` pada bagian **Tabel sumber data**.

**Bagian yang "Belum tersedia" dan alasannya** (juga dicatat di README):

| Data | Alasan |
|---|---|
| Jumlah siswa, guru, dan rombel | Belum dikonfirmasi sekolah; 144/31 hanya peserta kegiatan dan tidak dipakai sebagai statistik sekolah |
| Periode jabatan & ejaan resmi kepala sekolah | Sumber 2026 menulis "Hervian Prasetyo, M.Pd." dan "Hervian Prasetya"; periode jabatan belum tersedia |
| Jam layanan tata usaha | Google hanya mencantumkan jam buka lokasi; jam layanan TU belum terkonfirmasi |
| Agenda akan datang | Belum ada sumber agenda mendatang; tiga kegiatan 2026 yang tercatat sudah berlangsung |
| Visi, misi, sejarah versi situs 2026 | Situs aktif tetapi dibatasi `robots.txt`; arsip 2022–2024 tetap menjadi sumber |
| Status/deskripsi/jadwal terbaru program | Program Tahfidz, BTQ, AIK, dan Tapak Suci masih memakai arsip; perlu konfirmasi sekolah |
| Detail SPMB 2027/2028 | Status pendaftaran, jadwal, biaya, persyaratan, dan formulir belum terkonfirmasi |
| Data pengurus/guru lain & foto resmi | Tidak ditemukan sumbernya; hanya kepala sekolah yang dapat ditampilkan, tanpa foto |
| Izin publikasi & persetujuan pengurus | Surat persetujuan, nama pemberi izin, dan izin foto/logo belum tersedia |
| Isi empat judul berita arsip | Arsip halaman berita tidak tersimpan lengkap; diganti tiga berita 2026 yang bersumber |

## 11. Rencana pengumpulan

| Langkah | Target | Status |
|---|---|---|
| Cari Dapodik (NPSN, alamat, jumlah siswa/guru/rombel) | 12–13 Des | Selesai sebagian (jumlah siswa/guru/rombel menunggu konfirmasi sekolah) |
| Cari PCM/PDM induk dan pengurus | 13–14 Des | Selesai |
| Kumpulkan berita bersumber (min. 3) dan agenda terlaksana | 14–16 Des | Selesai (3 berita + 3 agenda 2026 dari dokumen data 27 Des 2026) |
| Cari visi/misi/sejarah; kalau tidak ada, tandai "Belum tersedia" | 14–16 Des | Selesai (arsip; versi 2026 perlu konfirmasi) |
| Uji semua URL tautan terkait | 16 Des | Selesai 27 Des 2026 |
| Siapkan `seed_data` dari tabel yang sudah terisi | 16–17 Des | Selesai; diperbarui dari dokumen data 27 Des 2026 |
| Masukkan gambar dari folder `gambar/` | 27 Des | Selesai untuk 5 Layanan + 3 Berita, logo sekolah di Profil, dan screenshot Instagram di Kontak; SMER tanpa gambar |
| (Opsional) Hubungi sekolah untuk melengkapi dan minta izin tertulis | Paralel, sampai 24 Des | Belum diambil (opsional); izin foto/logo masih perlu dipastikan |
