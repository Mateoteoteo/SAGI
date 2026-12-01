/* ==========================================
   PÁGINAS DEL ASESOR QUE CARGAN DATOS DE LA API
   inicio, propiedades, propietarios, prospectos,
   operaciones y los registros de propietario y prospecto.
   Cada página indica cuál es con <body data-pagina="...">
========================================== */

const PAGINAS_ASESOR = {};

function estadistica(numero, valor) {
    colocar("estadistica" + numero, valor);
}

// Oculta las filas que no coinciden con la búsqueda y los filtros
function filtrarFilas(filas, buscar, filtros, contador, palabra) {
    const texto = buscar.value.toLowerCase().trim();
    let visibles = 0;

    filas.forEach(fila => {
        const coincide = fila.textContent.toLowerCase().includes(texto) &&
            filtros.every(([select, atributo]) => !select.value || fila.dataset[atributo] === select.value);
        fila.style.display = coincide ? "" : "none";
        if (coincide) visibles++;
    });

    if (contador) contador.textContent = `${visibles} ${palabra}${visibles === 1 ? "" : "es"}`;
}

// Envía un formulario de registro y regresa al listado
function formularioRegistro(archivo, destino, mensaje) {
    const form = document.getElementById("formulario");
    form.addEventListener("submit", async e => {
        e.preventDefault();
        const datos = new FormData(form);
        datos.append("accion", "registrar");
        const resultado = await enviar(archivo, datos);
        alert(mensaje + "\nClave: " + resultado.id);
        location.href = destino;
    });
}


/* ---------- INICIO ---------- */

PAGINAS_ASESOR.asesor = async function () {
    const [props, prospectos, citas, ops] = await Promise.all([
        api("propiedades", { accion: "listar" }),
        api("prospectos", { accion: "listar" }),
        api("citas", { accion: "listar" }),
        api("operaciones", { accion: "listar" })
    ]);

    const hoy = new Date().toISOString().split("T")[0];
    const proximas = citas
        .filter(c => ["Programada", "Pendiente"].includes(c.estado) && c.fecha >= hoy)
        .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));

    estadistica(1, props.length);
    estadistica(2, prospectos.length);
    estadistica(3, proximas.length);
    estadistica(4, ops.filter(o => o.estado === "En proceso").length);

    document.getElementById("tablaCitasProximas").innerHTML = proximas.map(c => `
        <tr>
            <td>${esc(c.cliente)}</td>
            <td>${esc(c.propiedad || "Sin propiedad")}</td>
            <td>${fecha(c.fecha)}</td>
            <td>${hora12(c.hora)}</td>
            <td>${etiqueta(c.estado)}</td>
        </tr>`).join("") || `<tr><td colspan="5">No hay citas próximas.</td></tr>`;
};


/* ---------- PROPIEDADES ---------- */

PAGINAS_ASESOR.propiedades = async function () {
    const props = await api("propiedades", { accion: "listar" });

    // Clave del filtro de estado según el estado de la base
    const grupo = estado => ({
        "Disponible": "disponible", "Apartada": "apartada", "Pendiente de revisión": "pendiente",
        "Vendida": "concluida", "Rentada": "concluida"
    })[estado] || "";
    const clase = estado => ({ "disponible": "disponible", "apartada": "apartada" })[grupo(estado)] || "revision";

    estadistica(1, props.length);
    estadistica(2, props.filter(p => p.estado === "Disponible").length);
    estadistica(3, props.filter(p => p.estado === "Apartada").length);
    estadistica(4, props.filter(p => grupo(p.estado) === "concluida").length);

    const lista = document.getElementById("listaPropiedades");
    lista.innerHTML = props.map(p => `
        <article class="tarjeta-propiedad" data-operacion="${esc(p.operacion).toLowerCase()}" data-estado="${grupo(p.estado)}">
            <div class="imagen-propiedad">
                <img src="${foto(p.imagen)}" alt="${esc(p.nombre)}">
                <span class="estado-propiedad ${clase(p.estado)}">${esc(p.estado)}</span>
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
            </div>
        </article>`).join("") || "<p>No tienes propiedades asignadas.</p>";

    const buscar = document.getElementById("buscarPropiedad");
    const operacion = document.getElementById("filtroOperacion");
    const estado = document.getElementById("filtroEstado");
    const filtrar = () => filtrarFilas(lista.querySelectorAll(".tarjeta-propiedad"), buscar,
        [[operacion, "operacion"], [estado, "estado"]]);

    buscar.addEventListener("input", filtrar);
    operacion.addEventListener("change", filtrar);
    estado.addEventListener("change", filtrar);
    document.getElementById("limpiarFiltros").addEventListener("click", () => {
        buscar.value = ""; operacion.value = ""; estado.value = "";
        filtrar();
    });
};


