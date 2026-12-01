// BUSCAR TODAS LAS GALERIAS
const galerias = document.querySelectorAll(".galeria");

// RECORRER CADA GALERIA
galerias.forEach(function(galeria) {

    const fotos = galeria.querySelectorAll(".foto");
    const anterior = galeria.querySelector(".anterior");
    const siguiente = galeria.querySelector(".siguiente");
    const indicadores = galeria.querySelector(".indicadores");

    let posicion = 0;

    // CREAR INDICADORES
    fotos.forEach(function(foto, indice) {

        const punto = document.createElement("span");

        indicadores.appendChild(punto);

        punto.addEventListener("click", function() {
            mostrarFoto(indice);
        });

    });

    // MOSTRAR FOTOGRAFIA
    function mostrarFoto(indice) {

        fotos[posicion].classList.remove("activa");

        indicadores.children[posicion].classList.remove("activo");

        posicion = indice;

        fotos[posicion].classList.add("activa");

        indicadores.children[posicion].classList.add("activo");
    }

    // FOTOGRAFIA ANTERIOR
    anterior.addEventListener("click", function() {

        let nuevaPosicion = posicion - 1;

        if (nuevaPosicion < 0) {
            nuevaPosicion = fotos.length - 1;
        }

        mostrarFoto(nuevaPosicion);
    });

    // FOTOGRAFIA SIGUIENTE
    siguiente.addEventListener("click", function() {

        let nuevaPosicion = posicion + 1;

        if (nuevaPosicion >= fotos.length) {
            nuevaPosicion = 0;
        }

        mostrarFoto(nuevaPosicion);
    });

    // MOSTRAR PRIMER INDICADOR
    mostrarFoto(0);

});