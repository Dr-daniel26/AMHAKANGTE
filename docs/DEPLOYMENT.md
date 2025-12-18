# Guide de Déploiement - AMHAKANGTE

## 1. Déploiement avec Docker Compose

### Prérequis
- Docker & Docker Compose installés
- 4GB de RAM minimum
- 10GB d'espace disque

### Étapes

1. **Cloner le projet**
```bash
git clone <repository>
cd amhakangte
```

2. **Configurer les variables d'environnement**
```bash
cp backend/.env.example backend/.env
# Éditer backend/.env avec des valeurs de production
```

3. **Démarrer les services**
```bash
docker-compose up -d
```

4. **Vérifier les logs**
```bash
docker-compose logs -f web
docker-compose logs -f db
```

5. **Initialiser la base de données**
```bash
docker-compose exec web python manage.py migrate
docker-compose exec web python manage.py init_db
```

6. **Accéder à l'application**
- Frontend: http://localhost:3000 (ou votre domaine)
- Admin: http://localhost:8000/admin
- API: http://localhost:8000/api

## 2. Déploiement sur Heroku

### Prérequis
- Compte Heroku
- Heroku CLI installée

### Étapes

1. **Créer une app Heroku**
```bash
heroku create amhakangte
```

2. **Ajouter une base de données PostgreSQL**
```bash
heroku addons:create heroku-postgresql:standard-0 -a amhakangte
```

3. **Configurer les variables d'environnement**
```bash
heroku config:set DEBUG=False SECRET_KEY=<random-key> -a amhakangte
heroku config:set ALLOWED_HOSTS=amhakangte.herokuapp.com -a amhakangte
```

4. **Déployer le code**
```bash
git push heroku main
```

5. **Exécuter les migrations**
```bash
heroku run python manage.py migrate -a amhakangte
heroku run python manage.py init_db -a amhakangte
```

## 3. Déploiement AWS (EC2 + RDS)

### Architecture
```
CloudFront (CDN)
    ↓
ALB (Load Balancer)
    ↓
EC2 Instances (Django + Gunicorn)
    ↓
RDS PostgreSQL
S3 (Static & Media)
```

### Étapes

1. **Créer une instance EC2**
- Amazon Linux 2 ou Ubuntu 22.04
- t3.medium (2GB RAM, 1 vCPU)
- Security Group : 80, 443, 22

2. **Installer les dépendances**
```bash
sudo yum install -y python3 python3-pip postgresql-devel nginx supervisor
```

3. **Cloner et configurer le projet**
```bash
cd /home/ec2-user
git clone <repository> amhakangte
cd amhakangte/backend
pip install -r requirements.txt
```

4. **Configurer Gunicorn**
```ini
# /etc/supervisor/conf.d/amhakangte.conf
[program:amhakangte]
directory=/home/ec2-user/amhakangte/backend
command=/usr/local/bin/gunicorn config.wsgi:application --bind 0.0.0.0:8000
autostart=true
autorestart=true
```

5. **Configurer Nginx**
```nginx
# /etc/nginx/conf.d/amhakangte.conf
server {
    listen 80;
    server_name amhakangte.com;
    
    location /static/ {
        alias /home/ec2-user/amhakangte/backend/staticfiles/;
    }
    
    location /media/ {
        alias /home/ec2-user/amhakangte/backend/media/;
    }
    
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
    }
}
```

6. **Démarrer les services**
```bash
sudo systemctl start nginx
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start amhakangte
```

## 4. Configuration SSL/TLS

### Avec Let's Encrypt

```bash
# Installer Certbot
sudo yum install -y certbot python3-certbot-nginx

# Obtenir le certificat
sudo certbot certonly --nginx -d amhakangte.com

# Configuration auto dans Nginx
sudo certbot --nginx
```

### Configuration manuelle
```nginx
server {
    listen 443 ssl http2;
    server_name amhakangte.com;
    
    ssl_certificate /etc/letsencrypt/live/amhakangte.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/amhakangte.com/privkey.pem;
    
    # ... reste de la config
}
```

## 5. Monitoring et Logs

### CloudWatch (AWS)
```bash
# Installation de l'agent
wget https://s3.amazonaws.com/aws-cloudwatch/downloads/latest/awsagent/amazon-cloudwatch-agent.rpm
sudo rpm -U ./amazon-cloudwatch-agent.rpm
```

### ELK Stack (Self-hosted)
```bash
# Avec Docker Compose
docker-compose -f docker-compose.elk.yml up -d
```

## 6. Backup et Disaster Recovery

### Backup quotidien RDS
```bash
# AWS CLI
aws rds create-db-snapshot \
    --db-instance-identifier amhakangte \
    --db-snapshot-identifier amhakangte-$(date +%Y%m%d)
```

### Backup des fichiers média
```bash
# S3 Sync
aws s3 sync s3://amhakangte-media ./backups/media --delete
```

## 7. Performance & Scaling

### Cache (Redis)
```python
# settings.py
CACHES = {
    'default': {
        'BACKEND': 'django_redis.cache.RedisCache',
        'LOCATION': 'redis://127.0.0.1:6379/1',
    }
}
```

### Database Optimization
```sql
-- Créer les indexes
CREATE INDEX idx_employee_status ON employees_employee(status);
CREATE INDEX idx_audit_access_time ON audit_accesslog(access_time);
```

### CDN (CloudFront)
- Static files : /static/ → S3
- Media files : /media/ → S3

## 8. Monitoring des Performances

### Django Debug Toolbar (Dev)
```python
# settings.py
if DEBUG:
    INSTALLED_APPS += ['debug_toolbar']
    MIDDLEWARE += ['debug_toolbar.middleware.DebugToolbarMiddleware']
```

### New Relic
```bash
pip install newrelic
NEW_RELIC_CONFIG_FILE=newrelic.ini newrelic-admin run-program gunicorn ...
```

## 9. CI/CD avec GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Run tests
        run: pytest
      - name: Deploy to production
        run: |
          # Deploy script
```

## 10. Checklist de Production

- [ ] `DEBUG = False`
- [ ] `SECRET_KEY` unique et sécurisé
- [ ] PostgreSQL en RDS ou service géré
- [ ] HTTPS/SSL configuré
- [ ] Email SMTP configuré
- [ ] Sauvegardes automatiques
- [ ] Monitoring actif
- [ ] Logs centralisés
- [ ] Rate limiting configuré
- [ ] CORS restreint aux domaines autorisés
- [ ] Mots de passe forts
- [ ] 2FA pour admin
- [ ] WAF (Web Application Firewall)
- [ ] DDoS protection

---

Pour support : support@amhakangte.com