/* ---------- PROPIETARIOS ---------- */

PAGINAS_ASESOR.propietarios = async function () {
    const lista = await api("propietarios", { accion: "listar" });

    estadistica(1, lista.length);
    estadistica(2, lista.filter(p => p.propiedades > 0).length);
    estadistica(3, lista.reduce((s, p) => s + p.propiedades, 0));
    estadistica(4, lista.filter(p => p.propiedades === 0).length);

    const tabla = document.getElementById("tablaPropietarios");
    tabla.innerHTML = lista.map(p => `
        <tr>
            <td>${p.id}</td>
            <td>${esc(p.nombre)}</td>
            <td>${esc(p.telefono)}</td>
            <td>${esc(p.correo || "-")}</td>
            <td>${p.propiedades}</td>
            <td><a href="det_propietario.html?id=${p.id}" class="btn-detalles">Ver detalles</a></td>
        </tr>`).join("") || `<tr><td colspan="6">No hay propietarios registrados.</td></tr>`;

    const buscar = document.getElementById("buscarPropietario");
    buscar.addEventListener("input", () => filtrarFilas(tabla.querySelectorAll("tr"), buscar, []));
};


PAGINAS_ASESOR.det_propietario = async function () {
    const id = new URLSearchParams(location.search).get("id");
    const [p, usuario] = await Promise.all([api("propietarios", { accion: "detalle", id }), SESION]);

    colocar("iniciales", p.nombre.split(" ").slice(0, 2).map(n => n[0]).join(""));
    colocar("nombreTitulo", p.nombre);
    colocar("claveTitulo", p.id);
    colocar("nombreDato", p.nombre);
    colocar("telefonoDato", p.telefono);
    colocar("correoDato", p.correo);
    colocar("rfcDato", p.rfc);
    colocar("identificacionDato", p.identificacion);
    colocar("claveDato", p.id);
    colocar("direccionDato", p.direccion);
    colocar("coloniaDato", p.colonia);
    colocar("ciudadDato", p.ciudad);
    colocar("cpDato", p.cp);
    colocar("registroDato", fecha(p.registro));
    colocar("asesorDato", usuario.nombre);
    colocar("observacionesDato", p.observaciones || "Sin observaciones registradas.");

    const total = p.listaPropiedades.length;
    colocar("contadorPropiedades", total + (total === 1 ? " propiedad" : " propiedades"));

    document.getElementById("tablaPropiedades").innerHTML = p.listaPropiedades.map(pr => `
        <tr>
            <td>${esc(pr.clave)}</td>
            <td>${esc(pr.nombre)}</td>
            <td>${esc(pr.operacion)}</td>
            <td>${dinero(pr.precio)}</td>
            <td>${etiqueta(pr.estado)}</td>
            <td><a href="det_propiedad.html?id=${encodeURIComponent(pr.clave)}" class="btn-tabla">Ver propiedad</a></td>
        </tr>`).join("") || `<tr><td colspan="6">Sin propiedades registradas.</td></tr>`;
};


