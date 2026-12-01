<?php
/* ==========================================
   REGISTRO PÚBLICO DE CUENTAS
   POST: nombre, correo, telefono, password, tipo (cliente | propietario)
   Solo se pueden crear clientes y vendedores (propietarios).
   Las cuentas del personal las crea el administrador.
========================================== */

require "conexion.php";

$nombre   = dato("nombre");
$correo   = dato("correo");
$telefono = dato("telefono");
$password = dato("password");
$tipo     = dato("tipo");

if (!$nombre || !$correo || !$telefono || !$password) {
    error("Completa todos los campos.");
}
if (!in_array($tipo, ["cliente", "propietario"])) {
    error("Tipo de cuenta no válido.");
}
if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    error("El correo no es válido.");
}
if (strlen($password) < 6) {
    error("La contraseña debe tener al menos 6 caracteres.");
}
if (valor("SELECT COUNT(*) FROM usuarios WHERE correo = ?", [$correo])) {
    error("Ya existe una cuenta con ese correo.");
}

consulta(
    "INSERT INTO usuarios (nombre, correo, telefono, contrasena, rol) VALUES (?, ?, ?, ?, ?)",
    [$nombre, $correo, $telefono, password_hash($password, PASSWORD_DEFAULT), $tipo]
);
$idUsuario = ultimoId();

// Ficha ligada a la cuenta: propietario (vendedor) o prospecto (cliente)
if ($tipo === "propietario") {
    consulta(
        "INSERT INTO propietarios (id_usuario, nombre, telefono, correo, observaciones)
         VALUES (?, ?, ?, ?, 'Registrado desde el portal web.')",
        [$idUsuario, $nombre, $telefono, $correo]
    );
} else {
    consulta(
        "INSERT INTO prospectos (id_usuario, nombre, telefono, correo, medio_contacto, operacion)
         VALUES (?, ?, ?, ?, 'Portal web', 'Compra')",
        [$idUsuario, $nombre, $telefono, $correo]
    );
}

// Iniciar sesión directamente
$_SESSION["usuario"] = ["id" => $idUsuario, "nombre" => $nombre, "rol" => $tipo];

responder($_SESSION["usuario"]);
