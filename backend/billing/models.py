
from django.db import models, transaction
from django.core.validators import MinValueValidator
from django.utils import timezone
from decimal import Decimal


class InvoiceSequence(models.Model):
    last_number = models.PositiveBigIntegerField(default=0)

    def __str__(self):
        return f"Invoice sequence: {self.last_number}"


class Billing(models.Model):

    PAYMENT_STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('PAID', 'Paid'),
        ('PARTIAL', 'Partially Paid'),
        ('CANCELLED', 'Cancelled'),
    ]

    PAYMENT_METHOD_CHOICES = [
        ('CASH', 'Cash'),
        ('CARD', 'Card'),
        ('UPI', 'UPI'),
        ('NET_BANKING', 'Net Banking'),
        ('INSURANCE', 'Insurance'),
    ]

    invoice_id = models.CharField(
        max_length=20,
        unique=True,
        editable=False
    )

    appointment = models.OneToOneField(
        'appointments.Appointment',
        on_delete=models.PROTECT,
        related_name='billing'
    )

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.00'))]
    )

    discount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))]
    )

    tax = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))]
    )

    total_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00')
    )

    paid_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))]
    )

    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS_CHOICES,
        default='PENDING'
    )

    payment_method = models.CharField(
        max_length=20,
        choices=PAYMENT_METHOD_CHOICES,
        blank=True,
        null=True
    )

    transaction_id = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    due_date = models.DateField(
        blank=True,
        null=True
    )

    paid_at = models.DateTimeField(
        blank=True,
        null=True
    )

    notes = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def update_payment_status(self):

        if self.payment_status == 'CANCELLED':
            return

        if self.total_amount <= Decimal('0.00'):
            self.payment_status = 'PENDING'

        elif self.paid_amount <= Decimal('0.00'):
            self.payment_status = 'PENDING'

        elif self.paid_amount < self.total_amount:
            self.payment_status = 'PARTIAL'

        else:
            self.payment_status = 'PAID'

        if self.payment_status == 'PAID':
            if not self.paid_at:
                self.paid_at = timezone.now()
        else:
            self.paid_at = None

    def save(self, *args, **kwargs):

        self.total_amount = (
            self.amount + self.tax - self.discount
        )

        self.update_payment_status()

        if not self.invoice_id:

            with transaction.atomic():

                sequence, created = (
                    InvoiceSequence.objects.select_for_update()
                    .get_or_create(pk=1)
                )

                if created:
                    existing_numbers = []

                    for value in Billing.objects.values_list(
                        'invoice_id',
                        flat=True
                    ):
                        if value.startswith('INV') and value[3:].isdigit():
                            existing_numbers.append(int(value[3:]))

                    sequence.last_number = max(
                        existing_numbers,
                        default=0
                    )

                sequence.last_number += 1
                sequence.save(update_fields=['last_number'])

                self.invoice_id = f"INV{sequence.last_number:05d}"

                super().save(*args, **kwargs)

        else:
            super().save(*args, **kwargs)

    def __str__(self):
        return self.invoice_id
