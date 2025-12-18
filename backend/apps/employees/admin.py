"""
Employees app admin configuration
"""
from django.contrib import admin
from apps.employees.models import Employee, Department, Position, AccessPriority

@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ('name', 'created_at')
    search_fields = ('name',)

@admin.register(Position)
class PositionAdmin(admin.ModelAdmin):
    list_display = ('name', 'created_at')
    search_fields = ('name',)

@admin.register(AccessPriority)
class AccessPriorityAdmin(admin.ModelAdmin):
    list_display = ('name', 'level', 'created_at')
    ordering = ('level',)

@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'position', 'department', 'status', 'date_hired')
    list_filter = ('status', 'department', 'position', 'access_priority')
    search_fields = ('first_name', 'last_name', 'email')
    readonly_fields = ('created_at', 'updated_at')
    fieldsets = (
        ('Identification', {
            'fields': ('first_name', 'last_name', 'gender', 'photo')
        }),
        ('Professional', {
            'fields': ('position', 'department', 'access_priority')
        }),
        ('Contact', {
            'fields': ('phone', 'email')
        }),
        ('Employment', {
            'fields': ('date_hired', 'status')
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
