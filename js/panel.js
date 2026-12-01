/* ==========================================
   PANEL GENERAL POR PERFIL
   Cada página indica su perfil y su módulo:
   <body data-rol="cliente" data-pagina="catalogo">
   Los datos vienen de la API (ver datos.js).
========================================== */

const ROL = document.body.dataset.rol;
const PAGINA = document.body.dataset.pagina;
const app = document.getElementById("app");


/* ==========================================
   1. PERMISOS POR PERFIL
   Solo controlan qué botones y secciones se muestran.
   La API vuelve a revisar cada permiso en el servidor.
========================================== */

const PERMISOS = {
    administrador: [
        "verPropietario", "verDocumentos", "validarDocumentos", "aprobarPropiedades",
        "gestionarUsuarios", "verOperaciones", "cambiarEstadoOperacion", "verComisiones"
    ],
    gerente: [
        "verPropietario", "verDocumentos", "verOperaciones", "verComisiones",
        "asignarAsesor", "verReportes", "verAsesores"
    ],
    propietario: [
        "verDocumentos", "verVisitasPropias", "verOperacionesPropias"
    ],
    cliente: [
        "solicitarVisita", "cancelarCitaPropia"
    ]
};

function puede(permiso) {
    return (PERMISOS[ROL] || []).includes(permiso);
}


/* ==========================================
   2. MENÚ DE CADA PERFIL
========================================== */

const MENUS = {
    administrador: [
        ["dashboard", "Inicio"], ["usuarios", "Usuarios"], ["propiedades", "Propiedades"],
        ["documentos", "Documentos"], ["operaciones", "Operaciones"]
    ],
    gerente: [
        ["dashboard", "Inicio"], ["propiedades", "Propiedades"], ["asesores", "Asesores"],
        ["operaciones", "Operaciones"], ["reportes", "Reportes"]
    ],
    propietario: [
        ["dashboard", "Inicio"], ["propiedades", "Mis propiedades"],
        ["visitas", "Visitas"], ["operaciones", "Operaciones"]
    ],
    cliente: [
        ["catalogo", "Catálogo"], ["citas", "Mis citas"], ["perfil", "Mi perfil"]
    ]
};

const NOMBRE_ROL = {
    administrador: "Administrativo", gerente: "Gerente", asesor: "Asesor",
    propietario: "Propietario", cliente: "Cliente"
};

function dibujarMenu() {
    const activo = PAGINA === "detalle" ? (ROL === "cliente" ? "catalogo" : "propiedades") : PAGINA;

    const enlaces = MENUS[ROL].map(([pagina, texto]) =>
        `<a href="${pagina}.html"${pagina === activo ? ' class="activo"' : ""}>${texto}</a>`
    ).join("");

    const header = document.createElement("header");
    header.className = "navbar";
    header.innerHTML = `
        <div class="logo"><h2>SAGI</h2><span>CasaFast</span></div>
        <nav class="menu">${enlaces}</nav>
        <div class="usuario">
            <span>${NOMBRE_ROL[ROL]}</span>
            <a href="../../index.html">Cerrar sesión</a>
        </div>`;
    document.body.prepend(header);
}


/* ==========================================
   3. PIEZAS REUTILIZABLES
========================================== */

function encabezado(titulo, texto, boton = "") {
    return `
        <section class="encabezado encabezado-modulo">
            <div><h1>${titulo}</h1><p>${texto}</p></div>
            ${boton}
        </section>`;
}

function tarjetas(lista) {
    return `<section class="estadisticas">${lista.map(([titulo, numero, texto]) => `
        <div class="tarjeta">
            <h3>${titulo}</h3>
            <p class="numero">${numero}</p>
            <span>${texto}</span>
        </div>`).join("")}</section>`;
}

function accesos(lista) {
    return `<section class="seccion"><h2>Accesos rápidos</h2><div class="accesos">
        ${lista.map(([url, titulo, texto]) => `
            <a href="${url}" class="acceso"><h3>${titulo}</h3><p>${texto}</p></a>`).join("")}
    </div></section>`;
}

// Las celdas ya deben venir escapadas con esc() o ser HTML propio
function tabla(titulo, columnas, filas, vacio = "No hay registros.") {
    const cuerpo = filas.length
        ? filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")
        : `<tr><td colspan="${columnas.length}" class="texto-vacio">${vacio}</td></tr>`;

    return `
        <section class="seccion">
            ${titulo ? `<h2>${titulo}</h2>` : ""}
            <div class="tabla-contenedor">
                <table>
                    <thead><tr>${columnas.map(c => `<th>${c}</th>`).join("")}</tr></thead>
                    <tbody>${cuerpo}</tbody>
                </table>
            </div>
        </section>`;
}

