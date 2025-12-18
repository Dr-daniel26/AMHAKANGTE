"""
Custom exception handlers and error utilities
"""
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import APIException


class CustomException(APIException):
    """Base custom exception"""
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = 'An error occurred'
    default_code = 'error'


class ResourceNotFound(CustomException):
    status_code = status.HTTP_404_NOT_FOUND
    default_detail = 'Resource not found'
    default_code = 'not_found'


class UnauthorizedException(CustomException):
    status_code = status.HTTP_401_UNAUTHORIZED
    default_detail = 'Unauthorized'
    default_code = 'unauthorized'


class ForbiddenException(CustomException):
    status_code = status.HTTP_403_FORBIDDEN
    default_detail = 'Forbidden'
    default_code = 'forbidden'


def handle_exception(exc, context):
    """Custom exception handler"""
    if isinstance(exc, CustomException):
        return Response(
            {'error': exc.detail},
            status=exc.status_code
        )
    return None
