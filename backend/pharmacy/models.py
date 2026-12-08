
from django.db import models
from django.core.validators import MinValueValidator
from decimal import Decimal


# ==========================================
# 1. MEDICINE CATEGORY MODEL
# ==========================================

class MedicineCategory(models.Model):

    name = models.CharField(
        max_length=100,
        unique=True
    )

    description = models.TextField(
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
        return self.name


# ==========================================
# 2. SUPPLIER MODEL
# ==========================================

class Supplier(models.Model):

    supplier_code = models.CharField(
        max_length=20,
        unique=True,
        editable=False
    )

    name = models.CharField(
        max_length=150
    )

    contact_person = models.CharField(
        max_length=100,
        blank=True
    )

    phone = models.CharField(
        max_length=15
    )

    email = models.EmailField(
        blank=True
    )

    address = models.TextField(
        blank=True
    )

    gst_number = models.CharField(
        max_length=20,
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

    def save(self, *args, **kwargs):

        if not self.supplier_code:
            last_supplier = Supplier.objects.order_by('-id').first()
            next_number = last_supplier.id + 1 if last_supplier else 1
            self.supplier_code = f"SUP{next_number:05d}"

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.supplier_code} - {self.name}"


# ==========================================
# 3. MEDICINE MODEL
# ==========================================

class Medicine(models.Model):

    dosage_form_choices = [
        ('TABLET', 'Tablet'),
        ('CAPSULE', 'Capsule'),
        ('SYRUP', 'Syrup'),
        ('INJECTION', 'Injection'),
        ('CREAM', 'Cream'),
        ('OINTMENT', 'Ointment'),
        ('DROPS', 'Drops'),
        ('OTHER', 'Other'),
    ]

    medicine_code = models.CharField(
        max_length=20,
        unique=True,
        editable=False
    )

    name = models.CharField(
        max_length=150
    )

    generic_name = models.CharField(
        max_length=150,
        blank=True
    )

    category = models.ForeignKey(
        MedicineCategory,
        on_delete=models.PROTECT,
        related_name='medicines'
    )

    manufacturer = models.CharField(
        max_length=150,
        blank=True
    )

    dosage_form = models.CharField(
        max_length=20,
        choices=dosage_form_choices,
        default='TABLET'
    )

    strength = models.CharField(
        max_length=50,
        blank=True
    )

    description = models.TextField(
        blank=True
    )

    unit_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[
            MinValueValidator(Decimal('0.01'))
        ]
    )

    reorder_level = models.PositiveIntegerField(
        default=10
    )

    requires_prescription = models.BooleanField(
        default=False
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

    def save(self, *args, **kwargs):

        if not self.medicine_code:
            last_medicine = Medicine.objects.order_by('-id').first()
            next_number = last_medicine.id + 1 if last_medicine else 1
            self.medicine_code = f"MED{next_number:05d}"

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.medicine_code} - {self.name}"
