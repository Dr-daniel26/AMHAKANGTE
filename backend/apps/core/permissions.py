"""
Custom permission classes for RBAC
"""
from rest_framework import permissions


class IsAdminUser(permissions.BasePermission):
    """Allow only admin users"""
    message = 'You do not have permission to perform this action.'

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'admin'


class IsPDGUser(permissions.BasePermission):
    """Allow only PDG users"""
    message = 'You do not have permission to perform this action.'

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'pdg'


class IsAdminOrPDG(permissions.BasePermission):
    """Allow admin and PDG users"""
    message = 'You do not have permission to perform this action.'

    def has_permission(self, request, view):
        return (request.user and request.user.is_authenticated and 
                request.user.role in ['admin', 'pdg'])
