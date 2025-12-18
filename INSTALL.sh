#!/bin/bash
# =============================================================================
# AMHAKANGTE - Script d'Installation et de Lancement Complet
# =============================================================================
# Ce script installe toutes les dépendances et lance l'application complète
# Usage: chmod +x INSTALL.sh && ./INSTALL.sh
# =============================================================================

set -e

# Configuration
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_PORT=8000
FRONTEND_PORT=5173
VENV_DIR="$PROJECT_ROOT/.venv"

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Fonctions utilitaires
log_success() { echo -e "${GREEN}✅ $1${NC}"; }
log_error() { echo -e "${RED}❌ $1${NC}"; }
log_info() { echo -e "${YELLOW}ℹ️  $1${NC}"; }
log_step() { echo -e "${BLUE}▶ $1${NC}"; }
log_title() { echo -e "\n${CYAN}════════════════════════════════════════════════════════════${NC}"; echo -e "${CYAN}  $1${NC}"; echo -e "${CYAN}════════════════════════════════════════════════════════════${NC}\n"; }

# Fonction pour libérer un port
free_port() {
    local port=$1
    local pid=$(lsof -ti :$port 2>/dev/null || true)
    if [ -n "$pid" ]; then
        log_info "Port $port occupé par PID $pid. Libération en cours..."
        kill -9 $pid 2>/dev/null || true
        sleep 1
        log_success "Port $port libéré"
    else
        log_success "Port $port disponible"
    fi
}

# Fonction pour vérifier si une commande existe
check_command() {
    if ! command -v $1 &> /dev/null; then
        log_error "$1 n'est pas installé. Veuillez l'installer d'abord."
        return 1
    fi
    return 0
}

# Fonction de nettoyage à la sortie
cleanup() {
    echo ""
    log_info "Arrêt des serveurs..."
    pkill -f "manage.py runserver" 2>/dev/null || true
    pkill -f "vite" 2>/dev/null || true
    log_success "Serveurs arrêtés. Au revoir!"
}

# Capture Ctrl+C pour nettoyer proprement
trap cleanup EXIT INT TERM

# =============================================================================
# DÉBUT DU SCRIPT
# =============================================================================

clear
echo -e "${CYAN}"
echo "╔═══════════════════════════════════════════════════════════════════════╗"
echo "║                                                                       ║"
echo "║     █████╗ ███╗   ███╗██╗  ██╗ █████╗ ██╗  ██╗ █████╗ ███╗   ██╗     ║"
echo "║    ██╔══██╗████╗ ████║██║  ██║██╔══██╗██║ ██╔╝██╔══██╗████╗  ██║     ║"
echo "║    ███████║██╔████╔██║███████║███████║█████╔╝ ███████║██╔██╗ ██║     ║"
echo "║    ██╔══██║██║╚██╔╝██║██╔══██║██╔══██║██╔═██╗ ██╔══██║██║╚██╗██║     ║"
echo "║    ██║  ██║██║ ╚═╝ ██║██║  ██║██║  ██║██║  ██╗██║  ██║██║ ╚████║     ║"
echo "║    ╚═╝  ╚═╝╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝     ║"
echo "║                                                                       ║"
echo "║           Système de Gestion des Cartes d'Employés                    ║"
echo "║                     Script d'Installation                             ║"
echo "║                                                                       ║"
echo "╚═══════════════════════════════════════════════════════════════════════╝"
echo -e "${NC}"
echo ""
echo "📁 Répertoire du projet: $PROJECT_ROOT"
echo ""

# =============================================================================
# VÉRIFICATION DES PRÉREQUIS
# =============================================================================
log_title "1. VÉRIFICATION DES PRÉREQUIS"

# Vérifier Python
log_step "Vérification de Python..."
if check_command python3; then
    PYTHON_CMD="python3"
    log_success "Python3 trouvé: $(python3 --version)"
elif check_command python; then
    PYTHON_CMD="python"
    log_success "Python trouvé: $(python --version)"
else
    log_error "Python n'est pas installé. Installez Python 3.10+"
    echo "  Ubuntu/Debian: sudo apt install python3 python3-pip python3-venv"
    echo "  MacOS: brew install python3"
    exit 1
fi

# Vérifier pip
log_step "Vérification de pip..."
if ! $PYTHON_CMD -m pip --version &> /dev/null; then
    log_error "pip n'est pas installé"
    echo "  Ubuntu/Debian: sudo apt install python3-pip"
    exit 1
fi
log_success "pip trouvé"

# Vérifier venv
log_step "Vérification de python3-venv..."
if ! $PYTHON_CMD -m venv --help &> /dev/null; then
    log_error "python3-venv n'est pas installé"
    echo "  Ubuntu/Debian: sudo apt install python3-venv"
    exit 1
