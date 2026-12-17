
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .serializers import RegisterSerializer
from .permissions import IsPatient


# Custom JWT Login Serializer
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):

    def validate(self, attrs):
        data = super().validate(attrs)

        user = self.user

        # Identify the actual user role
        if user.is_superuser:
            role = "ADMIN"
        else:
            try:
                role = user.profile.role
            except AttributeError:
                role = None

        data["role"] = role

        return data


# Custom JWT Login API
class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


# User Registration API
class RegisterAPIView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        return Response(
            {
                "message": "User registered successfully",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "role": user.profile.role,
                    "phone": user.profile.phone
                }
            },
            status=status.HTTP_201_CREATED
        )


# Patient Dashboard API
class PatientDashboardAPIView(APIView):
    permission_classes = [IsPatient]

    def get(self, request):
        user = request.user

        return Response({
            "message": "Welcome to your Patient Dashboard",
            "patient": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "role": user.profile.role,
                "phone": user.profile.phone
            }
        })
