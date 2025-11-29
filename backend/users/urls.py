from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView,
    UserProfileView,
    LogoutView,
    StaffTokenObtainPairView,
    AddressViewSet,
    PaymentMethodViewSet,
    ChangePasswordView
)

router = DefaultRouter()
router.register(r'addresses', AddressViewSet, basename='address')
router.register(r'payment-methods', PaymentMethodViewSet, basename='payment-method')

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('token/', StaffTokenObtainPairView.as_view(), name='token_obtain_pair'),  # CHANGED: 'login/' → 'token/'
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('change-password/', ChangePasswordView.as_view(), name='change_password'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('', include(router.urls)),
]