
from django.contrib import admin
from .models import Patient


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):

    list_display = (
        'patient_id',
        'user',
        'gender',
        'blood_group',
        'phone',
        'created_at',
    )

    list_filter = (
        'gender',
        'blood_group',
        'created_at',
    )

    search_fields = (
        'patient_id',
        'user__username',
        'user__email',
        'phone',
    )

    readonly_fields = (
        'patient_id',
        'created_at',
        'updated_at',
    )
