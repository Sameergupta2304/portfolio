from rest_framework.permissions import BasePermission


class IsOwner(BasePermission):
    """Only the single authenticated owner (staff user) may write content."""

    message = "Owner authentication required."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_active and user.is_staff)
