from rest_framework.permissions import BasePermission


class IsStaff(BasePermission):
    """Hanya pengguna dengan is_staff=True yang diizinkan."""

    message = "Hanya pengurus (staf) yang dapat mengakses bagian ini."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_staff)
