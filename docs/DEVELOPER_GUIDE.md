# Documentation Développeurs - AMHAKANGTE

## Guide Complet de Développement

### 1. Architecture du Projet

#### Backend (Django)
- **Framework** : Django 4.2 + Django REST Framework
- **Database** : PostgreSQL 15
- **Auth** : JWT (djangorestframework-simplejwt)
- **CORS** : django-cors-headers

#### Frontend (React)
- **Build Tool** : Vite
- **State Management** : Zustand
- **HTTP Client** : Axios
- **Routing** : React Router v6

### 2. Structure des Apps Django

#### `apps.core` - Authentification
- **Models** : User (Custom)
- **Views** : AuthViewSet (login, logout, change_password)
- **Serializers** : UserSerializer, LoginSerializer, ChangePasswordSerializer

#### `apps.employees` - Gestion des Employés
- **Models** : Employee, Department, Position, AccessPriority
- **Views** : EmployeeViewSet, DepartmentViewSet, PositionViewSet, AccessPriorityViewSet
- **Features** : CRUD complet, filtrage avancé, recherche

#### `apps.cards` - Génération de Cartes
- **Models** : CardDesign, EmployeeCard
- **Views** : CardDesignViewSet, EmployeeCardViewSet
- **Tasks** : generate_qr_code, generate_employee_card
- **Features** : QR code generation, carte rendering (PIL), export PNG/PDF

#### `apps.audit` - Logs d'Accès
- **Models** : AccessLog
- **Views** : AccessLogViewSet
- **Features** : Logging, rapports, filtrage par employee/location/date

### 3. Workflow Métier

#### Workflow 1 : Configuration Initiale
```
Admin Login → Select Card Design → Lock Design → Active
```

#### Workflow 2 : Enregistrement Employé
```
Create Employee → Generate QR Code → Render Card → Export (PNG/PDF)
```

#### Workflow 3 : Suivi d'Accès
```
Scanner → API POST /logs/ → Log Access → Query Reports
```

### 4. Endpoints API Principales

#### Authentication
```
POST   /api/auth/auth/login/
POST   /api/auth/auth/change_password/
GET    /api/auth/auth/me/
```

#### Employees
```
GET    /api/employees/employees/
POST   /api/employees/employees/
GET    /api/employees/employees/{id}/
PATCH  /api/employees/employees/{id}/
DELETE /api/employees/employees/{id}/
GET    /api/employees/departments/
GET    /api/employees/positions/
GET    /api/employees/priorities/
```

#### Cards
```
GET    /api/cards/designs/
GET    /api/cards/active/
POST   /api/cards/{id}/lock/
POST   /api/cards/{id}/unlock/
POST   /api/cards/generate_card/
GET    /api/cards/cards/{id}/
```

#### Audit
```
GET    /api/audit/logs/
POST   /api/audit/logs/log_access/
GET    /api/audit/logs/last_entry/
GET    /api/audit/logs/employee_history/
GET    /api/audit/logs/daily_report/
```

### 5. Development Workflow

#### Démarrage en Local

**Terminal 1 - Backend**
```bash
cd backend
source venv/bin/activate
python manage.py runserver
```

**Terminal 2 - Frontend**
```bash
cd frontend
npm run dev
```

#### Accès
- Frontend : http://localhost:5173
- Backend : http://localhost:8000
- Admin : http://localhost:8000/admin

#### Credentials par défaut
- Username: `admin`
- Password: `Admin@123`

### 6. Ajouter Une Nouvelle Fonctionnalité

#### Exemple : Ajouter un champ "Nationalité" à Employee

**1. Mettre à jour le modèle**
```python
# apps/employees/models.py
class Employee(models.Model):
    # ...
    nationality = models.CharField(max_length=50, blank=True)
```

**2. Créer une migration**
```bash
python manage.py makemigrations
python manage.py migrate
```

**3. Mettre à jour le serializer**
```python
# apps/employees/serializers.py
class EmployeeSerializer(serializers.ModelSerializer):
    class Meta:
        fields = [..., 'nationality']
```

**4. Mettre à jour le frontend**
```tsx
// frontend/src/pages/Employees.tsx
// Ajouter le champ dans le formulaire
```

### 7. Tests

#### Écrire un test
```python
# backend/tests/test_employees.py
@pytest.mark.django_db
def test_employee_creation():
    emp = Employee.objects.create(...)
    assert emp.first_name == 'John'
```

#### Exécuter les tests
```bash
pytest                    # Tous les tests
pytest tests/test_core.py # Tests spécifiques
pytest --cov=apps         # Avec couverture
```

### 8. Bonnes Pratiques

#### Backend
- [ ] Utiliser des serializers pour la validation
- [ ] Implémenter le pagination dans les listes
- [ ] Ajouter les filtres pour les grandes listes
- [ ] Documenter les endpoints avec des docstrings
- [ ] Utiliser les permissions appropriées (IsAuthenticated, IsAdmin)
- [ ] Créer des tests pour chaque endpoint critique

#### Frontend
- [ ] Utiliser les services pour les appels API
- [ ] Gérer l'état avec Zustand
- [ ] Créer des composants réutilisables
- [ ] Ajouter les loading/error states
- [ ] Tester l'authentification avant chaque appel API
- [ ] Utiliser le proxy Vite pour les appels API en dev

### 9. Déploiement

#### Production Checklist
- [ ] Mettre à jour `DEBUG = False`
- [ ] Générer une nouvelle `SECRET_KEY`
- [ ] Configurer `ALLOWED_HOSTS`
- [ ] Configurer la base de données PostgreSQL
- [ ] Mettre en place les logs
- [ ] Configurer HTTPS/TLS
- [ ] Executer `collectstatic`
- [ ] Utiliser Gunicorn/uWSGI
- [ ] Mettre en place un reverse proxy (Nginx)
- [ ] Configurer les variables d'environnement

### 10. Troubleshooting

#### "CORS error"
- Vérifier `CORS_ALLOWED_ORIGINS` dans settings.py
- Vérifier le port du frontend

#### "Database connection error"
- Vérifier les variables d'environnement DB_*
- Vérifier que PostgreSQL est running
- Exécuter les migrations

#### "Import error"
- Vérifier que l'app est dans `INSTALLED_APPS`
- Vérifier le chemin du module

---

Pour toute question, consultez le README.md ou créez une issue.
