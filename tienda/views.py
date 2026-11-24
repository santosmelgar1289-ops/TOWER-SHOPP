
import json
import urllib.request
import urllib.error
from decimal import Decimal

from django.db import transaction
from django.conf import settings
from django.core.mail import send_mail
from django.shortcuts import render, redirect
from django.views.decorators.http import require_POST
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_http_methods
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseForbidden
from django.core.validators import validate_email
from django.core.exceptions import ValidationError

from datetime import timedelta

from django.contrib.auth import login, logout
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.decorators import login_required
from django.utils import timezone

from .forms import RegistroForm

from .models import Categoria, Producto, Cliente, Pedido, DetallePedido, Resena

def registro(request):
    if request.user.is_authenticated:
        return redirect("inicio")

    form = RegistroForm(request.POST or None)

    if request.method == "POST":
        if form.is_valid():
            usuario = form.save()
            login(request, usuario)
            return redirect("inicio")

        return inicio(request, {
            "registro_form": form,
            "abrir_modal": "registro"
        })

    return render(request, "tienda/registro.html", {"form": form})


def iniciar_sesion(request):
    if request.user.is_authenticated:
        return redirect("inicio")

    form = AuthenticationForm(request, data=request.POST or None)

    if request.method == "POST":
        if form.is_valid():
            usuario = form.get_user()
            login(request, usuario)
            return redirect("inicio")

        return inicio(request, {
            "login_form": form,
            "abrir_modal": "login"
        })

    return render(request, "tienda/iniciar_sesion.html", {"form": form})


@require_POST
def cerrar_sesion(request):
    logout(request)
    return redirect("inicio")


def enviar_correo_brevo(asunto, mensaje, destinatario):
    if not settings.BREVO_API_KEY:
        raise ValueError("No está configurada la clave API de Brevo.")

    datos = {
        "sender": {
            "name": settings.BREVO_SENDER_NAME,
            "email": settings.BREVO_SENDER_EMAIL,
        },
        "to": [
            {"email": destinatario}
        ],
        "subject": asunto,
        "textContent": mensaje,
    }

    datos_json = json.dumps(datos).encode("utf-8")

    solicitud = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=datos_json,
        headers={
            "accept": "application/json",
            "api-key": settings.BREVO_API_KEY,
            "content-type": "application/json",
        },
        method="POST",
    )

    with urllib.request.urlopen(solicitud, timeout=20) as respuesta:
        return respuesta.status in (200, 201, 202)

def inicio(request, datos_extra=None):

    login_form = AuthenticationForm(request)
    registro_form = RegistroForm()
    abrir_modal = None

    if request.method == "POST":

        accion = request.POST.get("accion")

        if accion == "registro":
            registro_form = RegistroForm(request.POST)

            if registro_form.is_valid():
                usuario = registro_form.save()
                login(request, usuario)
                return redirect("inicio")

            abrir_modal = "registro"

        elif accion == "login":
            login_form = AuthenticationForm(
                request,
                data=request.POST
            )

            if login_form.is_valid():
                usuario = login_form.get_user()
                login(request, usuario)
                return redirect("inicio")

            abrir_modal = "login"

    resenas = Resena.objects.select_related("producto", "usuario").all()
    productos_resena = Producto.objects.all()
    productos = Producto.objects.select_related('categoria').all()

    productos_json = [
        {
            'id': p.id,
            'nombre': p.nombre,
            'precio': str(p.precio),
            'descripcion': p.descripcion,
            'categoria_nombre': p.categoria.nombre,
        }
        for p in productos
    ]

    contexto = {
        "resenas": resenas,
        "productos_resena": productos_resena,
        "productos_db": productos_json,
        "login_form": login_form,
        "registro_form": registro_form,
        "abrir_modal": abrir_modal,
    }

    if datos_extra:
        contexto.update(datos_extra)

    return render(request, "tienda/index.html", contexto)

