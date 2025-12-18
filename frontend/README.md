# Frontend React - AMHAKANGTE

## 📱 Structure du Projet

```
frontend/
├── src/
│   ├── components/      # Composants réutilisables
│   │   └── Navbar.tsx
│   ├── pages/           # Pages principales
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Employees.tsx
│   │   ├── CardDesign.tsx
│   │   └── Audit.tsx
│   ├── services/        # Services API
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   ├── employees.ts
│   │   ├── cards.ts
│   │   └── audit.ts
│   ├── utils/           # Utilitaires & stores
│   │   └── authStore.ts
│   ├── styles/          # Styles globaux
│   │   └── index.css
│   ├── App.tsx          # Composant racine
│   ├── main.tsx         # Point d'entrée
│   └── vite-env.d.ts
├── public/              # Assets statiques
├── index.html           # Template HTML
├── package.json         # Dépendances
├── tsconfig.json        # Configuration TypeScript
├── vite.config.ts       # Configuration Vite
└── README.md
```

## 🚀 Démarrage

```bash
# Installation
npm install

# Développement
npm run dev

# Build production
npm run build

# Preview
npm run preview

# Lint
npm run lint
```

## 🔌 Configuration API

### Développement
Le proxy Vite est configuré pour rediriger `/api` vers `http://localhost:8000`.

### Production
Modifier la variable d'environnement `REACT_APP_API_URL` :

```bash
REACT_APP_API_URL=https://api.amhakangte.com npm run build
```

## 📚 Services API

Tous les appels API sont centralisés dans `src/services/`:

### Auth Service
```typescript
import { authService } from '@/services/auth'

// Login
await authService.login({ username: 'admin', password: 'pass' })

// Change password
await authService.changePassword({
  old_password: 'old',
  new_password: 'new',
  new_password_confirm: 'new'
})
```

### Employee Service
```typescript
import { employeeService } from '@/services/employees'

// List
const response = await employeeService.list({ status: 'active' })

// Get
const employee = await employeeService.get(1)

// Create
const formData = new FormData()
formData.append('first_name', 'Jean')
// ... autres champs
await employeeService.create(formData)

// Update
await employeeService.update(1, formData)

// Delete
await employeeService.delete(1)

// Get references
const departments = await employeeService.departments()
const positions = await employeeService.positions()
const priorities = await employeeService.priorities()
```

### Card Service
```typescript
import { cardService } from '@/services/cards'

// Get designs
const designs = await cardService.designs()

// Get active design
const active = await cardService.getActiveDesign()

// Lock design
await cardService.lockDesign(1)

// Generate card
await cardService.generateCard(employeeId)

// Get card
const card = await cardService.getCard(employeeId)
```

### Audit Service
```typescript
import { auditService } from '@/services/audit'

// Get logs
const logs = await auditService.getLogs({ location: 'Entrance' })

// Log access
await auditService.logAccess({ employee: 1, movement_type: 'entry' })

// Last entry
const entry = await auditService.lastEntry('Entrance')

// Employee history
const history = await auditService.employeeHistory(1)

// Daily report
const report = await auditService.dailyReport('2024-12-16')
```

## 🎨 State Management (Zustand)

### Auth Store
```typescript
import { useAuthStore } from '@/utils/authStore'

const { user, isAuthenticated, login, logout } = useAuthStore()

// Login
await login('admin', 'password')

// Logout
logout()

// Change password
await changePassword('old', 'new')

// Get current user
await getCurrentUser()
```

## 🎯 Pages principales

### Login
- Authentification par username/password
- Redirection vers dashboard si déjà connecté
- Gestion des erreurs

### Dashboard
- Vue d'ensemble de l'application
- Informations utilisateur
- Raccourcis vers les modules

### Employees
- Liste des employés avec pagination
- Filtrage par status, département, position
- CRUD operations
- Affichage des détails

### Card Design
- Affichage des 100 designs
- Prévisualisation des couleurs
- Verrouillage du design actif
- Upload du logo

### Audit
- Liste des logs d'accès
- Filtrage par date, localisation, type
- Génération de rapports
- Export des données

## 🔒 Authentification

Chaque requête API inclut le token JWT dans le header `Authorization`:

```typescript
Authorization: Bearer {access_token}
```

Le token est stocké dans `localStorage` et automatiquement ajouté aux requêtes.

## 🧪 Tests Frontend

```bash
# Configuration avec Vitest (à ajouter)
npm run test
npm run test:watch
npm run test:coverage
```

## 📦 Build & Deployment

### Development Build
```bash
npm run dev  # Vite dev server sur http://localhost:5173
```

### Production Build
```bash
npm run build
# Crée un dossier dist/ prêt pour production
```

### Déployer sur Vercel
```bash
npm install -g vercel
vercel login
vercel
```

### Déployer sur Netlify
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir=dist
```

## 🎯 Bonnes Pratiques

- ✅ Utiliser les services pour les appels API
- ✅ Gérer l'état global avec Zustand
- ✅ Créer des composants réutilisables
- ✅ Ajouter les loading/error states
- ✅ Valider l'authentification avant chaque appel
- ✅ Utiliser les types TypeScript
- ✅ Commenter le code complexe
- ✅ Tester les composants critiques

## 🐛 Troubleshooting

### "Cannot GET /api/..."
- Vérifier que le backend est running sur :8000
- Vérifier la configuration du proxy Vite

### "CORS error"
- Vérifier `CORS_ALLOWED_ORIGINS` dans backend settings
- Vérifier le port utilisé

### Token expiré
- Le token JWT est automatiquement rafraîchi
- L'utilisateur sera redirigé vers login si nécessaire

## 📚 Ressources

- [React Docs](https://react.dev)
- [Vite Docs](https://vitejs.dev)
- [TypeScript Docs](https://www.typescriptlang.org)
- [Zustand Docs](https://github.com/pmndrs/zustand)
- [Axios Docs](https://axios-http.com)

---

**Version** : 0.0.1
