
from django.urls import path

from .views import (
    AppointmentListCreateAPIView,
    AppointmentDetailAPIView,
)

urlpatterns = [
    path(
        '',
        AppointmentListCreateAPIView.as_view(),
        name='appointment-list-create'
    ),

    path(
        '<str:appointment_id>/',
        AppointmentDetailAPIView.as_view(),
        name='appointment-detail'
    ),
]
