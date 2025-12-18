"""
Core app URLs
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.core.views import AuthViewSet, CompanyViewSet

router = DefaultRouter()
router.register('auth', AuthViewSet, basename='auth')
router.register('company', CompanyViewSet, basename='company')

urlpatterns = [
    path('', include(router.urls)),
]
