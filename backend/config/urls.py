"""
AMHAKANGTE URL Configuration
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny

@api_view(['GET'])
@permission_classes([AllowAny])
def api_root(request):
    """API root endpoint"""
    return Response({
        'message': 'Bienvenue sur l\'API AMHAKANGTE',
        'version': '1.0.0',
        'endpoints': {
            'authentication': '/api/auth/',
            'employees': '/api/employees/',
            'cards': '/api/cards/',
            'audit': '/api/audit/',
            'admin': '/admin/',
        }
    })

urlpatterns = [
    path('', api_root, name='api-root'),
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.core.urls')),
    path('api/employees/', include('apps.employees.urls')),
    path('api/cards/', include('apps.cards.urls')),
    path('api/audit/', include('apps.audit.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
