
from django.contrib import admin
from django.urls import path, include

from rest_framework_simplejwt.views import TokenRefreshView

from accounts.views import (
    RegisterAPIView,
    PatientDashboardAPIView,
    CustomTokenObtainPairView,
)


urlpatterns = [
    # Django Admin
    path('admin/', admin.site.urls),

    # Registration
    path(
        'api/auth/register/',
        RegisterAPIView.as_view(),
        name='register'
    ),

    # Custom JWT Login
    path(
        'api/auth/login/',
        CustomTokenObtainPairView.as_view(),
        name='token_obtain_pair'
    ),

    # JWT Refresh
    path(
        'api/auth/refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),

    # Patient Management
    path('api/patients/', include('patients.urls')),

    # Patient Dashboard
    path(
        'api/patient/dashboard/',
        PatientDashboardAPIView.as_view(),
        name='patient_dashboard'
    ),

    # Doctor Management
    path('api/doctors/', include('doctors.urls')),

    # Appointment Management
    path('api/appointments/', include('appointments.urls')),

    # Billing Management
    path('api/billing/', include('billing.urls')),

    # Laboratory Management
    path('api/laboratory/', include('laboratory.urls')),

    # Pharmacy Management
    path('api/pharmacy/', include('pharmacy.urls')),

    # Medical Records Management
    path('api/medical-records/', include('medical_records.urls')),
]
