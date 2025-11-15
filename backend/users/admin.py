from django.contrib import admin
from .models import Address, PaymentMethod


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'city', 'user', 'is_default', 'created_at')
    list_filter = ('is_default', 'created_at', 'country')
    search_fields = ('user__email', 'full_name', 'city')
    readonly_fields = ('created_at', 'updated_at')


@admin.register(PaymentMethod)
class PaymentMethodAdmin(admin.ModelAdmin):
    list_display = ('card_holder_name', 'card_type', 'last4', 'user', 'is_default', 'created_at')
    list_filter = ('card_type', 'is_default', 'created_at')
    search_fields = ('user__email', 'card_holder_name')
    readonly_fields = ('created_at', 'updated_at')
