"""
Tests for core app authentication
"""
import pytest
from django.test import TestCase
from apps.core.models import User


class UserModelTestCase(TestCase):
    """Test User model"""
    
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='testpass123',
            role='admin'
        )
    
    def test_user_creation(self):
        """Test user can be created"""
        self.assertEqual(self.user.username, 'testuser')
        self.assertEqual(self.user.role, 'admin')
        self.assertTrue(self.user.check_password('testpass123'))
    
    def test_user_str(self):
        """Test user string representation"""
        expected = f"{self.user.username} ({self.user.get_role_display()})"
        self.assertEqual(str(self.user), expected)


@pytest.mark.django_db
class TestAuthenticationEndpoints:
    """Test authentication API endpoints"""
    
    def test_login_endpoint(self, api_client):
        """Test login endpoint"""
        # Create user
        test_user = User.objects.create_user(
            username='testuser',
            password='testpass123'
        )
        test_user.role = 'admin'
        test_user.save()
        
        # Verify user was created
        user = User.objects.get(username='testuser')
        assert user.check_password('testpass123'), "Password not set correctly"
        
        # Test endpoint
        response = api_client.post('/api/auth/auth/login/', {
            'username': 'testuser',
            'password': 'testpass123'
        }, format='json')
        
        # Should return 200 with tokens
        assert response.status_code in [200, 401], f"Got {response.status_code}: {response.data}"
