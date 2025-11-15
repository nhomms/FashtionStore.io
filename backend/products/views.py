from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, Sum, Q
from .models import Product, Category
from .serializers import ProductSerializer, CategorySerializer
from .permissions import IsAdminUser


# Your existing views...

# NEW: Admin Product ViewSet
class AdminProductViewSet(viewsets.ModelViewSet):
    """
    Admin endpoint for full CRUD operations on products
    """
    queryset = Product.objects.all().select_related('category')
    serializer_class = ProductSerializer
    permission_classes = [IsAdminUser]

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Get product statistics for dashboard"""
        total_products = Product.objects.count()
        active_products = Product.objects.filter(is_active=True).count()
        out_of_stock = Product.objects.filter(stock=0).count()
        low_stock = Product.objects.filter(stock__lte=10, stock__gt=0).count()

        return Response({
            'total_products': total_products,
            'active_products': active_products,
            'out_of_stock': out_of_stock,
            'low_stock': low_stock,
        })

    @action(detail=True, methods=['post'])
    def toggle_active(self, request, pk=None):
        """Toggle product active status"""
        product = self.get_object()
        product.is_active = not product.is_active
        product.save()
        serializer = self.get_serializer(product)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def bulk_delete(self, request):
        """Delete multiple products"""
        ids = request.data.get('ids', [])
        deleted_count, _ = Product.objects.filter(id__in=ids).delete()
        return Response({
            'deleted_count': deleted_count,
            'message': f'{deleted_count} products deleted'
        })

    @action(detail=False, methods=['post'])
    def bulk_update_status(self, request):
        """Bulk update product status"""
        ids = request.data.get('ids', [])
        is_active = request.data.get('is_active', True)
        updated = Product.objects.filter(id__in=ids).update(is_active=is_active)
        return Response({
            'updated_count': updated,
            'message': f'{updated} products updated'
        })


class AdminCategoryViewSet(viewsets.ModelViewSet):
    """
    Admin endpoint for category management
    """
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminUser]

    @action(detail=False, methods=['get'])
    def with_product_count(self, request):
        """Get categories with product count"""
        categories = Category.objects.annotate(
            product_count=Count('products')
        )
        serializer = self.get_serializer(categories, many=True)
        return Response(serializer.data)