function tarjetaPropiedad(p, extra = "") {
    const clase = { "Disponible": "disponible", "Apartada": "apartada", "Rechazada": "cancelado" }[p.estado] || "revision";
    return `
        <article class="tarjeta-propiedad" data-operacion="${esc(p.operacion).toLowerCase()}">
            <div class="imagen-propiedad">
                <img src="${foto(p.imagen)}" alt="${esc(p.nombre)}">
                <span class="estado-propiedad ${clase}">${esc(p.estado)}</span>
            </div>
            <div class="info-propiedad">
                <span class="clave-propiedad">${esc(p.clave)}</span>
                <h3>${esc(p.nombre)}</h3>
                <p class="ubicacion-propiedad">${esc(p.colonia)}, ${esc(p.ciudad)}</p>
                <h2 class="precio-propiedad">${precioPropiedad(p)}</h2>
                <div class="caracteristicas-propiedad">
                    <span>${p.habitaciones} habitaciones</span>
                    <span>${p.banos} baños</span>
                    <span>${esc(p.operacion)}</span>
                </div>
                <a href="det_propiedad.html?id=${encodeURIComponent(p.clave)}" class="btn-detalles">Ver detalles</a>
                ${extra}
            </div>
        </article>`;
}

function filtrosPropiedades() {
    return `
        <div class="contenedor-filtros">
            <div class="filtros-contenido">
                <div class="filtro-busqueda">
                    <label for="buscar">Buscar inmueble</label>
                    <input type="text" id="buscar" placeholder="Buscar por clave, nombre o colonia...">
                </div>
                <div class="filtro-select">
                    <label for="filtroOperacion">Tipo de operación</label>
                    <select id="filtroOperacion">
                        <option value="">Todas</option>
                        <option value="venta">Venta</option>
                        <option value="renta">Renta</option>
                    </select>
                </div>
            </div>
        </div>`;
}

function activarFiltros() {
    const buscar = document.getElementById("buscar");
    const operacion = document.getElementById("filtroOperacion");
    if (!buscar) return;

    function filtrar() {
        const texto = buscar.value.toLowerCase();
        document.querySelectorAll(".tarjeta-propiedad").forEach(t => {
            const coincideTexto = t.textContent.toLowerCase().includes(texto);
            const coincideOp = !operacion.value || t.dataset.operacion === operacion.value;
            t.style.display = coincideTexto && coincideOp ? "" : "none";
        });
    }
    buscar.addEventListener("input", filtrar);
    operacion.addEventListener("change", filtrar);
}

function etapasOperacion(op) {
    return `<div class="etapas">${op.etapas.map(e => `
        <div class="etapa ${claseEstado(e.estado)}">
            <strong>${esc(e.etapa)}</strong><span>${esc(e.estado)}</span>
        </div>`).join("")}</div>`;
}

// Ejecuta una acción en la API y vuelve a dibujar la página
async function accionYRecargar(archivo, datos) {
    await enviar(archivo, datos);
    await PAGINAS[PAGINA]();
}

// Conecta botones con un atributo data-* a una función
function alClic(selector, funcion) {
    document.querySelectorAll(selector).forEach(b => b.addEventListener("click", () => funcion(b)));
}

function sinPermiso() {
    app.innerHTML = encabezado("Acceso restringido", "Tu perfil no tiene permiso para usar este módulo.");
}


/* ==========================================
   4. PÁGINAS
========================================== */

const PAGINAS = {};


/* ---------- INICIO ---------- */

