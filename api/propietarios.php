<?php
/* ==========================================
   PROPIETARIOS (ASESOR)
   GET  ?accion=listar
   GET  ?accion=detalle&id=PROP001  (incluye sus propiedades)
   POST accion=registrar
========================================== */

require "conexion.php";

$u = exigir("asesor");

function formato($p) {
    return [
        "id"             => codigo("PROP", $p["id_propietario"]),
        "nombre"         => $p["nombre"],
        "telefono"       => $p["telefono"],
        "correo"         => $p["correo"],
        "rfc"            => $p["rfc"],
        "identificacion" => $p["tipo_identificacion"],
        "direccion"      => $p["calle_numero"],
        "colonia"        => $p["colonia"],
        "ciudad"         => $p["ciudad"],
        "cp"             => $p["codigo_postal"],
        "observaciones"  => $p["observaciones"],
        "registro"       => substr($p["fecha_registro"], 0, 10),
        "propiedades"    => (int) ($p["total_propiedades"] ?? 0)
    ];
}

$SQL_BASE = "
    SELECT pr.*, (SELECT COUNT(*) FROM propiedades p WHERE p.id_propietario = pr.id_propietario) AS total_propiedades
    FROM propietarios pr
    WHERE pr.id_asesor = ?";


if (accion() === "listar") {
    responder(array_map("formato", todos($SQL_BASE . " ORDER BY pr.id_propietario", [$u["id"]])));
}

if (accion() === "detalle") {
    $p = uno($SQL_BASE . " AND pr.id_propietario = ?", [$u["id"], numero(dato("id"))]);
    if (!$p) error("No se encontró el propietario.", 404);

    $datos = formato($p);
    $datos["listaPropiedades"] = todos(
        "SELECT clave, nombre, tipo_operacion AS operacion, precio, estado
         FROM propiedades WHERE id_propietario = ?",
        [$p["id_propietario"]]
    );
    responder($datos);
}

if (accion() === "registrar") {
    consulta(
        "INSERT INTO propietarios (id_asesor, nombre, telefono, correo, rfc, tipo_identificacion,
            calle_numero, colonia, ciudad, codigo_postal, observaciones)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
            $u["id"], dato("nombre"), dato("telefono"), dato("correo"), dato("rfc"), dato("identificacion"),
            dato("direccion"), dato("colonia"), dato("ciudad"), dato("cp"), dato("observaciones")
        ]
    );
    responder(["ok" => true, "id" => codigo("PROP", ultimoId())]);
}

error("Acción no válida.");
