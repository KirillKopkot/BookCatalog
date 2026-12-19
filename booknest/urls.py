"""
URL configuration for booknest project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

# Папка с готовыми страницами сайта (HTML, CSS, JS, картинки)
FRONTEND_DIR = settings.BASE_DIR / 'frontend'

urlpatterns = [
    path('admin/', admin.site.urls),

    # Маршруты API — выше правил для frontend:
    # Django берёт первый подходящий маршрут, а правило ниже подходит к любому адресу.
    path('api/', include('catalog.api_urls')),

    # РЕЖИМ РАЗРАБОТКИ: Django сам отдаёт файлы из frontend/ через django.views.static.serve.
    # На настоящем сервере это делает nginx, а не Django.
    # / открывает index.html
    path('', serve, {'path': 'index.html', 'document_root': FRONTEND_DIR}),
    # /catalog.html, /css/..., /js/..., /img/... отдаются как есть
    re_path(r'^(?P<path>.*)$', serve, {'document_root': FRONTEND_DIR}),
]
