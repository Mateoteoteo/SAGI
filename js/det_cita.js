
// ==========================================
// SAGI - DETALLE DE CITA (ASESOR)
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const idCita = new URLSearchParams(window.location.search).get("id");

    await SESION;

    let cita;
    try {
        cita = await api("citas", { accion: "detalle", id: idCita });
    } catch (e) {
        window.location.href = "citas.html";
        return;
    }

    // ==========================================
    // MOSTRAR RESUMEN
    // ==========================================

    colocar("claveCita", cita.id);
    colocar("nombreCliente", cita.cliente);
    colocar("avatarCita", cita.cliente ? cita.cliente.charAt(0).toUpperCase() : "C");
    colocar("estadoCita", cita.estado);

    const estadoElemento = document.getElementById("estadoCita");
    estadoElemento.className = "estado " + claseEstado(cita.estado);

    // ==========================================
    // INFORMACIÓN DEL CLIENTE Y DE LA CITA
    // ==========================================

    colocar("clienteDetalle", cita.cliente);
    colocar("tipoClienteDetalle", cita.tipoCliente);
    colocar("clienteIdDetalle", cita.clienteId);

    colocar("tipoCitaDetalle", cita.tipo);
    colocar("propiedadDetalle", cita.propiedad || "No relacionada");
    colocar("fechaDetalle", fecha(cita.fecha));
    colocar("horaDetalle", hora12(cita.hora));

    const lugares = {
        Inmueble: "En el inmueble",
        Oficina: "Oficina CasaFast",
        Domicilio: "Domicilio del cliente",
        Virtual: "Reunión virtual"
    };

    colocar("lugarDetalle", lugares[cita.lugar] || cita.lugar);
    colocar("direccionDetalle", cita.direccion);
    colocar("observacionesDetalle", cita.observaciones || "Sin observaciones registradas.");

    // ==========================================
    // CAMBIAR ESTADO DE LA CITA
    // ==========================================

    const acciones = document.querySelector(".acciones");

    function boton(texto, estado, clase) {
        const elemento = document.createElement("button");
        elemento.type = "button";
        elemento.className = clase;
        elemento.textContent = texto;
        elemento.addEventListener("click", async () => {
            await enviar("citas", { accion: "estado", id: cita.id, estado });
            location.reload();
        });
        acciones.appendChild(elemento);
    }

    if (cita.estado === "Pendiente") {
        boton("Confirmar cita", "Programada", "btn-principal");
    }
    if (cita.estado === "Programada") {
        boton("Marcar como completada", "Completada", "btn-principal");
    }
    if (["Pendiente", "Programada"].includes(cita.estado)) {
        boton("Cancelar cita", "Cancelada", "btn-secundario");
    }

});
