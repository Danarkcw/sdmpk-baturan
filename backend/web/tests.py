import tempfile
from datetime import timedelta
from io import BytesIO
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.test import override_settings
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from web.models import Agenda, Berita, Layanan, PesanMasuk, Profil, TautanTerkait


User = get_user_model()


def buat_gambar_png(nama="tes.png", warna=(15, 81, 50)):
    buffer = BytesIO()
    Image.new("RGB", (320, 180), warna).save(buffer, format="PNG")
    return ContentFile(buffer.getvalue(), name=nama)


class DataDasar:
    @classmethod
    def buat_data_dasar(cls):
        profil = Profil.objects.create(
            nama="SD Muhammadiyah PK Baturan",
            nama_singkat="SDMPK Baturan",
            jenis="AUM_PENDIDIKAN",
            organisasi_induk="PDM Kab. Karanganyar / PCM Colomadu",
            tagline="Islami Unggul Berkarakter",
            tentang="Sekolah dasar Islam swasta binaan Muhammadiyah.",
        )
        layanan = Layanan.objects.create(
            nama="Program Tahfidz & BTQ",
            ringkasan="Hafalan Al-Qur'an dan Baca Tulis Al-Qur'an.",
            deskripsi="Program menghafal Juz 29–30 dan BTQ.",
        )
        sekarang = timezone.now()
        berita_terbit = Berita.objects.create(
            judul="Berita Contoh Sudah Terbit",
            ringkasan="Ringkasan berita contoh.",
            isi="Isi berita contoh yang sudah terbit untuk keperluan pengujian.",
            tanggal_terbit=sekarang - timedelta(days=1),
            status="terbit",
        )
        Berita.objects.create(
            judul="Berita Draf",
            isi="Isi berita draf yang belum terbit.",
            status="draf",
        )
        Berita.objects.create(
            judul="Berita Terjadwal Masa Depan",
            isi="Isi berita yang terbitnya di masa depan.",
            tanggal_terbit=sekarang + timedelta(days=7),
            status="terbit",
        )
        Agenda.objects.create(
            nama_kegiatan="Rapat Pengurus",
            waktu_mulai=sekarang + timedelta(days=3),
            tempat="Ruang Guru",
        )
        TautanTerkait.objects.create(
            nama="PP Muhammadiyah", url="https://muhammadiyah.or.id"
        )
        return profil, layanan, berita_terbit


class EndpointPublikTest(APITestCase):
    @classmethod
    def setUpTestData(cls):
        DataDasar.buat_data_dasar()

    def test_semua_endpoint_publik_200(self):
        for url in [
            "/api/profil/",
            "/api/pengurus/",
            "/api/layanan/",
            "/api/berita/",
            "/api/agenda/",
            "/api/tautan/",
        ]:
            with self.subTest(url=url):
                respons = self.client.get(url)
                self.assertEqual(respons.status_code, 200, url)

    def test_profil_mengembalikan_satu_objek(self):
        respons = self.client.get("/api/profil/")
        self.assertEqual(respons.status_code, 200)
        self.assertIn("nama", respons.json())
        self.assertNotIsInstance(respons.json(), list)

    def test_layanan_detail_dengan_slug(self):
        slug = Layanan.objects.first().slug
        respons = self.client.get(f"/api/layanan/{slug}/")
        self.assertEqual(respons.status_code, 200)

    def test_agenda_filter_waktu(self):
        sekarang = timezone.now()
        Agenda.objects.create(
            nama_kegiatan="Kegiatan Lama", waktu_mulai=sekarang - timedelta(days=10)
        )
        akan = self.client.get("/api/agenda/?waktu=akan-datang")
        selesai = self.client.get("/api/agenda/?waktu=selesai")
        self.assertEqual(akan.status_code, 200)
        self.assertEqual(selesai.status_code, 200)
        nama_akan = [a["nama_kegiatan"] for a in akan.json()]
        self.assertIn("Rapat Pengurus", nama_akan)
        self.assertIn("Kegiatan Lama", [a["nama_kegiatan"] for a in selesai.json()])

    def test_berita_pencarian(self):
        respons = self.client.get("/api/berita/?search=contoh")
        self.assertEqual(respons.status_code, 200)
        self.assertGreaterEqual(len(respons.json()["results"]), 1)


