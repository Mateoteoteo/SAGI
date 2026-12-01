// ==========================================
// SAGI - REGISTRO DE CITAS (ASESOR)
// Los clientes y propiedades se cargan de la base de datos.
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const formulario = document.getElementById("formularioCita");

    const tipoCliente = document.getElementById("tipoCliente");
    const clienteCita = document.getElementById("clienteCita");
    const propiedadCita = document.getElementById("propiedadCita");
    const fechaCita = document.getElementById("fechaCita");

    // ==========================================
    // OPCIONES DESDE LA BASE DE DATOS
    // ==========================================

    await SESION;
    const opciones = await api("citas", { accion: "opciones" });

    clienteCita.innerHTML = '<option value="">Seleccionar cliente</option>';

    propiedadCita.innerHTML = '<option value="">Seleccionar propiedad</option>' +
        opciones.propiedades.map(p =>
            `<option value="${esc(p.clave)}">${esc(p.clave)} - ${esc(p.nombre)}</option>`
        ).join("");

    // Cambiar clientes según el tipo seleccionado
    tipoCliente.addEventListener("change", function () {

        const lista = opciones[tipoCliente.value] || [];

        clienteCita.innerHTML = '<option value="">Seleccionar cliente</option>' +
            lista.map(c => `<option value="${c.id}">${esc(c.nombre)}</option>`).join("");
    });

    // ==========================================
    // FECHA MÍNIMA
    // ==========================================

    const hoy = new Date();
    const fechaLocal = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000)
        .toISOString().split("T")[0];

    fechaCita.min = fechaLocal;

    // ==========================================
    // REGISTRAR CITA
    // ==========================================

    formulario.addEventListener("submit", async function (evento) {

        evento.preventDefault();

        if (!formulario.checkValidity()) {
            formulario.reportValidity();
            return;
        }

        if (fechaCita.value < fechaLocal) {
            alert("No puedes registrar una cita con fecha anterior a hoy.");
            return;
        }

        const valor = id => document.getElementById(id).value.trim();

        const resultado = await enviar("citas", {
            accion: "registrar",
            tipoCliente: valor("tipoCliente"),
            clienteCita: valor("clienteCita"),
            tipoCita: valor("tipoCita"),
            propiedadCita: valor("propiedadCita"),
            fechaCita: valor("fechaCita"),
            horaCita: valor("horaCita"),
            lugarCita: valor("lugarCita"),
            direccionCita: valor("direccionCita"),
            observacionesCita: valor("observacionesCita")
        });

        alert("Cita registrada correctamente.\nClave: " + resultado.id);
        window.location.href = "citas.html";
    });

});
