"""
Cards app serializers
"""
from rest_framework import serializers
from apps.cards.models import CardDesign, EmployeeCard

class CardDesignSerializer(serializers.ModelSerializer):
    class Meta:
        model = CardDesign
        fields = [
            'id', 'name', 'description', 'primary_color', 'secondary_color',
            'logo', 'layout_config', 'is_active', 'is_locked', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class EmployeeCardSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    design_detail = CardDesignSerializer(source='design', read_only=True)
    
    class Meta:
        model = EmployeeCard
        fields = [
            'id', 'employee', 'employee_name', 'design', 'design_detail',
            'qr_code_data', 'card_front', 'card_back', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'qr_code_data', 'card_front', 'card_back', 'created_at', 'updated_at']