def productos(request):
    lista_productos = Producto.objects.select_related('categoria').all()
    lista_categorias = Categoria.objects.all()

    categoria = request.GET.get('categoria')

    if categoria:
        lista_productos = lista_productos.filter(
            categoria__nombre__iexact=categoria
        )

    productos_json = [
        {
            'id': p.id,
            'nombre': p.nombre,
            'precio': str(p.precio),
            'descripcion': p.descripcion,
            'categoria_nombre': p.categoria.nombre,
        }
        for p in lista_productos
    ]

    return render(request, 'tienda/productos.html', {
        'productos_db': productos_json,
        'categorias_db': lista_categorias,
    })

def categorias(request):
    lista_categorias = Categoria.objects.all()
    productos = Producto.objects.all()

    productos_json = [
        {
            'id': producto.id,
            'nombre': producto.nombre,
            'precio': str(producto.precio),
            'existencia': producto.existencia,
        }
        for producto in productos
    ]

    return render(request, 'tienda/categorias.html', {
        'categorias_db': lista_categorias,
        'productos_db': productos_json,
    })
    
def servicios(request):
    productos = Producto.objects.all()

    productos_json = [
        {
            'id': producto.id,
            'nombre': producto.nombre,
            'precio': str(producto.precio),
            'existencia': producto.existencia,
        }
        for producto in productos
    ]

    return render(request, 'tienda/servicios.html', {
        'productos_db': productos_json,
    })

def checkout(request):
    productos = Producto.objects.all()

    productos_json = [
        {
            'id': producto.id,
            'nombre': producto.nombre,
            'precio': str(producto.precio),
            'existencia': producto.existencia,
        }
        for producto in productos
    ]

    return render(request, 'tienda/checkout.html', {
        'productos_db': productos_json,
    })

