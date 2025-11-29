# backend/users/views.py

from rest_framework import viewsets, generics, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.exceptions import AuthenticationFailed
from django.db.models import Count, Sum # Added Sum for potential dashboard use
from django.contrib.auth.password_validation import validate_password

# FIX: Import the specific, existing serializers
from .serializers import RegisterSerializer, UserProfileSerializer
from .serializers import StaffTokenObtainPairSerializer, AddressSerializer, PaymentMethodSerializer
from .models import Address, PaymentMethod
from .permissions import IsStaffUser

User = get_user_model()


# --- PUBLIC USER VIEWS ---

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    # FIX: Use RegisterSerializer
    serializer_class = RegisterSerializer


class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # FIX: Use UserProfileSerializer
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data)

    def put(self, request):
        # FIX: Use UserProfileSerializer and removed semicolon
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data["refresh_token"]
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(status=status.HTTP_205_RESET_CONTENT)
        except Exception:
            return Response(status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')
        new_password2 = request.data.get('new_password2')

        if not old_password or not new_password or not new_password2:
            return Response({"detail": "All password fields are required."}, status=status.HTTP_400_BAD_REQUEST)
        if new_password != new_password2:
            return Response({"detail": "New passwords do not match."}, status=status.HTTP_400_BAD_REQUEST)
        if not user.check_password(old_password):
            return Response({"detail": "Old password is incorrect."}, status=status.HTTP_400_BAD_REQUEST)

        # Validate the new password with Django's validators
        try:
            validate_password(new_password, user=user)
        except Exception as e:
            # e is a ValidationError which is iterable
            return Response({"detail": "; ".join(e.messages)}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()
        return Response({"detail": "Password changed successfully."}, status=status.HTTP_200_OK)


# --- ADMIN VIEWS ---

class StaffTokenObtainPairView(TokenObtainPairView):
    """
    Custom view to handle staff login requests.
    """
    serializer_class = StaffTokenObtainPairSerializer
    permission_classes = [AllowAny]


class AdminUserViewSet(viewsets.ModelViewSet):
    """
    Admin endpoint for user management
    """
    queryset = User.objects.all()
    serializer_class = UserProfileSerializer
    permission_classes = [IsStaffUser]
    search_fields = ['email', 'first_name', 'last_name']
    ordering_fields = ['date_joined', 'last_login']

    # FIX: Change detail=False to make this a list route (no ID required)
    @action(detail=False, methods=['get'])  # <-- This makes it /api/admin/users/statistics/
    def statistics(self, request):
        """Get user statistics"""
        total_users = User.objects.count()
        active_users = User.objects.filter(is_active=True).count()
        staff_users = User.objects.filter(is_staff=True).count()

        # Fix the import issue - use absolute import
        try:
            from orders.models import Order
            customers_with_orders = Order.objects.values('user').distinct().count()
        except ImportError:
            # Fallback if import fails
            customers_with_orders = 0

        return Response({
            'total_users': total_users,
            'active_users': active_users,
            'staff_users': staff_users,
            'customers_with_orders': customers_with_orders,
        })

    @action(detail=True, methods=['post'])
    def toggle_active(self, request, pk=None):
        """Toggle the `is_active` flag for a user (admin only)."""
        user = self.get_object()
        user.is_active = not user.is_active
        user.save()
        return Response({'id': user.id, 'is_active': user.is_active})


class AddressViewSet(viewsets.ModelViewSet):
    """
    User addresses. Authenticated users can view/create/edit/delete their own addresses.
    """
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Users only see their own addresses
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Automatically assign to current user
        serializer.save(user=self.request.user)


class PaymentMethodViewSet(viewsets.ModelViewSet):
    """
    User payment methods. Authenticated users can view/create/edit/delete their own payment methods.
    """
    serializer_class = PaymentMethodSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Users only see their own payment methods
        return PaymentMethod.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Automatically assign to current user
        serializer.save(user=self.request.user)


class AdminDashboardView(APIView):
    """
    A simple view to return mock dashboard data for the admin dashboard.
    """
    # NOTE: Changed to IsStaffUser as it's an Admin View
    permission_classes = [IsStaffUser]

    def get(self, request):
        # Mock data for the dashboard
        mock_data = {
            'recent_orders': [
                {
                    'id': 1,
                    'user': { 'email': 'teststaff@example.com' },
                    'created_at': '2025-11-13T10:00:00Z',
                    'total_amount': '99.99',
                    'status': 'delivered',
                },
                {
                    'id': 2,
                    'user': { 'email': 'teststaff@example.com' },
                    'created_at': '2025-11-12T11:00:00Z',
                    'total_amount': '49.99',
                    'status': 'processing',
                },
                {
                    'id': 3,
                    'user': { 'email': 'teststaff@example.com' },
                    'created_at': '2025-11-10T11:00:00Z',
                    'total_amount': '75.00',
                    'status': 'pending',
                },
            ]
        }

        return Response(mock_data)