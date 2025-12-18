"""
Cards app admin configuration
"""
from django.contrib import admin
from apps.cards.models import CardDesign, EmployeeCard

@admin.register(CardDesign)
class CardDesignAdmin(admin.ModelAdmin):
    list_display = ('name', 'is_active', 'is_locked', 'created_at')
    list_filter = ('is_active', 'is_locked')
    search_fields = ('name',)
    readonly_fields = ('created_at', 'updated_at')

@admin.register(EmployeeCard)
class EmployeeCardAdmin(admin.ModelAdmin):
    list_display = ('employee', 'design', 'created_at')
    list_filter = ('design', 'created_at')
    search_fields = ('employee__first_name', 'employee__last_name')
    readonly_fields = ('created_at', 'updated_at', 'qr_code_data')
