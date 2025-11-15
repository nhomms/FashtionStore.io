from django.core.management.base import BaseCommand

from products.models import Product, ProductImage


class Command(BaseCommand):
    help = 'Attach an existing media file to a product as a ProductImage'

    def add_arguments(self, parser):
        parser.add_argument('--product', type=int, required=True, help='Product id')
        parser.add_argument('--file', type=str, required=True, help='Media file path under media/, e.g. products/filename.jpg')
        parser.add_argument('--primary', action='store_true', help='Mark as primary')

    def handle(self, *args, **options):
        pid = options['product']
        fname = options['file']
        primary = options['primary']

        try:
            p = Product.objects.get(id=pid)
        except Product.DoesNotExist:
            self.stdout.write(self.style.ERROR(f'Product {pid} does not exist'))
            return

        img = ProductImage.objects.create(product=p, image=fname, is_primary=primary)
        self.stdout.write(self.style.SUCCESS(f'Created ProductImage id={img.id} name={img.image.name} is_primary={img.is_primary} for product {p.id}'))
