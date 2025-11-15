from django.core.management.base import BaseCommand

from products.models import Product


class Command(BaseCommand):
    help = 'Set the first ProductImage as primary for products that have no primary image.'

    def handle(self, *args, **options):
        count = 0
        for product in Product.objects.all():
            images = product.images.all()
            if images and not images.filter(is_primary=True).exists():
                first = images.first()
                first.is_primary = True
                first.save(update_fields=['is_primary'])
                count += 1
                self.stdout.write(self.style.SUCCESS(f'Set primary image for product id={product.id}'))

        self.stdout.write(self.style.SUCCESS(f'Done. Updated {count} products.'))
