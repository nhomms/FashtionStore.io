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
from cart.models import Cart, CartItem
from products.models import Size as ProductSize, Color as ProductColor
from django.db import transaction


class OrderViewSet(viewsets.ModelViewSet):
    """
    API endpoint for customer orders
    """
    permission_classes = [IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).order_by('-created_at')

    def create(self, request):
        """Create order from cart with stock validation and atomic updates"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            cart = Cart.objects.get(user=request.user)
        except Cart.DoesNotExist:
            cart = Cart.objects.create(user=request.user)

        # If backend cart is empty but client sent items payload, seed the cart
        items = list(cart.items.select_related('product', 'size', 'color'))
        if not items:
            payload_items = request.data.get('items') or []
            if isinstance(payload_items, list) and payload_items:
                for it in payload_items:
                    try:
                        product_id = it.get('product_id')
                        qty = int(it.get('quantity') or 1)
                        size_label = it.get('size') or ''
                        color_name = it.get('color') or ''

                        size_obj = None
                        color_obj = None
                        if size_label:
                            size_obj = ProductSize.objects.filter(product_id=product_id, size=size_label).first()
                        if color_name:
                            color_obj = ProductColor.objects.filter(product_id=product_id, name=color_name).first()

                        CartItem.objects.get_or_create(
                            cart=cart,
                            product_id=product_id,
                            size=size_obj,
                            color=color_obj,
                            defaults={'quantity': max(qty, 1)}
                        )
                    except Exception:
                        # Ignore a bad line and continue; validation will occur later
                        continue

                # reload items after seeding
                items = list(cart.items.select_related('product', 'size', 'color'))
        if not items:
            return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

        # Server-side pricing and stock checks
        computed_total = 0
        stock_errors = []

        for it in items:
            product = it.product
            qty = it.quantity
            unit_price = product.price
            computed_total += float(unit_price) * qty

            # Validate stock on size if present, else product stock
            if it.size:
                if it.size.stock < qty:
                    stock_errors.append(f"Insufficient stock for {product.name} size {it.size.size}")
            else:
                if product.stock < qty:
                    stock_errors.append(f"Insufficient stock for {product.name}")

        if stock_errors:
            return Response({'error': ' | '.join(stock_errors)}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            order = serializer.save(
                user=request.user,
                total=computed_total,
                shipping_cost=0
            )

            # Create items and decrement stock
            for it in items:
                OrderItem.objects.create(
                    order=order,
                    product=it.product,
                    size=it.size.size if it.size else '',
                    color=it.color.name if it.color else '',
                    quantity=it.quantity,
                    price=it.product.price,
                )

                # Decrement stock
                if it.size:
                    it.size.stock -= it.quantity
                    it.size.save(update_fields=['stock'])
                else:
                    it.product.stock -= it.quantity
                    it.product.save(update_fields=['stock'])

            # Clear cart
            cart.items.all().delete()

        return Response(self.get_serializer(order).data, status=status.HTTP_201_CREATED)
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

