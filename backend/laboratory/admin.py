
from django.contrib import admin
from .models import LabTest, LabOrder, LabOrderItem, LabResult


# ==========================================
# 1. LAB TEST ADMIN
# ==========================================

@admin.register(LabTest)
class LabTestAdmin(admin.ModelAdmin):

    list_display = (
        'test_code',
        'test_name',
        'sample_type',
        'price',
        'is_active',
    )

    list_filter = ('sample_type', 'is_active')

    search_fields = ('test_code', 'test_name')


# ==========================================
# 2. LAB ORDER ITEM INLINE
# ==========================================

class LabOrderItemInline(admin.TabularInline):

    model = LabOrderItem
    extra = 1


# ==========================================
# 3. LAB ORDER ADMIN
# ==========================================

@admin.register(LabOrder)
class LabOrderAdmin(admin.ModelAdmin):

    list_display = (
        'order_id',
        'patient',
        'doctor',
        'appointment',
        'status',
        'order_date',
    )

    list_filter = ('status', 'order_date')

    search_fields = (
        'order_id',
        'patient__patient_id',
        'doctor__doctor_id',
    )

    inlines = [LabOrderItemInline]

    readonly_fields = (
        'order_id',
        'order_date',
        'created_at',
        'updated_at',
    )


# ==========================================
# 4. LAB ORDER ITEM ADMIN
# ==========================================

@admin.register(LabOrderItem)
class LabOrderItemAdmin(admin.ModelAdmin):

    list_display = (
        'order',
        'lab_test',
        'price',
        'created_at',
    )

    search_fields = (
        'order__order_id',
        'lab_test__test_name',
    )


# ==========================================
# 5. LAB RESULT ADMIN
# ==========================================

@admin.register(LabResult)
class LabResultAdmin(admin.ModelAdmin):

    list_display = (
        'order_item',
        'result_value',
        'unit',
        'status',
        'tested_at',
        'created_at',
    )

    list_filter = (
        'status',
        'tested_at',
        'created_at',
    )

    search_fields = (
        'order_item__order__order_id',
        'order_item__lab_test__test_name',
        'result_value',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )
