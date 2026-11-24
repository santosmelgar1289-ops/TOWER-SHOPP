var PRODUCTS = [
  {
    id: 'b1',
    name: 'Bota Durango Rancho',
    cat: 'Botas',
    brand: 'Durango',
    price: 1950,
    desc: 'Piel lisa color miel, punta redonda, suela de trabajo.',
    image: '/static/tienda/img/botas1.jpg'
  },
  {
    id: 'b2',
    name: 'Bota Rio Grande Campo',
    cat: 'Botas',
    brand: 'Río Grande',
    price: 1750,
    desc: 'Piel gruesa reforzada, ideal para jornadas largas en el campo.',
    image: '/static/tienda/img/botas2.jpg'
  },
  {
    id: 'b3',
    name: 'Bota Ariat Rodeo',
    cat: 'Botas',
    brand: 'Ariat',
    price: 2450,
    desc: 'Plantilla acojinada y suela antiderrapante para todo el día.',
    image: '/static/tienda/img/botas3.jpg'
  },
  {
    id: 'p1',
    name: 'Jean Ariat M4 Bootcut',
    cat: 'Pantalones',
    brand: 'Ariat',
    price: 1350,
    desc: 'Corte bootcut de tiro bajo, mezclilla flexible para montar.',
    image: '/static/tienda/img/pantalon1.jpeg'
  },
  {
    id: 'p2',
    name: "Jean Levi's 501 Original",
    cat: 'Pantalones',
    brand: "Levi's",
    price: 1100,
    desc: 'El corte recto clásico, mezclilla rígida de siempre.',
    image: '/static/tienda/img/pantalon2.jpeg'
  },
  {
    id: 'p3',
    name: 'Jean Wrangler Cowboy Cut',
    cat: 'Pantalones',
    brand: 'Wrangler',
    price: 950,
    desc: 'Corte vaquero tradicional, pensado para usarse con bota.',
    image: '/static/tienda/img/pantalon3.jpeg'
  },
  {
    id: 'p4',
    name: 'Jean Rock & Roll Denim',
    cat: 'Pantalones',
    brand: 'Rock & Roll',
    price: 1250,
    desc: 'Corte moderno con bordado en las bolsas traseras.',
    image: '/static/tienda/img/pantalon4.jpeg'
  },
  {
    id: 'a1',
    name: 'Lentes Lost Calf',
    cat: 'Accesorios',
    brand: 'Lost Calf',
    price: 450,
    desc: 'Lentes de estilo vaquero para complementar tu estilo.',
    image: '/static/tienda/img/lentes1.jpeg'
  },
  {
    id: 'a2',
    name: 'Texana Stetson 100X',
    cat: 'Accesorios',
    brand: 'Stetson',
    price: 1500,
    desc: 'Texana Stetson 100X de estilo vaquero.',
    image: '/static/tienda/img/Texana1.jpeg'
  },
  {
    id: 'a3',
    name: 'Cinto Ariat TRIVALX',
    cat: 'Accesorios',
    brand: 'Ariat',
    price: 500,
    desc: 'Cinto Ariat TRIVALX de estilo vaquero.',
    image: '/static/tienda/img/Cinto1.jpeg'
  },
  {
    id: 'a4',
    name: 'Sombrero Tombstone 100X',
    cat: 'Accesorios',
    brand: 'Tombstone',
    price: 1200,
    desc: 'Sombrero Tombstone 100X de estilo vaquero.',
    image: '/static/tienda/img/Sombrero1.jpeg'
  },
  {
    id: 'a5',
    name: 'Linin Starch',
    cat: 'Accesorios',
    brand: 'Linin Starch',
    price: 350,
    desc: 'Producto para almidonar prendas.',
    image: '/static/tienda/img/LininStarch.jpeg'
  }
];


// Da formato de precio en pesos mexicanos, ej: 1950 -> "$1,950"
function fmt(numero) {
  return '$' + numero.toLocaleString('es-MX');
}


