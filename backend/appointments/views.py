
from rest_framework import generics

from .models import Appointment
from .serializers import AppointmentSerializer
from .permissions import AppointmentPermission


class AppointmentListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [AppointmentPermission]

    def get_queryset(self):
        user = self.request.user

        if user.is_superuser:
            return Appointment.objects.all()

        try:
            role = user.profile.role
        except AttributeError:
            return Appointment.objects.none()

        if role in ['ADMIN', 'RECEPTIONIST']:
            return Appointment.objects.all()

        if role == 'DOCTOR':
            return Appointment.objects.filter(doctor__user=user)

        if role == 'PATIENT':
            return Appointment.objects.filter(patient__user=user)

        return Appointment.objects.none()


class AppointmentDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [AppointmentPermission]
    lookup_field = 'appointment_id'

    def get_queryset(self):
        user = self.request.user

        if user.is_superuser:
            return Appointment.objects.all()

        try:
            role = user.profile.role
        except AttributeError:
            return Appointment.objects.none()

        if role in ['ADMIN', 'RECEPTIONIST']:
            return Appointment.objects.all()

        if role == 'DOCTOR':
            return Appointment.objects.filter(doctor__user=user)

        if role == 'PATIENT':
            return Appointment.objects.filter(patient__user=user)

        return Appointment.objects.none()
