<?php
/* ==========================================
   USUARIOS
   GET  ?accion=listar            (administrador)
   POST accion=registrar          (administrador)
   POST accion=activar&id=USR003  (administrador: activa / desactiva)
   GET  ?accion=asesores          (gerente y administrador)
   GET  ?accion=perfil            (cualquier usuario: sus datos)
   POST accion=perfil             (cualquier usuario: editar sus datos)
========================================== */

require "conexion.php";

$u = usuario();
$ROLES = ["gerente", "administrador", "asesor", "propietario", "cliente"];

if (accion() === "listar") {
    exigir("administrador");
    $filas = todos("SELECT id_usuario, nombre, correo, rol, activo FROM usuarios ORDER BY id_usuario");
    responder(array_map(fn($f) => [
        "id"     => codigo("USR", $f["id_usuario"]),
        "nombre" => $f["nombre"],
        "correo" => $f["correo"],
        "rol"    => $f["rol"],
        "activo" => (bool) $f["activo"]
    ], $filas));
}

if (accion() === "registrar") {
    exigir("administrador");
    if (!in_array(dato("rol"), $ROLES)) error("Perfil no válido.");
    if (valor("SELECT COUNT(*) FROM usuarios WHERE correo = ?", [dato("correo")])) {
        error("Ya existe un usuario con ese correo.");
    }
    consulta(
        "INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)",
        [dato("nombre"), dato("correo"), password_hash(dato("clave"), PASSWORD_DEFAULT), dato("rol")]
    );
    responder(["ok" => true]);
}

if (accion() === "activar") {
    exigir("administrador");
    $id = numero(dato("id"));
    if ($id === $u["id"]) error("No puedes desactivar tu propia cuenta.");
    consulta("UPDATE usuarios SET activo = NOT activo WHERE id_usuario = ?", [$id]);
    responder(["ok" => true]);
}

// Desempeño de cada asesor (la usa el gerente para reportes y para asignar)
if (accion() === "asesores") {
    exigir("gerente", "administrador");
    responder(todos(
        "SELECT u.id_usuario AS id, u.nombre, u.activo,
            (SELECT COUNT(*) FROM propiedades p WHERE p.id_asesor = u.id_usuario) AS propiedades,
            (SELECT COUNT(*) FROM prospectos  p WHERE p.id_asesor = u.id_usuario) AS prospectos,
            (SELECT COUNT(*) FROM citas       c WHERE c.id_asesor = u.id_usuario) AS citas,
            (SELECT COUNT(*) FROM operaciones o WHERE o.id_asesor = u.id_usuario AND o.estado = 'Concluida') AS cerradas,
            (SELECT IFNULL(SUM(comision), 0) FROM operaciones o
              WHERE o.id_asesor = u.id_usuario AND o.estado <> 'Cancelada') AS comisiones
         FROM usuarios u WHERE u.rol = 'asesor' ORDER BY u.nombre"
    ));
}

if (accion() === "perfil") {
    if ($_SERVER["REQUEST_METHOD"] === "POST") {
        consulta("UPDATE usuarios SET nombre = ?, correo = ?, telefono = ? WHERE id_usuario = ?",
            [dato("nombre"), dato("correo"), dato("telefono"), $u["id"]]);
        $_SESSION["usuario"]["nombre"] = dato("nombre");
        responder(["ok" => true]);
    }
    responder(uno("SELECT nombre, correo, telefono, rol FROM usuarios WHERE id_usuario = ?", [$u["id"]]));
}

error("Acción no válida.");
