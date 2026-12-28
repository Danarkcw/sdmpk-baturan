from rest_framework import serializers

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)


class GambarAbsolutField(serializers.ImageField):
    """Mengembalikan URL gambar absolut agar langsung bisa dipakai frontend."""

    def to_representation(self, value):
        if not value:
            return None
        try:
            url = value.url
        except ValueError:
            return None
        request = self.context.get("request")
        if request is not None:
            return request.build_absolute_uri(url)
        return url


class ProfilSerializer(serializers.ModelSerializer):
    gambar_utama = GambarAbsolutField(read_only=True)
    angka_penting = serializers.SerializerMethodField()
    misi_list = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = (
            "id",
            "nama",
            "nama_terdaftar",
            "nama_singkat",
            "akreditasi",
            "jenis",
            "organisasi_induk",
            "tagline",
            "tentang",
            "sejarah",
            "visi",
            "misi",
            "misi_list",
            "alamat",
            "telepon",
            "telepon_humas",
            "email",
            "jam_buka",
            "jam_layanan",
            "gambar_utama",
            "angka1_label",
            "angka1_nilai",
            "angka2_label",
            "angka2_nilai",
            "angka3_label",
            "angka3_nilai",
            "angka_penting",
        )

    def get_angka_penting(self, obj: Profil) -> list:
        return [
            {"label": obj.angka1_label, "nilai": obj.angka1_nilai},
            {"label": obj.angka2_label, "nilai": obj.angka2_nilai},
            {"label": obj.angka3_label, "nilai": obj.angka3_nilai},
        ]

    def get_misi_list(self, obj: Profil) -> list:
        return [baris.strip() for baris in obj.misi.splitlines() if baris.strip()]


class PengurusSerializer(serializers.ModelSerializer):
    foto = GambarAbsolutField(read_only=True)

    class Meta:
        model = Pengurus
        fields = ("id", "nama", "jabatan", "periode", "foto", "urutan")


class LayananSerializer(serializers.ModelSerializer):
    gambar = GambarAbsolutField(read_only=True)

    class Meta:
        model = Layanan
        fields = ("id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan")


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ("id", "nama_kegiatan", "waktu_mulai", "tempat", "keterangan")


class AgendaKelolaSerializer(AgendaSerializer):
    pass


class LayananKelolaSerializer(serializers.ModelSerializer):
    gambar = GambarAbsolutField(read_only=True)
    gambar_upload = serializers.ImageField(
        write_only=True, required=False, source="gambar"
    )

    class Meta:
        model = Layanan
        fields = (
            "id",
            "nama",
            "slug",
            "ringkasan",
            "deskripsi",
            "gambar",
            "gambar_upload",
            "urutan",
        )
        read_only_fields = ("slug",)


class BeritaSerializer(serializers.ModelSerializer):
    gambar_sampul = GambarAbsolutField(read_only=True)

    class Meta:
        model = Berita
        fields = (
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "sumber",
            "gambar_sampul",
            "tanggal_terbit",
        )


class BeritaKelolaSerializer(serializers.ModelSerializer):
    gambar_sampul = GambarAbsolutField(read_only=True)
    gambar_sampul_upload = serializers.ImageField(
        write_only=True, required=False, source="gambar_sampul"
    )

    class Meta:
        model = Berita
        fields = (
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "sumber",
            "gambar_sampul",
            "gambar_sampul_upload",
            "tanggal_terbit",
            "status",
        )
        read_only_fields = ("slug", "sumber")


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ("id", "nama", "url", "urutan")


class PesanSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ("nama", "email", "subjek", "pesan")

    def validate_pesan(self, value):
        value = value.strip()
        if len(value) < 20:
            raise serializers.ValidationError(
                "Pesan minimal 20 karakter agar kami dapat menindaklanjutinya."
            )
        return value

    def validate_nama(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Nama minimal 2 karakter.")
        return value


class PesanKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = (
            "id",
            "nama",
            "email",
            "subjek",
            "pesan",
            "waktu_kirim",
            "sudah_dibaca",
        )
        read_only_fields = ("nama", "email", "subjek", "pesan", "waktu_kirim")