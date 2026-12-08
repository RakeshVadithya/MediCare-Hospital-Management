
from decimal import Decimal
from django.db import transaction
from rest_framework import serializers

from .models import LabTest, LabOrder, LabOrderItem, LabResult
from patients.models import Patient
from doctors.models import Doctor
from appointments.models import Appointment


# ==========================================
# 1. LAB TEST SERIALIZER
# ==========================================

class LabTestSerializer(serializers.ModelSerializer):

    class Meta:
        model = LabTest
        fields = '__all__'
        read_only_fields = (
            'id',
            'created_at',
            'updated_at',
        )

    def validate_price(self, value):
        if value < Decimal('0.00'):
            raise serializers.ValidationError(
                "Test price cannot be negative."
            )
        return value


# ==========================================
# 2. LAB ORDER ITEM SERIALIZER
# ==========================================

class LabOrderItemSerializer(serializers.ModelSerializer):

    lab_test_name = serializers.CharField(
        source='lab_test.test_name',
        read_only=True
    )

    lab_test_code = serializers.CharField(
        source='lab_test.test_code',
        read_only=True
    )

    lab_test = serializers.PrimaryKeyRelatedField(
        queryset=LabTest.objects.filter(is_active=True)
    )

    price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = LabOrderItem
        fields = [
            'id',
            'lab_test',
            'lab_test_name',
            'lab_test_code',
            'price',
            'created_at',
        ]

        read_only_fields = (
            'id',
            'price',
            'created_at',
        )

    def create(self, validated_data):
        validated_data['price'] = validated_data['lab_test'].price
        return super().create(validated_data)


# ==========================================
# 3. LAB ORDER SERIALIZER
# ==========================================

class LabOrderSerializer(serializers.ModelSerializer):

    items = LabOrderItemSerializer(many=True)

    patient_name = serializers.CharField(
        source='patient.user.username',
        read_only=True
    )

    doctor_name = serializers.CharField(
        source='doctor.user.username',
        read_only=True
    )

    patient = serializers.PrimaryKeyRelatedField(
        queryset=Patient.objects.all()
    )

    doctor = serializers.PrimaryKeyRelatedField(
        queryset=Doctor.objects.all()
    )

    appointment = serializers.PrimaryKeyRelatedField(
        queryset=Appointment.objects.all(),
        required=False,
        allow_null=True
    )

    class Meta:
        model = LabOrder
        fields = [
            'id',
            'order_id',
            'patient',
            'patient_name',
            'doctor',
            'doctor_name',
            'appointment',
            'order_date',
            'status',
            'notes',
            'items',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'order_id',
            'order_date',
            'created_at',
            'updated_at',
        ]

    def validate(self, attrs):

        patient = attrs.get(
            'patient',
            self.instance.patient if self.instance else None
        )

        doctor = attrs.get(
            'doctor',
            self.instance.doctor if self.instance else None
        )

        appointment = attrs.get(
            'appointment',
            self.instance.appointment if self.instance else None
        )

        if appointment:
            if appointment.patient_id != patient.id:
                raise serializers.ValidationError({
                    'appointment':
                    'Appointment does not belong to this patient.'
                })

            if appointment.doctor_id != doctor.id:
                raise serializers.ValidationError({
                    'appointment':
                    'Appointment does not belong to this doctor.'
                })

        if self.instance and 'items' in attrs:
            raise serializers.ValidationError({
                'items':
                'Test items cannot be replaced through order update.'
            })

        return attrs

    @transaction.atomic
    def create(self, validated_data):

        items_data = validated_data.pop('items')

        if not items_data:
            raise serializers.ValidationError({
                'items':
                'At least one laboratory test is required.'
            })

        order = LabOrder.objects.create(**validated_data)

        for item_data in items_data:
            lab_test = item_data['lab_test']

            LabOrderItem.objects.create(
                order=order,
                lab_test=lab_test,
                price=lab_test.price
            )

        return order


# ==========================================
# 4. LAB RESULT SERIALIZER
# ==========================================

class LabResultSerializer(serializers.ModelSerializer):

    order_id = serializers.CharField(
        source='order_item.order.order_id',
        read_only=True
    )

    test_name = serializers.CharField(
        source='order_item.lab_test.test_name',
        read_only=True
    )

    patient_name = serializers.CharField(
        source='order_item.order.patient.user.username',
        read_only=True
    )

    class Meta:
        model = LabResult

        fields = [
            'id',
            'order_item',
            'order_id',
            'test_name',
            'patient_name',
            'result_value',
            'unit',
            'reference_range',
            'remarks',
            'status',
            'tested_at',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]

    def validate(self, attrs):

        # Prevent changing the order item after result creation
        if self.instance and 'order_item' in attrs:
            raise serializers.ValidationError({
                'order_item':
                'The order item cannot be changed after result creation.'
            })

        result_value = attrs.get(
            'result_value',
            self.instance.result_value if self.instance else ''
        )

        status = attrs.get(
            'status',
            self.instance.status if self.instance else 'PENDING'
        )

        # Completed and reviewed results require a value
        if status in ['COMPLETED', 'REVIEWED'] and not result_value.strip():
            raise serializers.ValidationError({
                'result_value':
                'A result value is required for completed or reviewed results.'
            })

        return attrs
