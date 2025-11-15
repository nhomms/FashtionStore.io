from django.contrib import admin
from .models import Category, Collection, Product, ProductImage, Size, Color

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1

class SizeInline(admin.TabularInline):
    model = Size
    extra = 1

class ColorInline(admin.TabularInline):
    model = Color
    extra = 1

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'created_at']
    prepopulated_fields = {'slug': ('name',)}

@admin.register(Collection)
class CollectionAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'is_featured', 'created_at']
    prepopulated_fields = {'slug': ('name',)}
    list_filter = ['is_featured']

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'price', 'stock', 'is_featured', 'is_new', 'created_at']
    list_filter = ['category', 'is_featured', 'is_new', 'created_at']
    search_fields = ['name', 'description']
    prepopulated_fields = {'slug': ('name',)}
    inlines = [ProductImageInline, SizeInline, ColorInline]