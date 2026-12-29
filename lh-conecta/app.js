// ===== DATOS =====
// Nombres de las "cajas" donde el navegador guarda la información (la memoria del navegador)
// La tabla de usuarios simula una base de datos: cada cuenta es un registro
const claveTabla = "lhconecta_tabla_usuarios";
const claveSesion = "lhconecta_sesion";
const claveForo = "lhconecta_foro";
const clavePerfiles = "lhconecta_perfiles";

function generarCaptcha() {
  const num1 = Math.floor(Math.random() * 10) + 1;
  const num2 = Math.floor(Math.random() * 10) + 1;
  document.getElementById("num1").textContent = num1;
  document.getElementById("num2").textContent = num2;
  return num1 + num2;
}

let respuestaCorrecta = generarCaptcha();

// Publicaciones de ejemplo: para cambiarlas, editá esta lista (copiá un bloque { ... } y cambiá los valores)
const publicaciones = [
  { titulo: "Ruta 3 Patagonia", categoria: "Noticias", texto: "La Ruta Nacional 3 en Las Heras.", textoCompleto: "Arteria vial principal que conecta con El Calafate. Paisajes de Patagonia austral.", imagen: "🛣️", archivos: [] },
  { titulo: "Feria de artesanos el sábado", categoria: "Eventos", texto: "Dato de prueba: habrá puestos de tejidos y comida regional." },
  { titulo: "Cómo renovar la licencia de conducir", categoria: "Trámites", texto: "Dato de prueba: se hace en la municipalidad con el DNI." },
  { titulo: "Cambio de horario del colectivo 2", categoria: "Transporte", texto: "Dato de prueba: sale 10 minutos antes los días de semana." },
  { titulo: "Corte de agua programado", categoria: "Alertas", texto: "Dato de prueba: aviso para los vecinos de la zona centro." },
  { titulo: "Horarios de la guardia del hospital", categoria: "Servicios", texto: "Dato de prueba: la guardia atiende las 24 horas." },
];


// ===== FUNCIONES =====