class BeritaTerbitTest(APITestCase):
    @classmethod
    def setUpTestData(cls):
        DataDasar.buat_data_dasar()

    def test_berita_draf_dan_masa_depan_tidak_muncul_di_list(self):
        respons = self.client.get("/api/berita/")
        judul = [b["judul"] for b in respons.json()["results"]]
        self.assertIn("Berita Contoh Sudah Terbit", judul)
        self.assertNotIn("Berita Draf", judul)
        self.assertNotIn("Berita Terjadwal Masa Depan", judul)

    def test_detail_berita_draf_404(self):
        berita = Berita.objects.get(judul="Berita Draf")
        respons = self.client.get(f"/api/berita/{berita.slug}/")
        self.assertEqual(respons.status_code, 404)

    def test_detail_berita_masa_depan_404(self):
        berita = Berita.objects.get(judul="Berita Terjadwal Masa Depan")
        respons = self.client.get(f"/api/berita/{berita.slug}/")
        self.assertEqual(respons.status_code, 404)

    def test_berita_terbit_dinamis_tanpa_restart(self):
        berita = Berita.objects.get(judul="Berita Terjadwal Masa Depan")
        self.assertEqual(
            self.client.get(f"/api/berita/{berita.slug}/").status_code, 404
        )
        waktu_lewat = timezone.now() + timedelta(days=8)
        with patch("web.models.timezone.now", return_value=waktu_lewat):
            self.assertEqual(
                self.client.get(f"/api/berita/{berita.slug}/").status_code, 200
            )


class PesanTest(APITestCase):
    @classmethod
    def setUpTestData(cls):
        DataDasar.buat_data_dasar()

    def test_kirim_pesan_valid_201(self):
        data = {
            "nama": "Pengunjung",
            "email": "pengunjung@example.com",
            "subjek": "Pertanyaan PPDB",
            "pesan": "Mohon informasi mengenai pendaftaran peserta didik baru tahun ini.",
        }
        respons = self.client.post("/api/pesan/", data, format="json")
        self.assertEqual(respons.status_code, 201)
        self.assertTrue(respons.json())

    def test_kirim_pesan_invalid_400(self):
        data = {
            "nama": "Pengunjung",
            "email": "pengunjung@example.com",
            "subjek": "Pertanyaan",
            "pesan": "terlalu pendek",
        }
        respons = self.client.post("/api/pesan/", data, format="json")
        self.assertEqual(respons.status_code, 400)
        self.assertIn("pesan", respons.json())


class KelolaBeritaTest(APITestCase):
    @classmethod
    def setUpClass(cls):
        cls._media = tempfile.TemporaryDirectory()
        cls._media_override = override_settings(MEDIA_ROOT=cls._media.name)
        cls._media_override.enable()
        super().setUpClass()

    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        cls._media_override.disable()
        cls._media.cleanup()

    @classmethod
    def setUpTestData(cls):
        DataDasar.buat_data_dasar()
        cls.staf = User.objects.create_user(
            username="kepsek", password="rahasia123", is_staff=True
        )
        cls.non_staf = User.objects.create_user(
            username="user_biasa", password="rahasia123"
        )

    def _token(self, user):
        respons = self.client.post(
            "/api/auth/token/",
            {"username": user.username, "password": "rahasia123"},
            format="json",
        )
        return respons.json()["access"]

    def test_kelola_berita_tanpa_token_401(self):
        respons = self.client.get("/api/kelola/berita/")
        self.assertEqual(respons.status_code, 401)

    def test_non_staf_ditolak_403(self):
        token = self._token(self.non_staf)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        respons = self.client.get("/api/kelola/berita/")
        self.assertEqual(respons.status_code, 403)

    def test_staf_bisa_membuat_berita_201(self):
        token = self._token(self.staf)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        gambar = buat_gambar_png()
        respons = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Berita Baru dari Dashboard",
                "ringkasan": "Ringkasan berita baru.",
                "isi": "Isi berita baru dibuat dari dashboard pengurus.",
                "tanggal_terbit": timezone.now().isoformat(),
                "status": "terbit",
                "gambar_sampul_upload": gambar,
            },
            format="multipart",
        )
        self.assertEqual(respons.status_code, 201, respons.content)
        self.assertEqual(respons.json()["judul"], "Berita Baru dari Dashboard")

    def test_staf_bisa_melihat_draf(self):
        token = self._token(self.staf)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        respons = self.client.get("/api/kelola/berita/")
        judul = [b["judul"] for b in respons.json()["results"]]
        self.assertIn("Berita Draf", judul)