// --- 2. Pintar los productos en la página ---
var grid = document.getElementById('prodGrid');
var productosActuales = [];

function mostrarProductos(categoria) {

    if (grid) {
        grid.innerHTML = '';
    }
    // Leer los productos enviados por Django desde SQLite
    var elementoDB = document.getElementById('productos-db');
    var productosDB = [];

    if (elementoDB) {
        try {
            productosDB = JSON.parse(elementoDB.textContent);
        } catch (error) {
            console.error('No se pudieron leer los productos de SQLite:', error);
        }
    }

// Combinar los datos de SQLite con las imágenes originales
var productosCombinados = productosDB.map(function (productoDB) {
  console.log("PRODUCTO DE LA BASE DE DATOS:", productoDB.nombre);
  console.log("PRODUCTOS DEL CATÁLOGO:", PRODUCTS.map(p => p.name));
    var productoOriginal = PRODUCTS.find(function (producto) {
        return producto.name.trim().toLowerCase() ===
            productoDB.nombre.trim().toLowerCase();
    });

    console.log(
    "IMAGEN ASIGNADA:",
    productoDB.nombre,
    productoOriginal ? productoOriginal.image : "SIN IMAGEN"

    );

   return {
    id: String(productoDB.id),
    name: productoDB.nombre,
    cat: productoDB.categoria_nombre,
    brand: productoOriginal ? productoOriginal.brand : productoDB.categoria_nombre,
    price: Number(productoDB.precio),
    desc: productoDB.descripcion,
    image: productoOriginal ? productoOriginal.image : ''
   };
});
productosActuales = productosCombinados;
if (!grid) return;

    var productosFiltrados;

    if (categoria === 'Todos') {
        productosFiltrados = productosCombinados;
    } else {
        productosFiltrados = productosCombinados.filter(function (producto) {
            return producto.cat.toLowerCase() === categoria.toLowerCase();
        });
    }

    productosFiltrados.forEach(function (producto) {
        var card = document.createElement('div');
        card.className = 'prod-card';

        card.innerHTML =
            '<div class="prod-swatch">' +
                '<span class="prod-tag">' + producto.brand + '</span>' +
                '<img src="' + producto.image + '" alt="' + producto.name + '">' +
            '</div>' +
            '<div class="prod-body">' +
                '<p class="prod-cat">' + producto.cat + '</p>' +
                '<h3>' + producto.name + '</h3>' +
                '<p class="prod-desc">' + producto.desc + '</p>' +
                '<div class="prod-foot">' +
                    '<span class="price">' + fmt(producto.price) + '</span>' +
                    '<button class="add-btn" data-id="' + producto.id + '">Agregar</button>' +
                '</div>' +
            '</div>';

        grid.appendChild(card);
    });
}

// Revisar si se recibió una categoría desde la página de categorías
var params = new URLSearchParams(window.location.search);
var categoriaURL = params.get('categoria');

if (categoriaURL) {
    mostrarProductos(categoriaURL);
} else {
    mostrarProductos('Todos');
}

document.querySelectorAll('.cat-link').forEach(function (link) {
    link.addEventListener('click', function (e) {
        // Permitir que el navegador abra la página de productos
        // No usar preventDefault()
    });
});





var CART_KEY = 'towershopp_cart';

function cargarCarrito() {
  var guardado = localStorage.getItem(CART_KEY);
  return guardado ? JSON.parse(guardado) : {};
}


function guardarCarrito(carrito) {
  localStorage.setItem(CART_KEY, JSON.stringify(carrito));
}

var carrito = cargarCarrito();

