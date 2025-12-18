"""
Employees app URLs
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.employees.views import (
    EmployeeViewSet, DepartmentViewSet,
    PositionViewSet, AccessPriorityViewSet
)

router = DefaultRouter()
router.register('employees', EmployeeViewSet, basename='employee')
router.register('departments', DepartmentViewSet, basename='department')
router.register('positions', PositionViewSet, basename='position')
router.register('priorities', AccessPriorityViewSet, basename='priority')

urlpatterns = [
    path('', include(router.urls)),
]