PAGINAS.dashboard = async function () {

    if (ROL === "administrador") {
        const [usuarios, props, docs, ops] = await Promise.all([
            api("usuarios", { accion: "listar" }),
            api("propiedades", { accion: "listar" }),
            api("documentos", { accion: "listar" }),
            api("operaciones", { accion: "listar" })
        ]);
        const pendientes = props.filter(p => p.estado === "Pendiente de revisión");

        app.innerHTML =
            encabezado("Panel administrativo", "Valida información y administra los usuarios del sistema.") +
            tarjetas([
                ["Usuarios", usuarios.length, "Registrados en el sistema"],
                ["Por revisar", pendientes.length, "Propiedades pendientes"],
                ["Documentos", docs.filter(d => d.estado === "Pendiente").length, "Pendientes de validar"],
                ["Operaciones", ops.filter(o => o.estado === "En proceso").length, "En proceso"]
            ]) +
            accesos([
                ["usuarios.html", "Administrar usuarios", "Altas, bajas y perfiles de acceso."],
                ["propiedades.html", "Revisar propiedades", "Aprobar inmuebles antes de publicarlos."],
                ["documentos.html", "Validar documentos", "Revisar la documentación recibida."]
            ]) +
            tabla("Propiedades pendientes de revisión", ["Clave", "Nombre", "Asesor", "Estado", ""],
                pendientes.map(p => [esc(p.clave), esc(p.nombre), esc(p.asesor), etiqueta(p.estado),
                    `<a class="btn-tabla" href="det_propiedad.html?id=${encodeURIComponent(p.clave)}">Revisar</a>`]),
                "No hay propiedades pendientes.");
    }

    if (ROL === "gerente") {
        const [props, asesores, ops] = await Promise.all([
            api("propiedades", { accion: "listar" }),
            api("usuarios", { accion: "asesores" }),
            api("operaciones", { accion: "listar" })
        ]);
        const comisiones = ops.filter(o => o.estado !== "Cancelada").reduce((s, o) => s + o.comision, 0);

        app.innerHTML =
            encabezado("Panel del gerente", "Supervisa el desempeño general de CasaFast.") +
            tarjetas([
                ["Propiedades", props.length, "En cartera"],
                ["Asesores", asesores.filter(a => a.activo == 1).length, "Activos"],
                ["Operaciones concluidas", ops.filter(o => o.estado === "Concluida").length, "Cerradas"],
                ["Comisiones", dinero(comisiones), "Generadas"]
            ]) +
            accesos([
                ["asesores.html", "Desempeño de asesores", "Resultados por asesor."],
                ["reportes.html", "Reportes", "Ventas, rentas y estados de inventario."],
                ["operaciones.html", "Operaciones", "Seguimiento de todas las operaciones."]
            ]) +
            tabla("Operaciones recientes", ["Folio", "Propiedad", "Tipo", "Asesor", "Monto", "Estado"],
                ops.map(o => [o.id, esc(o.propiedad), esc(o.tipo), esc(o.asesor), dinero(o.monto), etiqueta(o.estado)]));
    }

    if (ROL === "propietario") {
        const [usuario, props, citas, ops] = await Promise.all([
            SESION,
            api("propiedades", { accion: "listar" }),
            api("citas", { accion: "listar" }),
            api("operaciones", { accion: "listar" })
        ]);

        app.innerHTML =
            encabezado("Bienvenido, " + esc(usuario.nombre), "Consulta el estado de tus inmuebles.") +
            tarjetas([
                ["Mis propiedades", props.length, "Registradas con CasaFast"],
                ["Visitas", props.reduce((s, p) => s + p.visitas, 0), "Realizadas a tus inmuebles"],
                ["Próximas visitas", citas.filter(c => c.estado === "Programada").length, "Programadas"],
                ["Operaciones", ops.filter(o => o.estado === "En proceso").length, "En proceso"]
            ]) +
            accesos([
                ["propiedades.html", "Mis propiedades", "Consulta la información de tus inmuebles."],
                ["visitas.html", "Visitas", "Revisa las visitas programadas."],
                ["operaciones.html", "Operaciones", "Sigue el avance de tu venta o renta."]
            ]) +
            `<p class="aviso">¿Necesitas cambiar algún dato de tu inmueble? Comunícate con tu asesor asignado.</p>`;
    }
};


/* ---------- PROPIEDADES ---------- */

