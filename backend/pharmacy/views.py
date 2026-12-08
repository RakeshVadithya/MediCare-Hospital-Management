
from rest_framework import generics
from .models import MedicineCategory, Supplier, Medicine
from .serializers import (
    MedicineCategorySerializer,
    SupplierSerializer,
    MedicineSerializer,
)
from .permissions import PharmacyPermission


class MedicineCategoryListCreateAPIView(generics.ListCreateAPIView):
    queryset = MedicineCategory.objects.all().order_by('id')
    serializer_class = MedicineCategorySerializer
    permission_classes = [PharmacyPermission]


class MedicineCategoryDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = MedicineCategory.objects.all()
    serializer_class = MedicineCategorySerializer
    permission_classes = [PharmacyPermission]
    lookup_field = 'id'


class SupplierListCreateAPIView(generics.ListCreateAPIView):
    queryset = Supplier.objects.all().order_by('id')
    serializer_class = SupplierSerializer
    permission_classes = [PharmacyPermission]


class SupplierDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
    permission_classes = [PharmacyPermission]
    lookup_field = 'supplier_code'


class MedicineListCreateAPIView(generics.ListCreateAPIView):
    queryset = Medicine.objects.select_related('category').all().order_by('id')
    serializer_class = MedicineSerializer
    permission_classes = [PharmacyPermission]


class MedicineDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Medicine.objects.select_related('category').all()
    serializer_class = MedicineSerializer
    permission_classes = [PharmacyPermission]
    lookup_field = 'medicine_code'
