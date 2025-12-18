.PHONY: help install migrate run test clean lint format

help:
	@echo "AMHAKANGTE - Employee Card Management System"
	@echo "Available commands:"
	@echo "  make install      - Install dependencies"
	@echo "  make migrate      - Apply database migrations"
	@echo "  make run          - Run development server"
	@echo "  make test         - Run tests"
	@echo "  make lint         - Run linting"
	@echo "  make clean        - Remove cache files"
	@echo "  make superuser    - Create superuser"

install:
	pip install -r requirements.txt

migrate:
	python manage.py migrate

run:
	python manage.py runserver 0.0.0.0:8000

test:
	pytest

test-cov:
	pytest --cov=apps --cov-report=html

lint:
	flake8 apps --max-line-length=100

clean:
	find . -type d -name __pycache__ -exec rm -rf {} +
	find . -type f -name '*.pyc' -delete
	find . -type d -name .pytest_cache -exec rm -rf {} +
	find . -type d -name htmlcov -exec rm -rf {} +

superuser:
	python manage.py createsuperuser

shell:
	python manage.py shell
