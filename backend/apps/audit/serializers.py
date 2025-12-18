"""
Audit app serializers
"""
from rest_framework import serializers
from apps.audit.models import AccessLog

class AccessLogSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    
    class Meta:
        model = AccessLog
        fields = [
            'id', 'employee', 'employee_name', 'movement_type', 'location',
            'status', 'access_time', 'notes'
        ]
        read_only_fields = ['id', 'access_time']
