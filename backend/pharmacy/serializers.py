
from rest_framework import serializers
from .models import MedicineCategory, Supplier, Medicine


class MedicineCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MedicineCategory
        fields = [
            'id',
            'name',
            'description',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = [
            'id',
            'supplier_code',
            'name',
            'contact_person',
            'phone',
            'email',
            'address',
            'gst_number',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'supplier_code',
            'created_at',
            'updated_at',
        ]


class MedicineSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    class Meta:
        model = Medicine
        fields = [
            'id',
            'medicine_code',
            'name',
            'generic_name',
            'category',
            'category_name',
            'manufacturer',
            'dosage_form',
            'strength',
            'description',
            'unit_price',
            'reorder_level',
            'requires_prescription',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'medicine_code',
            'category_name',
            'created_at',
            'updated_at',
        ]

    def validate_category(self, value):
        if not value.is_active:
            raise serializers.ValidationError(
                "Cannot assign an inactive medicine category."
            )
        return value

    def validate_unit_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Medicine price must be greater than zero."
            )
        return value
