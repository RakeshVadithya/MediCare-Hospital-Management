
from django.db import models
from django.conf import settings


class Doctor(models.Model):

    SPECIALIZATION_CHOICES = [
        ('CARDIOLOGY', 'Cardiology'),
        ('DERMATOLOGY', 'Dermatology'),
        ('NEUROLOGY', 'Neurology'),
        ('ORTHOPEDICS', 'Orthopedics'),
        ('PEDIATRICS', 'Pediatrics'),
        ('GENERAL', 'General Medicine'),
        ('GYNECOLOGY', 'Gynecology'),
        ('DENTISTRY', 'Dentistry'),
    ]

    GENDER_CHOICES = [
        ('MALE', 'Male'),
        ('FEMALE', 'Female'),
        ('OTHER', 'Other'),
    ]

    doctor_id = models.CharField(
        max_length=20,
        unique=True,
        editable=False
    )

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='doctor'
    )

    specialization = models.CharField(
        max_length=30,
        choices=SPECIALIZATION_CHOICES
    )

    qualification = models.CharField(max_length=100)

    experience = models.PositiveIntegerField(
        help_text="Experience in years"
    )

    gender = models.CharField(
        max_length=10,
        choices=GENDER_CHOICES
    )

    phone = models.CharField(max_length=15)

    consultation_fee = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    available = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.doctor_id:
            last_doctor = Doctor.objects.order_by('-id').first()
            next_number = last_doctor.id + 1 if last_doctor else 1
            self.doctor_id = f"DOC{next_number:05d}"

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.doctor_id} - {self.user.username}"
