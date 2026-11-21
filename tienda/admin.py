from django.contrib import admin
from .models import Categoria, Producto, Cliente, Pedido, DetallePedido, Resena

admin.site.register(Categoria)
admin.site.register(Producto)
admin.site.register(Cliente)
admin.site.register(Pedido)
admin.site.register(DetallePedido)

from .models import Resena


@admin.register(Resena)
class ResenaAdmin(admin.ModelAdmin):
    list_display = ("id", "producto", "nombre", "comentario", "fecha")
    search_fields = ("nombre", "comentario", "producto__nombre")
    list_filter = ("producto",)