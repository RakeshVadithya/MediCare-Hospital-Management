
from rest_framework import generics
from rest_framework.exceptions import ValidationError

from .models import MedicalRecord
from .serializers import MedicalRecordSerializer
from .permissions import MedicalRecordPermission


class MedicalRecordListCreateAPIView(generics.ListCreateAPIView):

    serializer_class = MedicalRecordSerializer
    permission_classes = [MedicalRecordPermission]

    def get_queryset(self):

        user = self.request.user

        if user.is_superuser:
            return MedicalRecord.objects.select_related(
                'patient__user',
                'doctor__user',
                'appointment'
            ).all()

        try:
            role = user.profile.role
        except AttributeError:
            return MedicalRecord.objects.none()

        queryset = MedicalRecord.objects.select_related(
            'patient__user',
            'doctor__user',
            'appointment'
        )

        if role in ['ADMIN', 'RECEPTIONIST']:
            return queryset.all()

        if role == 'DOCTOR':
            return queryset.filter(doctor__user=user)

        if role == 'PATIENT':
            return queryset.filter(patient__user=user)

        return queryset.none()


class MedicalRecordDetailAPIView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = MedicalRecordSerializer
    permission_classes = [MedicalRecordPermission]
    lookup_field = 'medical_record_id'

    def get_queryset(self):

        user = self.request.user

        if user.is_superuser:
            return MedicalRecord.objects.all()

        try:
            role = user.profile.role
        except AttributeError:
            return MedicalRecord.objects.none()

        if role in ['ADMIN', 'RECEPTIONIST']:
            return MedicalRecord.objects.all()

        if role == 'DOCTOR':
            return MedicalRecord.objects.filter(doctor__user=user)

        if role == 'PATIENT':
            return MedicalRecord.objects.filter(patient__user=user)

        return MedicalRecord.objects.none()
