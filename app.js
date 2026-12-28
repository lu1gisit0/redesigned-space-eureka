// ===== DATOS =====
// Esta es la lista de productos. Para agregar uno, copiá un bloque { ... } completo
// y cambiale los valores. ¡No te olvides la coma entre bloques!
const productos = [
  { nombre: "Pan casero", precio: 2500, emoji: "🍞", descripcion: "El kilo, recién horneado." },
  { nombre: "Medialunas", precio: 6000, emoji: "🥐", descripcion: "La docena, de manteca." },
  { nombre: "Torta frita", precio: 800, emoji: "🫓", descripcion: "Ideal para los días de viento." },
];

// Número de WhatsApp que recibe los pedidos (549 + característica + número, sin espacios)
const numeroWhatsApp = "5492970000000";


// ===== FUNCIONES =====

// Arma el link de WhatsApp con un mensaje ya escrito para ese producto
function linkDePedido(producto) {
  const mensaje = "¡Hola! Quiero pedir: " + producto.nombre;
  return "https://wa.me/" + numeroWhatsApp + "?text=" + encodeURIComponent(mensaje);
}

// Muestra todos los productos en la página
function mostrarProductos() {
  const lista = document.getElementById("lista-productos");
  lista.innerHTML = ""; // vaciamos la lista antes de llenarla

  for (const producto of productos) {
    const tarjeta = document.createElement("div");
    tarjeta.className = "tarjeta";
    tarjeta.innerHTML = `
      <div class="emoji">${producto.emoji}</div>
      <h3>${producto.nombre}</h3>
      <p>${producto.descripcion}</p>
      <div class="precio">$${producto.precio.toLocaleString("es-AR")}</div>
      <a class="boton-pedir" href="${linkDePedido(producto)}" target="_blank">Pedir por WhatsApp</a>
    `;
    lista.appendChild(tarjeta);
  }
}


// ===== ARRANQUE =====
// Cuando se abre la página, mostramos los productos
mostrarProductos();
