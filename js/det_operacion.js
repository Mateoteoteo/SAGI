
// ==========================================
// SAGI - DETALLE DE OPERACIONES (ASESOR)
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
    // RESUMEN DE LA OPERACIÓN
    // ==========================================

    colocar("avatarOperacion", operacion.tipo.charAt(0));
    colocar("claveOperacion", operacion.id);
    colocar("tipoOperacion", operacion.tipo);
    colocar("estadoOperacion", operacion.estado);
    document.getElementById("estadoOperacion").className = "estado " + claseEstado(operacion.estado);

    // CLIENTE
    colocar("nombreCliente", operacion.cliente);
    colocar("tipoCliente", "Prospecto");
    colocar("idCliente", operacion.clienteId);

    // INMUEBLE
    const precioPublicado = operacion.tipo === "Renta"
        ? dinero(operacion.precioPublicado) + " / mes"
        : dinero(operacion.precioPublicado);

    colocar("clavePropiedad", operacion.propiedad);
    colocar("tipoInmueble", operacion.tipoInmueble);
    colocar("ubicacionPropiedad", operacion.ubicacion);
    colocar("precioPublicado", precioPublicado);

    // INFORMACIÓN COMERCIAL
    colocar("tipoOperacionDetalle", operacion.tipo);
    colocar("precioAcordado", dinero(operacion.monto));
    colocar("fechaInicio", fecha(operacion.inicio));
    colocar("asesorResponsable", operacion.asesor);

    // SITUACIÓN DOCUMENTAL (se calcula con los documentos de la operación)
    const pendientes = operacion.documentos.filter(d => d.estado !== "Recibido").length;

    colocar("estadoDocumentacion", pendientes === 0 ? "Documentación completa" : "En revisión");
    colocar("documentosPendientes", pendientes + (pendientes === 1 ? " documento" : " documentos"));
    colocar("observacionesDocumentacion", pendientes === 0
        ? "La documentación de la operación está completa."
        : "Hay documentos pendientes de recibir o revisar para continuar con la operación.");

    colocar("observacionesOperacion", operacion.observaciones || "Sin observaciones.");

    // ENLACE AL SEGUIMIENTO
    const botonSeguimiento = document.getElementById("btnSeguimientoOperacion");
    if (botonSeguimiento) {
        botonSeguimiento.href = `seg_operacion.html?id=${encodeURIComponent(operacion.id)}`;
    }

});
