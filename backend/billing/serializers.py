
from rest_framework import serializers
from decimal import Decimal

from .models import Billing
from appointments.models import Appointment


class BillingSerializer(serializers.ModelSerializer):

    appointment_id = serializers.CharField(
        source='appointment.appointment_id',
        read_only=True
    )

    patient_name = serializers.CharField(
        source='appointment.patient.user.username',
        read_only=True
    )

    doctor_name = serializers.CharField(
        source='appointment.doctor.user.username',
        read_only=True
    )

    appointment = serializers.PrimaryKeyRelatedField(
        queryset=Appointment.objects.all()
    )

    class Meta:
        model = Billing

        fields = [
            'id',
            'invoice_id',
            'appointment',
            'appointment_id',
            'patient_name',
            'doctor_name',
            'amount',
            'discount',
            'tax',
            'total_amount',
            'paid_amount',
            'payment_status',
            'payment_method',
            'transaction_id',
            'due_date',
            'paid_at',
            'notes',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'invoice_id',
            'total_amount',
            'payment_status',
            'paid_at',
            'created_at',
            'updated_at',
        ]

    def validate_appointment(self, appointment):

        existing = Billing.objects.filter(
            appointment=appointment
        )

        if self.instance:
            existing = existing.exclude(pk=self.instance.pk)

        if existing.exists():
            raise serializers.ValidationError(
                'An invoice already exists for this appointment.'
            )

        return appointment

    def validate(self, attrs):

        if self.instance and self.instance.payment_status == 'PAID':
            raise serializers.ValidationError(
                'Paid invoices cannot be modified.'
            )

        amount = attrs.get(
            'amount',
            self.instance.amount if self.instance else Decimal('0.00')
        )

        discount = attrs.get(
            'discount',
            self.instance.discount if self.instance else Decimal('0.00')
        )

        tax = attrs.get(
            'tax',
            self.instance.tax if self.instance else Decimal('0.00')
        )

        paid_amount = attrs.get(
            'paid_amount',
            self.instance.paid_amount if self.instance else Decimal('0.00')
        )

        if amount <= Decimal('0.00'):
            raise serializers.ValidationError({
                'amount': 'Invoice amount must be greater than zero.'
            })

        if discount < Decimal('0.00'):
            raise serializers.ValidationError({
                'discount': 'Discount cannot be negative.'
            })

        if tax < Decimal('0.00'):
            raise serializers.ValidationError({
                'tax': 'Tax cannot be negative.'
            })

        if paid_amount < Decimal('0.00'):
            raise serializers.ValidationError({
                'paid_amount': 'Paid amount cannot be negative.'
            })

        if discount > amount:
            raise serializers.ValidationError({
                'discount': 'Discount cannot exceed the original amount.'
            })

        total_amount = amount + tax - discount

        if paid_amount > total_amount:
            raise serializers.ValidationError({
                'paid_amount': 'Paid amount cannot exceed the total amount.'
            })

        return attrs
