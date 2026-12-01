
// ==========================================
// SAGI - DETALLE DEL PROSPECTO (ASESOR)
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const clave = new URLSearchParams(window.location.search).get("id");

    await SESION;

    let prospecto;
    try {
        prospecto = await api("prospectos", { accion: "detalle", id: clave });
    } catch (e) {
        window.location.href = "prospecto.html";
        return;
    }

    // RESUMEN
    colocar("avatarProspecto", prospecto.nombre.charAt(0).toUpperCase());
    colocar("nombreProspecto", prospecto.nombre);
    colocar("claveProspecto", prospecto.id);
    colocar("estadoProspecto", prospecto.estado);
    document.getElementById("estadoProspecto").className = "estado " + claseEstado(prospecto.estado);

    // DATOS DE CONTACTO
    colocar("nombreDetalle", prospecto.nombre);
    colocar("telefonoDetalle", prospecto.telefono);
    colocar("correoDetalle", prospecto.correo);
    colocar("medioContactoDetalle", prospecto.medio);

    // LO QUE BUSCA
    colocar("operacionDetalle", prospecto.operacion);
    colocar("tipoPropiedadDetalle", prospecto.tipo);
    colocar("ciudadDetalle", prospecto.ciudad);
    colocar("coloniaDetalle", prospecto.colonia);
    colocar("presupuestoMinDetalle", dinero(prospecto.presupuestoMin));
    colocar("presupuestoMaxDetalle", dinero(prospecto.presupuestoMax));
    colocar("habitacionesDetalle", prospecto.habitaciones);
    colocar("banosDetalle", prospecto.banos);
    colocar("observacionesDetalle", prospecto.observaciones || "Sin observaciones.");

    // PROPIEDADES SUGERIDAS (coinciden con la operación y el presupuesto)
    document.getElementById("tablaSugeridas").innerHTML = prospecto.sugeridas.map(p => `
        <tr>
            <td>${esc(p.clave)}</td>
            <td>${esc(p.nombre)}</td>
            <td>${esc(p.ciudad)}</td>
            <td>${dinero(p.precio)}</td>
            <td>${etiqueta(p.estado)}</td>
            <td>
                <a href="det_propiedad.html?id=${encodeURIComponent(p.clave)}" class="btn-tabla">Ver propiedad</a>
            </td>
        </tr>`).join("") || `<tr><td colspan="6">No hay propiedades que coincidan por ahora.</td></tr>`;

    // ENLACE AL SEGUIMIENTO
    const botonSeguimiento = document.getElementById("btnSeguimiento");
    if (botonSeguimiento) {
        botonSeguimiento.href = `seg_prospectos.html?id=${encodeURIComponent(prospecto.id)}`;
    }

});
