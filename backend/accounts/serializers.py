from django.contrib.auth.models import User
from rest_framework import serializers
from .models import UserProfile


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    phone = serializers.CharField(
        max_length=15,
        required=False,
        allow_blank=True
    )

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'phone'
        ]

    def create(self, validated_data):
        phone = validated_data.pop('phone', '')

        user = User.objects.create_user(**validated_data)

        user.profile.role = 'PATIENT'
        user.profile.phone = phone
        user.profile.save()

        return user