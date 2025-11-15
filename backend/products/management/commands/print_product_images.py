from django.core.management.base import BaseCommand

from products.models import Product


class Command(BaseCommand):
    help = 'Print images for given product ids (comma-separated)'

    def add_arguments(self, parser):
        parser.add_argument('--ids', type=str, help='Comma separated product ids, e.g. 1,2,3')

    def handle(self, *args, **options):
        ids_opt = options.get('ids')
        if not ids_opt:
            self.stdout.write(self.style.ERROR('Please provide --ids argument'))
            return

        try:
            ids = [int(x.strip()) for x in ids_opt.split(',') if x.strip()]
        except ValueError:
            self.stdout.write(self.style.ERROR('Invalid ids format'))
            return

        for i in ids:
            try:
                p = Product.objects.get(id=i)
            except Product.DoesNotExist:
                self.stdout.write(self.style.WARNING(f'Product {i} does not exist'))
                continue

            title = getattr(p, 'title', '<no title>')
            self.stdout.write(self.style.MIGRATE_HEADING(f'Product {p.id}: {title}'))
            imgs = p.images.all()
            if not imgs:
                self.stdout.write('  No images')
                continue

            for img in imgs:
                try:
                    url = img.image.url
                except Exception:
                    url = img.image.name
                self.stdout.write(f'  Image id={img.id} name={img.image.name} is_primary={img.is_primary} url={url}')
