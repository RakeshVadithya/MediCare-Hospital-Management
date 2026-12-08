
from django.contrib import admin
from .models import MedicineCategory, Supplier, Medicine


# ==========================================
# 1. MEDICINE CATEGORY ADMIN
# ==========================================

@admin.register(MedicineCategory)
class MedicineCategoryAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'name',
        'is_active',
        'created_at',
    )

    list_filter = ('is_active',)

    search_fields = ('name',)


# ==========================================
# 2. SUPPLIER ADMIN
# ==========================================

@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):

    list_display = (
        'supplier_code',
        'name',
        'contact_person',
        'phone',
        'email',
        'is_active',
    )

    list_filter = ('is_active',)

    search_fields = (
        'supplier_code',
        'name',
        'phone',
        'email',
    )

    readonly_fields = (
        'supplier_code',
        'created_at',
        'updated_at',
    )


# ==========================================
# 3. MEDICINE ADMIN
# ==========================================

@admin.register(Medicine)
class MedicineAdmin(admin.ModelAdmin):

    list_display = (
        'medicine_code',
        'name',
        'generic_name',
        'category',
        'manufacturer',
        'dosage_form',
        'unit_price',
        'is_active',
    )

    list_filter = (
        'category',
        'dosage_form',
        'is_active',
        'requires_prescription',
    )

    search_fields = (
        'medicine_code',
        'name',
        'generic_name',
        'manufacturer',
    )

    readonly_fields = (
        'medicine_code',
        'created_at',
        'updated_at',
    )
