from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'size', 'color', 'quantity', 'price', 'subtotal']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'email', 'phone', 'first_name', 'last_name', 'address',
                  'city', 'state', 'postal_code', 'country', 'status', 'total',
                  'shipping_cost', 'items', 'created_at', 'updated_at']
        read_only_fields = ['status', 'created_at', 'updated_at', 'total', 'shipping_cost']


class OrderCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ['email', 'phone', 'first_name', 'last_name', 'address',
                  'city', 'state', 'postal_code', 'country']