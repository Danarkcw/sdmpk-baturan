from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q
from django.utils import timezone
from django.utils.text import slugify


def buat_slug_unik(model, nilai, field="slug"):
    """Membuat slug dari ``nilai`` yang dijamin unik untuk ``model``."""
    dasar = slugify(nilai)[:180] or "item"
    slug = dasar
    nomor = 2
    while model.objects.filter(**{field: slug}).exists():
        slug = f"{dasar}-{nomor}"
        nomor += 1
    return slug


class Profil(models.Model):
    class Jenis(models.TextChoices):
        PRM = "PRM", "PRM"
        AUM_PENDIDIKAN = "AUM_PENDIDIKAN", "AUM pendidikan"
        AUM_KESEHATAN = "AUM_KESEHATAN", "AUM kesehatan"
        AUM_SOSIAL = "AUM_SOSIAL", "AUM sosial"
        AUM_EKONOMI = "AUM_EKONOMI", "AUM ekonomi"
        AUM_LAINNYA = "AUM_LAINNYA", "AUM lainnya"

    nama = models.CharField(max_length=200)
    nama_terdaftar = models.CharField(max_length=200, blank=True)
    nama_singkat = models.CharField(max_length=80)
    akreditasi = models.CharField(max_length=20, blank=True)
    jenis = models.CharField(
        max_length=20, choices=Jenis.choices, default=Jenis.AUM_PENDIDIKAN
    )
    organisasi_induk = models.CharField(max_length=200, blank=True)
    tagline = models.CharField(max_length=200, blank=True)
    tentang = models.TextField(blank=True)
    sejarah = models.TextField(blank=True)
    visi = models.TextField(blank=True)
    misi = models.TextField(
        blank=True, help_text="Satu misi per baris. Setiap baris ditampilkan sebagai poin."
    )
    alamat = models.TextField(blank=True)
    telepon = models.CharField(max_length=40, blank=True)
    telepon_humas = models.CharField(max_length=40, blank=True)
    email = models.EmailField(blank=True)
    jam_buka = models.CharField(
        max_length=200,
        blank=True,
        help_text="Jam buka sekolah menurut sumber resmi/publikasi (bukan jam layanan TU).",
    )
    jam_layanan = models.CharField(max_length=200, blank=True)
    gambar_utama = models.ImageField(upload_to="profil/", blank=True)
    angka1_label = models.CharField(max_length=100, blank=True)
    angka1_nilai = models.CharField(max_length=50, blank=True)
    angka2_label = models.CharField(max_length=100, blank=True)
    angka2_nilai = models.CharField(max_length=50, blank=True)
    angka3_label = models.CharField(max_length=100, blank=True)
    angka3_nilai = models.CharField(max_length=50, blank=True)

    class Meta:
        verbose_name = "Profil"
        verbose_name_plural = "Profil"

    def __str__(self):
        return self.nama

    def clean(self):
        if not self.pk and Profil.objects.exists():
            raise ValidationError(
                "Profil hanya boleh memiliki satu baris. Ubah baris yang sudah ada."
            )


class Pengurus(models.Model):
    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=120)
    periode = models.CharField(max_length=60, blank=True)
    foto = models.ImageField(upload_to="pengurus/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Pengurus"
        verbose_name_plural = "Pengurus"
        ordering = ["urutan", "nama"]

    def __str__(self):
        return f"{self.nama} — {self.jabatan}"


class Layanan(models.Model):
    nama = models.CharField(max_length=150)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    ringkasan = models.TextField(blank=True)
    deskripsi = models.TextField(blank=True)
    gambar = models.ImageField(upload_to="layanan/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Layanan/Program"
        verbose_name_plural = "Layanan/Program"
        ordering = ["urutan", "nama"]

    def __str__(self):
        return self.nama

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = buat_slug_unik(Layanan, self.nama)
        super().save(*args, **kwargs)


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        """Berita yang berstatus terbit dan tanggal terbitnya sudah lewat."""
        return self.filter(
            status=Berita.Status.TERBIT,
            tanggal_terbit__lte=timezone.now(),
        )


class Berita(models.Model):
    class Status(models.TextChoices):
        DRAF = "draf", "Draf"
        TERBIT = "terbit", "Terbit"

    judul = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, blank=True)
    ringkasan = models.TextField(blank=True)
    isi = models.TextField()
    sumber = models.JSONField(
        default=list,
        blank=True,
        help_text='Daftar sumber, contoh: [{"nama": "News UMS", "url": "https://..."}].',
    )
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.DRAF
    )

    objects = BeritaQuerySet.as_manager()

    class Meta:
        verbose_name = "Berita"
        verbose_name_plural = "Berita"
        ordering = ["-tanggal_terbit"]

    def __str__(self):
        return self.judul

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = buat_slug_unik(Berita, self.judul)
        super().save(*args, **kwargs)


class Agenda(models.Model):
    nama_kegiatan = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=200, blank=True)
    keterangan = models.TextField(blank=True)

    class Meta:
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda"
        ordering = ["waktu_mulai"]

    def __str__(self):
        return self.nama_kegiatan


class PesanMasuk(models.Model):
    nama = models.CharField(max_length=120)
    email = models.EmailField()
    subjek = models.CharField(max_length=180)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        verbose_name = "Pesan Masuk"
        verbose_name_plural = "Pesan Masuk"
        ordering = ["-waktu_kirim"]

    def __str__(self):
        return f"{self.subjek} — {self.nama}"


class TautanTerkait(models.Model):
    nama = models.CharField(max_length=120)
    url = models.URLField(max_length=500)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Tautan Terkait"
        verbose_name_plural = "Tautan Terkait"
        ordering = ["urutan", "nama"]

    def __str__(self):
        return self.nama