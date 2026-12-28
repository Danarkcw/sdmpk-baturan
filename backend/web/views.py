from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import generics, mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.filters import SearchFilter
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.exceptions import NotFound

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)
from .permissions import IsStaff
from .serializers import (
    AgendaKelolaSerializer,
    AgendaSerializer,
    BeritaKelolaSerializer,
    BeritaSerializer,
    LayananKelolaSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanKelolaSerializer,
    PesanSerializer,
    ProfilSerializer,
    TautanTerkaitSerializer,
)


class BeritaPagination(PageNumberPagination):
    page_size = 6


class KelolaPagination(PageNumberPagination):
    page_size = 10


class ProfilViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    """GET /api/profil/ mengembalikan satu objek profil (bukan list)."""

    queryset = Profil.objects.all()
    serializer_class = ProfilSerializer

    def list(self, request, *args, **kwargs):
        profil = self.get_queryset().first()
        if profil is None:
            raise NotFound("Profil belum tersedia.")
        serializer = self.get_serializer(profil)
        return Response(serializer.data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    pagination_class = None


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    lookup_field = "slug"
    pagination_class = None


class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    """Hanya berita terbit (custom manager ``terbit()``) yang bisa diakses publik."""

    serializer_class = BeritaSerializer
    lookup_field = "slug"
    pagination_class = BeritaPagination
    filter_backends = [SearchFilter]
    search_fields = ["judul", "isi"]

    def get_queryset(self):
        return Berita.objects.terbit()


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Agenda.objects.all()
    serializer_class = AgendaSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = Agenda.objects.all()
        waktu = self.request.query_params.get("waktu")
        sekarang = timezone.now()
        if waktu == "akan-datang":
            return queryset.filter(waktu_mulai__gte=sekarang).order_by("waktu_mulai")
        if waktu == "selesai":
            return queryset.filter(waktu_mulai__lt=sekarang).order_by("-waktu_mulai")
        return queryset.order_by("waktu_mulai")


class TautanTerkaitViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    pagination_class = None


class PesanCreateView(generics.CreateAPIView):
    """POST /api/pesan/ — dibatasi 5 pesan per jam per IP."""

    queryset = PesanMasuk.objects.all()
    serializer_class = PesanSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "pesan"


class BeritaKelolaViewSet(viewsets.ModelViewSet):
    """CRUD berita untuk pengurus, termasuk draf dan unggah gambar sampul."""

    queryset = Berita.objects.all()
    serializer_class = BeritaKelolaSerializer
    permission_classes = [IsStaff]
    pagination_class = KelolaPagination
    filter_backends = [SearchFilter]
    search_fields = ["judul", "isi"]


class AgendaKelolaViewSet(viewsets.ModelViewSet):
    """CRUD agenda kegiatan untuk pengurus."""

    queryset = Agenda.objects.all()
    serializer_class = AgendaKelolaSerializer
    permission_classes = [IsStaff]
    pagination_class = None


class LayananKelolaViewSet(viewsets.ModelViewSet):
    """CRUD layanan/program untuk pengurus, termasuk unggah gambar."""

    queryset = Layanan.objects.all()
    serializer_class = LayananKelolaSerializer
    permission_classes = [IsStaff]
    pagination_class = None


class PesanKelolaViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    """Daftar pesan masuk dan aksi menandai sudah dibaca (isi pesan tidak diubah)."""

    queryset = PesanMasuk.objects.all()
    serializer_class = PesanKelolaSerializer
    permission_classes = [IsStaff]
    pagination_class = KelolaPagination

    @extend_schema(request=None, responses=PesanKelolaSerializer)
    @action(detail=True, methods=["post"], url_path="tandai-dibaca")
    def tandai_dibaca(self, request, pk=None):
        pesan = self.get_object()
        if not pesan.sudah_dibaca:
            pesan.sudah_dibaca = True
            pesan.save(update_fields=["sudah_dibaca"])
        return Response(
            self.get_serializer(pesan).data, status=status.HTTP_200_OK
        )