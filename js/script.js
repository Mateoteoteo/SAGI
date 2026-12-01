const formulario = document.getElementById("loginform");

// Página de inicio de cada perfil
const INICIO = {
    asesor: "pages/asesor/asesor.html",
    administrador: "pages/administrador/dashboard.html",
    gerente: "pages/gerente/dashboard.html",
    propietario: "pages/propietario/dashboard.html",
    cliente: "pages/cliente/catalogo.html"
};

formulario.addEventListener("submit", async function(event) {

    event.preventDefault();

    const usuario = document.getElementById("usuario").value.trim();
    const password = document.getElementById("password").value;
    const rol = document.getElementById("rol").value;

    if (usuario === "" || password === "" || rol === "") {
        alert("Completa todos los campos.");
        return;
    }

    // Validar usuario y contraseña contra la base de datos
    const datos = new FormData();
    datos.append("usuario", usuario);
    datos.append("password", password);
    datos.append("rol", rol);

    const respuesta = await fetch("api/login.php", { method: "POST", body: datos });
    const resultado = await respuesta.json();

    if (resultado.error) {
        alert(resultado.error);
        return;
    }

    // Redirección según el perfil
    window.location.href = INICIO[resultado.rol];

});
