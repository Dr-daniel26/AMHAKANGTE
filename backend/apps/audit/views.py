"""
Audit app views
"""
from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from datetime import datetime, timedelta

from apps.audit.models import AccessLog
from apps.audit.serializers import AccessLogSerializer

class AccessLogViewSet(viewsets.ReadOnlyModelViewSet):
    """Access audit logs"""
    queryset = AccessLog.objects.select_related('employee').all()
    serializer_class = AccessLogSerializer
    permission_classes = [AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['employee', 'movement_type', 'location', 'status']
    search_fields = ['employee__first_name', 'employee__last_name', 'location']
    ordering_fields = ['access_time']
    ordering = ['-access_time']
    
    @action(detail=False, methods=['post'])
    def log_access(self, request):
        """Log access from scanner - used by physical reader"""
        serializer = AccessLogSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['get'])
    def last_entry(self, request):
        """Get last person to enter a location"""
        location = request.query_params.get('location')
        if not location:
            return Response(
                {'error': 'location parameter required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        log = AccessLog.objects.filter(
            location=location,
            movement_type__in=['entry', 'zone_a', 'zone_b', 'zone_c', 'critical']
        ).order_by('-access_time').first()
        
        if not log:
            return Response({'message': 'No entries found'})
        
        return Response(AccessLogSerializer(log).data)
    
    @action(detail=False, methods=['get'])
    def employee_history(self, request):
        """Get access history for an employee"""
        employee_id = request.query_params.get('employee_id')
        if not employee_id:
            return Response(
                {'error': 'employee_id parameter required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        logs = AccessLog.objects.filter(employee_id=employee_id).order_by('-access_time')
        page = self.paginate_queryset(logs)
        if page is not None:
            serializer = AccessLogSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = AccessLogSerializer(logs, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def daily_report(self, request):
        """Daily attendance report"""
        date_str = request.query_params.get('date')
        if date_str:
            try:
                target_date = datetime.fromisoformat(date_str).date()
            except ValueError:
                return Response(
                    {'error': 'Invalid date format, use YYYY-MM-DD'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            target_date = datetime.now().date()
        
        # Get all entries for the day
        day_start = datetime.combine(target_date, datetime.min.time())
        day_end = datetime.combine(target_date, datetime.max.time())
        
        logs = AccessLog.objects.filter(
            access_time__gte=day_start,
            access_time__lte=day_end,
            movement_type='entry'
        ).select_related('employee').order_by('access_time')
        
        serializer = AccessLogSerializer(logs, many=True)
        return Response({
            'date': target_date,
            'logs': serializer.data
        })
