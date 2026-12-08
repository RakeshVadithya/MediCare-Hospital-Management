
from rest_framework.permissions import BasePermission, SAFE_METHODS


class AppointmentPermission(BasePermission):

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

        # Admin and Receptionist can create appointments
        if request.method == 'POST':
            return role in ['ADMIN', 'RECEPTIONIST']

        # Authenticated users can view appointments
        if request.method in SAFE_METHODS:
            return role in [
                'ADMIN', 'RECEPTIONIST', 'DOCTOR', 'PATIENT'
            ]

        # Only Admin and Receptionist can update or delete
        if request.method in ['PUT', 'PATCH', 'DELETE']:
            return role in ['ADMIN', 'RECEPTIONIST']

        return False

    def has_object_permission(self, request, view, obj):
        role = self.get_role(request.user)

        if role in ['ADMIN', 'RECEPTIONIST']:
            return True

        if role == 'DOCTOR':
            return obj.doctor.user_id == request.user.id

        if role == 'PATIENT':
            return obj.patient.user_id == request.user.id

        return False
