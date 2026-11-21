
var PRODUCTS = [
  {
    id: 'b1',
    name: 'Bota Durango Rancho',
    cat: 'Botas',
    brand: 'Durango',
    price: 1950,
    desc: 'Piel lisa color miel, punta redonda, suela de trabajo.',
    image: 'img/botas1.jpg'
  },
  {
    id: 'b2',
    name: 'Bota Río Grande Campo',
    cat: 'Botas',
    brand: 'Río Grande',
    price: 1750,
    desc: 'Piel gruesa reforzada, ideal para jornadas largas en el campo.',
    image: 'img/botas2.jpg'
  },
  {
    id: 'b3',
    name: 'Bota Ariat Rodeo',
    cat: 'Botas',
    brand: 'Ariat',
    price: 2450,
    desc: 'Plantilla acojinada y suela antiderrapante para todo el día.',
    image: 'img/botas3.jpg'
  },
  {
    id: 'p1',
    name: 'Jean Ariat M4 Bootcut',
    cat: 'Pantalones',
    brand: 'Ariat',
    price: 1350,
    desc: 'Corte bootcut de tiro bajo, mezclilla flexible para montar.',
    image: 'img/pantalon1.jpeg'
  },
  {
    id: 'p2',
    name: "Jean Levi's 501 Original",
    cat: 'Pantalones',
    brand: "Levi's",
    price: 1100,
    desc: 'El corte recto clásico, mezclilla rígida de siempre.',
    image: 'img/pantalon2.jpeg'
  },
  {
    id: 'p3',
    name: 'Jean Wrangler Cowboy Cut',
    cat: 'Pantalones',
    brand: 'Wrangler',
    price: 950,
    desc: 'Corte vaquero tradicional, pensado para usarse con bota.',
    image: 'img/pantalon3.jpeg'
  },
  {
    id: 'p4',
    name: 'Jean Rock & Roll Denim',
    cat: 'Pantalones',
    brand: 'Rock & Roll',
    price: 1250,
    desc: 'Corte moderno con bordado en las bolsas traseras.',
    image: 'img/pantalon4.jpeg'
  },
  {
    id: 'a1',
    name: 'Lentes Lost Calf',
    cat: 'Accesorios',
    brand: 'Lost Calf',
    price: 450,
    desc: 'Lentes de estilo vaquero para complementar tu estilo.',
    image: 'img/lentes1.jpeg'
  },
  {
    id: 'a2',
    name: 'Texana Stetson 100X',
    cat: 'Accesorios',
    brand: 'Stetson',
    price: 1500,
    desc: 'Texana Stetson 100X de estilo vaquero.',
    image: 'img/Texana1.jpeg'
  },
  {
    id: 'a3',
    name: 'Cinto Ariat TRIVALX',
    cat: 'Accesorios',
    brand: 'Ariat',
    price: 500,
    desc: 'Cinto Ariat TRIVALX de estilo vaquero.',
    image: 'img/Cinto1.jpeg'
  },
  {
    id: 'a4',
    name: 'Sombrero Tombstone 100X',
    cat: 'Accesorios',
    brand: 'Tombstone',
    price: 1200,
    desc: 'Sombrero Tombstone 100X de estilo vaquero.',
    image: 'img/Sombrero1.jpeg'
  },
  {
    id: 'a5',
    name: 'Linin Starch',
    cat: 'Accesorios',
    brand: 'Linin Starch',
    price: 350,
    desc: 'Producto para almidonar prendas.',
    image: 'img/LininStarch.jpeg'
  }
];

// Da formato de precio en pesos mexicanos, ej: 1950 -> "$1,950"
function fmt(numero) {
  return '$' + numero.toLocaleString('es-MX');
}

// --- 2. Pintar los productos en la página ---
var grid = document.getElementById('prodGrid');

function mostrarProductos(categoria) {
  grid.innerHTML = '';

  var productosFiltrados;

  if (categoria === 'Todos') {
    productosFiltrados = PRODUCTS;
  } else {
    productosFiltrados = PRODUCTS.filter(function (producto) {
      return producto.cat === categoria;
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

// Mostrar todos los productos al cargar la página
mostrarProductos('Todos');
document.querySelectorAll('.cat-link').forEach(function (link) {
  link.addEventListener('click', function (e) {
    e.preventDefault();

    var categoria = link.getAttribute('data-category');

    mostrarProductos(categoria);

    document.getElementById('productos').scrollIntoView({
      behavior: 'smooth'
    });
  });
});

document.getElementById('productosNav').addEventListener('click', function (e) {

  e.preventDefault();

  mostrarProductos('Todos');

  document.getElementById('productos').scrollIntoView({
    behavior: 'smooth'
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

  ids.forEach(function (id) { cantidadTotal += carrito[id]; });
  contador.textContent = cantidadTotal;

  if (ids.length === 0) {
    contenedor.innerHTML = '<div class="cart-empty">Aún no agregas productos.</div>';
    totalEl.textContent = fmt(0);
    return;
  }

  var html = '';
  ids.forEach(function (id) {
    var producto = PRODUCTS.find(function (p) { return p.id === id; });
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

// Clic en "Agregar" dentro de cualquier tarjeta de producto (delegación de eventos)
grid.addEventListener('click', function (e) {
  var boton = e.target.closest('.add-btn');
  if (!boton) return;

  var id = boton.getAttribute('data-id');
  carrito[id] = (carrito[id] || 0) + 1;
  guardarCarrito(carrito);
  renderCarrito();

  // Pequeño mensaje de confirmación en el botón
  boton.textContent = 'Agregado ✓';
  boton.classList.add('added');
  setTimeout(function () {
    boton.textContent = 'Agregar';
    boton.classList.remove('added');
  }, 1100);
});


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
  drawer.classList.add('open');
  overlay.classList.add('show');
}
function cerrarCarrito() {
  drawer.classList.remove('open');
  overlay.classList.remove('show');
}

document.getElementById('cartBtn').addEventListener('click', abrirCarrito);
document.getElementById('cartClose').addEventListener('click', cerrarCarrito);
overlay.addEventListener('click', function () {
  cerrarCarrito();
  cerrarMenu();
});

document.getElementById('checkoutBtn').addEventListener('click', function () {
  if (Object.keys(carrito).length === 0) return;
  carrito = {};
  guardarCarrito(carrito);
  renderCarrito();
  cerrarCarrito();
  alert('¡Gracias por tu compra de ejemplo! (Esta es una demo sin pago real.)');
});

// --- 5. Menú de navegación en celular ---
var navLinks = document.getElementById('navLinks');
var menuToggle = document.getElementById('menuToggle');

function cerrarMenu() {
  navLinks.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  overlay.classList.remove('show');
}

menuToggle.addEventListener('click', function () {
  var abierto = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', abierto ? 'true' : 'false');
  overlay.classList.toggle('show', abierto);
});

navLinks.querySelectorAll('a').forEach(function (link) {
  link.addEventListener('click', cerrarMenu);
});

var subForm = document.getElementById('subForm');
subForm.addEventListener('submit', function (e) {
  e.preventDefault(); // evita que la página se recargue
  var email = document.getElementById('subEmail').value;
  document.getElementById('subMsg').textContent = '¡Gracias! Te avisaremos a ' + email + ' de las novedades.';
  subForm.reset();
});

renderCarrito();