function renderCarrito() {
  var contenedor = document.getElementById('cartItems');
  var contador = document.getElementById('cartCount');
  var totalEl = document.getElementById('cartTotal');

  var ids = Object.keys(carrito);
  var cantidadTotal = 0;
  var total = 0;

  ids.forEach(function (id) {
    cantidadTotal += carrito[id];
  });

  contador.textContent = cantidadTotal;

  if (ids.length === 0) {
    contenedor.innerHTML = '<div class="cart-empty">Aún no agregas productos.</div>';
    totalEl.textContent = fmt(0);
    return;
  }

  var html = '';

  ids.forEach(function (id) {
    var producto = productosActuales.find(function (p) {
  return String(p.id) === String(id);
});
   console.log("ID del carrito:", id, "Producto encontrado:", producto);
    if (!producto) return;

    var cantidad = carrito[id];
    total += producto.price * cantidad;

    html +=
      '<div class="cart-item">' +
        '<div>' +
          '<div class="ci-name">' + producto.name + ' × ' + cantidad + '</div>' +
          '<div class="ci-price">' + fmt(producto.price * cantidad) + '</div>' +
        '</div>' +
        '<button class="remove" data-id="' + id + '">Quitar</button>' +
      '</div>';
  });

  contenedor.innerHTML = html;
  totalEl.textContent = fmt(total);
}


// Clic en "Agregar" dentro de cualquier tarjeta de producto
if (grid) {
  grid.addEventListener('click', function (e) {
    var boton = e.target.closest('.add-btn');
    if (!boton) return;

    var id = boton.getAttribute('data-id');

    carrito[id] = (carrito[id] || 0) + 1;

    guardarCarrito(carrito);
    renderCarrito();

    // Mensaje de confirmación
    boton.textContent = 'Agregado ✓';
    boton.classList.add('added');

    setTimeout(function () {
      boton.textContent = 'Agregar';
      boton.classList.remove('added');
    }, 1100);
  });
}


document.getElementById('cartItems').addEventListener('click', function (e) {
  var boton = e.target.closest('.remove');

  if (!boton) return;

  var id = boton.getAttribute('data-id');

  delete carrito[id];

  guardarCarrito(carrito);
  renderCarrito();
});


var drawer = document.getElementById('cartDrawer');
var overlay = document.getElementById('overlay');

function abrirCarrito() {
  carrito = cargarCarrito();
  renderCarrito();
  drawer.classList.add('open');
  overlay.classList.add('show');
}


function cerrarCarrito() {
  renderCarrito();
  drawer.classList.remove('open');
  overlay.classList.remove('show');
}


document.getElementById('cartBtn').addEventListener('click', abrirCarrito);

document.getElementById('cartClose').addEventListener('click', cerrarCarrito);

overlay.addEventListener('click', function () {
  cerrarCarrito();
  cerrarMenu();
});
// ===================================
// FINALIZAR COMPRA Y AVISO DE CARRITO
// ===================================

const checkoutBtn = document.getElementById('checkoutBtn');
const emptyCartModal = document.getElementById('emptyCartModal');
const closeEmptyCart = document.getElementById('closeEmptyCart');
const goToProducts = document.getElementById('goToProducts');

// Finalizar compra
if (checkoutBtn) {

    checkoutBtn.addEventListener('click', function () {

        if (Object.keys(carrito).length === 0) {
            emptyCartModal.showModal();
            return;
        }

        window.location.href = '/checkout/';

    });

}

// Cerrar aviso
if (closeEmptyCart && emptyCartModal) {

    closeEmptyCart.addEventListener('click', function () {
        emptyCartModal.close();
    });

}
// Ir a productos
if (goToProducts && emptyCartModal) {
    goToProducts.addEventListener('click', function () {
        emptyCartModal.close();
        window.location.href = goToProducts.dataset.url;
    });
}
// --- 5. Menú de navegación en celular ---
var navLinks = document.getElementById('navLinks');
var menuToggle = document.getElementById('menuToggle');

