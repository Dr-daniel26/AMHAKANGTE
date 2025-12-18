"""
Core app models for user authentication and roles
"""
from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    """Extended User model with role-based access control"""
    ROLE_CHOICES = (
        ('admin', 'Administrator'),
        ('pdg', 'PDG'),
    )
    
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='admin')
    is_active = models.BooleanField(default=True)
    password_changed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='core_user_groups',
        blank=True,
        help_text='The groups this user belongs to.'
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='core_user_permissions',
        blank=True,
        help_text='Specific permissions for this user.'
    )
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = 'User'
        verbose_name_plural = 'Users'
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


class Company(models.Model):
    """Company/Organization settings - singleton pattern"""
    name = models.CharField(max_length=255, verbose_name="Nom de l'entreprise")
    logo = models.ImageField(upload_to='company/', null=True, blank=True, verbose_name="Logo")
    address = models.TextField(blank=True, verbose_name="Adresse")
    phone = models.CharField(max_length=50, blank=True, verbose_name="Téléphone")
    email = models.EmailField(blank=True, verbose_name="Email")
    website = models.URLField(blank=True, verbose_name="Site web")
    
    # Design de carte actif
    active_card_design = models.ForeignKey(
        'cards.CardDesign',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='company_using',
        verbose_name="Design de carte actif"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Entreprise"
        verbose_name_plural = "Entreprise"
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        # Singleton: s'assurer qu'il n'y a qu'une seule instance
        if not self.pk and Company.objects.exists():
            existing = Company.objects.first()
            self.pk = existing.pk
        super().save(*args, **kwargs)
    
    @classmethod
    def get_instance(cls):
        """Get or create the singleton company instance"""
        obj, created = cls.objects.get_or_create(
            pk=1,
            defaults={'name': 'Mon Entreprise'}
        )
        return obj
