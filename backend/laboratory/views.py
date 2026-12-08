
from rest_framework import generics
from rest_framework.exceptions import ValidationError

from .models import LabTest, LabOrder, LabResult
from .serializers import (
    LabTestSerializer,
    LabOrderSerializer,
    LabResultSerializer,
)
from .permissions import LaboratoryPermission, LabResultPermission


# ==========================================
# HELPER FUNCTION
# ==========================================

def get_user_role(user):

    if user.is_superuser:
        return 'ADMIN'

    try:
        return user.profile.role
    except AttributeError:
        return None


# ==========================================
# 1. LAB TEST LIST AND CREATE
# ==========================================

class LabTestListCreateAPIView(generics.ListCreateAPIView):

    is_lab_test_view = True

    serializer_class = LabTestSerializer
    permission_classes = [LaboratoryPermission]

    def get_queryset(self):
        return LabTest.objects.all().order_by('test_name')


# ==========================================
# 2. LAB TEST DETAIL
# ==========================================

class LabTestDetailAPIView(generics.RetrieveUpdateDestroyAPIView):

    is_lab_test_view = True

    serializer_class = LabTestSerializer
    permission_classes = [LaboratoryPermission]
    lookup_field = 'test_code'

    def get_queryset(self):
        return LabTest.objects.all()


# ==========================================
# 3. LAB ORDER LIST AND CREATE
# ==========================================

class LabOrderListCreateAPIView(generics.ListCreateAPIView):

    serializer_class = LabOrderSerializer
    permission_classes = [LaboratoryPermission]

    def get_queryset(self):

        user = self.request.user
        role = get_user_role(user)

        queryset = LabOrder.objects.select_related(
            'patient__user',
            'doctor__user',
            'appointment'
        ).prefetch_related(
            'items__lab_test'
        ).order_by('-created_at')

        if role in ['ADMIN', 'RECEPTIONIST']:
            return queryset

        if role == 'DOCTOR':
            return queryset.filter(doctor__user=user)

        if role == 'PATIENT':
            return queryset.filter(patient__user=user)

        return queryset.none()

    def perform_create(self, serializer):

        user = self.request.user
        role = get_user_role(user)

        validated_data = serializer.validated_data

        if role == 'DOCTOR':
            if validated_data['doctor'].user_id != user.id:
                raise ValidationError({
                    'doctor': (
                        'Doctors can create orders only '
                        'under their own profile.'
                    )
                })

        if role == 'PATIENT':
            raise ValidationError(
                'Patients cannot create laboratory orders.'
            )

        serializer.save()


# ==========================================
# 4. LAB ORDER DETAIL
# ==========================================

class LabOrderDetailAPIView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = LabOrderSerializer
    permission_classes = [LaboratoryPermission]
    lookup_field = 'order_id'

    def get_queryset(self):

        user = self.request.user
        role = get_user_role(user)

        queryset = LabOrder.objects.select_related(
            'patient__user',
            'doctor__user',
            'appointment'
        ).prefetch_related(
            'items__lab_test'
        )

        if role in ['ADMIN', 'RECEPTIONIST']:
            return queryset

        if role == 'DOCTOR':
            return queryset.filter(doctor__user=user)

        if role == 'PATIENT':
            return queryset.filter(patient__user=user)

        return queryset.none()

    def perform_update(self, serializer):

        instance = self.get_object()

        if instance.status == 'COMPLETED':
            raise ValidationError(
                'Completed laboratory orders cannot be modified.'
            )

        if instance.status == 'CANCELLED':
            raise ValidationError(
                'Cancelled laboratory orders cannot be modified.'
            )

        serializer.save()

    def perform_destroy(self, instance):

        role = get_user_role(self.request.user)

        if role != 'ADMIN':
            raise ValidationError(
                'Only administrators can delete laboratory orders.'
            )

        if instance.status == 'COMPLETED':
            raise ValidationError(
                'Completed laboratory orders cannot be deleted.'
            )

        instance.delete()


# ==========================================
# 5. LAB RESULT LIST AND CREATE
# ==========================================

class LabResultListCreateAPIView(generics.ListCreateAPIView):

    serializer_class = LabResultSerializer
    permission_classes = [LabResultPermission]

    def get_queryset(self):

        user = self.request.user
        role = get_user_role(user)

        queryset = LabResult.objects.select_related(
            'order_item__order__patient__user',
            'order_item__order__doctor__user',
            'order_item__lab_test'
        ).order_by('-created_at')

        if role in ['ADMIN', 'RECEPTIONIST']:
            return queryset

        if role == 'DOCTOR':
            return queryset.filter(
                order_item__order__doctor__user=user
            )

        if role == 'PATIENT':
            return queryset.filter(
                order_item__order__patient__user=user
            )

        return queryset.none()

    def perform_create(self, serializer):

        user = self.request.user
        role = get_user_role(user)

        order_item = serializer.validated_data['order_item']

        if role == 'DOCTOR':
            if order_item.order.doctor.user_id != user.id:
                raise ValidationError({
                    'order_item': (
                        'Doctors can create results only '
                        'for their own laboratory orders.'
                    )
                })

        serializer.save()


# ==========================================
# 6. LAB RESULT DETAIL
# ==========================================

class LabResultDetailAPIView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = LabResultSerializer
    permission_classes = [LabResultPermission]

    def get_queryset(self):

        user = self.request.user
        role = get_user_role(user)

        queryset = LabResult.objects.select_related(
            'order_item__order__patient__user',
            'order_item__order__doctor__user',
            'order_item__lab_test'
        )

        if role in ['ADMIN', 'RECEPTIONIST']:
            return queryset

        if role == 'DOCTOR':
            return queryset.filter(
                order_item__order__doctor__user=user
            )

        if role == 'PATIENT':
            return queryset.filter(
                order_item__order__patient__user=user
            )

        return queryset.none()

    def perform_update(self, serializer):

        instance = self.get_object()

        if instance.status == 'REVIEWED':
            raise ValidationError(
                'Reviewed laboratory results cannot be modified.'
            )

        serializer.save()

    def perform_destroy(self, instance):

        if get_user_role(self.request.user) != 'ADMIN':
            raise ValidationError(
                'Only administrators can delete laboratory results.'
            )

        instance.delete()
