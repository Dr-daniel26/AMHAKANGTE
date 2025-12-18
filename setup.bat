@echo off
REM AMHAKANGTE Startup Script for Windows

echo.
echo 🚀 AMHAKANGTE - Starting application...
echo.

REM Backend setup
echo 📦 Setting up backend...
cd backend

if not exist "venv" (
  echo Creating virtual environment...
  python -m venv venv
)

call venv\Scripts\activate.bat

echo Installing dependencies...
pip install -q -r requirements.txt

echo Running migrations...
python manage.py migrate --noinput

echo Creating superuser if not exists...
python manage.py shell << EOL
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@amhakangte.local', 'Admin@123', role='admin')
    print("✅ Superuser created: admin / Admin@123")
else:
    print("✅ Superuser already exists")
EOL

cd ..

REM Frontend setup
echo.
echo 🎨 Setting up frontend...
cd frontend

if not exist "node_modules" (
  echo Installing npm dependencies...
  npm install -q
)

cd ..

echo.
echo ✅ Setup complete!
echo.
echo To start the application:
echo   Backend:  cd backend ^&^& python manage.py runserver
echo   Frontend: cd frontend ^&^& npm run dev
echo.
echo Or with Docker:
echo   docker-compose up -d
echo.
pause
