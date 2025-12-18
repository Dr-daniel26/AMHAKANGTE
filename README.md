# AMHAKANGTE - Système de Gestion des Cartes d'Identification

Application complète de gestion des employés et génération automatique de cartes d'identification professionnelles.

---

## 📋 Table des Matières

1. [Présentation](#-présentation)
2. [Technologies Utilisées](#-technologies-utilisées)
3. [Architecture du Projet](#-architecture-du-projet)
4. [Installation](#-installation)
5. [Structure du Code Backend](#-structure-du-code-backend)
6. [Structure du Code Frontend](#-structure-du-code-frontend)
7. [API Endpoints](#-api-endpoints)
8. [Génération des Cartes](#-génération-des-cartes)
9. [Base de Données](#-base-de-données)
10. [Commandes Utiles](#-commandes-utiles)

---

## 📖 Présentation

AMHAKANGTE est une application web permettant de :
- **Gérer les informations des employés** (création, modification, suppression)
- **Générer automatiquement des cartes d'identification** avec QR code
- **Personnaliser le design des cartes** (couleurs, logo entreprise)
- **Consulter et télécharger les cartes** générées
- **Suivre l'historique** via les logs d'audit

---

## 🛠 Technologies Utilisées

### Backend
| Technologie | Version | Utilisation |
|-------------|---------|-------------|
| Python | 3.10+ | Langage principal |
| Django | 4.2.8 | Framework web |
| Django REST Framework | 3.14 | API REST |
| PostgreSQL | 15 | Base de données |
| Pillow | 10.x | Génération d'images |
| qrcode | 7.x | Génération QR codes |

### Frontend
| Technologie | Version | Utilisation |
|-------------|---------|-------------|
| React | 18.x | Framework UI |
| TypeScript | 5.x | Typage statique |
| Vite | 5.x | Build tool |
| Axios | 1.x | Client HTTP |
| i18next | 23.x | Internationalisation (FR/EN) |

---

## 🏗 Architecture du Projet

```
AMHAKANGTE/
├── backend/                    # API Django
│   ├── apps/                   # Applications Django
│   │   ├── core/              # Authentification & Entreprise
│   │   ├── employees/         # Gestion des employés
│   │   ├── cards/             # Génération des cartes
│   │   └── audit/             # Logs d'audit
│   ├── config/                # Configuration Django
│   │   ├── settings.py        # Paramètres
│   │   └── urls.py            # Routes principales
│   ├── media/                 # Fichiers uploadés
│   │   ├── employees/photos/  # Photos employés
│   │   ├── cards/generated/   # Cartes générées
│   │   └── company/           # Logo entreprise
│   └── manage.py
│
├── frontend/                   # Application React
│   ├── src/
│   │   ├── components/        # Composants réutilisables
│   │   │   ├── LiveCardPreview.tsx   # Aperçu carte temps réel
│   │   │   ├── Navbar.tsx            # Barre de navigation
│   │   │   └── LanguageSwitcher.tsx  # Changement de langue
│   │   ├── pages/             # Pages de l'application
│   │   │   ├── Onboarding.tsx # Configuration initiale
│   │   │   ├── Dashboard.tsx  # Tableau de bord
│   │   │   ├── Employees.tsx  # Gestion employés
│   │   │   ├── Cards.tsx      # Liste des cartes
│   │   │   ├── Settings.tsx   # Paramètres
│   │   │   └── Audit.tsx      # Logs d'audit
│   │   ├── services/          # Services API
│   │   │   ├── api.ts         # Configuration Axios
│   │   │   ├── employees.ts   # API employés
│   │   │   ├── cards.ts       # API cartes
│   │   │   ├── company.ts     # API entreprise
│   │   │   └── audit.ts       # API audit
│   │   ├── i18n/              # Traductions
│   │   │   ├── fr.json        # Français
│   │   │   └── en.json        # Anglais
│   │   └── utils/             # Utilitaires
│   │       └── authStore.ts   # Store authentification
│   └── package.json
│
├── docs/                       # Documentation supplémentaire
├── .venv/                      # Environnement Python
└── docker-compose.yml          # Docker (optionnel)
```

---

## 🚀 Installation

### Prérequis
- Python 3.10+
- Node.js 18+
- PostgreSQL 15

### 1. Cloner le projet
```bash
git clone <repository-url>
cd AMHAKANGTE
```

### 2. Backend Django

```bash
# Créer l'environnement virtuel
python3 -m venv .venv
source .venv/bin/activate

# Installer les dépendances
cd backend
pip install -r requirements.txt

# Configurer la base de données PostgreSQL
# Créer une base 'amhakangte_db' dans PostgreSQL

# Créer le fichier .env
cp .env.example .env
# Éditer .env avec vos paramètres DB

# Appliquer les migrations
python manage.py migrate

# Créer un superutilisateur
python manage.py createsuperuser

# Lancer le serveur
python manage.py runserver 0.0.0.0:8000
```

### 3. Frontend React

```bash
cd frontend

# Installer les dépendances
npm install

# Configurer l'API
echo "VITE_API_URL=http://localhost:8000/api" > .env

# Lancer le serveur de développement
npm run dev
```

### 4. Accès
- **Frontend** : http://localhost:5173
- **API** : http://localhost:8000/api/
- **Admin Django** : http://localhost:8000/admin/

---

## 📂 Structure du Code Backend

### App `core` - Authentification & Entreprise

**Fichiers principaux :**
| Fichier | Description |
|---------|-------------|
| `models.py` | Modèle `Company` (informations entreprise) |
| `views.py` | Endpoints authentification et entreprise |
| `serializers.py` | Sérialisation des données |

**Modèle Company :**
```python
class Company(models.Model):
    name = models.CharField(max_length=255)           # Nom entreprise
    logo = models.ImageField(upload_to='company/')    # Logo
    primary_color = models.CharField(default='#1e3a8a')   # Couleur principale
    secondary_color = models.CharField(default='#3b82f6') # Couleur secondaire
    active_card_design = models.ForeignKey('cards.CardDesign')  # Design actif
```

---

### App `employees` - Gestion des Employés

**Fichiers principaux :**
| Fichier | Description |
|---------|-------------|
| `models.py` | Modèles Employee, Department, Position, AccessPriority |
| `views.py` | CRUD employés + départements + postes |
| `serializers.py` | Sérialisation des données |

**Modèle Employee :**
```python
class Employee(models.Model):
    first_name = models.CharField(max_length=100)     # Prénom
    last_name = models.CharField(max_length=100)      # Nom
    photo = models.ImageField(upload_to='employees/photos/')  # Photo
    email = models.EmailField(blank=True)             # Email
    phone = models.CharField(max_length=20)           # Téléphone
    gender = models.CharField(choices=[('M','Masculin'),('F','Féminin')])
    position = models.ForeignKey(Position)            # Poste
    department = models.ForeignKey(Department)        # Département
    access_priority = models.ForeignKey(AccessPriority)  # Niveau d'accès
    date_hired = models.DateField()                   # Date d'embauche
    contract_duration = models.IntegerField(default=2)  # Durée contrat (années)
    status = models.CharField(default='active')       # Statut (active/inactive)
    card_generated = models.BooleanField(default=False)  # Carte générée ?
```

**Modèles auxiliaires :**
```python
class Department(models.Model):
    name = models.CharField(max_length=100)           # Ex: "Informatique", "RH"

class Position(models.Model):
    title = models.CharField(max_length=100)          # Ex: "Développeur", "Manager"

class AccessPriority(models.Model):
    name = models.CharField(max_length=50)            # Ex: "Standard", "High"
    level = models.IntegerField()                     # Niveau numérique
```

---

### App `cards` - Génération des Cartes

**Fichiers principaux :**
| Fichier | Description |
|---------|-------------|
| `models.py` | Modèles CardDesign, EmployeeCard |
| `views.py` | API cartes (liste, génération) |
| `tasks.py` | **Logique de génération des cartes** ⭐ |

**Modèle EmployeeCard :**
```python
class EmployeeCard(models.Model):
    employee = models.ForeignKey(Employee)            # Employé associé
    design = models.ForeignKey(CardDesign)            # Design utilisé
    card_front = models.ImageField(upload_to='cards/generated/front/')  # Image recto
    card_back = models.ImageField(upload_to='cards/generated/back/')    # Image verso
    qr_code_data = models.TextField()                 # Données encodées dans le QR
    status = models.CharField(default='active')       # Statut
    created_at = models.DateTimeField(auto_now_add=True)
```

**Fonction de génération (`tasks.py`) :**
```python
def generate_employee_card(employee_id):
    """
    Génère automatiquement une carte d'identification.
    
    Étapes :
    1. Récupère les infos employé et entreprise
    2. Calcule la date d'expiration (date_embauche + durée_contrat)
    3. Crée l'image RECTO (1012x638 pixels) avec :
       - Dégradé de couleurs entreprise
       - Logo et nom entreprise
       - Photo employé
       - Infos : Nom, Prénom, Poste, Département, Matricule, Téléphone
       - QR Code contenant les données employé
       - Date d'expiration
    4. Crée l'image VERSO avec :
       - Email
       - Date d'embauche
       - Genre
       - Contact d'urgence
       - Message de sécurité
    5. Sauvegarde les images PNG
    6. Crée l'enregistrement EmployeeCard en base
    7. Met à jour employee.card_generated = True
    """
```

---

### App `audit` - Logs d'Audit

**Modèle AccessLog :**
```python
class AccessLog(models.Model):
    employee = models.ForeignKey(Employee)    # Employé concerné
    action_type = models.CharField()          # Type : 'entry', 'exit', 'card_scan'
    location = models.CharField()             # Lieu : 'Entrance', 'Office', etc.
    status = models.CharField()               # 'success' ou 'failed'
    timestamp = models.DateTimeField()        # Horodatage
    details = models.TextField()              # Détails supplémentaires
```

---

## 📂 Structure du Code Frontend

### Composant Clé : `LiveCardPreview.tsx`

Affiche un aperçu interactif de la carte (recto/verso) en temps réel lors de la création d'un employé.

**Props du composant :**
```typescript
interface LiveCardPreviewProps {
  companyName: string;      // Nom de l'entreprise
  companyLogo?: string;     // URL du logo
  firstName: string;        // Prénom de l'employé
  lastName: string;         // Nom de l'employé
  position: string;         // Poste occupé
  department: string;       // Département
  photo?: string;           // URL de la photo
  primaryColor?: string;    // Couleur principale (#hex)
  secondaryColor?: string;  // Couleur secondaire (#hex)
  matricule?: string;       // Numéro matricule
  email?: string;           // Email
  phone?: string;           // Téléphone
  dateHired?: string;       // Date d'embauche
  expiryDate?: string;      // Date d'expiration
  gender?: string;          // Genre (M/F)
  accessLevel?: string;     // Niveau d'accès
}
```

**Fonctionnalités :**
- Bouton pour basculer entre recto et verso
- Affichage des infos en temps réel pendant la saisie
- QR code simulé
- Design responsive

---

### Pages Principales

| Page | Fichier | Description |
|------|---------|-------------|
| **Onboarding** | `Onboarding.tsx` | Configuration initiale : nom entreprise, logo, design |
| **Dashboard** | `Dashboard.tsx` | Tableau de bord avec statistiques |
| **Employés** | `Employees.tsx` | Liste des employés + formulaire création/édition + aperçu carte |
| **Cartes** | `Cards.tsx` | Galerie de toutes les cartes générées |
| **Paramètres** | `Settings.tsx` | Modification entreprise et design |
| **Audit** | `Audit.tsx` | Consultation des logs d'activité |

---

### Services API (`services/`)

**Configuration Axios (`api.ts`) :**
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' }
});

export default api;
```

**Service Employés (`employees.ts`) :**
```typescript
export const employeeService = {
  list: () => api.get('/employees/employees/'),
  create: (data: FormData) => api.post('/employees/employees/', data),
  update: (id: number, data: FormData) => api.patch(`/employees/employees/${id}/`, data),
  delete: (id: number) => api.delete(`/employees/employees/${id}/`),
  departments: () => api.get('/employees/departments/'),
  positions: () => api.get('/employees/positions/'),
  priorities: () => api.get('/employees/priorities/'),
};
```

**Service Cartes (`cards.ts`) :**
```typescript
export const cardService = {
  designs: () => api.get('/cards/designs/'),
  generateCard: (employeeId: number) => 
    api.post('/cards/employee-cards/generate_card/', { employee_id: employeeId }),
  listByEmployee: (employeeId: number) => 
    api.get(`/cards/employee-cards/?employee=${employeeId}`),
  employeeCards: () => api.get('/cards/employee-cards/'),
};
```

**Service Entreprise (`company.ts`) :**
```typescript
export const companyService = {
  get: () => api.get('/auth/company/'),
  update: (data: FormData) => api.post('/auth/company/', data),
  setDesign: (designId: number) => 
    api.post('/auth/company/set_design/', { design_id: designId }),
};
```

---

## 🔌 API Endpoints

### Entreprise (`/api/auth/`)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/company/` | Récupérer infos entreprise |
| POST | `/company/` | Créer/Mettre à jour entreprise |
| POST | `/company/set_design/` | Définir le design actif |

### Employés (`/api/employees/`)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/employees/` | Liste de tous les employés |
| POST | `/employees/` | Créer un employé (+ génère la carte) |
| GET | `/employees/{id}/` | Détails d'un employé |
| PATCH | `/employees/{id}/` | Modifier un employé |
| DELETE | `/employees/{id}/` | Supprimer un employé |
| GET | `/departments/` | Liste des départements |
| POST | `/departments/` | Créer un département |
| GET | `/positions/` | Liste des postes |
| POST | `/positions/` | Créer un poste |
| GET | `/priorities/` | Liste des niveaux d'accès |

### Cartes (`/api/cards/`)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/designs/` | Liste des designs disponibles |
| GET | `/designs/active/` | Design actif |
| POST | `/designs/{id}/lock/` | Verrouiller un design |
| GET | `/employee-cards/` | Toutes les cartes générées |
| GET | `/employee-cards/?employee={id}` | Cartes d'un employé spécifique |
| POST | `/employee-cards/generate_card/` | Générer une carte manuellement |

### Audit (`/api/audit/`)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/logs/` | Liste des logs d'audit |
| GET | `/logs/?location=X` | Filtrer par lieu |

---

## 🎨 Génération des Cartes

### Processus Automatique

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  1. Création    │     │  2. Backend     │     │  3. Sauvegarde  │
│    Employé      │────▶│   tasks.py      │────▶│    Images       │
│  (Frontend)     │     │  génère carte   │     │  (media/)       │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                                │
                                ▼
                        ┌─────────────────┐
                        │  4. Affichage   │
                        │  dans Cards.tsx │
                        └─────────────────┘
```

### Contenu de la Carte

**RECTO :**
- En-tête : Logo + Nom entreprise + Badge "VALIDE"
- Photo de l'employé avec cadre
- Nom complet en gras
- Infos : Poste, Département, Matricule, Téléphone
- QR Code (données employé encodées)
- Pied : Date d'expiration + Numéro matricule

**VERSO :**
- En-tête coloré "INFORMATIONS COMPLÉMENTAIRES"
- Section Contact : Téléphone, Email
- Section Informations : Genre, Date d'embauche
- Section Urgence : Contact d'urgence
- Bande magnétique simulée
- Avertissement de sécurité

### Calcul de l'Expiration

```python
# Dans tasks.py
expiry_date = date_hired + timedelta(days=contract_duration * 365)
# Exemple : embauché le 01/01/2024 avec contrat de 2 ans
#           → expiration le 01/01/2026
```

---

## 🗄 Base de Données

### Schéma Relationnel

```
┌─────────────────┐
│     Company     │
├─────────────────┤
│ id              │
│ name            │
│ logo            │
│ primary_color   │
│ secondary_color │
│ active_design ──┼──────────────────────────────┐
└─────────────────┘                              │
                                                 ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Department    │     │    Position     │     │   CardDesign    │
├─────────────────┤     ├─────────────────┤     ├─────────────────┤
│ id              │     │ id              │     │ id              │
│ name            │     │ title           │     │ name            │
└────────┬────────┘     └────────┬────────┘     │ primary_color   │
         │                       │              │ secondary_color │
         │                       │              │ is_active       │
         │     ┌─────────────────┘              └────────┬────────┘
         │     │                                         │
         ▼     ▼                                         │
┌─────────────────┐                            ┌────────┴────────┐
│    Employee     │                            │  EmployeeCard   │
├─────────────────┤                            ├─────────────────┤
│ id              │◀───────────────────────────│ id              │
│ first_name      │                            │ employee_id     │
│ last_name       │                            │ design_id       │
│ photo           │                            │ card_front      │
│ email           │                            │ card_back       │
│ phone           │                            │ qr_code_data    │
│ gender          │                            │ status          │
│ department_id ──┼──▶ Department              │ created_at      │
│ position_id ────┼──▶ Position                └─────────────────┘
│ access_priority │
│ date_hired      │
│ contract_duration│
│ status          │
│ card_generated  │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ AccessPriority  │
├─────────────────┤
│ id              │
│ name            │
│ level           │
└─────────────────┘
```

---

## 💻 Commandes Utiles

### Démarrage Rapide

```bash
# Terminal 1 - Backend
source /home/daniel/Bureau/AMHAKANGTE/.venv/bin/activate
cd /home/daniel/Bureau/AMHAKANGTE/backend
python3 manage.py runserver 0.0.0.0:8000

# Terminal 2 - Frontend
cd /home/daniel/Bureau/AMHAKANGTE/frontend
npm run dev
```

### Backend Django

```bash
# Activer l'environnement virtuel
source .venv/bin/activate

# Appliquer les migrations
python3 manage.py migrate

# Créer une nouvelle migration (après modification de models.py)
python3 manage.py makemigrations

# Créer un superutilisateur
python3 manage.py createsuperuser

# Shell interactif Django
python3 manage.py shell

# Collecter les fichiers statiques (production)
python3 manage.py collectstatic
```

### Frontend React

```bash
# Installer les dépendances
npm install

# Lancer en développement
npm run dev

# Vérifier les erreurs TypeScript
npx tsc --noEmit

# Build pour production
npm run build

# Prévisualiser le build
npm run preview
```

### Debug & Tests

```bash
# Tester l'API
curl http://localhost:8000/api/employees/employees/

# Vérifier si le serveur tourne
lsof -i :8000   # Backend
lsof -i :5173   # Frontend

# Voir les logs Django (dans le terminal du serveur)
# Les erreurs s'affichent en temps réel

# Accéder à l'admin Django
# URL: http://localhost:8000/admin/
# Identifiants: créés avec createsuperuser
```

---

## 🐳 Docker (Optionnel)

```bash
# Démarrer tous les services
docker-compose up -d

# Voir les logs
docker-compose logs -f

# Arrêter
docker-compose down

# Reconstruire
docker-compose up --build -d
```

---

## 📝 Notes Importantes

1. **La génération de carte est automatique** : dès qu'un employé est créé, sa carte est générée.

2. **Les images sont stockées dans** `backend/media/` :
   - Photos employés : `media/employees/photos/`
   - Cartes générées : `media/cards/generated/front/` et `back/`
   - Logo entreprise : `media/company/`

3. **Pour personnaliser les couleurs** : modifiez les paramètres de l'entreprise dans Settings.

4. **La durée du contrat** détermine la date d'expiration de la carte.

5. **Le QR code contient** : Nom, Matricule, Département, Date d'expiration.

---

## 👥 Support

Pour toute question ou problème, consultez :
- La documentation dans `/docs/`
- Les logs Django dans le terminal
- L'admin Django pour manipuler les données directement

---

*Développé avec ❤️ pour AMHAKANGTE*
