"""
Core app serializers for authentication
"""
from rest_framework import serializers
from apps.core.models import User, Company
from django.contrib.auth.password_validation import validate_password

class UserSerializer(serializers.ModelSerializer):
    """Basic user serializer"""
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'password_changed']
        read_only_fields = ['id', 'password_changed']


class LoginSerializer(serializers.Serializer):
    """Login serializer"""
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True)


class ChangePasswordSerializer(serializers.Serializer):
    """Change password serializer"""
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, validators=[validate_password])
    new_password_confirm = serializers.CharField(write_only=True)
    
    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({"new_password": "Passwords do not match."})
        return attrs


class CompanySerializer(serializers.ModelSerializer):
    """Company serializer"""
    logo_url = serializers.SerializerMethodField()
    active_card_design_detail = serializers.SerializerMethodField()
    
    class Meta:
        model = Company
        fields = ['id', 'name', 'logo', 'logo_url', 'address', 'phone', 'email', 'website', 
                  'active_card_design', 'active_card_design_detail', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_logo_url(self, obj):
        if obj.logo:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.logo.url)
            return obj.logo.url
        return None
    
    def get_active_card_design_detail(self, obj):
        if obj.active_card_design:
            return {
                'id': obj.active_card_design.id,
                'name': obj.active_card_design.name,
                'primary_color': obj.active_card_design.primary_color,
                'secondary_color': obj.active_card_design.secondary_color,
            }
        return None
