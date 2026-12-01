
// ==========================================
// SAGI - SEGUIMIENTO DE OPERACIONES (ASESOR)
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const idOperacion = new URLSearchParams(window.location.search).get("id");

    await SESION;

    let operacion;
    try {
        operacion = await api("operaciones", { accion: "detalle", id: idOperacion });
    } catch (e) {
        window.location.href = "operaciones.html";
        return;
    }

    // ==========================================
    // DATOS GENERALES
    // ==========================================

    colocar("avatarSeguimiento", operacion.tipo.charAt(0));
    colocar("claveSeguimiento", operacion.id);
    colocar("clienteSeguimiento", operacion.cliente);
    colocar("estadoSeguimiento", operacion.estado);
    colocar("tipoSeguimiento", operacion.tipo);
    colocar("propiedadSeguimiento", operacion.propiedad);
    colocar("fechaSeguimiento", fecha(operacion.inicio));
    colocar("asesorSeguimiento", operacion.asesor);

    const estadoGeneral = document.getElementById("estadoSeguimiento");
    if (estadoGeneral) estadoGeneral.className = "estado " + claseEstado(operacion.estado);

    // ==========================================
    // TABLAS: ETAPAS, DOCUMENTOS E HISTORIAL
    // ==========================================

    function llenar(id, filas, columnas) {
        const cuerpo = document.getElementById(id);
        if (!cuerpo) return;
        cuerpo.innerHTML = filas.map(fila => `<tr>${fila.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")
            || `<tr><td colspan="${columnas}">Sin registros.</td></tr>`;
    }

    llenar("cuerpoEtapas",
        operacion.etapas.map(e => [esc(e.etapa), esc(e.descripcion), etiqueta(e.estado)]), 3);

    llenar("cuerpoDocumentos",
        operacion.documentos.map(d => [esc(d.documento), esc(d.descripcion), etiqueta(d.estado)]), 3);

    llenar("cuerpoHistorial",
        operacion.historial.map(h => [fecha(h.fecha), esc(h.actividad), esc(h.descripcion), esc(h.responsable)]), 4);

    colocar("proximaAccion", operacion.proximaAccion || "No hay acciones pendientes.");

    // ==========================================
    // CAMBIAR ESTADO DE LA OPERACIÓN
    // ==========================================

    const estados = ["En proceso", "Pendiente de documentación", "Concluida", "Cancelada"];
    const contenedor = document.getElementById("proximaAccion")?.parentElement;

    if (contenedor && !["Concluida", "Cancelada"].includes(operacion.estado)) {
        const control = document.createElement("div");
        control.className = "acciones";
        control.innerHTML = `
            <select id="nuevoEstado">
                ${estados.map(e => `<option ${e === operacion.estado ? "selected" : ""}>${e}</option>`).join("")}
            </select>
            <button type="button" class="btn-principal" id="guardarEstado">Actualizar estado</button>`;
        contenedor.appendChild(control);

        document.getElementById("guardarEstado").addEventListener("click", async () => {
            await enviar("operaciones", {
                accion: "estado",
                id: operacion.id,
                estado: document.getElementById("nuevoEstado").value
            });
            location.reload();
        });
    }

    // ENLACE AL DETALLE
    const botonDetalle = document.getElementById("btnDetalleOperacion");
    if (botonDetalle) {
        botonDetalle.href = `det_operacion.html?id=${encodeURIComponent(operacion.id)}`;
    }

});