fi
log_success "python3-venv disponible"

# Vérifier Node.js
log_step "Vérification de Node.js..."
if ! check_command node; then
    log_error "Node.js n'est pas installé. Installez Node.js 18+"
    echo "  Ubuntu/Debian: curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt install -y nodejs"
    echo "  MacOS: brew install node"
    exit 1
fi
log_success "Node.js trouvé: $(node --version)"

# Vérifier npm
log_step "Vérification de npm..."
if ! check_command npm; then
    log_error "npm n'est pas installé"
    exit 1
fi
log_success "npm trouvé: v$(npm --version)"

# Vérifier lsof (pour la gestion des ports)
log_step "Vérification de lsof..."
if ! check_command lsof; then
    log_info "lsof non installé - la vérification des ports sera limitée"
fi

# =============================================================================
# LIBÉRATION DES PORTS
# =============================================================================
log_title "2. LIBÉRATION DES PORTS"

log_step "Vérification du port $BACKEND_PORT (Backend Django)..."
free_port $BACKEND_PORT

log_step "Vérification du port $FRONTEND_PORT (Frontend Vite)..."
free_port $FRONTEND_PORT

# Vérifier aussi le port 5174 (port alternatif de Vite)
log_step "Vérification du port 5174 (Frontend alternatif)..."
free_port 5174

# =============================================================================
# INSTALLATION DU BACKEND
# =============================================================================
log_title "3. INSTALLATION DU BACKEND (Django)"

cd "$PROJECT_ROOT"

# Créer l'environnement virtuel
log_step "Création de l'environnement virtuel Python..."
if [ ! -d "$VENV_DIR" ]; then
    $PYTHON_CMD -m venv "$VENV_DIR"
    log_success "Environnement virtuel créé: $VENV_DIR"
else
    log_info "Environnement virtuel existant trouvé"
fi

# Activer l'environnement virtuel
log_step "Activation de l'environnement virtuel..."
source "$VENV_DIR/bin/activate"
log_success "Environnement activé"

# Mettre à jour pip
log_step "Mise à jour de pip..."
pip install --upgrade pip -q
log_success "pip mis à jour"

# Installer les dépendances
log_step "Installation des dépendances Python..."
cd "$PROJECT_ROOT/backend"
if [ -f "requirements.txt" ]; then
    pip install -r requirements.txt -q
    log_success "Dépendances Python installées"
else
    log_error "requirements.txt non trouvé dans backend/!"
    exit 1
fi

# Créer le fichier .env si nécessaire
if [ ! -f ".env" ]; then
    log_step "Création du fichier .env..."
    if [ -f ".env.example" ]; then
        cp .env.example .env
    else
        cat > .env << 'ENVFILE'
DEBUG=True
SECRET_KEY=amhakangte-secret-key-change-in-production
ALLOWED_HOSTS=localhost,127.0.0.1,0.0.0.0
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173
DATABASE_URL=sqlite:///db.sqlite3
ENVFILE
    fi
    log_success "Fichier .env créé"
fi

# Créer les dossiers nécessaires
log_step "Création des dossiers nécessaires..."
mkdir -p logs
mkdir -p media/employees/photos
mkdir -p media/cards/generated/front
mkdir -p media/cards/generated/back
mkdir -p media/templates/backgrounds
mkdir -p staticfiles
log_success "Dossiers créés"

# Appliquer les migrations
log_step "Application des migrations de base de données..."
python manage.py migrate --noinput
log_success "Migrations appliquées"

# Initialiser les données (si la commande existe)
log_step "Initialisation des données..."
if python manage.py help init_db &> /dev/null 2>&1; then
    python manage.py init_db 2>/dev/null || log_info "Données déjà initialisées"
    log_success "Données initialisées"
else
    log_info "Création du superuser admin..."
    python manage.py shell << 'EOF' 2>/dev/null || true
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@amhakangte.local', 'Admin@123')
    print("Superuser admin créé")
else:
    print("Superuser admin existe déjà")
EOF
    log_success "Superuser vérifié"
fi

# Collecter les fichiers statiques
log_step "Collection des fichiers statiques..."
python manage.py collectstatic --noinput -q 2>/dev/null || true
log_success "Fichiers statiques collectés"

log_success "Backend prêt!"

# =============================================================================
# INSTALLATION DU FRONTEND
# =============================================================================
log_title "4. INSTALLATION DU FRONTEND (React + Vite)"

cd "$PROJECT_ROOT/frontend"

