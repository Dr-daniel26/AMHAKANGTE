"""
Audit app models for access tracking and security logging
"""
from django.db import models

class AccessLog(models.Model):
    """Access audit logs - core security feature"""
    MOVEMENT_TYPES = (
        ('entry', 'Entry'),
        ('exit', 'Exit'),
        ('zone_a', 'Zone A Access'),
        ('zone_b', 'Zone B Access'),
        ('zone_c', 'Zone C Access'),
        ('critical', 'Critical Area Access'),
    )
    
    STATUS_CHOICES = (
        ('success', 'Success'),
        ('denied', 'Access Denied'),
        ('error', 'Error'),
    )
    
    employee = models.ForeignKey(
        'employees.Employee',
        on_delete=models.CASCADE,
        related_name='access_logs'
    )
    
    # Access information
    movement_type = models.CharField(max_length=50, choices=MOVEMENT_TYPES)
    location = models.CharField(max_length=200, help_text="Reader location/name")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='success')
    
    # Timestamp
    access_time = models.DateTimeField(auto_now_add=True, db_index=True)
    
    # Additional data
    notes = models.TextField(blank=True)
    
    class Meta:
        ordering = ['-access_time']
        indexes = [
            models.Index(fields=['employee', 'access_time']),
            models.Index(fields=['access_time']),
            models.Index(fields=['location']),
        ]
        verbose_name = 'Access Log'
        verbose_name_plural = 'Access Logs'
    
    def __str__(self):
        return f"{self.employee.full_name} - {self.get_movement_type_display()} at {self.access_time}"