PAGINAS.propiedades = async function () {

    const lista = await api("propiedades", { accion: "listar" });

    // El gerente ve una tabla y puede reasignar asesores
    if (puede("asignarAsesor")) {
        const asesores = (await api("usuarios", { accion: "asesores" })).filter(a => a.activo == 1);

        app.innerHTML =
            encabezado("Propiedades", "Inventario completo y asignación de asesores.") +
            tabla("", ["Clave", "Nombre", "Operación", "Precio", "Estado", "Asesor asignado", ""],
                lista.map(p => [
                    esc(p.clave), esc(p.nombre), esc(p.operacion), precioPropiedad(p), etiqueta(p.estado),
                    `<select class="select-tabla" data-clave="${esc(p.clave)}">
                        ${asesores.map(a => `<option value="${a.id}" ${a.id == p.idAsesor ? "selected" : ""}>${esc(a.nombre)}</option>`).join("")}
                    </select>`,
                    `<a class="btn-tabla" href="det_propiedad.html?id=${encodeURIComponent(p.clave)}">Ver</a>`
                ]));

        document.querySelectorAll(".select-tabla").forEach(sel => sel.addEventListener("change", async () => {
            await enviar("propiedades", { accion: "asignar", id: sel.dataset.clave, idAsesor: sel.value });
            alert(`Asesor asignado a ${sel.dataset.clave}.`);
        }));
        return;
    }

    const titulo = ROL === "propietario" ? "Mis propiedades" : "Propiedades";
    const texto = ROL === "propietario"
        ? "Inmuebles que CasaFast promociona por ti."
        : "Revisa y aprueba los inmuebles registrados por los asesores.";

    app.innerHTML =
        encabezado(titulo, texto) +
        `<section class="seccion">${filtrosPropiedades()}</section>` +
        `<section class="listado-propiedades">${lista.map(p => {
            let extra = "";
            if (puede("aprobarPropiedades") && p.estado === "Pendiente de revisión") {
                extra = `<div class="acciones-tarjeta">
                    <button class="btn-tabla" data-aprobar="${esc(p.clave)}">Aprobar</button>
                    <button class="btn-peligro" data-rechazar="${esc(p.clave)}">Rechazar</button>
                </div>`;
            }
            return tarjetaPropiedad(p, extra);
        }).join("") || `<p class="aviso">No hay propiedades registradas.</p>`}</section>`;

    activarFiltros();
    alClic("[data-aprobar]", b => accionYRecargar("propiedades", { accion: "estado", id: b.dataset.aprobar, estado: "Disponible" }));
    alClic("[data-rechazar]", b => accionYRecargar("propiedades", { accion: "estado", id: b.dataset.rechazar, estado: "Rechazada" }));
};


/* ---------- CATÁLOGO (CLIENTE) ---------- */

PAGINAS.catalogo = async function () {
    const lista = await api("propiedades", { accion: "listar" });
    app.innerHTML =
        encabezado("Catálogo de inmuebles", "Encuentra tu próxima casa en venta o renta.") +
        `<section class="seccion">${filtrosPropiedades()}</section>` +
        `<section class="listado-propiedades">${lista.map(p => tarjetaPropiedad(p)).join("")
            || `<p class="aviso">Por ahora no hay inmuebles disponibles.</p>`}</section>`;
    activarFiltros();
};


/* ---------- DETALLE DE PROPIEDAD ---------- */

