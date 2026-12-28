"""Mengisi database dengan data riil SD Muhammadiyah PK Baturan.

Data di sini bersumber dari Dapodik/Kemendikdasmen, Sekolah Kita, panel
informasi Google, Instagram sekolah, situs resmi sekolah (arsip Wayback
Machine), dan pemberitaan 2026 (News UMS, Edukreatif, Muhammadiyah Colomadu,
Muhammadiyah Karanganyar, serta sumber lain yang dicatat di README repo).
Rangkuman data 27 Desember 2026 ada di Data_Website_SD_Muhammadiyah_Baturan.docx.
Data yang tidak diketahui ditandai "Belum tersedia" — tidak ada data sekolah
yang dikarang.

Foto kegiatan dan hero profil memakai berkas yang diberikan tim di
``backend/web/seed_images`` (salinan dari folder ``gambar/``). Placeholder
netral buatan tim hanya dipakai bila berkas gambar tidak tersedia.
"""

from datetime import datetime
from io import BytesIO
from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils import timezone
from PIL import Image, ImageDraw, ImageFont

from web.models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    Profil,
    TautanTerkait,
)

WARNA_UTAMA = (15, 81, 50)
WARNA_AKSEN = (196, 154, 70)
WARNA_NETRAL = (47, 98, 71)
SEED_IMAGE_DIR = Path(__file__).resolve().parents[2] / "seed_images"


def pasang_gambar_berkas(instance, field_name, nama_berkas, nama_tujuan):
    """Ganti gambar field dengan berkas dari ``seed_images`` bila perlu."""
    path = SEED_IMAGE_DIR / nama_berkas
    if not path.exists():
        return False
    isi = path.read_bytes()
    field = getattr(instance, field_name)
    upload_to = field.field.upload_to
    target = f"{upload_to}{nama_tujuan}" if upload_to else nama_tujuan
    if field.name == target:
        try:
            with field.storage.open(field.name, "rb") as tersimpan:
                if tersimpan.read() == isi:
                    return True
        except OSError:
            pass
    if field:
        field.delete(save=False)
    field.save(nama_tujuan, ContentFile(isi), save=False)
    return True


def gambar_png(teks, warna, ukuran, nama):
    image = Image.new("RGB", ukuran, warna)
    draw = ImageDraw.Draw(image)
    try:
        font = ImageFont.load_default(size=int(ukuran[1] * 0.06))
    except TypeError:
        font = ImageFont.load_default()
    bbox = draw.textbbox((0, 0), teks, font=font)
    w = bbox[2] - bbox[0]
    h = bbox[3] - bbox[1]
    draw.text(
        ((ukuran[0] - w) / 2, (ukuran[1] - h) / 2),
        teks,
        fill=(255, 255, 255),
        font=font,
    )
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    return ContentFile(buffer.getvalue(), name=nama)


