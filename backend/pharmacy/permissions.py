
from rest_framework.permissions import BasePermission, SAFE_METHODS


class PharmacyPermission(BasePermission):
    """
    Role-based permissions for Pharmacy Management.

    ADMIN:
        Full access.

    RECEPTIONIST:
        Read-only access.

    DOCTOR:
        Read-only access.

    PATIENT:
        Read-only access.
    """

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        # Superusers have full access.
        if user.is_superuser:
            return True

        try:
            role = user.profile.role
        except AttributeError:
            return False

        if role == 'ADMIN':
            return True

        if role in ['RECEPTIONIST', 'DOCTOR', 'PATIENT']:
            return request.method in SAFE_METHODS

        return False
