"""
Core app views for authentication
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken

from apps.core.models import User, Company
from apps.core.serializers import UserSerializer, LoginSerializer, ChangePasswordSerializer, CompanySerializer

class AuthViewSet(viewsets.ViewSet):
    """Authentication endpoints"""
    permission_classes = [AllowAny]
    
    @action(detail=False, methods=['post'])
    def login(self, request):
        """User login"""
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = authenticate(
            username=serializer.validated_data['username'],
            password=serializer.validated_data['password']
        )

        if not user:
            return Response(
                {'error': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Recharge l'utilisateur depuis la base pour avoir tous les champs custom
        user = User.objects.get(pk=user.pk)
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        })
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def change_password(self, request):
        """Change user password"""
        user = request.user
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        if not user.check_password(serializer.validated_data['old_password']):
            return Response(
                {'error': 'Old password is incorrect'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user.set_password(serializer.validated_data['new_password'])
        user.password_changed = True
        user.save()
        
        return Response({'message': 'Password changed successfully'})
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def me(self, request):
        """Get current user info"""
        return Response(UserSerializer(request.user).data)


class CompanyViewSet(viewsets.ViewSet):
    """Company settings endpoints - singleton"""
    permission_classes = [AllowAny]  # Permettre l'accès pour l'onboarding
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    
    def list(self, request):
        """Get company info"""
        company = Company.get_instance()
        serializer = CompanySerializer(company, context={'request': request})
        return Response(serializer.data)
    
    def create(self, request):
        """Update company info (create or update singleton)"""
        company = Company.get_instance()
        serializer = CompanySerializer(company, data=request.data, partial=True, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def set_design(self, request):
        """Set the active card design for the company"""
        design_id = request.data.get('design_id')
        if not design_id:
            return Response({'error': 'design_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        from apps.cards.models import CardDesign
        try:
            design = CardDesign.objects.get(pk=design_id)
        except CardDesign.DoesNotExist:
            return Response({'error': 'Design not found'}, status=status.HTTP_404_NOT_FOUND)
        
        company = Company.get_instance()
        company.active_card_design = design
        company.save()
        
        # Also set this design as active in CardDesign model
        design.is_active = True
        design.save()
        
        serializer = CompanySerializer(company, context={'request': request})
        return Response(serializer.data)
