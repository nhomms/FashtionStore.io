from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework import permissions
from drf_yasg.views import get_schema_view
from drf_yasg import openapi
from users.views import UserProfileView

# Import your views - ADD AdminProductViewSet back
from users.views import AdminUserViewSet
from products.api_views import AdminProductViewSet, CategoryViewSet, ProductViewSet  # Add AdminProductViewSet here
from cart.api_views import CartViewSet
from orders.api_views import AdminOrderViewSet, OrderViewSet

# Create router
router = DefaultRouter()
router.register('admin/users', AdminUserViewSet, basename='admin-users')
router.register('admin/products', AdminProductViewSet, basename='admin-products')  # Add this line back
router.register('admin/orders', AdminOrderViewSet, basename='admin-orders')
router.register('products', ProductViewSet)
router.register('categories', CategoryViewSet)
router.register('cart', CartViewSet, basename='cart')
router.register('orders', OrderViewSet, basename='orders')

# Schema view for Swagger
schema_view = get_schema_view(
    openapi.Info(
        title="Fashion Store API",
        default_version='v1',
        description="API for Fashion E-commerce Store",
    ),
    public=True,
    permission_classes=(permissions.AllowAny,),
)

urlpatterns = [
    # API Documentation
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),

    # Authentication
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('auth/', include('users.urls')),

    # Include router URLs
    path('', include(router.urls)),
]