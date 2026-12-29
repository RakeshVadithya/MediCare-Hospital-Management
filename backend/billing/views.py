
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

        if instance.payment_status == 'PAID':
            raise ValidationError(
                'Paid invoices cannot be modified.'
            )

        serializer.save()

    def perform_destroy(self, instance):

        if instance.payment_status == 'PAID':
            raise ValidationError(
                'Paid invoices cannot be deleted.'
            )

        instance.delete()