PAGINAS.detalle = async function () {

    const clave = new URLSearchParams(location.search).get("id");
    const volver = ROL === "cliente" ? "catalogo.html" : "propiedades.html";

    // La API solo devuelve la propiedad si el perfil tiene acceso
    let p;
    try {
        p = await api("propiedades", { accion: "detalle", id: clave });
    } catch (e) {
        app.innerHTML = encabezado("Inmueble no disponible", "No existe o no tienes acceso a esta propiedad.") +
            `<a href="${volver}" class="btn-cancelar">Regresar</a>`;
        return;
    }

    const imagenes = p.imagenes.length ? p.imagenes : [null];
    const dato = (t, v) => `<div><span>${t}</span><strong>${esc(v ?? "-")}</strong></div>`;

    let html = `
        <section class="encabezado">
            <a href="${volver}" class="volver">← Volver</a>
            <h1>${esc(p.nombre)}</h1>
            <p>Clave: ${esc(p.clave)} | ${esc(p.colonia)}, ${esc(p.ciudad)}</p>
        </section>

        <section class="detalle-resumen">
            <div class="galeria-detalles">
                <div class="foto-principal"><img id="fotoPrincipal" src="${foto(imagenes[0])}" alt="${esc(p.nombre)}"></div>
                <button type="button" class="flecha-galeria anterior" data-dir="-1">&#10094;</button>
                <button type="button" class="flecha-galeria siguiente" data-dir="1">&#10095;</button>
                <div class="contador-fotos" id="contadorFotos">1 / ${imagenes.length}</div>
            </div>
            <div class="detalle-precio">
                <div class="etiquetas-detalle">
                    <span class="tipo-operacion">${esc(p.operacion)}</span>
                    ${etiqueta(p.estado)}
                </div>
                <h2>${precioPropiedad(p)}</h2>
                <p>Precio del inmueble</p>
                <div class="detalle-caracteristicas">
                    <span>${p.habitaciones} habitaciones</span>
                    <span>${p.banos} baños</span>
                    <span>${p.terreno} m² de terreno</span>
                    <span>${p.construccion} m² de construcción</span>
                </div>
            </div>
        </section>

        <section class="detalle-seccion">
            <h2>Información general</h2>
            <div class="detalle-grid">
                ${dato("Tipo de inmueble", p.tipo)}
                ${dato("Operación", p.operacion)}
                ${dato("Colonia", p.colonia)}
                ${dato("Ciudad", p.ciudad)}
            </div>
        </section>

        <section class="detalle-seccion">
            <h2>Descripción</h2>
            <p>${esc(p.descripcion || "Sin descripción.")}</p>
        </section>`;

    // Datos internos: la API no se los manda al cliente
    if (ROL !== "cliente") {
        html += `
            <section class="detalle-seccion">
                <h2>Datos administrativos</h2>
                <div class="detalle-grid">
                    ${dato("Dirección", p.direccion + (p.cp ? ", C.P. " + p.cp : ""))}
                    ${dato("Asesor asignado", p.asesor)}
                    ${dato("Contrato de exclusividad", p.exclusividad)}
                    ${dato("Valor del avalúo", dinero(p.avaluo))}
                    ${dato("Visitas realizadas", p.visitas)}
                </div>
            </section>`;
    }

    if (puede("verPropietario")) {
        html += `
            <section class="detalle-seccion">
                <h2>Propietario</h2>
                <div class="detalle-grid">
                    ${dato("Nombre", p.propietario)}
                    ${dato("Teléfono", p.telefono)}
                    ${dato("Correo", p.correo)}
                </div>
            </section>`;
    }

    if (puede("verDocumentos")) {
        html += `
            <section class="detalle-seccion">
                <h2>Documentación</h2>
                ${p.documentos.map(d => `
                    <div class="documento-item">
                        <div class="documento-encabezado">
                            <div class="documento-informacion"><strong>${esc(d.nombre)}</strong></div>
                            <span class="estado-documento ${claseEstado(d.estado)}">${esc(d.estado)}</span>
                        </div>
                        <div class="acciones-documento">
                            ${d.archivo
                                ? `<a class="btn-ver-documento" href="${RUTA_DOCS + esc(d.archivo)}" target="_blank">Ver documento</a>`
                                : `<span class="documento-sin-archivo">Sin archivo disponible</span>`}
                            ${puede("validarDocumentos") && d.estado === "Pendiente"
                                ? `<button class="btn-tabla" data-doc="${d.id}">Marcar como recibido</button>` : ""}
                        </div>
                    </div>`).join("") || "<p>No hay documentos registrados.</p>"}
            </section>`;
    }

    if (puede("aprobarPropiedades") && p.estado === "Pendiente de revisión") {
        html += `<div class="acciones-detalle">
            <button class="btn-peligro" id="rechazar">Rechazar</button>
            <button class="btn-guardar" id="aprobar">Aprobar y publicar</button>
        </div>`;
    }

    if (puede("solicitarVisita")) {
        html += `
            <section class="formulario-seccion">
                <h2>Solicitar una visita</h2>
                <p class="descripcion-formulario">Elige la fecha y hora; un asesor confirmará tu cita.</p>
                <form id="formVisita" class="formulario-grid">
                    <div class="campo-formulario">
                        <label for="fechaVisita">Fecha</label>
                        <input type="date" id="fechaVisita" name="fecha" required>
                    </div>
                    <div class="campo-formulario">
                        <label for="horaVisita">Hora</label>
                        <input type="time" id="horaVisita" name="hora" required>
                    </div>
                    <div class="campo-formulario campo-completo">
                        <label for="comentarioVisita">Comentarios (opcional)</label>
                        <textarea id="comentarioVisita" name="comentario" rows="3"></textarea>
                    </div>
                    <div class="acciones-formulario campo-completo">
                        <button type="submit" class="btn-guardar">Solicitar visita</button>
                    </div>
                </form>
            </section>`;
    }

    if (ROL === "propietario") {
        html += `<p class="aviso">Para modificar la información de este inmueble comunícate con ${esc(p.asesor)}, tu asesor asignado.</p>`;
    }

    app.innerHTML = html;

    // Galería
    let actual = 0;
    alClic(".flecha-galeria", b => {
        actual = (actual + Number(b.dataset.dir) + imagenes.length) % imagenes.length;
        document.getElementById("fotoPrincipal").src = foto(imagenes[actual]);
        document.getElementById("contadorFotos").textContent = `${actual + 1} / ${imagenes.length}`;
    });

    alClic("[data-doc]", b => accionYRecargar("documentos", { accion: "recibir", id: b.dataset.doc }));

    const aprobar = document.getElementById("aprobar");
    if (aprobar) {
        aprobar.addEventListener("click", () => accionYRecargar("propiedades", { accion: "estado", id: p.clave, estado: "Disponible" }));
        document.getElementById("rechazar").addEventListener("click", () => accionYRecargar("propiedades", { accion: "estado", id: p.clave, estado: "Rechazada" }));
    }

    const form = document.getElementById("formVisita");
    if (form) {
        form.fecha.min = new Date().toISOString().split("T")[0];
        form.addEventListener("submit", async e => {
            e.preventDefault();
            const datos = new FormData(form);
            datos.append("accion", "solicitar");
            datos.append("propiedad", p.clave);
            await enviar("citas", datos);
            alert("Tu solicitud fue enviada. El asesor la confirmará pronto.");
            location.href = "citas.html";
        });
    }
};


