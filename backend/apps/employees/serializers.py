"""
Employees app serializers
"""
from rest_framework import serializers
from apps.employees.models import Employee, Department, Position, AccessPriority

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ['id', 'name', 'description']


class PositionSerializer(serializers.ModelSerializer):
    # Support both 'name' and 'title' for frontend compatibility
    title = serializers.CharField(source='name', read_only=True)
    
    class Meta:
        model = Position
        fields = ['id', 'name', 'title', 'description']


class AccessPrioritySerializer(serializers.ModelSerializer):
    class Meta:
        model = AccessPriority
        fields = ['id', 'level', 'name', 'description']


class EmployeeSerializer(serializers.ModelSerializer):
    position_detail = PositionSerializer(source='position', read_only=True)
    department_detail = DepartmentSerializer(source='department', read_only=True)
    access_priority_detail = AccessPrioritySerializer(source='access_priority', read_only=True)
    position_name = serializers.CharField(source='position.name', read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    card_generated = serializers.SerializerMethodField()
    card_front_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Employee
        fields = [
            'id', 'first_name', 'last_name', 'gender', 'photo',
            'position', 'position_detail', 'position_name',
            'department', 'department_detail', 'department_name',
            'access_priority', 'access_priority_detail', 'phone', 'email',
            'date_hired', 'contract_duration', 'status', 'created_at', 'updated_at',
            'card_generated', 'card_front_url'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_card_generated(self, obj):
        return hasattr(obj, 'card') and obj.card is not None
    
    def get_card_front_url(self, obj):
        if hasattr(obj, 'card') and obj.card and obj.card.card_front:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.card.card_front.url)
            return obj.card.card_front.url
        return None
    
    def create(self, validated_data):
        # Set default access_priority if not provided
        if 'access_priority' not in validated_data or validated_data['access_priority'] is None:
            from apps.employees.models import AccessPriority
            default_priority = AccessPriority.objects.first()
            if default_priority:
                validated_data['access_priority'] = default_priority
        
        # Set default date_hired if not provided
        if 'date_hired' not in validated_data or validated_data['date_hired'] is None:
            from django.utils import timezone
            validated_data['date_hired'] = timezone.now().date()
        
        employee = super().create(validated_data)
        
        # Auto-generate card after employee creation
        try:
            from apps.cards.tasks import generate_employee_card
            generate_employee_card(employee.id)
        except Exception as e:
            print(f"Warning: Could not auto-generate card for employee {employee.id}: {e}")
        
        return employee
    
    def update(self, instance, validated_data):
        employee = super().update(instance, validated_data)
        
        # Regenerate card if photo or other key fields changed
        if 'photo' in validated_data or 'first_name' in validated_data or 'last_name' in validated_data:
            try:
                from apps.cards.tasks import generate_employee_card
                generate_employee_card(employee.id)
            except Exception as e:
                print(f"Warning: Could not regenerate card for employee {employee.id}: {e}")
        
        return employee


class EmployeeListSerializer(serializers.ModelSerializer):
    """Lighter serializer for list views"""
    position_name = serializers.CharField(source='position.name', read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    card_generated = serializers.SerializerMethodField()
    
    class Meta:
        model = Employee
        fields = [
            'id', 'first_name', 'last_name', 'photo', 'position', 'department',
            'position_name', 'department_name', 'status', 'date_hired', 'contract_duration', 'card_generated'
        ]
    
    def get_card_generated(self, obj):
        return hasattr(obj, 'card') and obj.card is not None