@require_POST
def finalizar_compra(request):
    datos = request.POST

    nombre = datos.get('nombre', '').strip()
    correo = datos.get('correo', '').strip()
    print("CORREO RECIBIDO DEL FORMULARIO:", repr(correo))
    telefono = datos.get('telefono', '').strip()

    calle = datos.get('calle', '').strip()
    numero_exterior = datos.get('numero_exterior', '').strip()
    numero_interior = datos.get('numero_interior', '').strip()
    colonia = datos.get('colonia', '').strip()
    municipio = datos.get('municipio', '').strip()
    estado_direccion = datos.get('estado_direccion', '').strip()
    codigo_postal = datos.get('codigo_postal', '').strip()
    referencias = datos.get('referencias', '').strip()

    metodo_pago = datos.get('metodo_pago', '')

    campos_obligatorios = [
        nombre, telefono, calle, numero_exterior,
        colonia, municipio, estado_direccion, codigo_postal
    ]

    if not all(campos_obligatorios):
        return render(request, 'tienda/confirmacion_compra.html', {
            'error': 'Completa todos los campos obligatorios de entrega.'
        })

    metodos_validos = dict(Pedido.METODOS_PAGO)

    if metodo_pago not in metodos_validos:
        return render(request, 'tienda/confirmacion_compra.html', {
            'error': 'Selecciona un método de pago válido.'
        })

    try:
        carrito = json.loads(datos.get('carrito', '[]'))
    except (json.JSONDecodeError, TypeError):
        carrito = []

    if not isinstance(carrito, list) or not carrito:
        return render(request, 'tienda/confirmacion_compra.html', {
            'error': 'Tu carrito está vacío o no es válido.'
        })

    cantidades = {}

    for elemento in carrito:
        if not isinstance(elemento, dict):
            return render(request, 'tienda/confirmacion_compra.html', {
                'error': 'Hay un producto inválido en el carrito.'
            })

        try:
            producto_id = int(elemento.get('id'))
            cantidad = int(elemento.get('cantidad'))
        except (TypeError, ValueError):
            return render(request, 'tienda/confirmacion_compra.html', {
                'error': 'Los productos o cantidades no son válidos.'
            })

        if cantidad < 1 or cantidad > 99:
            return render(request, 'tienda/confirmacion_compra.html', {
                'error': 'La cantidad de un producto no es válida.'
            })

        cantidades[producto_id] = cantidades.get(producto_id, 0) + cantidad

    if not cantidades:
        return render(request, 'tienda/confirmacion_compra.html', {
            'error': 'No se encontraron productos para comprar.'
        })

    # El costo de envío es una simulación escolar.
    costo_envio = Decimal('99.00')

    try:
        with transaction.atomic():
            productos_encontrados = Producto.objects.select_for_update().filter(
                id__in=cantidades.keys()
            )
            productos_por_id = {
                producto.id: producto for producto in productos_encontrados
            }

            if len(productos_por_id) != len(cantidades):
                raise ValueError('Uno o más productos ya no están disponibles.')

            subtotal = Decimal('0.00')

            for producto_id, cantidad in cantidades.items():
                producto = productos_por_id[producto_id]

                if producto.existencia < cantidad:
                    raise ValueError(
                        f'Existencias insuficientes para {producto.nombre}.'
                    )

                subtotal += producto.precio * cantidad

            total = subtotal + costo_envio

            cliente, creado = Cliente.objects.get_or_create(
                correo=correo,
                defaults={
                    'nombre': nombre,
                    'telefono': telefono,
                }
            ) if correo else (None, False)

            if cliente is None:
                cliente = Cliente.objects.create(
                    nombre=nombre,
                    correo='',
                    telefono=telefono,
                )
            elif not creado:
                cliente.nombre = nombre
                cliente.telefono = telefono
                cliente.save(update_fields=['nombre', 'telefono'])

            pedido = Pedido.objects.create(
                cliente=cliente,
                calle=calle,
                numero_exterior=numero_exterior,
                numero_interior=numero_interior,
                colonia=colonia,
                municipio=municipio,
                estado_direccion=estado_direccion,
                codigo_postal=codigo_postal,
                referencias=referencias,
                subtotal=subtotal,
                costo_envio=costo_envio,
                total=total,
                metodo_pago=metodo_pago,
                estado='Pendiente',
            )

            for producto_id, cantidad in cantidades.items():
                producto = productos_por_id[producto_id]

                DetallePedido.objects.create(
                    pedido=pedido,
                    producto=producto,
                    cantidad=cantidad,
                    precio_unitario=producto.precio,
                )

                producto.existencia -= cantidad
                producto.save(update_fields=['existencia'])

    except ValueError as error:
        return render(request, 'tienda/confirmacion_compra.html', {
            'error': str(error)
        })

            # ==========================================
    # ENVÍO AUTOMÁTICO DEL TICKET POR GMAIL
    # ==========================================

    correo_enviado = False

    if correo:
        detalles_correo = pedido.detalles.select_related(
            'producto'
        ).all()

        productos_ticket = []

        for detalle in detalles_correo:
            importe = detalle.precio_unitario * detalle.cantidad

            productos_ticket.append(
                f"- {detalle.producto.nombre}\n"
                f"  Cantidad: {detalle.cantidad}\n"
                f"  Precio unitario: ${detalle.precio_unitario:.2f}\n"
                f"  Importe: ${importe:.2f}"
            )

        asunto = f"Ticket de compra TOWER SHOPP - Pedido #{pedido.id}"

        mensaje = f"""
¡Gracias por comprar en TOWER SHOPP!

Hola {nombre},

Tu compra ha sido registrada correctamente.

================================
          TICKET DE COMPRA
================================

Número de pedido: #{pedido.id}
Cliente: {nombre}

PRODUCTOS ADQUIRIDOS:

{chr(10).join(productos_ticket)}

================================

Subtotal: ${pedido.subtotal:.2f}
Costo de envío: ${pedido.costo_envio:.2f}
TOTAL: ${pedido.total:.2f}

================================

DIRECCIÓN DE ENTREGA:

{calle} #{numero_exterior}
Colonia: {colonia}
Municipio: {municipio}
Estado: {estado_direccion}
Código postal: {codigo_postal}

Método de pago: {pedido.get_metodo_pago_display()}

Gracias por tu preferencia.

TOWER SHOPP
Estilo vaquero, calidad y tradición.

Este comprobante corresponde a una simulación
de compra con fines académicos.
"""
        print("REMITENTE:", repr(settings.DEFAULT_FROM_EMAIL))
        print("USUARIO GMAIL:", repr(settings.EMAIL_HOST_USER))

        try:
            enviar_correo_brevo(
                asunto,
                mensaje,
                correo
            )

            correo_enviado = True
        except Exception as error:
            print(f"Error al enviar el ticket mediante Brevo: {error}")

    return render(request, 'tienda/confirmacion_compra.html', {
        'pedido': pedido,
        'detalles': pedido.detalles.select_related('producto').all(),
        'simulacion': True,
        'correo_enviado': correo_enviado,
    })

