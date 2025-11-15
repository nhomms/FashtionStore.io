from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver

from .models import ProductImage


@receiver(post_save, sender=ProductImage)
def set_primary_on_create(sender, instance, created, **kwargs):
    """
    When a new ProductImage is created, if there is no primary image for
    that product, mark this one as primary.
    """
    if created:
        product = instance.product
        has_primary = product.images.filter(is_primary=True).exclude(pk=instance.pk).exists()
        if not has_primary and not instance.is_primary:
            # mark this image as primary
            instance.is_primary = True
            instance.save(update_fields=['is_primary'])


@receiver(pre_save, sender=ProductImage)
def ensure_single_primary(sender, instance, **kwargs):
    """
    If an image is being saved with is_primary=True, ensure all other images
    for the same product have is_primary=False.
    """
    if instance.pk:
        # existing instance being updated
        try:
            old = ProductImage.objects.get(pk=instance.pk)
        except ProductImage.DoesNotExist:
            old = None
    else:
        old = None

    # If instance is being set primary (either newly created or updated)
    if instance.is_primary:
        # Unset other primary images for this product
        ProductImage.objects.filter(product=instance.product).exclude(pk=instance.pk).update(is_primary=False)
