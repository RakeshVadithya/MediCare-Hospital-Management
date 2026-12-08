
from django.urls import path

from .views import (
    LabTestListCreateAPIView,
    LabTestDetailAPIView,
    LabOrderListCreateAPIView,
    LabOrderDetailAPIView,
    LabResultListCreateAPIView,
    LabResultDetailAPIView,
)


urlpatterns = [

    # Laboratory Tests
    path(
        'tests/',
        LabTestListCreateAPIView.as_view(),
        name='lab-test-list-create'
    ),

    path(
        'tests/<str:test_code>/',
        LabTestDetailAPIView.as_view(),
        name='lab-test-detail'
    ),

    # Laboratory Orders
    path(
        'orders/',
        LabOrderListCreateAPIView.as_view(),
        name='lab-order-list-create'
    ),

    path(
        'orders/<str:order_id>/',
        LabOrderDetailAPIView.as_view(),
        name='lab-order-detail'
    ),

    # Laboratory Results
    path(
        'results/',
        LabResultListCreateAPIView.as_view(),
        name='lab-result-list-create'
    ),

    path(
        'results/<int:pk>/',
        LabResultDetailAPIView.as_view(),
        name='lab-result-detail'
    ),
]
