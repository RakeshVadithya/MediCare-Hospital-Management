
from django.urls import path

from .views import (
    BillingListCreateAPIView,
    BillingDetailAPIView,
)

urlpatterns = [
    path(
        '',
        BillingListCreateAPIView.as_view(),
        name='billing-list-create'
    ),
    path(
        '<str:invoice_id>/',
        BillingDetailAPIView.as_view(),
        name='billing-detail'
    ),
]
