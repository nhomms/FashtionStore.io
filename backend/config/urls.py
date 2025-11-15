from django.urls import path, include
from django.http import JsonResponse
from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static

def debug_urls(request):
    """Temporary view to see all URLs"""
    from django.urls import get_resolver
    url_list = []

    def extract_urls(urlpatterns, base=''):
        for pattern in urlpatterns:
            if hasattr(pattern, 'url_patterns'):
                # This is an include
                extract_urls(pattern.url_patterns, base + str(pattern.pattern))
            else:
                url_list.append({
                    'pattern': base + str(pattern.pattern),
                    'name': getattr(pattern, 'name', 'No name')
                })

    extract_urls(get_resolver().url_patterns)
    return JsonResponse({'urls': url_list})

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('config.api_urls')),
    path('products/', include('products.urls')),
    path('debug/urls/', debug_urls),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)