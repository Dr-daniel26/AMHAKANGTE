"""
Django management command to initialize the database with sample data
"""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.employees.models import Department, Position, AccessPriority, Employee
from apps.cards.models import CardDesign
from datetime import date

User = get_user_model()


class Command(BaseCommand):
    help = 'Initialize database with sample data'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('🔧 Initializing database...'))
        
        # Create admin user
        if not User.objects.filter(username='admin').exists():
            admin = User.objects.create_superuser(
                username='admin',
                email='admin@amhakangte.local',
                password='Admin@123'
            )
            admin.role = 'admin'
            admin.save()
            self.stdout.write(self.style.SUCCESS('✅ Admin user created'))
        
        # Create PDG user
        if not User.objects.filter(username='pdg').exists():
            pdg = User.objects.create_user(
                username='pdg',
                email='pdg@amhakangte.local',
                password='PDG@123'
            )
            pdg.role = 'pdg'
            pdg.save()
            self.stdout.write(self.style.SUCCESS('✅ PDG user created'))
        
        # Create departments
        departments = [
            'Engineering', 'Human Resources', 'Finance',
            'Sales', 'Marketing', 'Operations'
        ]
        for dept in departments:
            Department.objects.get_or_create(name=dept)
        self.stdout.write(self.style.SUCCESS('✅ Departments created'))
        
        # Create positions
        positions = [
            'CEO', 'Director', 'Manager', 'Senior Developer',
            'Developer', 'Intern', 'Analyst', 'Specialist'
        ]
        for pos in positions:
            Position.objects.get_or_create(name=pos)
        self.stdout.write(self.style.SUCCESS('✅ Positions created'))
        
        # Create access priorities
        priorities = [
            (1, 'High - Executive'),
            (2, 'Medium - Manager'),
            (3, 'Low - Employee'),
        ]
        for level, name in priorities:
            AccessPriority.objects.get_or_create(level=level, defaults={'name': name})
        self.stdout.write(self.style.SUCCESS('✅ Access priorities created'))
        
        # Create card designs
        colors = ['#1e40af', '#dc2626', '#16a34a', '#9333ea', '#ea580c']
        for i, color in enumerate(colors, 1):
            CardDesign.objects.get_or_create(
                name=f'Design {i:03d}',
                defaults={
                    'description': f'Professional design with {color} color',
                    'primary_color': color,
                    'secondary_color': '#f3f4f6',
                    'layout_config': {'version': '1.0'},
                    'is_active': i == 1,
                }
            )
        self.stdout.write(self.style.SUCCESS('✅ Card designs created'))
        
        self.stdout.write(self.style.SUCCESS('\n✨ Database initialized successfully!'))
        self.stdout.write(self.style.WARNING('\n📝 Default credentials:'))
        self.stdout.write(self.style.WARNING('Admin: admin / Admin@123'))
        self.stdout.write(self.style.WARNING('PDG: pdg / PDG@123'))
