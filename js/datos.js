/* ==========================================
   COMUNICACIÓN CON LA API Y FUNCIONES DE APOYO
   Lo usan todas las páginas de los paneles.
========================================== */

const API = "../../api/";
const RUTA_IMG = "../../assets/img/propiedades/";
const RUTA_DOCS = "../../assets/documentos/";


/* ==========================================
   1. PETICIONES
========================================== */

// GET: api("propiedades", { accion: "listar" })
async function api(archivo, parametros = {}) {
    const url = API + archivo + ".php?" + new URLSearchParams(parametros);
    return procesar(await fetch(url));
}

// POST: enviar("citas", { accion: "estado", id: "CIT001" })
// También acepta un FormData (formularios con archivos)
async function enviar(archivo, datos) {
    let cuerpo = datos;
    if (!(datos instanceof FormData)) {
        cuerpo = new FormData();
        Object.entries(datos).forEach(([clave, valor]) => cuerpo.append(clave, valor ?? ""));
    }
    return procesar(await fetch(API + archivo + ".php", { method: "POST", body: cuerpo }));
}

async function procesar(respuesta) {
    const datos = await respuesta.json();

    // Sin sesión: regresar al login
    if (respuesta.status === 401) {
        window.location.href = "../../index.html";
        throw new Error(datos.error);
    }
    if (datos.error) {
        alert(datos.error);
        throw new Error(datos.error);
    }
    return datos;
}


/* ==========================================
   2. SESIÓN
   Cada página indica su perfil con <body data-rol="...">.
   Si el usuario no tiene ese perfil, vuelve al login.
========================================== */

const SESION = api("login", { accion: "sesion" }).then(usuario => {
    const rolPagina = document.body.dataset.rol;

    if (rolPagina && usuario.rol !== rolPagina) {
        alert("No tienes permiso para acceder a esta sección.");
        window.location.href = "../../index.html";
    }

    // Mostrar el nombre del usuario en la barra superior
    document.querySelectorAll(".usuario span").forEach(s => s.textContent = usuario.nombre);
    return usuario;
});

// "Cerrar sesión" en cualquier página
document.addEventListener("click", async evento => {
    const enlace = evento.target.closest(".usuario a");
    if (!enlace) return;
    evento.preventDefault();
    await fetch(API + "logout.php");
    window.location.href = "../../index.html";
});


/* ==========================================
   3. FORMATO
========================================== */

// Evita que el texto de la base se interprete como HTML
function esc(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
}

function dinero(valor) {
    if (valor === null || valor === undefined || valor === "") return "No disponible";
    return "$" + Number(valor).toLocaleString("es-MX") + " MXN";
}

function precioPropiedad(p) {
    return p.operacion === "Renta" ? dinero(p.precio) + " / mes" : dinero(p.precio);
}

// "2026-12-03" → "03/12/2026"
function fecha(texto) {
    if (!texto) return "-";
    const [a, m, d] = texto.split("-");
    return `${d}/${m}/${a}`;
}

// "16:30" → "04:30 PM"
function hora12(texto) {
    if (!texto) return "-";
    const [h, m] = texto.split(":");
    const numero = Number(h);
    return `${String(numero % 12 || 12).padStart(2, "0")}:${m} ${numero >= 12 ? "PM" : "AM"}`;
}

function foto(ruta) {
    return ruta ? RUTA_IMG + ruta : "../../assets/img/sin-imagen.svg";
}

// Clase CSS de color según el estado
function claseEstado(estado) {
    const verdes = ["Disponible", "Completada", "Concluida", "Recibido", "Activo", "Convertido", "Vendida", "Rentada"];
    const rojos  = ["Cancelada", "Rechazada", "Inactivo", "No interesado"];
    const azules = ["Pendiente de revisión", "En proceso"];
    if (verdes.includes(estado)) return "confirmada";
    if (rojos.includes(estado))  return "cancelado";
    if (azules.includes(estado)) return "revision";
    return "pendiente";
}

function etiqueta(estado) {
    return `<span class="estado ${claseEstado(estado)}">${esc(estado)}</span>`;
}

// Coloca texto en un elemento si existe
function colocar(id, valor) {
    const elemento = document.getElementById(id);
    if (elemento) elemento.textContent = valor ?? "No especificado";
}
