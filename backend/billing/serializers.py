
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
            'paid_at',
            'created_at',
            'updated_at',
        ]

    def validate(self, attrs):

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
