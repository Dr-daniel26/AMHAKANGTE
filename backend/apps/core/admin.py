"""
Core app admin configuration
"""
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from apps.core.models import User

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Additional Info', {'fields': ('role', 'password_changed')}),
    )
    list_display = ('username', 'email', 'role', 'is_active', 'password_changed')
    list_filter = ('role', 'is_active', 'password_changed')
    search_fields = ('username', 'email')
