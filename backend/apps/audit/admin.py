"""
Audit app admin configuration
"""
from django.contrib import admin
from apps.audit.models import AccessLog

@admin.register(AccessLog)
class AccessLogAdmin(admin.ModelAdmin):
    list_display = ('employee', 'movement_type', 'location', 'status', 'access_time')
    list_filter = ('movement_type', 'status', 'location', 'access_time')
    search_fields = ('employee__first_name', 'employee__last_name', 'location')
    readonly_fields = ('access_time',)
    date_hierarchy = 'access_time'
