
from rest_framework.permissions import BasePermission, SAFE_METHODS


class AppointmentPermission(BasePermission):

    def get_role(self, user):

        if not user or not user.is_authenticated:
            return None

        if user.is_superuser:
            return 'ADMIN'

        profile = getattr(user, 'profile', None)

        if profile is None:
            return None

        return profile.role

    def has_permission(self, request, view):

        if not request.user.is_authenticated:
            return False

        role = self.get_role(request.user)

        # Create appointment
        if request.method == 'POST':
            return role in ['ADMIN', 'RECEPTIONIST']

        # Read appointments
        if request.method in SAFE_METHODS:
            return role in [
                'ADMIN',
                'RECEPTIONIST',
                'DOCTOR',
                'PATIENT'
            ]

        # Update and delete appointments
        if request.method in ['PUT', 'PATCH', 'DELETE']:
            return role in ['ADMIN', 'RECEPTIONIST']

        return False

    def has_object_permission(self, request, view, obj):

        role = self.get_role(request.user)

        # Admin and receptionist have full access
        if role in ['ADMIN', 'RECEPTIONIST']:
            return True

        # Doctors can access their own appointments
        if role == 'DOCTOR':
            return obj.doctor.user_id == request.user.id

        # Patients can access their own appointments
        if role == 'PATIENT':
            return obj.patient.user_id == request.user.id

        return False
