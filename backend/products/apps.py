from django.apps import AppConfig


class ProductsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'products'

    def ready(self):
        # Import signals to ensure they are registered
        try:
            import products.signals  # noqa: F401
        except Exception:
            # Avoid raising on import issues during some management commands
            pass