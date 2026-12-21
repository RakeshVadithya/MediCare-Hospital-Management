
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

from django.db.models.deletion import ProtectedError

from rest_framework import generics, status
from rest_framework.response import Response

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

    def destroy(self, request, *args, **kwargs):
        appointment = self.get_object()

        try:
            appointment.delete()

        except ProtectedError:
            return Response(
                {
                    'detail': (
                        'This appointment is linked to a billing record. '
                        'It cannot be deleted. Please cancel it instead.'
                    )
                },
                status=status.HTTP_409_CONFLICT
            )

        return Response(
            {'detail': 'Appointment deleted successfully.'},
            status=status.HTTP_200_OK
        )
