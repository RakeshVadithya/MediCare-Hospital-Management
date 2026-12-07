from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Doctor

User = get_user_model()


class DoctorSerializer(serializers.ModelSerializer):

    user = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(profile__role='DOCTOR')
    )

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    email = serializers.EmailField(
        source='user.email',
        read_only=True
    )

    class Meta:
        model = Doctor

        fields = [
            'id',
            'doctor_id',
            'user',
            'username',
            'email',
            'specialization',
            'qualification',
            'experience',
            'gender',
            'phone',
            'consultation_fee',
            'available',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'doctor_id',
            'created_at',
            'updated_at',
        ]

    def validate(self, attrs):
        if self.instance and 'user' in attrs:
            raise serializers.ValidationError({
                'user': 'Doctor account cannot be changed.'
            })

        return attrs