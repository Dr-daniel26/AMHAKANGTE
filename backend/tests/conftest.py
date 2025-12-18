"""
Pytest configuration and fixtures
"""
import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()


@pytest.fixture
def api_client():
    """Provide API client"""
    return APIClient()


@pytest.fixture
def authenticated_user(db):
    """Create and return authenticated user"""
    user = User.objects.create_user(
        username='testuser',
        password='testpass123'
    )
    user.role = 'admin'
    user.save()
    return user


@pytest.fixture
def authenticated_client(api_client, authenticated_user):
    """Provide authenticated API client"""
    api_client.force_authenticate(user=authenticated_user)
    return api_client
