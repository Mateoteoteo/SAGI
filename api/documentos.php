<?php
/* ==========================================
   DOCUMENTOS DE PROPIEDADES (ADMINISTRADOR)
   GET  ?accion=listar
   POST accion=recibir&id=5
========================================== */

require "conexion.php";

exigir("administrador");

if (accion() === "listar") {
    responder(todos(
        "SELECT d.id_documento AS id, d.nombre, d.estado, d.archivo,
                p.clave AS propiedad, pr.nombre AS propietario
         FROM documentos_propiedad d
         JOIN propiedades p   ON p.id_propiedad = d.id_propiedad
         JOIN propietarios pr ON pr.id_propietario = p.id_propietario
         ORDER BY d.estado DESC, p.clave"
    ));
}

if (accion() === "recibir") {
    consulta("UPDATE documentos_propiedad SET estado = 'Recibido' WHERE id_documento = ?", [dato("id")]);
    responder(["ok" => true]);
}

error("Acción no válida.");
