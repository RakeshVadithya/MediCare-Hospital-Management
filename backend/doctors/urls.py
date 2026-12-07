from django.urls import path
from .views import (
    DoctorListCreateAPIView,
    DoctorDetailAPIView,
)

urlpatterns = [
    path('', DoctorListCreateAPIView.as_view(), name='doctor-list-create'),
    path('<str:doctor_id>/', DoctorDetailAPIView.as_view(), name='doctor-detail'),
]