from rest_framework.permissions import BasePermission


class RolePermission(BasePermission):
    allowed_roles = []

    def has_permission(self, request, view):

        user = request.user

        if not user or not user.is_authenticated:
            return False

        # Allow Django superusers
        if user.is_superuser:
            return True

        # Check user's assigned role
        try:
            return user.profile.role in self.allowed_roles
        except AttributeError:
            return False


class IsAdmin(RolePermission):
    allowed_roles = ['ADMIN']


class IsDoctor(RolePermission):
    allowed_roles = ['DOCTOR']


class IsReceptionist(RolePermission):
    allowed_roles = ['RECEPTIONIST']


class IsPatient(RolePermission):
    allowed_roles = ['PATIENT']


class IsAdminOrReceptionist(RolePermission):
    allowed_roles = ['ADMIN', 'RECEPTIONIST']