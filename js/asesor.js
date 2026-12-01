/* ==========================================
   1. FORMULARIO DE CAPTACIÓN DE INMUEBLES
   (reg_propiedad.html)
========================================== */

const operacion = document.getElementById("operacion");
const seccionVenta = document.getElementById("seccionVenta");
const seccionRenta = document.getElementById("seccionRenta");

if (operacion && seccionVenta && seccionRenta) {

    function mostrarCondiciones() {

        seccionVenta.style.display = "none";
        seccionRenta.style.display = "none";

        if (operacion.value === "venta") {
            seccionVenta.style.display = "block";
        } else if (operacion.value === "renta") {
            seccionRenta.style.display = "block";
        }
    }

    operacion.addEventListener("change", mostrarCondiciones);
    mostrarCondiciones();
}


/* ==========================================
   2. GUARDAR EL INMUEBLE EN LA BASE DE DATOS
   Se envía como FormData para incluir fotos y documentos.
========================================== */

const formularioPropiedad = document.getElementById("formularioPropiedad");

if (formularioPropiedad) {

    formularioPropiedad.addEventListener("submit", async function (evento) {

        evento.preventDefault();

        const datos = new FormData(formularioPropiedad);
        datos.append("accion", "registrar");

        const boton = formularioPropiedad.querySelector("[type=submit]");
        boton.disabled = true;

        try {
            const resultado = await enviar("propiedades", datos);
            alert("Inmueble registrado correctamente.\nClave: " + resultado.clave +
                  "\nQuedará pendiente de revisión por el personal administrativo.");
            window.location.href = "det_propiedad.html?id=" + encodeURIComponent(resultado.clave);
        } catch (e) {
            boton.disabled = false;
        }
    });
}


/* ==========================================
   3. GALERÍA DE FOTOGRAFÍAS (det_propiedad.html)
========================================== */

let indiceFotoActual = 0;
let galeriaActual = [];

const fotoPrincipal = document.getElementById("fotoPrincipal");
const contadorFotos = document.getElementById("contadorFotos");

function actualizarGaleria() {

    if (!fotoPrincipal || galeriaActual.length === 0) {
        return;
    }

    fotoPrincipal.src = foto(galeriaActual[indiceFotoActual]);

    if (contadorFotos) {
        contadorFotos.textContent = `${indiceFotoActual + 1} / ${galeriaActual.length}`;
    }
}

// Función utilizada por los botones de la galería.
window.cambiarFoto = function (direccion) {

    if (galeriaActual.length <= 1) {
        return;
    }

    indiceFotoActual = (indiceFotoActual + direccion + galeriaActual.length) % galeriaActual.length;
    actualizarGaleria();
};

function cargarGaleria(imagenes) {

    galeriaActual = imagenes.length ? imagenes : [null];
    indiceFotoActual = 0;
    actualizarGaleria();

    // Ocultar flechas cuando solo hay una fotografía.
    document.querySelectorAll(".flecha-galeria").forEach(boton => {
        boton.style.display = galeriaActual.length > 1 ? "block" : "none";
    });
}


/* ==========================================
   4. MOSTRAR DOCUMENTACIÓN
========================================== */

function mostrarDocumentos(documentos) {

    const documentosLista = document.getElementById("documentosLista");

    if (!documentosLista) {
        return;
    }

    if (documentos.length === 0) {
        documentosLista.textContent = "No hay documentos registrados.";
        return;
    }

    documentosLista.innerHTML = documentos.map(documento => {

        const acciones = documento.archivo
            ? `<a href="${RUTA_DOCS + esc(documento.archivo)}" target="_blank" rel="noopener noreferrer"
                  class="btn-ver-documento">Ver documento</a>
               <a href="${RUTA_DOCS + esc(documento.archivo)}" download class="btn-descargar-documento">Descargar</a>`
            : `<span class="documento-sin-archivo">Sin archivo disponible</span>`;

        const observacion = documento.estado === "Recibido"
            ? "Documento recibido correctamente."
            : "Pendiente de revisión administrativa.";

        return `
            <div class="documento-item">
                <div class="documento-encabezado">
                    <div class="documento-informacion">
                        <strong>${esc(documento.nombre)}</strong>
                        <p>${observacion}</p>
                    </div>
                    <span class="estado-documento ${documento.estado === "Recibido" ? "recibido" : "pendiente"}">
                        ${esc(documento.estado)}
                    </span>
                </div>
                <div class="acciones-documento">${acciones}</div>
            </div>`;
    }).join("");
}


/* ==========================================
   5. MOSTRAR INFORMACIÓN DEL INMUEBLE
========================================== */

const nombreDetalle = document.getElementById("nombreDetalle");

if (nombreDetalle) {

    const clave = new URLSearchParams(window.location.search).get("id");

    SESION
        .then(() => api("propiedades", { accion: "detalle", id: clave }))
        .then(propiedad => {

            const precio = precioPropiedad(propiedad);
            const m2 = valor => valor ? valor + " m²" : "-";

            // INFORMACIÓN PRINCIPAL
            colocar("nombreDetalle", propiedad.nombre);
            colocar("claveDetalle", propiedad.clave);
            colocar("operacionDetalle", propiedad.operacion);
            colocar("precioDetalle", precio);
            colocar("precioComercialDetalle", precio);
            colocar("estadoDetalle", propiedad.estado);

            const estado = document.getElementById("estadoDetalle");
            if (estado) {
                estado.className = "estado-propiedad " +
                    ({ "Disponible": "disponible", "Apartada": "apartada" }[propiedad.estado] || "revision");
            }

            // INFORMACIÓN GENERAL
            colocar("nombreGeneralDetalle", propiedad.nombre);
            colocar("tipoDetalle", propiedad.tipo);
            colocar("operacionGeneralDetalle", propiedad.operacion);
            colocar("estadoGeneralDetalle", propiedad.estado);
            colocar("habitacionesDetalle", propiedad.habitaciones);
            colocar("banosDetalle", propiedad.banos);
            colocar("terrenoDetalle", m2(propiedad.terreno));
            colocar("construccionDetalle", m2(propiedad.construccion));

            // RESUMEN
            colocar("habitacionesResumen", propiedad.habitaciones + " habitaciones");
            colocar("banosResumen", propiedad.banos + " baños");
            colocar("terrenoResumen", m2(propiedad.terreno) + " de terreno");
            colocar("construccionResumen", m2(propiedad.construccion) + " de construcción");

            // UBICACIÓN
            colocar("ciudadDetalle", propiedad.ciudad);
            colocar("ciudadUbicacionDetalle", propiedad.ciudad);
            colocar("coloniaDetalle", propiedad.colonia);
            colocar("direccionDetalle", propiedad.direccion);
            colocar("codigoPostalDetalle", propiedad.cp);

            // PROPIETARIO
            colocar("propietarioDetalle", propiedad.propietario);
            colocar("telefonoDetalle", propiedad.telefono);
            colocar("correoDetalle", propiedad.correo);

            // CONDICIONES COMERCIALES
            colocar("exclusividadDetalle", propiedad.exclusividad);
            colocar("avaluoDetalle", dinero(propiedad.avaluo));

            // DESCRIPCIÓN, DOCUMENTOS Y FOTOS
            colocar("descripcionDetalle", propiedad.descripcion || "Sin descripción.");
            mostrarDocumentos(propiedad.documentos);
            cargarGaleria(propiedad.imagenes);
        })
        .catch(() => {
            nombreDetalle.textContent = "Inmueble no encontrado";
            colocar("claveDetalle", clave || "No disponible");
        });
}
