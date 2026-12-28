from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from web.views import (
    AgendaKelolaViewSet,
    AgendaViewSet,
    BeritaKelolaViewSet,
    BeritaViewSet,
    LayananKelolaViewSet,
    LayananViewSet,
    PengurusViewSet,
    PesanCreateView,
    PesanKelolaViewSet,
    ProfilViewSet,
    TautanTerkaitViewSet,
)

router = DefaultRouter()
router.register("profil", ProfilViewSet, basename="profil")
router.register("pengurus", PengurusViewSet, basename="pengurus")
router.register("layanan", LayananViewSet, basename="layanan")
router.register("berita", BeritaViewSet, basename="berita")
router.register("agenda", AgendaViewSet, basename="agenda")
router.register("tautan", TautanTerkaitViewSet, basename="tautan")
router.register("kelola/berita", BeritaKelolaViewSet, basename="kelola-berita")
router.register("kelola/agenda", AgendaKelolaViewSet, basename="kelola-agenda")
router.register("kelola/layanan", LayananKelolaViewSet, basename="kelola-layanan")
router.register("kelola/pesan", PesanKelolaViewSet, basename="kelola-pesan")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token-obtain"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("api/pesan/", PesanCreateView.as_view(), name="pesan"),
    path("api/", include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.BASE_DIR / "static")

if not settings.USE_S3:
    urlpatterns += [
        re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT}),
    ]