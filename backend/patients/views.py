
from rest_framework import generics
from .models import Patient
from .serializers import PatientSerializer
from .permissions import PatientRecordPermission


class PatientListCreateAPIView(generics.ListCreateAPIView):

    serializer_class = PatientSerializer
    permission_classes = [PatientRecordPermission]

    def get_queryset(self):
        user = self.request.user

        if user.is_superuser:
            return Patient.objects.all()

        try:
            role = user.profile.role
        except AttributeError:
            return Patient.objects.none()

        if role in ['ADMIN', 'RECEPTIONIST']:
            return Patient.objects.all()

        if role == 'PATIENT':
            return Patient.objects.filter(user=user)

        return Patient.objects.none()


class PatientDetailAPIView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = PatientSerializer
    permission_classes = [PatientRecordPermission]
    lookup_field = 'patient_id'

    def get_queryset(self):
        user = self.request.user

        if user.is_superuser:
            return Patient.objects.all()

        try:
            role = user.profile.role
        except AttributeError:
            return Patient.objects.none()

        if role in ['ADMIN', 'RECEPTIONIST']:
            return Patient.objects.all()

        if role == 'PATIENT':
            return Patient.objects.filter(user=user)

        return Patient.objects.none()
