
from rest_framework.permissions import BasePermission, SAFE_METHODS


class PatientRecordPermission(BasePermission):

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

        if request.method == 'POST':
            return role in ['ADMIN', 'RECEPTIONIST']

        if request.method in SAFE_METHODS:
            return True

        if request.method in ['PUT', 'PATCH', 'DELETE']:
            return role in ['ADMIN', 'RECEPTIONIST', 'PATIENT']

        return False

    def has_object_permission(self, request, view, obj):
        role = self.get_role(request.user)

        if role in ['ADMIN', 'RECEPTIONIST']:
            return True

        if role == 'PATIENT':
            if obj.user_id != request.user.id:
                return False

            return request.method in SAFE_METHODS or request.method in ['PUT', 'PATCH']

        return False
