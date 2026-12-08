
from django.db import models, transaction
from django.core.validators import MinValueValidator
from decimal import Decimal


# ==========================================
# 1. LAB TEST MODEL
# ==========================================

class LabTest(models.Model):

    SAMPLE_TYPE_CHOICES = [
        ('BLOOD', 'Blood'),
        ('URINE', 'Urine'),
        ('STOOL', 'Stool'),
        ('SALIVA', 'Saliva'),
        ('SWAB', 'Swab'),
        ('OTHER', 'Other'),
    ]

    test_code = models.CharField(
        max_length=20,
        unique=True
    )

    test_name = models.CharField(
        max_length=150
    )

    description = models.TextField(
        blank=True
    )

    sample_type = models.CharField(
        max_length=20,
        choices=SAMPLE_TYPE_CHOICES
    )

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.00'))]
    )

    normal_range = models.CharField(
        max_length=100,
        blank=True
    )

    is_active = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"{self.test_code} - {self.test_name}"


# ==========================================
# 2. LAB ORDER MODEL
# ==========================================

class LabOrder(models.Model):

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('SAMPLE_COLLECTED', 'Sample Collected'),
        ('PROCESSING', 'Processing'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]

    order_id = models.CharField(
        max_length=20,
        unique=True,
        editable=False
    )

    patient = models.ForeignKey(
        'patients.Patient',
        on_delete=models.PROTECT,
        related_name='lab_orders'
    )

    doctor = models.ForeignKey(
        'doctors.Doctor',
        on_delete=models.PROTECT,
        related_name='lab_orders'
    )

    appointment = models.ForeignKey(
        'appointments.Appointment',
        on_delete=models.PROTECT,
        related_name='lab_orders',
        null=True,
        blank=True
    )

    order_date = models.DateTimeField(
        auto_now_add=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    notes = models.TextField(
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def save(self, *args, **kwargs):

        if not self.order_id:

            with transaction.atomic():

                last_order = (
                    LabOrder.objects.select_for_update()
                    .order_by('-id')
                    .first()
                )

                next_number = last_order.id + 1 if last_order else 1

                self.order_id = f"LAB{next_number:05d}"

                super().save(*args, **kwargs)

        else:
            super().save(*args, **kwargs)

    def __str__(self):
        return self.order_id


# ==========================================
# 3. LAB ORDER ITEM MODEL
# ==========================================

class LabOrderItem(models.Model):

    order = models.ForeignKey(
        LabOrder,
        on_delete=models.CASCADE,
        related_name='items'
    )

    lab_test = models.ForeignKey(
        LabTest,
        on_delete=models.PROTECT,
        related_name='order_items'
    )

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.00'))]
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def save(self, *args, **kwargs):

        if self._state.adding and self.price is None:
            self.price = self.lab_test.price

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.order.order_id} - {self.lab_test.test_name}"


# ==========================================
# 4. LAB RESULT MODEL
# ==========================================

class LabResult(models.Model):

    RESULT_STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('COMPLETED', 'Completed'),
        ('REVIEWED', 'Reviewed'),
    ]

    order_item = models.OneToOneField(
        LabOrderItem,
        on_delete=models.CASCADE,
        related_name='result'
    )

    result_value = models.TextField(
        blank=True
    )

    unit = models.CharField(
        max_length=50,
        blank=True
    )

    reference_range = models.CharField(
        max_length=150,
        blank=True
    )

    remarks = models.TextField(
        blank=True
    )

    status = models.CharField(
        max_length=20,
        choices=RESULT_STATUS_CHOICES,
        default='PENDING'
    )

    tested_at = models.DateTimeField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"Result - {self.order_item}"
