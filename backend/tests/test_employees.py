"""
Tests for employees app
"""
import pytest
from django.test import TestCase
from apps.employees.models import Employee, Department, Position, AccessPriority
from datetime import date


class EmployeeModelTestCase(TestCase):
    """Test Employee model"""
    
    def setUp(self):
        self.department = Department.objects.create(name='Engineering')
        self.position = Position.objects.create(name='Developer')
        self.priority = AccessPriority.objects.create(level=1, name='High')
    
    def test_employee_creation(self):
        """Test employee can be created"""
        employee = Employee.objects.create(
            first_name='John',
            last_name='Doe',
            gender='M',
            position=self.position,
            department=self.department,
            access_priority=self.priority,
            date_hired=date.today(),
            status='active'
        )
        
        self.assertEqual(employee.full_name, 'John Doe')
        self.assertEqual(employee.status, 'active')


@pytest.mark.django_db
class TestEmployeeEndpoints:
    """Test employee API endpoints"""
    
    def test_employee_list_endpoint(self, api_client, authenticated_user):
        """Test employee list endpoint"""
        api_client.force_authenticate(user=authenticated_user)
        response = api_client.get('/api/employees/employees/')
        assert response.status_code == 200
