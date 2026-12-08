
from rest_framework import serializers
from .models import Appointment
from patients.models import Patient
from doctors.models import Doctor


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
            'status',
            'created_at',
            'updated_at',
        ]

    def validate(self, attrs):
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
            conflicting_appointment = Appointment.objects.filter(
                doctor=doctor,
                appointment_date=appointment_date,
                appointment_time=appointment_time,
            ).exclude(status='CANCELLED')

            if self.instance:
                conflicting_appointment = conflicting_appointment.exclude(
                    pk=self.instance.pk
                )

            if conflicting_appointment.exists():
                raise serializers.ValidationError(
                    "This doctor already has an appointment at this date and time."
                )

        return attrs
