
// ==========================================
// SAGI - SEGUIMIENTO DE PROSPECTOS (ASESOR)
// El historial y la próxima actividad se guardan en la base de datos.
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const idProspecto = new URLSearchParams(window.location.search).get("id");

    function fechaHoy() {
        const hoy = new Date();
        return new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000).toISOString().split("T")[0];
    }

    await SESION;

    // ==========================================
    // CARGAR Y MOSTRAR EL PROSPECTO
    // ==========================================

    async function cargar() {

        let prospecto;
        try {
            prospecto = await api("prospectos", { accion: "detalle", id: idProspecto });
        } catch (e) {
            window.location.href = "prospecto.html";
            return;
        }

        colocar("avatarSeguimiento", prospecto.nombre.charAt(0));
        colocar("nombreSeguimiento", prospecto.nombre);
        colocar("claveSeguimiento", prospecto.id);
        colocar("telefonoSeguimiento", prospecto.telefono);
        colocar("correoSeguimiento", prospecto.correo);
        colocar("operacionSeguimiento", prospecto.operacion);
        colocar("presupuestoSeguimiento", dinero(prospecto.presupuestoMax));
        colocar("medioSeguimiento", prospecto.medio);
        colocar("estadoSeguimiento", prospecto.estado);

        const estadoElemento = document.getElementById("estadoSeguimiento");
        if (estadoElemento) estadoElemento.className = "estado " + claseEstado(prospecto.estado);

        // HISTORIAL
        const cuerpo = document.getElementById("cuerpoHistorialProspecto");
        if (cuerpo) {
            cuerpo.innerHTML = prospecto.historial.map(a => `
                <tr>
                    <td>${fecha(a.fecha)}</td>
                    <td>${esc(a.hora)}</td>
                    <td>${esc(a.tipo)}</td>
                    <td>${esc(a.resultado)}</td>
                    <td>${esc(a.descripcion)}</td>
                    <td>${esc(a.responsable)}</td>
                </tr>`).join("") || `<tr><td colspan="6">No hay actividades registradas.</td></tr>`;
        }

        // PRÓXIMA ACTIVIDAD
        const proxima = prospecto.proxima;
        colocar("proximaActividadRegistrada", proxima
            ? `${proxima.tipo} | ${fecha(proxima.fecha)} | ${proxima.hora} | ${proxima.descripcion || ""}`
            : "No hay actividades programadas.");
    }

    // ==========================================
    // REGISTRAR ACTIVIDAD REALIZADA
    // ==========================================

    const formularioActividad = document.getElementById("formularioActividad");
    const fechaActividad = document.getElementById("fechaActividad");

    if (fechaActividad) fechaActividad.max = fechaHoy();

    if (formularioActividad) {
        formularioActividad.addEventListener("submit", async function (evento) {

            evento.preventDefault();

            if (fechaActividad.value > fechaHoy()) {
                alert("La fecha de la actividad no puede ser futura.");
                return;
            }

            await enviar("prospectos", {
                accion: "actividad",
                id: idProspecto,
                fecha: fechaActividad.value,
                hora: document.getElementById("horaActividad").value,
                tipo: document.getElementById("tipoActividad").value,
                resultado: document.getElementById("resultadoActividad").value,
                descripcion: document.getElementById("descripcionActividad").value.trim()
            });

            formularioActividad.reset();
            alert("La actividad se registró correctamente.");
            cargar();
        });
    }

    // ==========================================
    // PROGRAMAR PRÓXIMA ACTIVIDAD
    // ==========================================

    const formularioProxima = document.getElementById("formularioProximaActividad");
    const fechaProxima = document.getElementById("fechaProximaActividad");

    if (fechaProxima) fechaProxima.min = fechaHoy();

    if (formularioProxima) {
        formularioProxima.addEventListener("submit", async function (evento) {

            evento.preventDefault();

            if (fechaProxima.value < fechaHoy()) {
                alert("La fecha programada no puede ser anterior a hoy.");
                return;
            }

            await enviar("prospectos", {
                accion: "proxima",
                id: idProspecto,
                tipo: document.getElementById("tipoProximaActividad").value,
                fecha: fechaProxima.value,
                hora: document.getElementById("horaProximaActividad").value,
                descripcion: document.getElementById("descripcionProximaActividad").value.trim()
            });

            formularioProxima.reset();
            alert("La próxima actividad fue programada correctamente.");
            cargar();
        });
    }

    // ==========================================
    // ENLACE AL DETALLE
    // ==========================================

    const botonDetalle = document.getElementById("btnDetalleProspecto");
    if (botonDetalle) {
        botonDetalle.href = `det_prospecto.html?id=${encodeURIComponent(idProspecto)}`;
    }

    cargar();

});
