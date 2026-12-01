
/* COORDENADAS INICIALES DEL MAPA */

const mapa = L.map("mapa").setView(
    [24.8091, -107.3940],
    13
);


/* CARGAR MAPA DE OPENSTREETMAP */

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {

    attribution: "© OpenStreetMap"

}).addTo(mapa);


/* LISTA DE PROPIEDADES */

const propiedades = [

    {
        nombre: "Casa residencial",
        operacion: "Venta",
        precio: "$2,500,000 MXN",
        latitud: 24.8091,
        longitud: -107.3940
    },

    {
        nombre: "Departamento moderno",
        operacion: "Renta",
        precio: "$9,000 MXN / mes",
        latitud: 24.8150,
        longitud: -107.4000
    },

    {
        nombre: "Casa familiar",
        operacion: "Venta",
        precio: "$1,800,000 MXN",
        latitud: 24.8000,
        longitud: -107.3850
    }

];


/* COLOCAR MARCADORES EN EL MAPA */

propiedades.forEach(function(propiedad) {

    // Crear marcador
    const marcador = L.marker([

        propiedad.latitud,
        propiedad.longitud

    ]).addTo(mapa);


    // Mostrar informacion al seleccionar el marcador
    marcador.bindPopup(`

        <strong>${propiedad.nombre}</strong>

        <br>

        Operación: ${propiedad.operacion}

        <br>

        Precio: ${propiedad.precio}

    `);

});
