<?php
/* ==========================================
   INICIO DE SESIÓN
   POST: usuario (correo), password, rol
   GET ?accion=sesion → datos del usuario actual
========================================== */

require "conexion.php";

if (accion() === "sesion") {
    responder(usuario());
}

$correo   = dato("usuario");
$password = dato("password");
$rol      = dato("rol");

if (!$correo || !$password || !$rol) {
    error("Completa todos los campos.");
}

$u = uno("SELECT * FROM usuarios WHERE correo = ?", [$correo]);

if (!$u || !password_verify($password, $u["contrasena"])) {
    error("Usuario o contraseña incorrectos.", 401);
}

if ($u["rol"] !== $rol) {
    error("Este usuario no tiene el perfil seleccionado.", 403);
}

if (!$u["activo"]) {
    error("Tu cuenta está desactivada. Contacta al administrador.", 403);
}

// Guardar en la sesión solo lo necesario
$_SESSION["usuario"] = [
    "id"     => (int) $u["id_usuario"],
    "nombre" => $u["nombre"],
    "rol"    => $u["rol"]
];

responder($_SESSION["usuario"]);