class KelolaAgendaLayananTest(APITestCase):
    @classmethod
    def setUpClass(cls):
        cls._media = tempfile.TemporaryDirectory()
        cls._media_override = override_settings(MEDIA_ROOT=cls._media.name)
        cls._media_override.enable()
        super().setUpClass()

    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        cls._media_override.disable()
        cls._media.cleanup()

    @classmethod
    def setUpTestData(cls):
        DataDasar.buat_data_dasar()
        cls.staf = User.objects.create_user(
            username="admin_konten", password="rahasia123", is_staff=True
        )
        cls.non_staf = User.objects.create_user(
            username="bukan_staf", password="rahasia123"
        )

    def _login(self, user):
        token = self.client.post(
            "/api/auth/token/",
            {"username": user.username, "password": "rahasia123"},
            format="json",
        ).json()["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_kelola_agenda_wajib_staf_dan_bisa_crud(self):
        self.assertEqual(self.client.get("/api/kelola/agenda/").status_code, 401)
        self._login(self.non_staf)
        self.assertEqual(self.client.get("/api/kelola/agenda/").status_code, 403)

        self._login(self.staf)
        waktu = (timezone.now() + timedelta(days=5)).isoformat()
        buat = self.client.post(
            "/api/kelola/agenda/",
            {
                "nama_kegiatan": "Agenda Baru",
                "waktu_mulai": waktu,
                "tempat": "Aula",
                "keterangan": "Keterangan agenda.",
            },
            format="json",
        )
        self.assertEqual(buat.status_code, 201, buat.content)
        agenda_id = buat.json()["id"]
        ubah = self.client.patch(
            f"/api/kelola/agenda/{agenda_id}/",
            {"tempat": "Ruang Guru"},
            format="json",
        )
        self.assertEqual(ubah.status_code, 200)
        self.assertEqual(ubah.json()["tempat"], "Ruang Guru")
        hapus = self.client.delete(f"/api/kelola/agenda/{agenda_id}/")
        self.assertEqual(hapus.status_code, 204)

    def test_kelola_layanan_wajib_staf_dan_bisa_crud_dengan_gambar(self):
        self.assertEqual(self.client.get("/api/kelola/layanan/").status_code, 401)
        self._login(self.non_staf)
        self.assertEqual(self.client.get("/api/kelola/layanan/").status_code, 403)

        self._login(self.staf)
        buat = self.client.post(
            "/api/kelola/layanan/",
            {
                "nama": "Layanan Baru",
                "ringkasan": "Ringkasan layanan.",
                "deskripsi": "Deskripsi layanan baru.",
                "urutan": 9,
                "gambar_upload": buat_gambar_png(),
            },
            format="multipart",
        )
        self.assertEqual(buat.status_code, 201, buat.content)
        layanan_id = buat.json()["id"]
        self.assertTrue(buat.json()["slug"])
        ubah = self.client.patch(
            f"/api/kelola/layanan/{layanan_id}/",
            {"ringkasan": "Ringkasan diperbarui."},
            format="multipart",
        )
        self.assertEqual(ubah.status_code, 200)
        self.assertEqual(ubah.json()["ringkasan"], "Ringkasan diperbarui.")
        hapus = self.client.delete(f"/api/kelola/layanan/{layanan_id}/")
        self.assertEqual(hapus.status_code, 204)


class KelolaPesanTest(APITestCase):
    @classmethod
    def setUpTestData(cls):
        DataDasar.buat_data_dasar()
        cls.staf = User.objects.create_user(
            username="admin_pesan", password="rahasia123", is_staff=True
        )
        PesanMasuk.objects.create(
            nama="Pengunjung",
            email="pengunjung@example.com",
            subjek="Pesan contoh",
            pesan="Ini isi pesan contoh untuk keperluan pengujian dashboard.",
        )

    def test_staf_melihat_dan_menandai_pesan_dibaca(self):
        token = self.client.post(
            "/api/auth/token/",
            {"username": "admin_pesan", "password": "rahasia123"},
            format="json",
        ).json()["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        respons = self.client.get("/api/kelola/pesan/")
        self.assertEqual(respons.status_code, 200)
        pesan_id = respons.json()["results"][0]["id"]
        tandai = self.client.post(f"/api/kelola/pesan/{pesan_id}/tandai-dibaca/")
        self.assertEqual(tandai.status_code, 200)
        self.assertTrue(tandai.json()["sudah_dibaca"])