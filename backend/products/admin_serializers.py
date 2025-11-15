from rest_framework import serializers
from .models import Category, Product


class ProductAdminSerializer(serializers.ModelSerializer):
    """Extended serializer for admin operations"""
    category_name = serializers.CharField(source='category.name', read_only=True)
    revenue = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'category', 'category_name', 'name', 'slug',
            'description', 'price', 'stock', 'image',
            'available', 'created_at', 'updated_at', 'revenue'
        ]
        read_only_fields = ['created_at', 'updated_at']

    def get_revenue(self, obj):
        # Calculate total revenue from orders (you'll implement this)
        return 0