
// ==========================================
// SAGI - GESTIÓN Y CONSULTA DE CITAS (ASESOR)
// Las citas se leen de la base de datos (api/citas.php)
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const buscarCita = document.getElementById("buscarCita");
    const filtroTipo = document.getElementById("filtroTipo");
    const filtroEstado = document.getElementById("filtroEstadoCita");

    const cuerpoTabla = document.querySelector("#tablaCitas tbody");
    const contador = document.getElementById("contadorCitas");

    await SESION;
    const citas = await api("citas", { accion: "listar" });

    // ==========================================
    // MOSTRAR CITAS EN LA TABLA
    // ==========================================

    function mostrarCitas() {

        cuerpoTabla.innerHTML = citas.map(cita => `
            <tr>
                <td>${esc(cita.id)}</td>
                <td>${esc(cita.cliente)}</td>
                <td>${esc(cita.tipo)}</td>
                <td>${esc(cita.propiedad || "Sin propiedad")}</td>
                <td>${fecha(cita.fecha)}</td>
                <td>${hora12(cita.hora)}</td>
                <td>${etiqueta(cita.estado)}</td>
                <td>
                    <a href="det_cita.html?id=${encodeURIComponent(cita.id)}" class="btn-tabla">
                        Ver detalles
                    </a>
                </td>
            </tr>`).join("");

        actualizarEstadisticas();
        filtrarCitas();
    }

    // ==========================================
    // ACTUALIZAR ESTADÍSTICAS
    // ==========================================

    function actualizarEstadisticas() {

        const contar = estado => citas.filter(cita => cita.estado === estado).length;

        colocar("totalCitas", citas.length);
        colocar("citasProgramadas", contar("Programada") + contar("Pendiente"));
        colocar("citasCompletadas", contar("Completada"));
        colocar("citasCanceladas", contar("Cancelada"));
    }

    // ==========================================
    // BUSCAR Y FILTRAR
    // ==========================================

    function filtrarCitas() {

        const texto = buscarCita.value.toLowerCase().trim();
        let cantidadVisible = 0;

        citas.forEach((cita, indice) => {

            const coincideBusqueda = [cita.id, cita.cliente, cita.propiedad]
                .some(valor => String(valor ?? "").toLowerCase().includes(texto));

            const mostrar = coincideBusqueda &&
                (filtroTipo.value === "" || cita.tipo === filtroTipo.value) &&
                (filtroEstado.value === "" || cita.estado === filtroEstado.value);

            cuerpoTabla.rows[indice].style.display = mostrar ? "" : "none";

            if (mostrar) cantidadVisible++;
        });

        contador.textContent = cantidadVisible + (cantidadVisible === 1 ? " cita" : " citas");
    }

    // ==========================================
    // EVENTOS
    // ==========================================

    buscarCita.addEventListener("input", filtrarCitas);
    filtroTipo.addEventListener("change", filtrarCitas);
    filtroEstado.addEventListener("change", filtrarCitas);

    mostrarCitas();

});