// Convierte un texto en una "huella" (hash) SHA-256: la contraseña original nunca se guarda
async function hashear(texto) {
  const bytes = new TextEncoder().encode(texto);
  const huella = await crypto.subtle.digest("SHA-256", bytes);
  // Pasamos los bytes a letras y números para poder guardarlos como texto
  return Array.from(new Uint8Array(huella))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// ----- BASE DE DATOS SIMULADA (tabla "usuarios") -----

// Lee la tabla completa (si está vacía, devuelve una lista vacía)
function leerTablaUsuarios() {
  return JSON.parse(localStorage.getItem(claveTabla)) || [];
}

// Guarda la tabla completa en la memoria del navegador
function guardarTablaUsuarios(tabla) {
  localStorage.setItem(claveTabla, JSON.stringify(tabla));
}

// Busca un registro por su nombre de usuario (devuelve undefined si no existe)
function buscarUsuario(usuario) {
  return leerTablaUsuarios().find((registro) => registro.usuario === usuario);
}

// Agrega un registro nuevo a la tabla
function agregarUsuario(usuario, huella) {
  const tabla = leerTablaUsuarios();
  tabla.push({ usuario: usuario, huella: huella, creado: new Date().toISOString() });
  guardarTablaUsuarios(tabla);
}

// ----- FIN DE LA BASE DE DATOS SIMULADA -----

// Muestra un mensaje debajo del formulario (esError = true lo pone en rojo)
function mostrarMensaje(texto, esError) {
  const mensaje = document.getElementById("mensaje");
  mensaje.textContent = texto;
  mensaje.className = esError ? "mensaje error" : "mensaje exito";
}

// Revisa que el usuario y la contraseña tengan un largo razonable
function datosValidos(usuario, contrasena) {
  if (usuario === "" || contrasena === "") {
    mostrarMensaje("Completa usuario y contrasena.", true);
    return false;
  }
  if (contrasena.length < 4) {
    mostrarMensaje("La contrasena tiene al menos 4 caracteres.", true);
    return false;
  }
  
  const respuestaCaptcha = parseInt(document.getElementById("respuesta-captcha").value);
  if (isNaN(respuestaCaptcha) || respuestaCaptcha !== respuestaCorrecta) {
    mostrarMensaje("El CAPTCHA es incorrecto. Intenta de nuevo.", true);
    respuestaCorrecta = generarCaptcha();
    document.getElementById("respuesta-captcha").value = "";
    return false;
  }
  return true;
}

// Crea una cuenta nueva si el usuario no existe todavía
async function crearCuenta(usuario, contrasena) {
  if (buscarUsuario(usuario)) {
    mostrarMensaje("Ese usuario ya existe. Probá entrar con tu contraseña.", true);
    return;
  }
  const huella = await hashear(contrasena);
  agregarUsuario(usuario, huella);
  iniciarSesion(usuario);
}

// Entra solo si la huella de la contraseña coincide con la guardada
async function entrar(usuario, contrasena) {
  const registro = buscarUsuario(usuario);
  const huella = await hashear(contrasena);
  if (registro && registro.huella === huella) {
    iniciarSesion(usuario);
  } else {
    mostrarMensaje("Usuario o contraseña incorrectos.", true);
  }
}

// Recuerda quién está adentro y muestra la bienvenida
function iniciarSesion(usuario) {
  localStorage.setItem(claveSesion, usuario);
  mostrarBienvenida(usuario);
}

// Borra la sesión y vuelve al formulario
function cerrarSesion() {
  localStorage.removeItem(claveSesion);
  document.getElementById("seccion-bienvenida").hidden = true;
  document.getElementById("seccion-acceso").hidden = false;
  document.getElementById("formulario-acceso").reset();
  mostrarMensaje("", false);
}

// Oculta el formulario y muestra el saludo al usuario
function mostrarBienvenida(usuario) {
  document.getElementById("nombre-usuario").textContent = usuario;
  document.getElementById("seccion-acceso").hidden = true;
  document.getElementById("seccion-bienvenida").hidden = false;
  mostrarPublicaciones(publicaciones, "Novedades");
}

// Muestra una lista de publicaciones debajo del título indicado
function mostrarPublicaciones(lista, titulo) {
  document.getElementById("titulo-resultados").textContent = titulo;
  const contenedor = document.getElementById("resultados");
  contenedor.innerHTML = "";

  if (lista.length === 0) {
    contenedor.innerHTML = "<p>No encontramos nada con eso. Probá con otra palabra.</p>";
    return;
  }

  for (let i = 0; i < lista.length; i++) {
    const publicacion = lista[i];
    const tarjeta = document.createElement("button");
    tarjeta.className = "tarjeta publicacion boton-publicacion";
    tarjeta.type = "button";
    tarjeta.innerHTML = `
      <span class="etiqueta">${publicacion.categoria}</span>
      <h3>${publicacion.titulo}</h3>
      <p>${publicacion.texto}</p>
    `;
    tarjeta.addEventListener("click", () => {
      const indiceReal = publicaciones.indexOf(publicacion);
      abrirDetalle(indiceReal);
    });
    contenedor.appendChild(tarjeta);
  }
}

// Busca palabras en el título, el texto y la categoría (sin importar mayúsculas)
function buscarPublicaciones(texto) {
  const buscado = texto.trim().toLowerCase();
  return publicaciones.filter((publicacion) =>
    (publicacion.titulo + " " + publicacion.texto + " " + publicacion.categoria)
      .toLowerCase()
      .includes(buscado)
  );
}

// Devuelve solo las publicaciones de una categoría (Noticias, Eventos, etc.)
function publicacionesDeCategoria(categoria) {
  return publicaciones.filter((publicacion) => publicacion.categoria === categoria);
}


// ----- FORO (simulado, guardado en la memoria del navegador) -----

// Lee todos los mensajes del foro (si no hay ninguno, devuelve una lista vacía)
function leerForo() {
  return JSON.parse(localStorage.getItem(claveForo)) || [];
}

// Agrega un mensaje nuevo al principio de la lista, con su tipo, autor, likes, comentarios y archivo
function publicarMensaje(autor, texto, tipo, archivo) {
  const mensajes = leerForo();
  mensajes.unshift({
    autor: autor,
    texto: texto,
    tipo: tipo,
    archivo: archivo || null,
    fecha: new Date().toISOString(),
    likes: 0,
    comentarios: [],
    usuariosQueLikearon: []
  });
  localStorage.setItem(claveForo, JSON.stringify(mensajes));
}

// Pone o quita un like al mensaje
function toggleLike(indice) {
  const mensajes = leerForo();
  const usuario = localStorage.getItem(claveSesion);
  const mensaje = mensajes[indice];

  if (mensaje.usuariosQueLikearon.includes(usuario)) {
    mensaje.usuariosQueLikearon = mensaje.usuariosQueLikearon.filter((u) => u !== usuario);
    mensaje.likes--;
  } else {
    mensaje.usuariosQueLikearon.push(usuario);
    mensaje.likes++;
  }

  localStorage.setItem(claveForo, JSON.stringify(mensajes));
  mostrarForo();
}

// Mapa de emojis para los tipos de contenido
const emojisDelTipo = {
  "Texto": "📝",
  "Imagen": "📸",
  "Video": "🎥",
  "Audio": "🎵",
  "Documento": "📄"
};

// Lee un archivo y lo convierte a base64 (texto que cabe en la memoria)
function leerArchivo(archivo) {
  return new Promise((resolver) => {
    const lector = new FileReader();
    lector.onload = () => resolver(lector.result);
    lector.readAsDataURL(archivo);
  });
}

// Muestra los mensajes en la pantalla
function mostrarForo() {
  const contenedor = document.getElementById("lista-foro");
  contenedor.innerHTML = "";
  const mensajes = leerForo();
  const usuario = localStorage.getItem(claveSesion);

  if (mensajes.length === 0) {
    contenedor.innerHTML = "<p>Todavía no hay mensajes. ¡Sé el primero!</p>";
    return;
  }

  for (let i = 0; i < mensajes.length; i++) {
    const mensaje = mensajes[i];
    const tarjeta = document.createElement("div");
    tarjeta.className = "tarjeta mensaje-foro";

    // Encabezado: tipo, autor y fecha
    const encabezado = document.createElement("div");
    encabezado.className = "encabezado-mensaje";
    const emoji = emojisDelTipo[mensaje.tipo] || "📝";
    const tipo = document.createElement("span");
    tipo.className = "tipo-contenido";
    tipo.textContent = `${emoji} ${mensaje.tipo}`;
    const autor = document.createElement("strong");
    autor.textContent = mensaje.autor;
    const fecha = document.createElement("span");
    fecha.className = "fecha";
    fecha.textContent = new Date(mensaje.fecha).toLocaleString("es-AR");
    encabezado.append(tipo, " · ", autor, " · ", fecha);

    // Contenido
    const texto = document.createElement("p");
    texto.textContent = mensaje.texto;

    // Archivo (si lo hay)
    let archivoElemento = null;
    if (mensaje.archivo) {
      archivoElemento = document.createElement("div");
      archivoElemento.className = "archivo-mensaje";
      if (mensaje.tipo === "Imagen") {
        const img = document.createElement("img");
        img.src = mensaje.archivo;
        img.alt = "Imagen compartida";
        archivoElemento.appendChild(img);
      } else if (mensaje.tipo === "Video") {
        const video = document.createElement("video");
        video.src = mensaje.archivo;
        video.controls = true;
        archivoElemento.appendChild(video);
      } else if (mensaje.tipo === "Audio") {
        const audio = document.createElement("audio");
        audio.src = mensaje.archivo;
        audio.controls = true;
        archivoElemento.appendChild(audio);
      } else {
        const link = document.createElement("a");
        link.href = mensaje.archivo;
        link.download = "archivo";
        link.textContent = "Descargar archivo";
        link.className = "boton-descargar";
        archivoElemento.appendChild(link);
      }
    }

    // Botones de interacción
    const interacciones = document.createElement("div");
    interacciones.className = "interacciones-mensaje";

    // Like
    const yaLikeó = mensaje.usuariosQueLikearon.includes(usuario);
    const botonLike = document.createElement("button");
    botonLike.className = yaLikeó ? "boton-interaccion activo" : "boton-interaccion";
    botonLike.textContent = `❤️ ${mensaje.likes}`;
    botonLike.addEventListener("click", () => toggleLike(i));

    // Comentario (simulado, por ahora sin función)
    const botonComentario = document.createElement("button");
    botonComentario.className = "boton-interaccion";
    botonComentario.textContent = `💬 ${(mensaje.comentarios && mensaje.comentarios.length) || 0}`;

    // Compartir (simulado, por ahora sin función)
    const botonCompartir = document.createElement("button");
    botonCompartir.className = "boton-interaccion";
    botonCompartir.textContent = "🔄";

    interacciones.append(botonLike, botonComentario, botonCompartir);

    // Armar la tarjeta: encabezado, texto, archivo (si hay), interacciones
    tarjeta.append(encabezado, texto);
    if (archivoElemento) tarjeta.appendChild(archivoElemento);
    tarjeta.appendChild(interacciones);
    contenedor.appendChild(tarjeta);
  }
}

// Muestra el foro y oculta el inicio
function abrirForo() {
  document.getElementById("seccion-bienvenida").hidden = true;
  document.getElementById("seccion-foro").hidden = false;
  mostrarForo();
}

// Oculta el foro y vuelve al inicio
function volverInicio() {
  document.getElementById("seccion-foro").hidden = true;
  document.getElementById("seccion-bienvenida").hidden = false;
}

function abrirDetalle(indice) {
  const pub = publicaciones[indice];
  document.getElementById("seccion-bienvenida").hidden = true;
  document.getElementById("seccion-detalle").hidden = false;
  document.getElementById("titulo-detalle").textContent = pub.titulo;
  document.getElementById("categoria-detalle").textContent = pub.categoria;
  document.getElementById("texto-detalle").textContent = pub.textoCompleto || pub.texto;

  const contenedorArchivos = document.getElementById("archivos-detalle");
  contenedorArchivos.innerHTML = "";

  if (pub.imagen) {
    const imagenDiv = document.createElement("div");
    imagenDiv.className = "imagen-detalle";
    imagenDiv.textContent = pub.imagen;
    contenedorArchivos.appendChild(imagenDiv);
  }

  if (pub.archivos && pub.archivos.length > 0) {
    const titulo = document.createElement("h3");
    titulo.textContent = "Archivos adjuntos";
    contenedorArchivos.appendChild(titulo);
    for (const archivo of pub.archivos) {
      const link = document.createElement("a");
      link.href = "#";
      link.className = "archivo-adjunto";
      link.textContent = `${archivo.emoji} ${archivo.nombre}`;
      contenedorArchivos.appendChild(link);
    }
  }
}

function volverDesdeDetalle() {
  document.getElementById("seccion-detalle").hidden = true;
  document.getElementById("seccion-bienvenida").hidden = false;
}

function leerPerfiles() {
  return JSON.parse(localStorage.getItem(clavePerfiles)) || {};
}

function guardarPerfiles(perfiles) {
  localStorage.setItem(clavePerfiles, JSON.stringify(perfiles));
}

function leerPerfil(usuario) {
  const perfiles = leerPerfiles();
  return perfiles[usuario] || { avatar: "👨", nombre: usuario, bio: "" };
}

function guardarPerfil(usuario, nombre, bio, avatar) {
  const perfiles = leerPerfiles();
  perfiles[usuario] = { nombre, bio, avatar };
  guardarPerfiles(perfiles);
}

function mostrarPerfil(usuario) {
  const perfil = leerPerfil(usuario);
  document.getElementById("avatar-perfil").textContent = perfil.avatar;
  document.getElementById("nombre-perfil").textContent = perfil.nombre || usuario;
  document.getElementById("bio-perfil").textContent = perfil.bio || "Sin bio aun";
  document.getElementById("campo-nombre-perfil").value = perfil.nombre || usuario;
  document.getElementById("campo-bio-perfil").value = perfil.bio || "";
  document.getElementById("campo-avatar-perfil").value = perfil.avatar;
}

function abrirPerfil() {
  const usuario = localStorage.getItem(claveSesion);
  document.getElementById("seccion-bienvenida").hidden = true;
  document.getElementById("seccion-perfil").hidden = false;
  mostrarPerfil(usuario);
}

function volverDesdePerfil() {
  document.getElementById("seccion-perfil").hidden = true;
  document.getElementById("seccion-bienvenida").hidden = false;
}

function editarPerfil() {
  document.getElementById("vista-perfil").hidden = true;
  document.getElementById("formulario-perfil").hidden = false;
}

function cancelarEdicionPerfil() {
  document.getElementById("vista-perfil").hidden = false;
  document.getElementById("formulario-perfil").hidden = true;
}


// ===== EVENTOS =====

// Al tocar "Entrar" (o apretar Enter)
document.getElementById("formulario-acceso").addEventListener("submit", async (evento) => {
  evento.preventDefault(); // evita que la página se recargue
  const usuario = document.getElementById("campo-usuario").value.trim();
  const contrasena = document.getElementById("campo-contrasena").value;
  if (datosValidos(usuario, contrasena)) {
    await entrar(usuario, contrasena);
  }
});

// Al tocar "Crear cuenta"
document.getElementById("boton-crear").addEventListener("click", async () => {
  const usuario = document.getElementById("campo-usuario").value.trim();
  const contrasena = document.getElementById("campo-contrasena").value;
  if (datosValidos(usuario, contrasena)) {
    await crearCuenta(usuario, contrasena);
  }
});

// Al tocar "Cerrar sesión"
document.getElementById("boton-salir").addEventListener("click", cerrarSesion);

// Al escribir en la barra de búsqueda y tocar "Buscar"
document.getElementById("formulario-buscar").addEventListener("submit", (evento) => {
  evento.preventDefault(); // evita que la página se recargue
  const texto = document.getElementById("campo-buscar").value;
  mostrarPublicaciones(buscarPublicaciones(texto), `Resultados para "${texto}"`);
});

// Al tocar un botón de sección (Noticias, Eventos, etc.)
document.querySelectorAll(".boton-seccion").forEach((boton) => {
  boton.addEventListener("click", () => {
    const categoria = boton.dataset.categoria;
    mostrarPublicaciones(publicacionesDeCategoria(categoria), categoria);
  });
});


// Al tocar "Ir al foro de la comunidad"
document.getElementById("boton-foro").addEventListener("click", abrirForo);

// Al tocar "Volver al inicio" dentro del foro
document.getElementById("boton-volver").addEventListener("click", volverInicio);

// Al tocar "Volver" desde el detalle de noticia
document.getElementById("boton-volver-detalle").addEventListener("click", volverDesdeDetalle);
document.getElementById("boton-perfil").addEventListener("click", abrirPerfil);
document.getElementById("boton-volver-perfil").addEventListener("click", volverDesdePerfil);
document.getElementById("boton-editar-perfil").addEventListener("click", editarPerfil);
document.getElementById("boton-cancelar-perfil").addEventListener("click", cancelarEdicionPerfil);

document.querySelectorAll(".emoji-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("campo-avatar-perfil").value = btn.textContent;
  });
});

