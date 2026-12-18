
from django.urls import path
from .views import (
    MedicalRecordListCreateAPIView,
    MedicalRecordDetailAPIView,
)

urlpatterns = [
    path(
        '',
        MedicalRecordListCreateAPIView.as_view(),
        name='medical-record-list-create'
    ),

    path(
        '<str:medical_record_id>/',
        MedicalRecordDetailAPIView.as_view(),
        name='medical-record-detail'
    ),
]
