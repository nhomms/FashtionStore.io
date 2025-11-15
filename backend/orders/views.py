from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import timedelta
from .models import Order, OrderItem
from .serializers import OrderSerializer
from products.permissions import IsAdminUser


# Your existing views...

# NEW: Admin Order ViewSet
class AdminOrderViewSet(viewsets.ModelViewSet):
    """
    Admin endpoint for order management
    """
    queryset = Order.objects.all().select_related('user').prefetch_related('items')
    serializer_class = OrderSerializer
    permission_classes = [IsAdminUser]
    filterset_fields = ['status', 'payment_status']
    search_fields = ['id', 'user__email', 'user__first_name', 'user__last_name']
    ordering_fields = ['created_at', 'total_amount']
    ordering = ['-created_at']

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Get order statistics for dashboard"""
        # Total orders
        total_orders = Order.objects.count()

        # Orders by status
        pending = Order.objects.filter(status='pending').count()
        processing = Order.objects.filter(status='processing').count()
        shipped = Order.objects.filter(status='shipped').count()
        delivered = Order.objects.filter(status='delivered').count()
        cancelled = Order.objects.filter(status='cancelled').count()

        # Revenue
        total_revenue = Order.objects.filter(
            status='delivered'
        ).aggregate(Sum('total_amount'))['total_amount__sum'] or 0

        # Last 30 days stats
        last_30_days = timezone.now() - timedelta(days=30)
        recent_orders = Order.objects.filter(created_at__gte=last_30_days).count()
        recent_revenue = Order.objects.filter(
            created_at__gte=last_30_days,
            status='delivered'
        ).aggregate(Sum('total_amount'))['total_amount__sum'] or 0

        # Today's stats
        today = timezone.now().date()
        today_orders = Order.objects.filter(created_at__date=today).count()
        today_revenue = Order.objects.filter(
            created_at__date=today,
            status='delivered'
        ).aggregate(Sum('total_amount'))['total_amount__sum'] or 0

        return Response({
            'total_orders': total_orders,
            'pending_orders': pending,
            'processing_orders': processing,
            'shipped_orders': shipped,
            'delivered_orders': delivered,
            'cancelled_orders': cancelled,
            'total_revenue': float(total_revenue),
            'recent_orders': recent_orders,
            'recent_revenue': float(recent_revenue),
            'today_orders': today_orders,
            'today_revenue': float(today_revenue),
        })

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """Update order status"""
        order = self.get_object()
        new_status = request.data.get('status')

        # Validate status
        valid_statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
        if new_status not in valid_statuses:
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
        """Get comprehensive dashboard data"""
        # Recent orders
        recent_orders = Order.objects.all().order_by('-created_at')[:10]
        recent_orders_data = self.get_serializer(recent_orders, many=True).data

        # Revenue by month (last 12 months)
        revenue_by_month = []
        for i in range(12):
            date = timezone.now() - timedelta(days=30 * i)
            month_start = date.replace(day=1)
            if i > 0:
                month_end = (timezone.now() - timedelta(days=30 * (i - 1))).replace(day=1)
            else:
                month_end = timezone.now()

            month_revenue = Order.objects.filter(
                created_at__gte=month_start,
                created_at__lt=month_end,
                status='delivered'
            ).aggregate(Sum('total_amount'))['total_amount__sum'] or 0

            revenue_by_month.append({
                'month': month_start.strftime('%b %Y'),
                'revenue': float(month_revenue)
            })

        return Response({
            'recent_orders': recent_orders_data,
            'revenue_by_month': revenue_by_month[::-1],  # Reverse to show oldest first
        })

    @action(detail=False, methods=['get'])
    def export(self, request):
        """Export orders to CSV"""
        # TODO: Implement CSV export
        return Response({'message': 'Export functionality coming soon'})