class Command(BaseCommand):
    help = "Isi database dengan data riil SD Muhammadiyah PK Baturan."

    def handle(self, *args, **options):
        self.semai_profil()
        self.semai_pengurus()
        self.semai_layanan()
        self.semai_berita()
        self.semai_agenda()
        self.semai_tautan()
        self.stdout.write(self.style.SUCCESS("Data riil berhasil dimuat."))

    def semai_profil(self):
        nilai = Profil.objects.first()
        if nilai is None:
            nilai = Profil(nama="SD Muhammadiyah PK Baturan")
        nilai.nama = "SD Muhammadiyah PK Baturan"
        nilai.nama_terdaftar = "SD Muhammadiyah Baturan"
        nilai.akreditasi = "A"
        nilai.nama_singkat = "SDMPK Baturan"
        nilai.jenis = Profil.Jenis.AUM_PENDIDIKAN
        nilai.organisasi_induk = "PDM Muhammadiyah Kab. Karanganyar / PCM Colomadu"
        nilai.tagline = "Islami Unggul Berkarakter"
        nilai.tentang = (
            "SD Muhammadiyah Baturan merupakan sekolah dasar swasta berakreditasi A "
            "di Colomadu, Karanganyar, Jawa Tengah. Nama publiknya adalah "
            "SD Muhammadiyah Program Khusus (PK) Baturan.\n\n"
            "Pada 2026, siswa mengikuti Pesantren Ramadan bersama mahasiswa "
            "internasional Universitas Muhammadiyah Surakarta (UMS) dan belajar "
            "koding di kampus UMS. Para guru juga mengikuti pelatihan pembelajaran "
            "berbasis STEM."
        )
        nilai.sejarah = (
            "Pada tahun 1969, tiga tokoh, yaitu H. Prawirosasmoyo, "
            "H. Muhammad Kasban, dan H. Muhammad Sahid, mendirikan Sekolah "
            "Dasar Islam (SDI) di Baturan. Pada tahun 1978, Pimpinan Ranting "
            "Muhammadiyah (PRM) Baturan bersama ketiga tokoh tersebut "
            "mendeklarasikan SDI menjadi SD Muhammadiyah Baturan. Untuk "
            "mengikuti perkembangan dunia pendidikan, sekolah membuka Program "
            "Khusus pada tahun 2016, lalu pada tahun 2020 dikembangkan menjadi "
            "SD Muhammadiyah Program Khusus Reborn Baturan yang bertumpu pada "
            "penguatan Al-Islam dan Kemuhammadiyahan, unggul, dan berkarakter kuat."
        )
        nilai.visi = "Menjadi sekolah Islami, Unggul, dan Berkarakter Kuat."
        nilai.misi = (
            "Menghasilkan peserta didik yang berakhlak mulia, menegakkan sholat 5 waktu, pandai BTA, dan hafal 2 juz.\n"
            "Mewujudkan peserta didik yang menguasai SMER (Sains, Mathematic, English, Religius) pada era komputasi global.\n"
            "Menghasilkan peserta didik yang santun berkomunikasi dan berkarakter kuat pada era komunikasi global.\n"
            "Menumbuhkembangkan rasa kecintaan peserta didik pada kearifan dan budaya lokal."
        )
        nilai.alamat = (
            "Jl. Ketupat 4, Griyan RT 04/RW 01, Baturan, Kecamatan Colomadu, "
            "Kabupaten Karanganyar, Jawa Tengah 57171"
        )
        nilai.telepon = "(0271) 7653672"
        nilai.telepon_humas = "0859 5146 6102"
        nilai.email = "sd.muhammadiyah.baturan@gmail.com"
        nilai.jam_buka = (
            "Senin–Kamis 07.00–15.00; Jumat 07.00–14.00; "
            "Sabtu 07.00–10.00; Minggu tutup"
        )
        nilai.jam_layanan = ""
        nilai.angka1_label = "NPSN"
        nilai.angka1_nilai = "20312247"
        nilai.angka2_label = "Luas tanah"
        nilai.angka2_nilai = "1.750 m²"
        nilai.angka3_label = "Berdiri sejak"
        nilai.angka3_nilai = "1969"
        nilai.save()
        if pasang_gambar_berkas(nilai, "gambar_utama", "profil-hero.jpg", "profil-hero.jpg"):
            nilai.save()
        elif not nilai.gambar_utama:
            nilai.gambar_utama.save(
                "profil-hero.png",
                gambar_png(
                    "SD Muhammadiyah PK Baturan",
                    WARNA_UTAMA,
                    (1600, 900),
                    "profil-hero.png",
                ),
                save=True,
            )
        self.stdout.write("  Profil: selesai")

    def semai_pengurus(self):
        Pengurus.objects.update_or_create(
            nama="Hervian Prasetyo, M.Pd.",
            defaults={
                "jabatan": "Kepala Sekolah",
                "periode": "",
                "urutan": 1,
            },
        )
        Pengurus.objects.filter(nama="H. Bejo Amir").delete()
        self.stdout.write("  Pengurus: selesai")

    def semai_layanan(self):
        data = [
            {
                "nama": "Program Tahfidz & BTQ",
                "ringkasan": (
                    "Program menghafal Al-Qur'an dan Baca Tulis Al-Qur'an dengan "
                    "24 jam pelajaran per minggu serta target hafalan bertahap."
                ),
                "deskripsi": (
                    "SD Muhammadiyah PK Baturan memprioritaskan pembelajaran Al-Islam "
                    "dan Kemuhammadiyahan (AIK). Program Tahfidz dan BTQ memakai "
                    "kombinasi pendekatan klasikal dan individual dengan metode tasmi' "
                    "(mendengarkan), talaqi (menirukan), tikrar (mengulang hingga hafal), "
                    "dan murojaah (mengulang hafalan). Pembelajaran didukung Buku Iqro "
                    "terbitan AMM dan Al-Qur'an. Target hafalan disusun bertahap dari "
                    "Juz 1 hingga Juz 30, ditutup munaqosah dan wisuda pada akhir jenjang."
                ),
                "warna": WARNA_UTAMA,
                "berkas": "layanan-tahfidz-btq.jpeg",
                "tujuan": "tahfidz-btq.jpeg",
            },
            {
                "nama": "Pembelajaran AIK",
                "ringkasan": (
                    "Penguatan Al-Islam dan Kemuhammadiyahan sebagai pondasi "
                    "keimanan peserta didik."
                ),
                "deskripsi": (
                    "Pembelajaran AIK (Al-Islam dan Kemuhammadiyahan) menjadi ciri "
                    "sekolah yang Islami, unggul, dan berkarakter. Program ini membangun "
                    "tiga pondasi: nilai keimanan kepada Allah berdasarkan Al-Qur'an dan "
                    "Sunnah, kecintaan menghafal dan mengamalkan Al-Qur'an, serta "
                    "kecintaan pada ilmu pengetahuan yang mencakup sains, matematika, "
                    "dan bahasa."
                ),
                "warna": WARNA_NETRAL,
                "berkas": "layanan-pembelajaran-aik.jpeg",
                "tujuan": "pembelajaran-aik.jpeg",
            },
            {
                "nama": "Kurikulum SMER",
                "ringkasan": (
                    "Penguasaan Sains, Mathematics, English, dan Religius "
                    "pada era komputasi global."
                ),
                "deskripsi": (
                    "Kurikulum SMER (Sains, Mathematics, English, Religious) diarahkan "
                    "agar peserta didik mampu bersaing pada era komputasi global. "
                    "Penguasaan sains dan matematika dibarengi kemampuan berbahasa Inggris "
                    "serta nilai-nilai religius Islam sebagai pondasi karakter."
                ),
                "warna": WARNA_AKSEN,
            },
            {
                "nama": "Literasi Digital bersama UMS",
                "ringkasan": (
                    "Pelatihan literasi digital dan koding bersama "
                    "Fakultas Informatika UMS."
                ),
                "deskripsi": (
                    "Sekolah membuka kesempatan bagi siswa untuk mengikuti "
                    "pelatihan koding bersama dosen FKI Universitas "
                    "Muhammadiyah Surakarta (UMS). Pada kegiatan 17 April 2026, "
                    "sebanyak 31 siswa kelas V didampingi dua guru mengikuti "
                    "pelatihan koding berbasis pembelajaran mendalam di "
                    "Laboratorium Rekayasa Perangkat Lunak, lantai 3 Gedung J "
                    "FKI UMS. Program ini memperkenalkan keterampilan berpikir "
                    "komputasional dan literasi digital sejak jenjang sekolah dasar."
                ),
                "warna": WARNA_AKSEN,
                "berkas": "layanan-literasi-digital.png",
                "tujuan": "literasi-digital.png",
            },
            {
                "nama": "Ekstrakurikuler Tapak Suci",
                "ringkasan": (
                    "Ekstrakurikuler pencak silat Tapak Suci; status dan jadwal "
                    "terbaru belum terkonfirmasi."
                ),
                "deskripsi": (
                    "SD Muhammadiyah PK Baturan mencantumkan ekstrakurikuler "
                    "Tapak Suci sebagai bagian dari kegiatan sekolah. Rincian "
                    "status, deskripsi, dan jadwal terbaru belum terkonfirmasi "
                    "kepada sekolah."
                ),
                "warna": WARNA_NETRAL,
                "berkas": "layanan-tapak-suci.jpeg",
                "tujuan": "tapak-suci.jpeg",
            },
            {
                "nama": "Pendaftaran Peserta Didik Baru",
                "ringkasan": (
                    "Informasi Penerimaan Murid Baru (SPMB) tahun ajaran 2027/2028."
                ),
                "deskripsi": (
                    "Sekolah menyiapkan penerimaan murid baru tahun ajaran "
                    "2027/2028 (SPMB 2027/2028). Status pendaftaran, jadwal, "
                    "biaya, persyaratan, dan tautan formulir belum terkonfirmasi. "
                    "Untuk informasi terbaru, hubungi Humas sekolah di "
                    "0859 5146 6102 atau kunjungi Instagram "
                    "@sdmuhprogramkhususbaturan."
                ),
                "warna": WARNA_NETRAL,
                "berkas": "layanan-ppdb.jpeg",
                "tujuan": "ppdb.jpeg",
            },
        ]
        for urutan, item in enumerate(data, start=1):
            layanan, _ = Layanan.objects.update_or_create(
                nama=item["nama"],
                defaults={
                    "ringkasan": item["ringkasan"],
                    "deskripsi": item["deskripsi"],
                    "urutan": urutan,
                },
            )
            berkas = item.get("berkas")
            if not berkas:
                if layanan.gambar:
                    layanan.gambar.delete(save=False)
                layanan.gambar = ""
                layanan.save()
            elif pasang_gambar_berkas(
                layanan, "gambar", berkas, item["tujuan"]
            ):
                layanan.save()
            elif not layanan.gambar:
                layanan.gambar.save(
                    f"layanan-{urutan}.png",
                    gambar_png(
                        item["nama"], item["warna"], (800, 500), f"layanan-{urutan}.png"
                    ),
                    save=True,
                )
        self.stdout.write("  Layanan/Program: selesai")

    def semai_berita(self):
        judul_lama = [
            "10 Hari Menuju Berkah Ramadhan",
            "Jumat Bersih",
            "Adab adalah Ilmu yang Pertama Kali Diajarkan",
            "Peduli Lingkungan di September Ceria",
        ]
        Berita.objects.filter(
            judul__in=judul_lama,
            isi__contains="arsip halaman berita tersebut tidak tersimpan lengkap",
        ).delete()
        Berita.objects.filter(
            judul__in=[
                "Pesantren Ramadhan Bersama Mahasiswa Asing UMS",
                "Pelatihan Koding di Fakultas Informatika UMS",
            ]
        ).delete()

        data = [
            {
                "slug": "pesantren-ramadhan-2026",
                "judul": "Pesantren Ramadan bersama mahasiswa internasional",
                "ringkasan": (
                    "Sebanyak 144 siswa mengikuti Pesantren Ramadan bersama "
                    "mahasiswa internasional UMS di SD Muhammadiyah PK Baturan, "
                    "Colomadu."
                ),
                "isi": (
                    "Pada 11 Maret 2026, sebanyak 144 siswa SD Muhammadiyah PK "
                    "Baturan, Colomadu, mengikuti Pesantren Ramadan. Mahasiswa "
                    "internasional Universitas Muhammadiyah Surakarta (UMS) turut "
                    "hadir untuk menyampaikan materi dakwah kepada siswa.\n\n"
                    "Kegiatan ini diliput oleh News UMS dan Muhammadiyah Colomadu. "
                    "Tanggal terbit mengikuti waktu publikasi News UMS, sedangkan "
                    "tanggal kegiatan tercatat 11 Maret 2026."
                ),
                "sumber": [
                    {
                        "nama": "News UMS",
                        "url": (
                            "https://news.ums.ac.id/id/berita/mahasiswa-asing-ums-"
                            "gaungkan-dakwah-internasional-di-sd-muhammadiyah-pk-"
                            "baturan-colomadu/"
                        ),
                    },
                    {
                        "nama": "Muhammadiyah Colomadu",
                        "url": (
                            "https://muhammadiyahcolomadu.or.id/keseruan-siswa-sd-"
                            "muhammadiyah-pk-baturan-belajar-islam-global-bareng-"
                            "mahasiswa-luar-negeri"
                        ),
                    },
                ],
                "berkas": "berita-pesantren-ramadhan.jpg",
                "tujuan": "pesantren-ramadhan-2026.jpg",
                "tanggal": datetime(
                    2026, 3, 12, 20, 29, tzinfo=timezone.get_current_timezone()
                ),
            },
            {
                "slug": "pelatihan-koding-ums-2026",
                "judul": "Siswa kelas V belajar koding di UMS",
                "ringkasan": (
                    "Sebanyak 31 siswa kelas V dan dua guru mengikuti pelatihan "
                    "koding berbasis pembelajaran mendalam di Laboratorium RPL FKI UMS."
                ),
                "isi": (
                    "Pada 17 April 2026, dosen FKI UMS melatih 31 siswa kelas V "
                    "SD Muhammadiyah PK Baturan dalam kegiatan koding berbasis "
                    "pembelajaran mendalam. Dua guru mendampingi siswa di "
                    "Laboratorium Rekayasa Perangkat Lunak, lantai 3 Gedung J "
                    "FKI UMS.\n\n"
                    "Kegiatan ini diliput oleh News UMS dan Edukreatif. Tanggal "
                    "terbit mengikuti waktu publikasi News UMS."
                ),
                "sumber": [
                    {
                        "nama": "News UMS",
                        "url": (
                            "https://news.ums.ac.id/id/berita/dosen-fki-ums-"
                            "laksanakan-pengabdian-masyarakat-melalui-pelatihan-"
                            "coding-berbasis-deep-learning-untuk-siswa-sd/"
                        ),
                    },
                    {
                        "nama": "Edukreatif",
                        "url": (
                            "https://edukreatif.id/2026/04/21/dosen-fki-ums-gelar-"
                            "pengabdian-masyarakat-pendampingan-coding-berbasis-"
                            "deep-learning-bagi-siswa-sd-muhammadiyah-pk-baturan/"
                        ),
                    },
                ],
                "berkas": "berita-koding-kelas-v.jpg",
                "tujuan": "pelatihan-koding-ums-2026.jpg",
                "tanggal": datetime(
                    2026, 4, 18, 10, 16, tzinfo=timezone.get_current_timezone()
                ),
            },
            {
                "slug": "pelatihan-stem-guru-2026",
                "judul": "Guru mengikuti pelatihan pembelajaran berbasis STEM",
                "ringkasan": (
                    "Para guru mengikuti pelatihan pembelajaran mendalam berbasis "
                    "STEM bersama UMS di sekolah."
                ),
                "isi": (
                    "Pada 27 November 2026, guru SD Muhammadiyah PK Baturan "
                    "mengikuti pelatihan bersama Universitas Muhammadiyah Surakarta "
                    "(UMS) di sekolah. Pelatihan membahas penerapan pembelajaran "
                    "mendalam yang memadukan sains, teknologi, teknik, dan "
                    "matematika (STEM).\n\n"
                    "Kegiatan ini diliput oleh News UMS. Tanggal terbit mengikuti "
                    "waktu publikasi News UMS."
                ),
                "sumber": [
                    {
                        "nama": "News UMS",
                        "url": (
                            "https://news.ums.ac.id/id/berita/ums-perkuat-"
                            "kompetensi-guru-sd-muhammadiyah-pk-baturan-melalui-"
                            "pembelajaran-deep-learning-berbasis-stem/"
                        ),
                    },
                ],
                "berkas": "berita-pelatihan-stem.jpg",
                "tujuan": "pelatihan-stem-guru-2026.jpg",
                "tanggal": datetime(
                    2026, 12, 1, 16, 8, tzinfo=timezone.get_current_timezone()
                ),
            },
        ]
        for item in data:
            berita, _ = Berita.objects.update_or_create(
                slug=item["slug"],
                defaults={
                    "judul": item["judul"],
                    "ringkasan": item["ringkasan"],
                    "isi": item["isi"],
                    "sumber": item["sumber"],
                    "tanggal_terbit": item["tanggal"],
                    "status": Berita.Status.TERBIT,
                },
            )
            if pasang_gambar_berkas(
                berita, "gambar_sampul", item["berkas"], item["tujuan"]
            ):
                berita.save()
            elif not berita.gambar_sampul:
                berita.gambar_sampul.save(
                    item["slug"] + ".png",
                    gambar_png(
                        item["judul"], WARNA_NETRAL, (1200, 675), item["slug"] + ".png"
                    ),
                    save=True,
                )
        self.stdout.write("  Berita: selesai")

    def semai_agenda(self):
        agenda_lama = [
            "Pendirian Sekolah Dasar Islam (SDI) Baturan",
            "Deklarasi menjadi SD Muhammadiyah Baturan",
            "Pembukaan Program Khusus",
            "Pengembangan menjadi SD Muhammadiyah PK Reborn Baturan",
            "Pesantren Ramadhan bersama mahasiswa asing UMS",
            "Pelatihan koding di Fakultas Informatika UMS",
        ]
        Agenda.objects.filter(nama_kegiatan__in=agenda_lama).delete()

        kegiatan = [
            (
                "Pesantren Ramadan bersama mahasiswa internasional UMS",
                datetime(2026, 3, 11, 0, 0, tzinfo=timezone.get_current_timezone()),
                "SD Muhammadiyah PK Baturan, Colomadu",
                "Jam mulai belum tersedia. Diikuti 144 siswa; sumber News UMS "
                "dan Muhammadiyah Colomadu.",
            ),
            (
                "Pelatihan koding siswa kelas V di UMS",
                datetime(2026, 4, 17, 0, 0, tzinfo=timezone.get_current_timezone()),
                "Laboratorium Rekayasa Perangkat Lunak, lantai 3 Gedung J FKI UMS",
                "Jam mulai belum tersedia. Diikuti 31 siswa kelas V dan dua guru "
                "pendamping; sumber News UMS dan Edukreatif.",
            ),
            (
                "Pelatihan pembelajaran berbasis STEM untuk guru",
                datetime(2026, 11, 27, 0, 0, tzinfo=timezone.get_current_timezone()),
                "SD Muhammadiyah PK Baturan",
                "Jam mulai belum tersedia. Guru mengikuti pelatihan bersama UMS; "
                "sumber News UMS.",
            ),
        ]
        for nama, waktu, tempat, keterangan in kegiatan:
            Agenda.objects.update_or_create(
                nama_kegiatan=nama,
                defaults={
                    "waktu_mulai": waktu,
                    "tempat": tempat,
                    "keterangan": keterangan,
                },
            )
        self.stdout.write("  Agenda: selesai")

    def semai_tautan(self):
        tautan = [
            ("PP Muhammadiyah", "https://muhammadiyah.or.id", 1),
            ("PDM Karanganyar", "https://muhammadiyahkaranganyar.or.id/", 2),
            ("PCM Colomadu", "https://muhammadiyahcolomadu.or.id", 3),
            (
                "Situs Resmi Sekolah",
                "http://sdmuhammadiyah-pkbaturan.sch.id/",
                6,
            ),
            (
                "Instagram Resmi SDMPK Baturan",
                "https://www.instagram.com/sdmuhprogramkhususbaturan/",
                4,
            ),
            (
                "YouTube SDMPK Baturan",
                "https://www.youtube.com/channel/UCYhr89teUZNzDgPXA1sFTiA",
                5,
            ),
            (
                "Lokasi di Google Maps",
                "https://www.google.com/maps/search/?api=1&query=SD+Muhammadiyah+PK+Baturan+Colomadu",
                7,
            ),
        ]
        for nama, url, urutan in tautan:
            TautanTerkait.objects.update_or_create(
                nama=nama, defaults={"url": url, "urutan": urutan}
            )
        self.stdout.write("  Tautan terkait: selesai")