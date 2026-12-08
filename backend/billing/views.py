
from django.utils import timezone
from rest_framework import generics
from rest_framework.exceptions import ValidationError

from .models import Billing
from .serializers import BillingSerializer
from .permissions import BillingPermission


class BillingListCreateAPIView(generics.ListCreateAPIView):

    serializer_class = BillingSerializer
    permission_classes = [BillingPermission]

    def get_queryset(self):
        user = self.request.user

        if user.is_superuser:
            return Billing.objects.all()

        try:
            role = user.profile.role
        except AttributeError:
            return Billing.objects.none()

        if role in ['ADMIN', 'RECEPTIONIST']:
            return Billing.objects.all()

        if role == 'DOCTOR':
            return Billing.objects.filter(
                appointment__doctor__user=user
            )

        if role == 'PATIENT':
            return Billing.objects.filter(
                appointment__patient__user=user
            )

        return Billing.objects.none()


class BillingDetailAPIView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = BillingSerializer
    permission_classes = [BillingPermission]
    lookup_field = 'invoice_id'

    def get_queryset(self):
        user = self.request.user

        if user.is_superuser:
            return Billing.objects.all()

        try:
            role = user.profile.role
        except AttributeError:
            return Billing.objects.none()

        if role in ['ADMIN', 'RECEPTIONIST']:
            return Billing.objects.all()

        if role == 'DOCTOR':
            return Billing.objects.filter(
                appointment__doctor__user=user
            )

        if role == 'PATIENT':
            return Billing.objects.filter(
                appointment__patient__user=user
            )

        return Billing.objects.none()

    def perform_update(self, serializer):
        instance = self.get_object()

        # Prevent modification of paid invoices
        if instance.payment_status == 'PAID':
            raise ValidationError(
                "Paid invoices cannot be modified."
            )

        paid_amount = serializer.validated_data.get(
            'paid_amount',
            instance.paid_amount
        )

        amount = serializer.validated_data.get(
            'amount',
            instance.amount
        )

        discount = serializer.validated_data.get(
            'discount',
            instance.discount
        )

        tax = serializer.validated_data.get(
            'tax',
            instance.tax
        )

        total_amount = amount + tax - discount

        if paid_amount > total_amount:
            raise ValidationError({
                'paid_amount': 'Paid amount cannot exceed total amount.'
            })

        if paid_amount < 0:
            raise ValidationError({
                'paid_amount': 'Paid amount cannot be negative.'
            })

        if paid_amount == total_amount:
            serializer.save(
                payment_status='PAID',
                paid_at=timezone.now()
            )

        elif paid_amount > 0:
            serializer.save(
                payment_status='PARTIAL',
                paid_at=None
            )

        else:
            serializer.save(
                payment_status='PENDING',
                paid_at=None
            )

    def perform_destroy(self, instance):

        # Prevent deletion of paid invoices
        if instance.payment_status == 'PAID':
            raise ValidationError(
                "Paid invoices cannot be deleted."
            )

        instance.delete()
