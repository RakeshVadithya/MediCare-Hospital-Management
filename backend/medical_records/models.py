
from django.db import models
from patients.models import Patient
from doctors.models import Doctor
from appointments.models import Appointment


class MedicalRecord(models.Model):

    medical_record_id = models.CharField(
        max_length=20,
        unique=True,
        editable=False
    )

    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name='medical_records'
    )

    doctor = models.ForeignKey(
        Doctor,
        on_delete=models.PROTECT,
        related_name='medical_records'
    )

    appointment = models.ForeignKey(
        Appointment,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='medical_records'
    )

    diagnosis = models.TextField()

    symptoms = models.TextField(
        blank=True,
        null=True
    )

    treatment = models.TextField(
        blank=True,
        null=True
    )

    prescription_notes = models.TextField(
        blank=True,
        null=True
    )

    medical_history = models.TextField(
        blank=True,
        null=True
    )

    doctor_notes = models.TextField(
        blank=True,
        null=True
    )

    record_date = models.DateField(
        auto_now_add=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def save(self, *args, **kwargs):

        if not self.medical_record_id:
            last_record = MedicalRecord.objects.order_by('-id').first()

            if last_record:
                next_id = last_record.id + 1
            else:
                next_id = 1

            self.medical_record_id = f'MR{next_id:05d}'

        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.medical_record_id} - {self.patient}'
