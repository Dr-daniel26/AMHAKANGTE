"""
Cards app URLs
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.cards.views import CardDesignViewSet, EmployeeCardViewSet

router = DefaultRouter()
router.register('designs', CardDesignViewSet, basename='card-design')
router.register('employee-cards', EmployeeCardViewSet, basename='employee-card')

urlpatterns = [
    path('', include(router.urls)),
]