document.getElementById("formulario-perfil").addEventListener("submit", (e) => {
  e.preventDefault();
  const u = localStorage.getItem(claveSesion);
  const n = document.getElementById("campo-nombre-perfil").value.trim();
  const b = document.getElementById("campo-bio-perfil").value.trim();
  const a = document.getElementById("campo-avatar-perfil").value;
  guardarPerfil(u, n, b, a);
  cancelarEdicionPerfil();
  mostrarPerfil(u);
});

// Al escribir un mensaje y tocar Publicar
document.getElementById("formulario-foro").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const campo = document.getElementById("campo-mensaje");
  const campArchivo = document.getElementById("campo-archivo");
  const estado = document.getElementById("estado-foro");
  const texto = campo.value.trim();

  if (texto === "") {
    estado.textContent = "Escribí algo antes de publicar.";
    estado.className = "mensaje error";
    return;
  }

  let archivoBase64 = null;
  if (campArchivo.files.length > 0) {
    const archivo = campArchivo.files[0];
    if (archivo.size > 5 * 1024 * 1024) {
      estado.textContent = "El archivo es muy grande (máximo 5 MB).";
      estado.className = "mensaje error";
      return;
    }
    archivoBase64 = await leerArchivo(archivo);
  }

  const autor = localStorage.getItem(claveSesion);
  const tipo = document.getElementById("campo-tipo").value;
  publicarMensaje(autor, texto, tipo, archivoBase64);
  campo.value = "";
  campArchivo.value = "";
  estado.textContent = "¡Mensaje publicado!";
  estado.className = "mensaje exito";
  mostrarForo();
});


// ===== ARRANQUE =====
// Si la persona ya había entrado antes, la dejamos adentro directamente
const sesionGuardada = localStorage.getItem(claveSesion);
if (sesionGuardada) {
  mostrarBienvenida(sesionGuardada);
}
