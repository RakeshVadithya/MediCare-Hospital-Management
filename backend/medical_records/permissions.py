
from rest_framework.permissions import BasePermission, SAFE_METHODS


class MedicalRecordPermission(BasePermission):

    def has_permission(self, request, view):

        if not request.user or not request.user.is_authenticated:
            return False

        user = request.user

        if user.is_superuser:
            return True

        try:
            role = user.profile.role
        except AttributeError:
            return False

        # Admin and Receptionist can manage records
        if role in ['ADMIN', 'RECEPTIONIST']:
            return True

        # Doctors and Patients can only view records
        if role in ['DOCTOR', 'PATIENT']:
            return request.method in SAFE_METHODS

        return False

    def has_object_permission(self, request, view, obj):

        user = request.user

        if user.is_superuser:
            return True

        try:
            role = user.profile.role
        except AttributeError:
            return False

        if role in ['ADMIN', 'RECEPTIONIST']:
            return True

        if role == 'DOCTOR':
            return obj.doctor.user == user

        if role == 'PATIENT':
            return obj.patient.user == user

        return False