/* ---------- USUARIOS (ADMINISTRADOR) ---------- */

PAGINAS.usuarios = async function () {

    if (!puede("gestionarUsuarios")) return sinPermiso();

    const usuarios = await api("usuarios", { accion: "listar" });

    app.innerHTML =
        encabezado("Usuarios", "Administra las cuentas y perfiles de acceso.") +
        `<section class="formulario-seccion">
            <h2>Registrar usuario</h2>
            <form id="formUsuario" class="formulario-grid">
                <div class="campo-formulario">
                    <label for="nombreUsuario">Nombre completo</label>
                    <input id="nombreUsuario" name="nombre" required>
                </div>
                <div class="campo-formulario">
                    <label for="correoUsuario">Correo electrónico</label>
                    <input type="email" id="correoUsuario" name="correo" required>
                </div>
                <div class="campo-formulario">
                    <label for="rolUsuario">Perfil</label>
                    <select id="rolUsuario" name="rol" required>
                        ${Object.entries(NOMBRE_ROL).map(([valor, texto]) => `<option value="${valor}">${texto}</option>`).join("")}
                    </select>
                </div>
                <div class="campo-formulario">
                    <label for="claveUsuario">Contraseña temporal</label>
                    <input type="password" id="claveUsuario" name="clave" minlength="6" required>
                </div>
                <div class="acciones-formulario campo-completo">
                    <button type="submit" class="btn-guardar">Guardar usuario</button>
                </div>
            </form>
        </section>` +
        tabla("Usuarios registrados", ["ID", "Nombre", "Correo", "Perfil", "Estado", ""],
            usuarios.map(u => [
                u.id, esc(u.nombre), esc(u.correo), NOMBRE_ROL[u.rol], etiqueta(u.activo ? "Activo" : "Inactivo"),
                `<button class="${u.activo ? "btn-peligro" : "btn-tabla"}" data-usuario="${u.id}">
                    ${u.activo ? "Desactivar" : "Activar"}</button>`
            ]));

    alClic("[data-usuario]", b => accionYRecargar("usuarios", { accion: "activar", id: b.dataset.usuario }));

    const form = document.getElementById("formUsuario");
    form.addEventListener("submit", async e => {
        e.preventDefault();
        const datos = new FormData(form);
        datos.append("accion", "registrar");
        await accionYRecargar("usuarios", datos);
    });
};


/* ---------- DOCUMENTOS (ADMINISTRADOR) ---------- */

PAGINAS.documentos = async function () {

    if (!puede("validarDocumentos")) return sinPermiso();

    const docs = await api("documentos", { accion: "listar" });

    app.innerHTML =
        encabezado("Documentos", "Valida la documentación de cada inmueble.") +
        tabla("", ["Propiedad", "Documento", "Propietario", "Estado", ""],
            docs.map(d => [
                esc(d.propiedad), esc(d.nombre), esc(d.propietario), etiqueta(d.estado),
                (d.archivo ? `<a class="btn-tabla" href="${RUTA_DOCS + esc(d.archivo)}" target="_blank">Ver</a> ` : "") +
                (d.estado === "Pendiente" ? `<button class="btn-tabla" data-doc="${d.id}">Marcar recibido</button>` : "")
            ]));

    alClic("[data-doc]", b => accionYRecargar("documentos", { accion: "recibir", id: b.dataset.doc }));
};


/* ---------- OPERACIONES ---------- */

