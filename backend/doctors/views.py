from rest_framework import generics

from .models import Doctor
from .serializers import DoctorSerializer
from .permissions import DoctorRecordPermission


class DoctorListCreateAPIView(generics.ListCreateAPIView):
    queryset = Doctor.objects.all()
    serializer_class = DoctorSerializer
    permission_classes = [DoctorRecordPermission]


class DoctorDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Doctor.objects.all()
    serializer_class = DoctorSerializer
    permission_classes = [DoctorRecordPermission]
    lookup_field = 'doctor_id'