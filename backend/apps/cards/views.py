"""
Cards app views
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.shortcuts import get_object_or_404

from apps.cards.models import CardDesign, EmployeeCard
from apps.cards.serializers import CardDesignSerializer, EmployeeCardSerializer
from apps.cards.tasks import generate_employee_card

class CardDesignViewSet(viewsets.ModelViewSet):
    """Card design management"""
    queryset = CardDesign.objects.all()
    serializer_class = CardDesignSerializer
    permission_classes = [AllowAny]
    
    @action(detail=True, methods=['post'])
    def lock(self, request, pk=None):
        """Lock a design"""
        design = self.get_object()
        design.is_locked = True
        design.is_active = True
        design.save()
        return Response(CardDesignSerializer(design).data)
    
    @action(detail=True, methods=['post'])
    def unlock(self, request, pk=None):
        """Unlock a design"""
        design = self.get_object()
        design.is_locked = False
        design.save()
        return Response(CardDesignSerializer(design).data)
    
    @action(detail=False, methods=['get'])
    def active(self, request):
        """Get active design"""
        design = CardDesign.objects.filter(is_active=True).first()
        if not design:
            return Response({'error': 'No active design'}, status=status.HTTP_404_NOT_FOUND)
        return Response(CardDesignSerializer(design).data)


class EmployeeCardViewSet(viewsets.ModelViewSet):
    """Employee card management"""
    queryset = EmployeeCard.objects.select_related('employee', 'design').all()
    serializer_class = EmployeeCardSerializer
    permission_classes = [AllowAny]
    
    def get_queryset(self):
        """Filter cards by employee if employee param is provided"""
        queryset = EmployeeCard.objects.select_related('employee', 'design').all()
        employee_id = self.request.query_params.get('employee')
        if employee_id:
            queryset = queryset.filter(employee_id=employee_id)
        return queryset.order_by('-created_at')
    
    @action(detail=False, methods=['post'])
    def generate_card(self, request):
        """Generate card for an employee"""
        employee_id = request.data.get('employee_id')
        if not employee_id:
            return Response(
                {'error': 'employee_id required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            card = generate_employee_card(employee_id)
            return Response(
                EmployeeCardSerializer(card).data,
                status=status.HTTP_201_CREATED
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
