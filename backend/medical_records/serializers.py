
from rest_framework import serializers
from .models import MedicalRecord


class MedicalRecordSerializer(serializers.ModelSerializer):

    patient_name = serializers.CharField(
        source='patient.user.username',
        read_only=True
    )

    doctor_name = serializers.CharField(
        source='doctor.user.username',
        read_only=True
    )

    appointment_id = serializers.CharField(
        source='appointment.appointment_id',
        read_only=True
    )

    class Meta:
        model = MedicalRecord

        fields = [
            'id',
            'medical_record_id',
            'patient',
            'patient_name',
            'doctor',
            'doctor_name',
            'appointment',
            'appointment_id',
            'diagnosis',
            'symptoms',
            'treatment',
            'prescription_notes',
            'medical_history',
            'doctor_notes',
            'record_date',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'medical_record_id',
            'record_date',
            'created_at',
            'updated_at',
        ]
