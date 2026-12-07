
from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Patient

User = get_user_model()


class PatientSerializer(serializers.ModelSerializer):

    user = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(profile__role='PATIENT')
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
        model = Patient

        fields = [
            'id',
            'patient_id',
            'user',
            'username',
            'email',
            'date_of_birth',
            'gender',
            'blood_group',
            'phone',
            'address',
            'emergency_contact',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'patient_id',
            'created_at',
            'updated_at',
        ]

    def validate(self, attrs):
        if self.instance and 'user' in attrs:
            raise serializers.ValidationError({
                'user': 'Patient account cannot be changed.'
            })

        return attrs
