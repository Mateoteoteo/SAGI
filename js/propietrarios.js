
/* ==========================================
   BUSCADOR DE PROPIETARIOS
========================================== */

const buscarPropietario = document.getElementById("buscarPropietario");

const tablaPropietarios = document.getElementById("tablaPropietarios");

if (buscarPropietario && tablaPropietarios) {

    buscarPropietario.addEventListener("input", function() {

        const busqueda = buscarPropietario.value.toLowerCase();

        const filas = tablaPropietarios.querySelectorAll("tr");

        filas.forEach(function(fila) {

            const informacion = fila.textContent.toLowerCase();

            if (informacion.includes(busqueda)) {
                fila.style.display = "";
            } else {
                fila.style.display = "none";
            }

        });

    });

}
