
from django.contrib import admin
from .models import Billing


@admin.register(Billing)
class BillingAdmin(admin.ModelAdmin):

    list_display = (
        'invoice_id',
        'appointment',
        'amount',
        'discount',
        'tax',
        'total_amount',
        'paid_amount',
        'payment_status',
        'payment_method',
        'created_at',
    )

    list_filter = (
        'payment_status',
        'payment_method',
        'created_at',
    )

    search_fields = (
        'invoice_id',
        'appointment__appointment_id',
        'appointment__patient__patient_id',
        'appointment__patient__user__username',
        'appointment__doctor__doctor_id',
        'appointment__doctor__user__username',
        'transaction_id',
    )

    readonly_fields = (
        'invoice_id',
        'total_amount',
        'created_at',
        'updated_at',
        'paid_at',
    )

    ordering = ('-created_at',)
