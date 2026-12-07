from rest_framework.permissions import BasePermission, SAFE_METHODS


class DoctorRecordPermission(BasePermission):

    def get_role(self, user):
        if user.is_superuser:
            return 'ADMIN'

        try:
            return user.profile.role
        except AttributeError:
            return None

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        role = self.get_role(request.user)

        # Only Admin and Receptionist can create doctors
        if request.method == 'POST':
            return role in ['ADMIN', 'RECEPTIONIST']

        # Authenticated users can view doctor details
        if request.method in SAFE_METHODS:
            return True

        # Only Admin can update or delete doctors
        if request.method in ['PUT', 'PATCH', 'DELETE']:
            return role == 'ADMIN'

        return False

    def has_object_permission(self, request, view, obj):
        role = self.get_role(request.user)

        if role == 'ADMIN':
            return True

        if request.method in SAFE_METHODS:
            return True

        return False