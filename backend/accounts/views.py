from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import RegisterSerializer
from .permissions import IsPatient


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