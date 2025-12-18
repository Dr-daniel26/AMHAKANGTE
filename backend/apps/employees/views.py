"""
Employees app views
"""
from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend

from apps.employees.models import Employee, Department, Position, AccessPriority
from apps.employees.serializers import (
    EmployeeSerializer, EmployeeListSerializer,
    DepartmentSerializer, PositionSerializer, AccessPrioritySerializer
)

class DepartmentViewSet(viewsets.ModelViewSet):
    """Department management"""
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']


class PositionViewSet(viewsets.ModelViewSet):
    """Position management"""
    queryset = Position.objects.all()
    serializer_class = PositionSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']


class AccessPriorityViewSet(viewsets.ModelViewSet):
    """Access priority management"""
    queryset = AccessPriority.objects.all()
    serializer_class = AccessPrioritySerializer
    permission_classes = [AllowAny]


class EmployeeViewSet(viewsets.ModelViewSet):
    """Employee CRUD operations"""
    queryset = Employee.objects.select_related(
        'position', 'department', 'access_priority'
    ).all()
    serializer_class = EmployeeSerializer
    permission_classes = [AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'department', 'position', 'access_priority']
    search_fields = ['first_name', 'last_name', 'email']
    ordering_fields = ['last_name', 'date_hired', 'created_at']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        """Use lighter serializer for list"""
        if self.action == 'list':
            return EmployeeListSerializer
        return EmployeeSerializer
