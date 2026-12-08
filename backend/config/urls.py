
from django.contrib import admin
from django.urls import path, include

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from accounts.views import RegisterAPIView, PatientDashboardAPIView


urlpatterns = [
    # Django Admin
    path('admin/', admin.site.urls),

    # Registration
    path(
        'api/auth/register/',
        RegisterAPIView.as_view(),
        name='register'
    ),

    # JWT Authentication
    path(
        'api/auth/login/',
        TokenObtainPairView.as_view(),
        name='token_obtain_pair'
    ),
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
]