PAGINAS.operaciones = async function () {

    const ops = await api("operaciones", { accion: "listar" });

    // Propietario: solo las de sus inmuebles, sin comisiones (la API ya las filtra)
    if (puede("verOperacionesPropias")) {
        app.innerHTML =
            encabezado("Operaciones", "Avance de la venta o renta de tus inmuebles.") +
            (ops.map(o => `
                <section class="detalle-seccion">
                    <h2>${o.id} · ${esc(o.propiedadNombre)} ${etiqueta(o.estado)}</h2>
                    <div class="detalle-grid">
                        <div><span>Tipo</span><strong>${esc(o.tipo)}</strong></div>
                        <div><span>Monto acordado</span><strong>${dinero(o.monto)}</strong></div>
                        <div><span>Asesor</span><strong>${esc(o.asesor)}</strong></div>
                        <div><span>Inicio</span><strong>${fecha(o.inicio)}</strong></div>
                    </div>
                    <h3 class="subtitulo">Etapas</h3>
                    ${etapasOperacion(o)}
                </section>`).join("")
            || `<p class="aviso">Todavía no hay operaciones para tus inmuebles.</p>`);
        return;
    }

    if (!puede("verOperaciones")) return sinPermiso();

    const ESTADOS = ["En proceso", "Pendiente de documentación", "Concluida", "Cancelada"];
    const columnas = ["Folio", "Propiedad", "Tipo", "Cliente", "Asesor", "Monto", "Comisión", "Estado"];
    if (puede("cambiarEstadoOperacion")) columnas.push("Cambiar estado");

    app.innerHTML =
        encabezado("Operaciones", "Seguimiento de todas las ventas y rentas.") +
        tarjetas([
            ["Total", ops.length, "Operaciones registradas"],
            ["En proceso", ops.filter(o => o.estado === "En proceso").length, "Activas"],
            ["Concluidas", ops.filter(o => o.estado === "Concluida").length, "Cerradas"],
            ["Comisiones", dinero(ops.filter(o => o.estado !== "Cancelada").reduce((s, o) => s + o.comision, 0)), "Total generado"]
        ]) +
        tabla("", columnas, ops.map(o => {
            const fila = [o.id, esc(o.propiedad), esc(o.tipo), esc(o.cliente), esc(o.asesor),
                dinero(o.monto), dinero(o.comision), etiqueta(o.estado)];
            if (puede("cambiarEstadoOperacion")) {
                fila.push(`<select class="select-tabla" data-op="${o.id}">
                    ${ESTADOS.map(e => `<option ${e === o.estado ? "selected" : ""}>${e}</option>`).join("")}
                </select>`);
            }
            return fila;
        }));

    document.querySelectorAll("[data-op]").forEach(s => s.addEventListener("change", () =>
        accionYRecargar("operaciones", { accion: "estado", id: s.dataset.op, estado: s.value })));
};


/* ---------- ASESORES (GERENTE) ---------- */

PAGINAS.asesores = async function () {

    if (!puede("verAsesores")) return sinPermiso();

    const asesores = await api("usuarios", { accion: "asesores" });

    app.innerHTML =
        encabezado("Desempeño de asesores", "Resultados del equipo de ventas.") +
        tabla("", ["Asesor", "Estado", "Propiedades", "Prospectos", "Citas", "Operaciones concluidas", "Comisiones"],
            asesores.map(a => [esc(a.nombre), etiqueta(a.activo == 1 ? "Activo" : "Inactivo"),
                a.propiedades, a.prospectos, a.citas, a.cerradas, dinero(a.comisiones)]));
};


/* ---------- REPORTES (GERENTE) ---------- */

PAGINAS.reportes = async function () {

    if (!puede("verReportes")) return sinPermiso();

    const [ventas, props, citas] = await Promise.all([
        api("reportes", { accion: "ventas" }),
        api("propiedades", { accion: "listar" }),
        api("citas", { accion: "listar" })
    ]);

    const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const max = Math.max(1, ...ventas.map(v => Number(v.monto)));
    const barras = ventas.map(v => `
        <div class="barra">
            <span>${dinero(v.monto)}</span>
            <div class="barra-relleno" style="height:${(v.monto / max) * 180}px"></div>
            <strong>${MESES[Number(v.mes.split("-")[1]) - 1]}</strong>
        </div>`).join("") || "<p>Sin operaciones en los últimos 6 meses.</p>";

    const estados = {};
    props.forEach(p => estados[p.estado] = (estados[p.estado] || 0) + 1);

    app.innerHTML =
        encabezado("Reportes", "Indicadores generales del negocio.",
            `<button class="btn-principal" onclick="window.print()">Imprimir reporte</button>`) +
        tarjetas([
            ["En venta", props.filter(p => p.operacion === "Venta").length, "Inmuebles"],
            ["En renta", props.filter(p => p.operacion === "Renta").length, "Inmuebles"],
            ["Citas", citas.length, "Registradas"],
            ["Visitas", props.reduce((s, p) => s + p.visitas, 0), "Realizadas"]
        ]) +
        `<section class="seccion"><h2>Operaciones por mes</h2><div class="grafica">${barras}</div></section>` +
        tabla("Inventario por estado", ["Estado", "Cantidad"],
            Object.entries(estados).map(([e, n]) => [etiqueta(e), n]));
};


