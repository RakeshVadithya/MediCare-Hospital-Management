from django.contrib import admin
from .models import Doctor


@admin.register(Doctor)
class DoctorAdmin(admin.ModelAdmin):
    list_display = (
        'doctor_id',
        'user',
        'specialization',
        'qualification',
        'experience',
        'phone',
        'consultation_fee',
        'available',
    )

    list_filter = ('specialization', 'gender', 'available')

    search_fields = (
        'doctor_id',
        'user__username',
        'user__email',
        'phone',
    )

    readonly_fields = ('doctor_id', 'created_at', 'updated_at')