PAGINAS_ASESOR.reg_propietario = function () {
    formularioRegistro("propietarios", "propietarios.html", "Propietario registrado correctamente.");
};


/* ---------- PROSPECTOS ---------- */

PAGINAS_ASESOR.prospecto = async function () {
    const lista = await api("prospectos", { accion: "listar" });

    estadistica(1, lista.length);
    estadistica(2, lista.filter(p => p.operacion === "Compra").length);
    estadistica(3, lista.filter(p => p.operacion === "Renta").length);
    estadistica(4, lista.filter(p => p.estado === "En seguimiento").length);

    const tabla = document.getElementById("tablaProspectos");
    tabla.innerHTML = lista.map(p => `
        <tr data-operacion="${esc(p.operacion)}" data-estado="${esc(p.estado)}">
            <td>${p.id}</td>
            <td>${esc(p.nombre)}</td>
            <td>${esc(p.telefono)}</td>
            <td>${esc(p.operacion)}</td>
            <td>${dinero(p.presupuestoMax)}</td>
            <td>${etiqueta(p.estado)}</td>
            <td><a href="det_prospecto.html?id=${p.id}" class="btn-tabla">Ver detalles</a></td>
        </tr>`).join("") || `<tr><td colspan="7">No hay prospectos registrados.</td></tr>`;

    const buscar = document.getElementById("buscarProspecto");
    const operacion = document.getElementById("filtroOperacion");
    const estado = document.getElementById("filtroEstado");
    const filtrar = () => filtrarFilas(tabla.querySelectorAll("tr"), buscar,
        [[operacion, "operacion"], [estado, "estado"]]);

    buscar.addEventListener("input", filtrar);
    operacion.addEventListener("change", filtrar);
    estado.addEventListener("change", filtrar);
};


PAGINAS_ASESOR.reg_prospecto = function () {
    formularioRegistro("prospectos", "prospecto.html", "Prospecto registrado correctamente.");
};


/* ---------- OPERACIONES ---------- */

PAGINAS_ASESOR.operaciones = async function () {
    const lista = await api("operaciones", { accion: "listar" });

    colocar("totalOperaciones", lista.length);
    colocar("operacionesProceso", lista.filter(o => o.estado === "En proceso").length);
    colocar("operacionesPendientes", lista.filter(o => o.estado === "Pendiente de documentación").length);
    colocar("operacionesConcluidas", lista.filter(o => o.estado === "Concluida").length);

    const tabla = document.querySelector("#tablaOperaciones tbody");
    tabla.innerHTML = lista.map(o => `
        <tr data-tipo="${esc(o.tipo)}" data-estado="${esc(o.estado)}">
            <td>${o.id}</td>
            <td>${esc(o.cliente)}</td>
            <td>${esc(o.propiedad)}</td>
            <td>${esc(o.tipo)}</td>
            <td>${dinero(o.monto)}</td>
            <td>${fecha(o.inicio)}</td>
            <td>${etiqueta(o.estado)}</td>
            <td><a href="det_operacion.html?id=${o.id}" class="btn-tabla">Ver detalles</a></td>
        </tr>`).join("") || `<tr><td colspan="8">No hay operaciones registradas.</td></tr>`;

    const buscar = document.getElementById("buscarOperacion");
    const tipo = document.getElementById("filtroTipoOperacion");
    const estado = document.getElementById("filtroEstadoOperacion");
    const filtrar = () => filtrarFilas(tabla.querySelectorAll("tr"), buscar,
        [[tipo, "tipo"], [estado, "estado"]], document.getElementById("contadorOperaciones"), "operacion");

    buscar.addEventListener("input", filtrar);
    tipo.addEventListener("change", filtrar);
    estado.addEventListener("change", filtrar);
    filtrar();
};


/* ---------- INICIAR ---------- */

const paginaAsesor = PAGINAS_ASESOR[document.body.dataset.pagina];
if (paginaAsesor) SESION.then(paginaAsesor);
