from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Prefetch, Q
from .models import Product, Category, Collection, ProductImage, Size, Color
from .serializers import (
    ProductListSerializer,
    ProductDetailSerializer,
    ProductSerializer,
    CategorySerializer,
    CollectionSerializer,
    SizeSerializer,
    ColorSerializer,
    ProductImageSerializer
)


class ProductViewSet(viewsets.ModelViewSet):
    permission_classes = [AllowAny]
    queryset = Product.objects.all().prefetch_related(
        Prefetch('images', queryset=ProductImage.objects.all()),
        'sizes',
        'colors'
    )
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'collection', 'is_featured', 'is_new', 'sizes', 'colors']
    search_fields = ['name', 'description', 'category__name', 'collection__name']
    ordering_fields = ['name', 'price', 'created_at', 'stock', 'is_featured']
    ordering = ['-created_at']

    # lookup_field = 'slug'

    def get_serializer_class(self):
        # Use list serializer for collection-style actions so fields like is_in_stock are present
        if self.action in ['list', 'search', 'featured', 'new', 'in_stock']:
            return ProductListSerializer
        elif self.action == 'retrieve':
            return ProductDetailSerializer
        return ProductSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    @action(detail=False, methods=['get'])
    def featured(self, request):
        """Get featured products"""
        featured_products = self.get_queryset().filter(is_featured=True)
        page = self.paginate_queryset(featured_products)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(featured_products, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def new(self, request):
        """Get new products"""
        new_products = self.get_queryset().filter(is_new=True)
        page = self.paginate_queryset(new_products)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(new_products, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def in_stock(self, request):
        """Get products that are in stock"""
        in_stock_products = self.get_queryset().filter(stock__gt=0)
        page = self.paginate_queryset(in_stock_products)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(in_stock_products, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def search(self, request):
        """Enhanced search with multiple filters"""
        queryset = self.get_queryset()

        # Get query parameters
        search_term = request.query_params.get('q', None)
        category_value = request.query_params.get('category', None)
        min_price = request.query_params.get('min_price', None)
        max_price = request.query_params.get('max_price', None)
        size = request.query_params.get('size', None)
        color = request.query_params.get('color', None)
        in_stock_only = request.query_params.get('in_stock', None)

        # Apply filters
        if search_term:
            queryset = queryset.filter(
                Q(name__icontains=search_term) |
                Q(description__icontains=search_term) |
                Q(category__name__icontains=search_term)
            )

        if category_value:
            # Accept either slug or human-readable name (case-insensitive)
            queryset = queryset.filter(
                Q(category__slug=category_value) |
                Q(category__name__iexact=category_value)
            )

        if min_price:
            queryset = queryset.filter(price__gte=float(min_price))

        if max_price:
            queryset = queryset.filter(price__lte=float(max_price))

        if size:
            # Filter by related Size.size choice (XS, S, M, L, XL, 2XL)
            queryset = queryset.filter(sizes__size=size)

        if color:
            queryset = queryset.filter(colors__name=color)

        if in_stock_only and in_stock_only.lower() == 'true':
            queryset = queryset.filter(stock__gt=0)

        # Remove duplicates and order
        queryset = queryset.distinct().order_by('-created_at')

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class AdminProductViewSet(viewsets.ModelViewSet):
    """Admin-only product operations"""
    queryset = Product.objects.all().prefetch_related(
        Prefetch('images', queryset=ProductImage.objects.all()),
        'sizes',
        'colors'
    )
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'collection', 'is_featured', 'is_new', 'sizes', 'colors']
    search_fields = ['name', 'description', 'category__name', 'collection__name']
    ordering_fields = ['name', 'price', 'created_at', 'stock', 'is_featured']
    ordering = ['-created_at']

    def get_serializer_class(self):
        """Use list serializer for collection-style actions so category_name/image fields are present."""
        if self.action in ['list']:
            return ProductListSerializer
        return ProductSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def perform_image_save(self, product, files):
        """Create ProductImage records for uploaded files."""
        # files can be a dict-like from request.FILES; handle lists and single files
        created = []
        # gather all file objects
        file_objs = []
        for key in files:
            val = files.getlist(key) if hasattr(files, 'getlist') else [files[key]]
            for f in val:
                file_objs.append(f)

        # create ProductImage for each file
        for f in file_objs:
            pi = ProductImage.objects.create(product=product, image=f)
            created.append(pi)

        # If product has no primary image, mark the first created as primary
        if created and not product.images.filter(is_primary=True).exists():
            first = created[0]
            first.is_primary = True
            first.save(update_fields=['is_primary'])

        return created

    def create(self, request, *args, **kwargs):
        # Allow product creation with multipart FormData; create Product then attach files
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()

        # Handle any uploaded files (e.g., images field(s))
        if request.FILES:
            self.perform_image_save(product, request.FILES)

        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()

        # Attach any uploaded files to the product
        if request.FILES:
            self.perform_image_save(product, request.FILES)

        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Admin dashboard statistics"""
        from django.db.models import Count, Sum, Avg
        from django.db.models.functions import TruncDay

        stats = {
            'total_products': Product.objects.count(),
            'total_categories': Category.objects.count(),
            'total_collections': Collection.objects.count(),
            'low_stock_products': Product.objects.filter(stock__lt=10).count(),
            'out_of_stock_products': Product.objects.filter(stock=0).count(),
            'featured_products': Product.objects.filter(is_featured=True).count(),
            'new_products': Product.objects.filter(is_new=True).count(),
            'total_stock_value': Product.objects.aggregate(
                total_value=Sum('price')
            )['total_value'] or 0,
            'average_price': Product.objects.aggregate(
                avg_price=Avg('price')
            )['avg_price'] or 0,
        }

        return Response(stats)

class CategoryViewSet(viewsets.ModelViewSet):
    permission_classes = [AllowAny]
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    filter_backends = [filters.SearchFilter, DjangoFilterBackend]
    search_fields = ['name', 'description']

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    @action(detail=True, methods=['get'])
    def products(self, request, pk=None):
        """Get all products in a category"""
        category = self.get_object()
        products = Product.objects.filter(category=category).prefetch_related(
            Prefetch('images', queryset=ProductImage.objects.all()),
            'sizes',
            'colors'
        )

        page = self.paginate_queryset(products)
        if page is not None:
            serializer = ProductListSerializer(page, many=True, context={'request': request})
            return self.get_paginated_response(serializer.data)

        serializer = ProductListSerializer(products, many=True, context={'request': request})
        return Response(serializer.data)


class CollectionViewSet(viewsets.ModelViewSet):
    permission_classes = [AllowAny]
    queryset = Collection.objects.all()
    serializer_class = CollectionSerializer
    filter_backends = [filters.SearchFilter, DjangoFilterBackend]
    search_fields = ['name', 'description']

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    @action(detail=True, methods=['get'])
    def products(self, request, pk=None):
        """Get all products in a collection"""
        collection = self.get_object()
        products = Product.objects.filter(collection=collection).prefetch_related(
            Prefetch('images', queryset=ProductImage.objects.all()),
            'sizes',
            'colors'
        )

        page = self.paginate_queryset(products)
        if page is not None:
            serializer = ProductListSerializer(page, many=True, context={'request': request})
            return self.get_paginated_response(serializer.data)

        serializer = ProductListSerializer(products, many=True, context={'request': request})
        return Response(serializer.data)


class SizeViewSet(viewsets.ModelViewSet):
    permission_classes = [AllowAny]
    queryset = Size.objects.all()
    serializer_class = SizeSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']


class ColorViewSet(viewsets.ModelViewSet):
    permission_classes = [AllowAny]
    queryset = Color.objects.all()
    serializer_class = ColorSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']


class ProductImageViewSet(viewsets.ModelViewSet):
    permission_classes = [AllowAny]
    queryset = ProductImage.objects.all()
    serializer_class = ProductImageSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def perform_update(self, serializer):
        instance = serializer.save()
        # If this image is marked as primary, clear primary flag on all other images of the product
        if instance.is_primary:
            ProductImage.objects.filter(product=instance.product).exclude(pk=instance.pk).update(is_primary=False)