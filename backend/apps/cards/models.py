"""
Cards app models for card design and generation
"""
from django.db import models
from django.core.validators import FileExtensionValidator

class CardDesign(models.Model):
    """100 predefined card designs with customization"""
    name = models.CharField(max_length=200, unique=True)
    description = models.TextField(blank=True)
    
    # Design properties
    primary_color = models.CharField(max_length=20, help_text="Hex color code")
    secondary_color = models.CharField(max_length=20, blank=True)
    logo = models.ImageField(
        upload_to='cards/logos/',
        validators=[FileExtensionValidator(allowed_extensions=['jpg', 'jpeg', 'png', 'svg'])],
        null=True,
        blank=True
    )
    
    # Configuration
    layout_config = models.JSONField(
        default=dict,
        help_text="JSON configuration for field positions and styling"
    )
    
    # Status
    is_active = models.BooleanField(default=False, help_text="Currently active design for new cards")
    is_locked = models.BooleanField(default=False, help_text="Design locked by admin")
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-is_active', 'name']
        verbose_name = 'Card Design'
        verbose_name_plural = 'Card Designs'
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        """Ensure only one active design"""
        if self.is_active:
            CardDesign.objects.exclude(pk=self.pk).update(is_active=False)
        super().save(*args, **kwargs)


class EmployeeCard(models.Model):
    """Generated employee cards"""
    employee = models.OneToOneField(
        'employees.Employee',
        on_delete=models.CASCADE,
        related_name='card'
    )
    design = models.ForeignKey(CardDesign, on_delete=models.PROTECT)
    
    # QR Code data
    qr_code_data = models.TextField(help_text="Encrypted QR code data")
    
    # Generated files
    card_front = models.ImageField(upload_to='cards/generated/front/')
    card_back = models.ImageField(upload_to='cards/generated/back/')
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Employee Card'
        verbose_name_plural = 'Employee Cards'
    
    def __str__(self):
        return f"Card: {self.employee.full_name}"
