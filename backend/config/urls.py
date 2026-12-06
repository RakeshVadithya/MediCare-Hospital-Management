from django.contrib import admin
from django.urls import path

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from accounts.views import RegisterAPIView, PatientDashboardAPIView


urlpatterns = [
    path('admin/', admin.site.urls),

    # Registration
    path('api/auth/register/', RegisterAPIView.as_view(), name='register'),

    # JWT Authentication
    path('api/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Patient Dashboard
    path(
        'api/patient/dashboard/',
        PatientDashboardAPIView.as_view(),
        name='patient_dashboard'
    ),
]