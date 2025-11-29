from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework import permissions

# Disable Swagger to avoid breaking migrations when incompatible
DRF_YASG_AVAILABLE = False

from users.views import UserProfileView

# Import your views - ADD AdminProductViewSet back
from users.views import AdminUserViewSet, AddressViewSet
from products.api_views import (
    AdminProductViewSet,
    CategoryViewSet,
    ProductViewSet,
    CollectionViewSet,
    SizeViewSet,
    ColorViewSet,
    ProductImageViewSet,
)
from cart.api_views import CartViewSet
from orders.api_views import AdminOrderViewSet, OrderViewSet

# Create router
router = DefaultRouter()
router.register('admin/users', AdminUserViewSet, basename='admin-users')
router.register('admin/products', AdminProductViewSet, basename='admin-products')  # Add this line back
router.register('admin/orders', AdminOrderViewSet, basename='admin-orders')
router.register('products', ProductViewSet)
router.register('categories', CategoryViewSet)
router.register('collections', CollectionViewSet)
router.register('sizes', SizeViewSet)
router.register('colors', ColorViewSet)
router.register('product-images', ProductImageViewSet, basename='product-images')
router.register('cart', CartViewSet, basename='cart')
router.register('orders', OrderViewSet, basename='orders')
router.register('addresses', AddressViewSet, basename='address')

# Schema view for Swagger (optional)
if DRF_YASG_AVAILABLE:
    schema_view = get_schema_view(
        openapi.Info(
            title="Fashion Store API",
            default_version='v1',
            description="API for Fashion E-commerce Store",
        ),
        public=True,
        permission_classes=(permissions.AllowAny,),
    )

urlpatterns = []
# API Documentation (only if available)
if DRF_YASG_AVAILABLE:
    urlpatterns += [
        path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
        path('redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
    ]

# Authentication
urlpatterns += [
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('auth/', include('users.urls')),
    # Include router URLs
    path('', include(router.urls)),
]