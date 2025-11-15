from django.core.management.base import BaseCommand
from products.models import Category, Collection, Product, Size, Color, ProductImage
from django.core.files.base import ContentFile
import requests


class Command(BaseCommand):
    help = 'Populate database with sample data'

    def download_image(self, url):
        """Download image from URL and return ContentFile"""
        try:
            response = requests.get(url, timeout=10)
            if response.status_code == 200:
                return ContentFile(response.content)
        except Exception as e:
            self.stdout.write(self.style.WARNING(f'Failed to download image: {e}'))
        return None

    def handle(self, *args, **kwargs):
        self.stdout.write('Creating sample data...')

        # Clear existing data
        ProductImage.objects.all().delete()
        Product.objects.all().delete()
        Category.objects.all().delete()
        Collection.objects.all().delete()

        # Create categories
        tshirts = Category.objects.create(
            name='T-Shirts',
            slug='t-shirts',
            description='Comfortable t-shirts for everyday wear'
        )
        jeans = Category.objects.create(
            name='Jeans',
            slug='jeans',
            description='Quality denim jeans'
        )
        jackets = Category.objects.create(
            name='Jackets',
            slug='jackets',
            description='Stylish jackets for all seasons'
        )
        shirts = Category.objects.create(
            name='Shirts',
            slug='shirts',
            description='Formal and casual shirts'
        )

        self.stdout.write(self.style.SUCCESS('✓ Created 4 categories'))

        # Create collections
        summer = Collection.objects.create(
            name='Summer 2024',
            slug='summer-2024',
            is_featured=True,
            description='Hot summer collection'
        )
        new_arrivals = Collection.objects.create(
            name='New Arrivals',
            slug='new-arrivals',
            is_featured=True,
            description='Latest fashion trends'
        )

        self.stdout.write(self.style.SUCCESS('✓ Created 2 collections'))

        # Create products with images
        products_data = [
            {
                'name': 'Classic White T-Shirt',
                'slug': 'classic-white-t-shirt',
                'description': 'Comfortable cotton t-shirt perfect for everyday wear. Made from 100% organic cotton.',
                'price': 29.99,
                'category': tshirts,
                'collection': new_arrivals,
                'is_featured': True,
                'is_new': True,
                'stock': 100,
                'image_url': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500'
            },
            {
                'name': 'Black Crew Neck Tee',
                'slug': 'black-crew-neck-tee',
                'description': 'Essential black t-shirt with crew neck. Perfect basic for any wardrobe.',
                'price': 24.99,
                'category': tshirts,
                'collection': new_arrivals,
                'is_featured': False,
                'is_new': True,
                'stock': 80,
                'image_url': 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500'
            },
            {
                'name': 'Slim Fit Jeans',
                'slug': 'slim-fit-jeans',
                'description': 'Modern slim fit jeans in classic blue denim. Comfortable stretch fabric.',
                'price': 79.99,
                'category': jeans,
                'collection': summer,
                'is_featured': True,
                'is_new': False,
                'stock': 50,
                'image_url': 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500'
            },
            {
                'name': 'Straight Leg Denim',
                'slug': 'straight-leg-denim',
                'description': 'Classic straight leg fit in dark wash denim.',
                'price': 89.99,
                'category': jeans,
                'collection': summer,
                'is_featured': False,
                'is_new': False,
                'stock': 40,
                'image_url': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500'
            },
            {
                'name': 'Leather Jacket',
                'slug': 'leather-jacket',
                'description': 'Premium leather jacket with modern design. Genuine leather construction.',
                'price': 199.99,
                'category': jackets,
                'collection': None,
                'is_featured': True,
                'is_new': True,
                'stock': 20,
                'image_url': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500'
            },
            {
                'name': 'Denim Jacket',
                'slug': 'denim-jacket',
                'description': 'Classic denim jacket with vintage wash. Perfect layering piece.',
                'price': 89.99,
                'category': jackets,
                'collection': summer,
                'is_featured': False,
                'is_new': False,
                'stock': 35,
                'image_url': 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500'
            },
            {
                'name': 'Oxford Dress Shirt',
                'slug': 'oxford-dress-shirt',
                'description': 'Classic oxford shirt perfect for work or casual wear.',
                'price': 49.99,
                'category': shirts,
                'collection': None,
                'is_featured': False,
                'is_new': True,
                'stock': 60,
                'image_url': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500'
            },
            {
                'name': 'Linen Summer Shirt',
                'slug': 'linen-summer-shirt',
                'description': 'Lightweight linen shirt perfect for summer. Breathable fabric.',
                'price': 59.99,
                'category': shirts,
                'collection': summer,
                'is_featured': True,
                'is_new': True,
                'stock': 45,
                'image_url': 'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=500'
            },
        ]

        for product_data in products_data:
            image_url = product_data.pop('image_url')
            product = Product.objects.create(**product_data)

            # Download and add product image
            self.stdout.write(f'Downloading image for {product.name}...')
            image_content = self.download_image(image_url)
            if image_content:
                ProductImage.objects.create(
                    product=product,
                    image=ContentFile(image_content.read(), name=f'{product.slug}.jpg'),
                    is_primary=True,
                    order=0
                )
                self.stdout.write(self.style.SUCCESS(f'  ✓ Image added for {product.name}'))

            # Add sizes
            sizes = ['XS', 'S', 'M', 'L', 'XL', '2XL']
            stocks = [15, 25, 30, 25, 15, 10]
            for size, stock in zip(sizes, stocks):
                Size.objects.create(product=product, size=size, stock=stock)

            # Add colors
            Color.objects.create(product=product, name='Black', hex_code='#000000')
            Color.objects.create(product=product, name='White', hex_code='#FFFFFF')
            Color.objects.create(product=product, name='Navy', hex_code='#001F3F')

        self.stdout.write(self.style.SUCCESS(f'✓ Created {len(products_data)} products with images, sizes and colors'))
        self.stdout.write(self.style.SUCCESS('✅ Sample data created successfully!'))