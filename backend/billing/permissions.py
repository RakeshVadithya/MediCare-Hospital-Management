
from rest_framework.permissions import BasePermission, SAFE_METHODS


class BillingPermission(BasePermission):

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

        # Admin can perform all operations.
        if role == 'ADMIN':
            return True

        # Receptionist can view, create and update invoices.
        if role == 'RECEPTIONIST':
            return request.method in [
                'GET',
                'POST',
                'PUT',
                'PATCH'
            ]

        # Doctors and patients can only view invoices.
        if role in ['DOCTOR', 'PATIENT']:
            return request.method in SAFE_METHODS

        return False

    def has_object_permission(self, request, view, obj):

        role = self.get_role(request.user)

        # Admin and Receptionist can access all invoices.
        if role in ['ADMIN', 'RECEPTIONIST']:
            return True

        # Doctor can access their own patients' invoices.
        if role == 'DOCTOR':
            return (
                obj.appointment.doctor.user_id == request.user.id
            )

        # Patient can access only their own invoices.
        if role == 'PATIENT':
            return (
                obj.appointment.patient.user_id == request.user.id
            )

        return False
