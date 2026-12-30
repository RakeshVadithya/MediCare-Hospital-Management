
from rest_framework import serializers
from .models import Appointment
from patients.models import Patient
from doctors.models import Doctor
from django.db.models import Q


class AppointmentSerializer(serializers.ModelSerializer):

    patient = serializers.PrimaryKeyRelatedField(
        queryset=Patient.objects.all()
    )

    doctor = serializers.PrimaryKeyRelatedField(
        queryset=Doctor.objects.filter(available=True)
    )

    patient_name = serializers.CharField(
        source='patient.user.username',
        read_only=True
    )

    doctor_name = serializers.CharField(
        source='doctor.user.username',
        read_only=True
    )

    class Meta:
        model = Appointment

        fields = [
            'id',
            'appointment_id',
            'patient',
            'patient_name',
            'doctor',
            'doctor_name',
            'appointment_date',
            'appointment_time',
            'reason',
            'status',
            'notes',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'appointment_id',
            'created_at',
            'updated_at',
        ]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

        if isinstance(self.instance, Appointment):
            self.fields['doctor'].queryset = Doctor.objects.filter(
                Q(available=True) |
                Q(pk=self.instance.doctor_id)
            )

    def validate(self, attrs):

        status_value = attrs.get(
            'status',
            self.instance.status if self.instance else 'PENDING'
        )

        if status_value == 'CANCELLED':
            return attrs

        doctor = attrs.get(
            'doctor',
            self.instance.doctor if self.instance else None
        )

        appointment_date = attrs.get(
            'appointment_date',
            self.instance.appointment_date if self.instance else None
        )

        appointment_time = attrs.get(
            'appointment_time',
            self.instance.appointment_time if self.instance else None
        )

        if doctor and appointment_date and appointment_time:

            conflicts = Appointment.objects.filter(
                doctor=doctor,
                appointment_date=appointment_date,
                appointment_time=appointment_time
            ).exclude(status='CANCELLED')

            if self.instance:
                conflicts = conflicts.exclude(
                    pk=self.instance.pk
                )

            if conflicts.exists():
                raise serializers.ValidationError({
                    'appointment_time':
                    'This doctor already has an appointment '
                    'at this date and time.'
                })

        return attrs