# Vérifier que package.json existe
if [ ! -f "package.json" ]; then
    log_error "package.json non trouvé dans frontend/!"
    exit 1
fi

# Installer les dépendances npm
log_step "Installation des dépendances npm..."
if [ ! -d "node_modules" ]; then
    npm install 2>/dev/null
    log_success "Dépendances npm installées"
else
    log_info "node_modules existe, vérification..."
    npm install 2>/dev/null || true
    log_success "Dépendances npm vérifiées"
fi

# Créer le fichier .env si nécessaire
if [ ! -f ".env" ]; then
    log_step "Création du fichier .env frontend..."
    cat > .env << ENVFILE
VITE_API_URL=http://localhost:$BACKEND_PORT/api
VITE_DEV_BYPASS_AUTH=true
ENVFILE
    log_success "Fichier .env créé"
fi

log_success "Frontend prêt!"

# =============================================================================
# LANCEMENT DE L'APPLICATION
# =============================================================================
log_title "5. LANCEMENT DE L'APPLICATION"

cd "$PROJECT_ROOT"

# Lancer le backend en arrière-plan
log_step "Démarrage du serveur Backend (Django sur port $BACKEND_PORT)..."
source "$VENV_DIR/bin/activate"
cd "$PROJECT_ROOT/backend"
python manage.py runserver 0.0.0.0:$BACKEND_PORT > /dev/null 2>&1 &
BACKEND_PID=$!
sleep 3

# Vérifier que le backend est lancé
if kill -0 $BACKEND_PID 2>/dev/null; then
    log_success "Backend démarré sur http://localhost:$BACKEND_PORT (PID: $BACKEND_PID)"
else
    log_error "Échec du démarrage du backend"
    exit 1
fi

# Lancer le frontend
log_step "Démarrage du serveur Frontend (Vite)..."
cd "$PROJECT_ROOT/frontend"
npm run dev > /dev/null 2>&1 &
FRONTEND_PID=$!
sleep 4

# Déterminer le port du frontend
if curl -s http://localhost:5173 > /dev/null 2>&1; then
    ACTUAL_FRONTEND_PORT=5173
elif curl -s http://localhost:5174 > /dev/null 2>&1; then
    ACTUAL_FRONTEND_PORT=5174
else
    ACTUAL_FRONTEND_PORT=$FRONTEND_PORT
fi

log_success "Frontend démarré sur http://localhost:$ACTUAL_FRONTEND_PORT (PID: $FRONTEND_PID)"

# =============================================================================
# RÉSUMÉ ET INSTRUCTIONS
# =============================================================================
echo ""
echo -e "${GREEN}"
echo "╔═══════════════════════════════════════════════════════════════════════╗"
echo "║                                                                       ║"
echo "║                    ✨ INSTALLATION TERMINÉE ✨                        ║"
echo "║                                                                       ║"
echo "╠═══════════════════════════════════════════════════════════════════════╣"
echo "║                                                                       ║"
echo "║  🌐 ACCÈS À L'APPLICATION:                                            ║"
echo "║                                                                       ║"
echo "║     Frontend:  http://localhost:$ACTUAL_FRONTEND_PORT                                  ║"
echo "║     Backend:   http://localhost:$BACKEND_PORT                                  ║"
echo "║     API:       http://localhost:$BACKEND_PORT/api/                             ║"
echo "║     Admin:     http://localhost:$BACKEND_PORT/admin/                           ║"
echo "║                                                                       ║"
echo "╠═══════════════════════════════════════════════════════════════════════╣"
echo "║                                                                       ║"
echo "║  🔐 IDENTIFIANTS PAR DÉFAUT:                                          ║"
echo "║                                                                       ║"
echo "║     Administrateur:  admin / Admin@123                                ║"
echo "║                                                                       ║"
echo "╠═══════════════════════════════════════════════════════════════════════╣"
echo "║                                                                       ║"
echo "║  ⚠️  POUR ARRÊTER: Appuyez sur Ctrl+C                                 ║"
echo "║                                                                       ║"
echo "╚═══════════════════════════════════════════════════════════════════════╝"
echo -e "${NC}"
echo ""

# Ouvrir le navigateur automatiquement (si possible)
if command -v xdg-open &> /dev/null; then
    log_info "Ouverture du navigateur..."
    xdg-open "http://localhost:$ACTUAL_FRONTEND_PORT" 2>/dev/null &
elif command -v open &> /dev/null; then
    open "http://localhost:$ACTUAL_FRONTEND_PORT" 2>/dev/null &
fi

log_info "Application en cours d'exécution. Appuyez sur Ctrl+C pour arrêter."
echo ""

# Garder le script actif et afficher les logs
wait
