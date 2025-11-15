from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from django.db.models import Count, Sum, Q
from django.utils import timezone
from datetime import timedelta
from .models import Order, OrderItem
from .serializers import OrderSerializer

from rest_framework.permissions import IsAuthenticated
from cart.models import Cart


class OrderViewSet(viewsets.ModelViewSet):
    """
    API endpoint for customer orders
    """
    permission_classes = [IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).order_by('-created_at')

    def create(self, request):
        """Create order from cart"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            cart = Cart.objects.get(user=request.user)
        except Cart.DoesNotExist:
            return Response(
                {'error': 'Cart is empty'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not cart.items.exists():
            return Response(
                {'error': 'Cart is empty'},
                status=status.HTTP_400_BAD_REQUEST
            )

        order = serializer.save(
            user=request.user,
            total=cart.total,
            shipping_cost=0
        )

        for cart_item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=cart_item.product,
                size=cart_item.size.size if cart_item.size else '',
                color=cart_item.color.name if cart_item.color else '',
                quantity=cart_item.quantity,
                price=cart_item.product.price
            )

        cart.items.all().delete()

        return Response(
            self.get_serializer(order).data,
            status=status.HTTP_201_CREATED
        )
class AdminOrderViewSet(viewsets.ModelViewSet):
    """Admin API endpoint for managing orders"""
    queryset = Order.objects.all().prefetch_related('items').select_related('user')
    serializer_class = OrderSerializer
    permission_classes = [IsAdminUser]
    filterset_fields = ['status', 'user']
    search_fields = ['id', 'email', 'first_name', 'last_name']
    ordering_fields = ['created_at', 'total_amount']
    ordering = ['-created_at']

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Get order statistics"""
        total_orders = Order.objects.count()
        pending_orders = Order.objects.filter(status='pending').count()
        processing_orders = Order.objects.filter(status='processing').count()
        completed_orders = Order.objects.filter(status='delivered').count()

        # Revenue calculation
        total_revenue = Order.objects.filter(
            status='delivered'
        ).aggregate(Sum('total'))['total__sum'] or 0

        # Last 30 days
        last_30_days = timezone.now() - timedelta(days=30)
        recent_orders = Order.objects.filter(created_at__gte=last_30_days).count()
        recent_revenue = Order.objects.filter(
            created_at__gte=last_30_days,
            status='delivered'
        ).aggregate(Sum('total'))['total__sum'] or 0

        return Response({
            'total_orders': total_orders,
            'pending_orders': pending_orders,
            'processing_orders': processing_orders,
            'completed_orders': completed_orders,
            'total_revenue': float(total_revenue),
            'recent_orders': recent_orders,
            'recent_revenue': float(recent_revenue),
        })

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """Update order status"""
        order = self.get_object()
        new_status = request.data.get('status')

        if new_status not in dict(Order.STATUS_CHOICES):
            return Response(
                {'error': 'Invalid status'},
                status=status.HTTP_400_BAD_REQUEST
            )

        order.status = new_status
        order.save()
        serializer = self.get_serializer(order)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def dashboard_data(self, request):
        """Get dashboard overview data"""
        today = timezone.now().date()

        # Today's stats
        today_orders = Order.objects.filter(created_at__date=today).count()
        today_revenue = Order.objects.filter(
            created_at__date=today,
            status='delivered'
        ).aggregate(Sum('total'))['total__sum'] or 0

        # Recent orders for display
        recent_orders = Order.objects.all().order_by('-created_at')[:10]
        recent_orders_data = OrderSerializer(recent_orders, many=True).data

        return Response({
            'today_orders': today_orders,
            'today_revenue': float(today_revenue),
            'recent_orders': recent_orders_data,
        })