/* ---------- VISITAS (PROPIETARIO) ---------- */

PAGINAS.visitas = async function () {

    if (!puede("verVisitasPropias")) return sinPermiso();

    // La API no incluye los datos del cliente para el propietario
    const citas = await api("citas", { accion: "listar" });

    app.innerHTML =
        encabezado("Visitas a mis inmuebles", "Citas programadas por los asesores con clientes interesados.") +
        tabla("", ["Propiedad", "Fecha", "Hora", "Asesor", "Estado"],
            citas.map(c => [esc(c.propiedadNombre), fecha(c.fecha), hora12(c.hora), esc(c.asesor), etiqueta(c.estado)]),
            "No hay visitas registradas.");
};


/* ---------- MIS CITAS (CLIENTE) ---------- */

PAGINAS.citas = async function () {

    const citas = await api("citas", { accion: "listar" });

    app.innerHTML =
        encabezado("Mis citas", "Visitas que has solicitado.",
            `<a href="catalogo.html" class="btn-principal">+ Agendar visita</a>`) +
        tabla("", ["Propiedad", "Fecha", "Hora", "Asesor", "Estado", ""],
            citas.map(c => [
                esc(c.propiedadNombre), fecha(c.fecha), hora12(c.hora), esc(c.asesor), etiqueta(c.estado),
                ["Programada", "Pendiente"].includes(c.estado) && puede("cancelarCitaPropia")
                    ? `<button class="btn-peligro" data-cita="${c.id}">Cancelar</button>` : ""
            ]),
            "Aún no tienes citas. Explora el catálogo para agendar una.");

    alClic("[data-cita]", b => {
        if (confirm("¿Deseas cancelar esta cita?")) {
            accionYRecargar("citas", { accion: "estado", id: b.dataset.cita, estado: "Cancelada" });
        }
    });
};


/* ---------- MI PERFIL (CLIENTE) ---------- */

PAGINAS.perfil = async function () {

    const [u, ops] = await Promise.all([
        api("usuarios", { accion: "perfil" }),
        api("operaciones", { accion: "listar" })
    ]);

    app.innerHTML =
        encabezado("Mi perfil", "Tus datos y el avance de tus trámites.") +
        `<section class="formulario-seccion">
            <h2>Datos personales</h2>
            <form id="formPerfil" class="formulario-grid">
                <div class="campo-formulario">
                    <label for="perfilNombre">Nombre completo</label>
                    <input id="perfilNombre" name="nombre" value="${esc(u.nombre)}" required>
                </div>
                <div class="campo-formulario">
                    <label for="perfilCorreo">Correo electrónico</label>
                    <input type="email" id="perfilCorreo" name="correo" value="${esc(u.correo)}" required>
                </div>
                <div class="campo-formulario">
                    <label for="perfilTelefono">Teléfono</label>
                    <input id="perfilTelefono" name="telefono" value="${esc(u.telefono)}">
                </div>
                <div class="acciones-formulario campo-completo">
                    <button type="submit" class="btn-guardar">Guardar cambios</button>
                </div>
            </form>
        </section>` +
        ops.map(o => `
            <section class="detalle-seccion">
                <h2>Mi ${o.tipo === "Venta" ? "compra" : "renta"}: ${esc(o.propiedadNombre)} ${etiqueta(o.estado)}</h2>
                <div class="detalle-grid">
                    <div><span>Monto</span><strong>${dinero(o.monto)}</strong></div>
                    <div><span>Asesor</span><strong>${esc(o.asesor)}</strong></div>
                </div>
                <h3 class="subtitulo">Etapas</h3>
                ${etapasOperacion(o)}
            </section>`).join("");

    const form = document.getElementById("formPerfil");
    form.addEventListener("submit", async e => {
        e.preventDefault();
        const datos = new FormData(form);
        datos.append("accion", "perfil");
        await enviar("usuarios", datos);
        alert("Datos actualizados.");
    });
};


/* ==========================================
   5. INICIAR
========================================== */

dibujarMenu();
SESION.then(() => (PAGINAS[PAGINA] || sinPermiso)());