function cerrarMenu() {
  if (navLinks) {
    navLinks.classList.remove('open');
  }

  if (menuToggle) {
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  overlay.classList.remove('show');
}

if (menuToggle && navLinks) {

  menuToggle.addEventListener('click', function () {

    var abierto = navLinks.classList.toggle('open');

    menuToggle.setAttribute(
      'aria-expanded',
      abierto ? 'true' : 'false'
    );

    overlay.classList.toggle('show', abierto);

  });

  navLinks.querySelectorAll('a').forEach(function (link) {

    link.addEventListener('click', cerrarMenu);

  });

}
var subForm = document.getElementById('subForm');

if (subForm) {
    subForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        var subMsg = document.getElementById('subMsg');
        var boton = subForm.querySelector('button[type="submit"]');

        boton.disabled = true;
        boton.textContent = 'Enviando...';
        subMsg.textContent = 'Estamos enviando tu correo de bienvenida...';

        try {
            const respuesta = await fetch(subForm.action, {
                method: 'POST',
                body: new FormData(subForm)
            });

            const resultado = await respuesta.json();

            subMsg.textContent = resultado.message;

            if (resultado.success) {
                subForm.reset();
            }

        } catch (error) {
            subMsg.textContent = 'No pudimos completar la suscripción. Inténtalo nuevamente.';
        } finally {
            boton.disabled = false;
            boton.textContent = 'Suscribirme';
        }
    });
}

// ===================================
// SOLICITUD DE SERVICIOS POR WHATSAPP
// ===================================
// ===================================
// SOLICITUD DE SERVICIOS POR WHATSAPP
// ===================================

const servModal = document.getElementById('servModal');
const cerrarServModal = document.getElementById('cerrarServModal');
const formServicio = document.getElementById('formServicio');
const tipoServicio = document.getElementById('tipoServicio');

// Ejecutar solamente si existe el formulario de servicios
if (servModal && cerrarServModal && formServicio && tipoServicio) {

    // Abrir ventana al seleccionar un servicio
    document.querySelectorAll('.solicitar-servicio').forEach(boton => {

        boton.addEventListener('click', function () {

            const servicio = this.dataset.servicio;

            tipoServicio.value = servicio;

            servModal.classList.add('active');

        });

    });

    // Cerrar ventana
    function cerrarVentanaServicio() {
        servModal.classList.remove('active');
    }

    cerrarServModal.addEventListener('click', cerrarVentanaServicio);

    // Cerrar al pulsar fuera del formulario
    servModal.addEventListener('click', function (e) {

        if (e.target === servModal) {
            cerrarVentanaServicio();
        }

    });

    // Cerrar con la tecla Escape
    document.addEventListener('keydown', function (e) {

        if (e.key === 'Escape' && servModal.classList.contains('active')) {
            cerrarVentanaServicio();
        }

    });

    // Enviar solicitud por WhatsApp
    formServicio.addEventListener('submit', function (e) {

        e.preventDefault();

        const nombre = document.getElementById('nombreServicio').value.trim();
        const telefono = document.getElementById('whatsappServicio').value.trim();
        const servicio = tipoServicio.value;
        const detalles = document.getElementById('detalleServicio').value.trim();

        if (!/^\d{10}$/.test(telefono)) {
            alert('Escribe un número de WhatsApp válido de 10 dígitos.');
            return;
        }

        const numeroTienda = '528311102472';

        const mensaje =
            `¡Hola TOWER SHOPP! Quiero solicitar un servicio.\n\n` +
            `Nombre: ${nombre}\n` +
            `Mi WhatsApp: ${telefono}\n` +
            `Servicio: ${servicio}\n` +
            `Detalles: ${detalles || 'Sin detalles adicionales'}\n\n` +
            `Quedo pendiente de su respuesta.`;

        const enlace = `https://wa.me/${numeroTienda}?text=${encodeURIComponent(mensaje)}`;

        window.open(enlace, '_blank');

        cerrarVentanaServicio();

        formServicio.reset();

    });

}


renderCarrito();