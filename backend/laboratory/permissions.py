
from rest_framework.permissions import BasePermission, SAFE_METHODS

from .models import LabTest


# ==========================================
# 1. LABORATORY PERMISSION
# ==========================================

class LaboratoryPermission(BasePermission):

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

        if role == 'ADMIN':
            return True

        # Laboratory test catalogue is read-only
        if getattr(view, 'is_lab_test_view', False):
            return request.method in SAFE_METHODS

        # Receptionist can view and create orders
        if role == 'RECEPTIONIST':
            return request.method in SAFE_METHODS or request.method == 'POST'

        # Doctor can view and create orders
        if role == 'DOCTOR':
            return request.method in SAFE_METHODS or request.method == 'POST'

        # Patient can only view orders
        if role == 'PATIENT':
            return request.method in SAFE_METHODS

        return False

    def has_object_permission(self, request, view, obj):

        role = self.get_role(request.user)

        if role == 'ADMIN':
            return True

        if isinstance(obj, LabTest):
            return request.method in SAFE_METHODS

        if role == 'RECEPTIONIST':
            return request.method in SAFE_METHODS

        if role == 'DOCTOR':
            return obj.doctor.user_id == request.user.id

        if role == 'PATIENT':
            return obj.patient.user_id == request.user.id

        return False


# ==========================================
# 2. LAB RESULT PERMISSION
# ==========================================

class LabResultPermission(BasePermission):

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

        # Admin has full access
        if role == 'ADMIN':
            return True

        # Doctors, receptionists and patients can view results
        if request.method in SAFE_METHODS:
            return role in ['DOCTOR', 'RECEPTIONIST', 'PATIENT']

        # Only doctors can create or update results
        if request.method in ['POST', 'PUT', 'PATCH']:
            return role == 'DOCTOR'

        # Only admin can delete results
        if request.method == 'DELETE':
            return False

        return False

    def has_object_permission(self, request, view, obj):

        role = self.get_role(request.user)

        if role == 'ADMIN':
            return True

        order = obj.order_item.order

        if role == 'DOCTOR':
            return order.doctor.user_id == request.user.id

        if role == 'PATIENT':
            return (
                request.method in SAFE_METHODS
                and order.patient.user_id == request.user.id
            )

        if role == 'RECEPTIONIST':
            return request.method in SAFE_METHODS

        return False
