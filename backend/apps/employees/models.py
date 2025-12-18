"""
Employees app models
"""
from django.db import models
from django.core.validators import FileExtensionValidator

class Department(models.Model):
    """Employee departments"""
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['name']
        verbose_name = 'Department'
        verbose_name_plural = 'Departments'
    
    def __str__(self):
        return self.name


class Position(models.Model):
    """Employee positions/roles"""
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['name']
        verbose_name = 'Position'
        verbose_name_plural = 'Positions'
    
    def __str__(self):
        return self.name


class AccessPriority(models.Model):
    """Access priority levels for security"""
    PRIORITY_LEVELS = (
        (1, 'High'),
        (2, 'Medium'),
        (3, 'Low'),
    )
    
    level = models.IntegerField(choices=PRIORITY_LEVELS, unique=True)
    name = models.CharField(max_length=50)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['level']
        verbose_name = 'Access Priority'
        verbose_name_plural = 'Access Priorities'
    
    def __str__(self):
        return f"{self.name} (Level {self.level})"


class Employee(models.Model):
    """Employee records"""
    GENDER_CHOICES = (
        ('M', 'Male'),
        ('F', 'Female'),
        ('O', 'Other'),
    )
    
    STATUS_CHOICES = (
        ('active', 'Active'),
        ('inactive', 'Inactive'),
    )
    
    # Identification
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES)
    photo = models.ImageField(
        upload_to='employees/photos/',
        validators=[FileExtensionValidator(allowed_extensions=['jpg', 'jpeg', 'png'])]
    )
    
    # Professional info
    position = models.ForeignKey(Position, on_delete=models.PROTECT)
    department = models.ForeignKey(Department, on_delete=models.PROTECT)
    access_priority = models.ForeignKey(AccessPriority, on_delete=models.PROTECT)
    
    # Contact
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    
    # Status
    date_hired = models.DateField()
    contract_duration = models.PositiveIntegerField(
        default=2,
        help_text="Durée du contrat en années (utilisé pour calculer la date d'expiration de la carte)"
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['last_name', 'first_name']
        unique_together = ('first_name', 'last_name', 'date_hired')
        verbose_name = 'Employee'
        verbose_name_plural = 'Employees'
    
    def __str__(self):
        return f"{self.first_name} {self.last_name}"
    
    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"