from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_http_methods


from django import forms
from django.contrib.admin.views.decorators import staff_member_required


class ResenaForm(forms.ModelForm):
    class Meta:
        model = Resena
        fields = ["nombre", "comentario"]
        widgets = {
            "comentario": forms.Textarea(attrs={"rows": 4}),
        }

class NuevaResenaForm(forms.ModelForm):
    class Meta:
        model = Resena
        fields = ["producto", "comentario"]


@login_required(login_url="iniciar_sesion")
@require_POST
def editar_resena(request, resena_id):
    resena = get_object_or_404(Resena, pk=resena_id)

    # Los clientes solo pueden editar sus propias reseñas.
    if not request.user.is_staff:
        if resena.usuario_id != request.user.id:
            return HttpResponseForbidden("No puedes editar esta reseña.")

        # El plazo para editar es de 24 horas.
        if timezone.now() > resena.fecha + timedelta(hours=24):
            return HttpResponseForbidden(
                "Ya terminó el plazo de 24 horas para editar esta reseña."
            )

    form = ResenaForm(request.POST, instance=resena)

    if form.is_valid():
        form.save()
        return redirect("/#testimonios")

    return HttpResponseBadRequest(
        "Revisa los datos: nombre y comentario son obligatorios."
    )


@login_required(login_url="iniciar_sesion")
@require_POST
def eliminar_resena(request, resena_id):
    resena = get_object_or_404(Resena, pk=resena_id)

    # Los clientes solo pueden eliminar sus propias reseñas.
    if not request.user.is_staff:
        if resena.usuario_id != request.user.id:
            return HttpResponseForbidden("No puedes eliminar esta reseña.")

        # El plazo para eliminar es de 24 horas.
        if timezone.now() > resena.fecha + timedelta(hours=24):
            return HttpResponseForbidden(
                "Ya terminó el plazo de 24 horas para eliminar esta reseña."
            )

    resena.delete()
    return redirect("/#testimonios")


@login_required(login_url="iniciar_sesion")
@require_POST

def crear_resena(request):
    form = NuevaResenaForm(request.POST)

    if form.is_valid():
        resena = form.save(commit=False)
        resena.usuario = request.user
        resena.nombre = request.user.username
        resena.save()

        return redirect("/#testimonios")

    return HttpResponseBadRequest(
        "Revisa los datos: selecciona un producto y completa el comentario."
    )

@require_POST
def suscribirse(request):
    correo = request.POST.get('email', '').strip()

    if not correo:
        return JsonResponse({
            'success': False,
            'message': 'Escribe tu correo electrónico.'
        }, status=400)

    try:
        validate_email(correo)
    except ValidationError:
        return JsonResponse({
            'success': False,
            'message': 'Escribe un correo electrónico válido.'
        }, status=400)

    asunto = '¡Gracias por suscribirte a TOWER SHOPP!'

    mensaje = f"""
¡Hola!

Nos da mucho gusto que formes parte de TOWER SHOPP.

Gracias por suscribirte a nuestra tienda. Queremos que seas
de los primeros en conocer nuestras novedades, promociones
y productos.

¡Se acerca el Buen Fin!

Mantente pendiente de nuestras próximas ofertas especiales
en botas, pantalones y accesorios vaqueros.

¡Gracias por confiar en nosotros!

TOWER SHOPP
Estilo vaquero para quienes no le temen al trabajo duro.
"""

    try:
        enviar_correo_brevo(
            asunto,
            mensaje,
            correo
        )

        return JsonResponse({
            'success': True,
            'message': '¡Gracias por suscribirte a TOWER SHOPP! Próximamente te compartiremos nuestras novedades y promociones.'
        })

    except Exception:
        return JsonResponse({
            'success': False,
            'message': 'No pudimos enviar el correo. Inténtalo nuevamente.'
        }, status=500)