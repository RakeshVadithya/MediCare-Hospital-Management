
from django.urls import path

from .views import (
    MedicineCategoryListCreateAPIView,
    MedicineCategoryDetailAPIView,
    SupplierListCreateAPIView,
    SupplierDetailAPIView,
    MedicineListCreateAPIView,
    MedicineDetailAPIView,
)


urlpatterns = [
    # Medicine Categories
    path(
        'categories/',
        MedicineCategoryListCreateAPIView.as_view(),
        name='medicine-category-list-create'
    ),
    path(
        'categories/<int:id>/',
        MedicineCategoryDetailAPIView.as_view(),
        name='medicine-category-detail'
    ),

    # Suppliers
    path(
        'suppliers/',
        SupplierListCreateAPIView.as_view(),
        name='supplier-list-create'
    ),
    path(
        'suppliers/<str:supplier_code>/',
        SupplierDetailAPIView.as_view(),
        name='supplier-detail'
    ),

    # Medicines
    path(
        'medicines/',
        MedicineListCreateAPIView.as_view(),
        name='medicine-list-create'
    ),
    path(
        'medicines/<str:medicine_code>/',
        MedicineDetailAPIView.as_view(),
        name='medicine-detail'
    ),
]
