from rest_framework import serializers
from django.utils.text import slugify
from .models import Product, Category, Collection, ProductImage, Size, Color


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'


class CollectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Collection
        fields = '__all__'


class ProductImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'image_url', 'is_primary']  # Remove 'alt_text'

    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None

class SizeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Size
        fields = '__all__'


class ColorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Color
        fields = '__all__'


class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    collection_name = serializers.CharField(source='collection.name', read_only=True)
    image_url = serializers.SerializerMethodField()
    is_in_stock = serializers.SerializerMethodField()  # Add this
    primary_image = serializers.SerializerMethodField()  # Add this for frontend compatibility
    hover_image = serializers.SerializerMethodField()  # Second image for hover effect

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'price', 'category', 'category_name',
            'collection', 'collection_name', 'image_url', 'hover_image', 'is_featured',
            'is_new', 'stock', 'created_at', 'is_in_stock', 'primary_image'  # Add new fields
        ]

    def get_image_url(self, obj):
        # Prefer image marked as primary, but fall back to the first image
        primary_image = obj.images.filter(is_primary=True).first()
        if not primary_image:
            primary_image = obj.images.first()

        if primary_image and primary_image.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(primary_image.image.url)
            return primary_image.image.url
        return None

    def get_primary_image(self, obj):
        # Alias for image_url to match frontend
        return self.get_image_url(obj)

    def get_hover_image(self, obj):
        """Return a secondary image URL for hover state, if available."""
        images = list(obj.images.all())
        if not images:
          return None

        primary = None
        for img in images:
          if img.is_primary:
            primary = img
            break

        # Choose a different image than the primary when possible
        hover_candidate = None
        for img in images:
          if img is not primary:
            hover_candidate = img
            break

        # If there's only one image, no hover image
        if hover_candidate is None:
          return None

        if hover_candidate.image:
          request = self.context.get('request')
          if request:
            return request.build_absolute_uri(hover_candidate.image.url)
          return hover_candidate.image.url
        return None

    def get_is_in_stock(self, obj):
        # In stock if product-level stock or any size-level stock is > 0
        if obj.stock and obj.stock > 0:
            return True
        return obj.sizes.filter(stock__gt=0).exists()


class ProductDetailSerializer(serializers.ModelSerializer):
    """Serializer for detailed product view"""
    category_name = serializers.CharField(source='category.name', read_only=True)
    collection_name = serializers.CharField(source='collection.name', read_only=True)
    images = serializers.SerializerMethodField()
    sizes = SizeSerializer(many=True, read_only=True)
    colors = ColorSerializer(many=True, read_only=True)
    primary_image_url = serializers.SerializerMethodField()
    is_in_stock = serializers.SerializerMethodField()  # Add this

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description', 'price', 'category', 'category_name',
            'collection', 'collection_name', 'images', 'sizes', 'colors', 'primary_image_url',
            'is_featured', 'is_new', 'stock', 'created_at', 'updated_at', 'is_in_stock'
        ]

    def get_images(self, obj):
        request = self.context.get('request')
        images = obj.images.all()
        return ProductImageSerializer(images, many=True, context={'request': request}).data

    def get_primary_image_url(self, obj):
        # Prefer image marked as primary, but fall back to the first image
        primary_image = obj.images.filter(is_primary=True).first()
        if not primary_image:
            primary_image = obj.images.first()

        if primary_image and primary_image.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(primary_image.image.url)
            return primary_image.image.url
        return None

    def get_is_in_stock(self, obj):
        if obj.stock and obj.stock > 0:
            return True
        return obj.sizes.filter(stock__gt=0).exists()


class ProductSerializer(serializers.ModelSerializer):
    """Main serializer for product create/update operations"""
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = '__all__'

    def get_image_url(self, obj):
        # Prefer image marked as primary, but fall back to the first image
        primary_image = obj.images.filter(is_primary=True).first()
        if not primary_image:
            primary_image = obj.images.first()

        if primary_image and primary_image.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(primary_image.image.url)
            return primary_image.image.url
        return None

    def create(self, validated_data):
        # Auto-generate slug from name if not provided
        if 'slug' not in validated_data or not validated_data['slug']:
            base_slug = slugify(validated_data['name'])
            slug = base_slug
            counter = 1

            # Ensure slug is unique
            while Product.objects.filter(slug=slug).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1

            validated_data['slug'] = slug
        return super().create(validated_data)

    def update(self, instance, validated_data):
        # Auto-update slug if name changes
        if 'name' in validated_data and validated_data['name'] != instance.name:
            base_slug = slugify(validated_data['name'])
            slug = base_slug
            counter = 1

            while Product.objects.filter(slug=slug).exclude(pk=instance.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1

            validated_data['slug'] = slug
        return super().update(instance, validated_data)