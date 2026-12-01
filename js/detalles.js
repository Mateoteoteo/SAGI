// LISTA DE FOTOGRAFIAS DE CASA001
const fotosCasa001 = [
    "../../../assets/img/propiedades/Casa001/Casa001.jpg",
    "../../../assets/img/propiedades/Casa001/Casa001(1).jpg",
    "../../../assets/img/propiedades/Casa001/Casa001(2).jpg",
    "../../../assets/img/propiedades/Casa001/Casa001(3).jpg",
    "../../../assets/img/propiedades/Casa001/Casa001(4).jpg",
    "../../../assets/img/propiedades/Casa001/Casa001(5).jpg",
    "../../../assets/img/propiedades/Casa001/Casa001(6).jpg"
];

// POSICION ACTUAL DE LA FOTOGRAFIA
let posicionFoto = 0;


// ABRIR VENTANA DE DETALLES
function abrirDetalles() {

    const modal = document.getElementById("modalDetalles");

    modal.style.display = "flex";

    posicionFoto = 0;
    actualizarFoto();

}


// CERRAR VENTANA DE DETALLES
function cerrarDetalles() {

    const modal = document.getElementById("modalDetalles");

    modal.style.display = "none";

}


// CAMBIAR FOTOGRAFIA
function cambiarFoto(direccion) {

    posicionFoto = posicionFoto + direccion;

    // REGRESAR A LA ULTIMA FOTO
    if (posicionFoto < 0) {
        posicionFoto = fotosCasa001.length - 1;
    }

    // REGRESAR A LA PRIMERA FOTO
    if (posicionFoto >= fotosCasa001.length) {
        posicionFoto = 0;
    }

    actualizarFoto();

}


// ACTUALIZAR IMAGEN Y CONTADOR
function actualizarFoto() {

    const imagen = document.getElementById("fotoPrincipal");
    const contador = document.getElementById("contadorFotos");

    imagen.src = fotosCasa001[posicionFoto];

    contador.textContent =
        (posicionFoto + 1) + " / " + fotosCasa001.length;

}