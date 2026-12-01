<?php
/* ==========================================
   PROSPECTOS (ASESOR)
   GET  ?accion=listar
   GET  ?accion=detalle&id=PROS001  (historial, próxima actividad y propiedades sugeridas)
   POST accion=registrar
   POST accion=actividad   (actividad realizada)
   POST accion=proxima     (actividad programada)
========================================== */

require "conexion.php";

$u = exigir("asesor");

function formato($p) {
    return [
        "id"             => codigo("PROS", $p["id_prospecto"]),
        "nombre"         => $p["nombre"],
        "telefono"       => $p["telefono"],
        "correo"         => $p["correo"],
        "medio"          => $p["medio_contacto"],
        "operacion"      => $p["operacion"],
        "tipo"           => $p["tipo_propiedad"],
        "ciudad"         => $p["ciudad_interes"],
        "colonia"        => $p["zona_interes"],
        "presupuestoMin" => $p["presupuesto_min"] !== null ? (float) $p["presupuesto_min"] : null,
        "presupuestoMax" => $p["presupuesto_max"] !== null ? (float) $p["presupuesto_max"] : null,
        "habitaciones"   => $p["habitaciones"],
        "banos"          => $p["banos"],
        "observaciones"  => $p["comentarios"],
        "estado"         => $p["estado"]
    ];
}

// Busca el prospecto y verifica que pertenezca al asesor
function prospecto($clave) {
    $p = uno("SELECT * FROM prospectos WHERE id_prospecto = ? AND id_asesor = ?", [numero($clave), usuario()["id"]]);
    if (!$p) error("No se encontró el prospecto.", 404);
    return $p;
}


if (accion() === "listar") {
    responder(array_map("formato", todos(
        "SELECT * FROM prospectos WHERE id_asesor = ? ORDER BY id_prospecto", [$u["id"]]
    )));
}

if (accion() === "detalle") {
    $p = prospecto(dato("id"));
    $datos = formato($p);

    $datos["historial"] = todos(
        "SELECT a.fecha, TIME_FORMAT(a.hora, '%H:%i') AS hora, a.tipo, a.resultado, a.descripcion,
                u.nombre AS responsable
         FROM actividades_prospecto a LEFT JOIN usuarios u ON u.id_usuario = a.id_responsable
         WHERE a.id_prospecto = ? AND a.programada = 0
         ORDER BY a.fecha DESC, a.hora DESC",
        [$p["id_prospecto"]]
    );

    $datos["proxima"] = uno(
        "SELECT tipo, fecha, TIME_FORMAT(hora, '%H:%i') AS hora, descripcion
         FROM actividades_prospecto
         WHERE id_prospecto = ? AND programada = 1 AND fecha >= CURDATE()
         ORDER BY fecha LIMIT 1",
        [$p["id_prospecto"]]
    );

    // Propiedades disponibles que coinciden con lo que busca
    $operacion = $p["operacion"] === "Renta" ? "Renta" : "Venta";
    $datos["sugeridas"] = todos(
        "SELECT clave, nombre, ciudad, precio, estado FROM propiedades
         WHERE estado = 'Disponible' AND tipo_operacion = ?
           AND (? IS NULL OR precio <= ?)
         ORDER BY precio",
        [$operacion, $p["presupuesto_max"], $p["presupuesto_max"]]
    );

    responder($datos);
}

if (accion() === "registrar") {
    consulta(
        "INSERT INTO prospectos (id_asesor, nombre, telefono, correo, medio_contacto, operacion,
            tipo_propiedad, ciudad_interes, zona_interes, presupuesto_min, presupuesto_max,
            habitaciones, banos, comentarios)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
            $u["id"], dato("nombre"), dato("telefono"), dato("correo"), dato("medio"), dato("operacion"),
            dato("tipo"), dato("ciudad"), dato("zona"), dato("presupuestoMin"), dato("presupuestoMax"),
            dato("habitaciones"), dato("banos"), dato("comentarios")
        ]
    );
    responder(["ok" => true, "id" => codigo("PROS", ultimoId())]);
}

if (accion() === "actividad") {
    $p = prospecto(dato("id"));
    consulta(
        "INSERT INTO actividades_prospecto (id_prospecto, id_responsable, tipo, fecha, hora, resultado, descripcion)
         VALUES (?, ?, ?, ?, ?, ?, ?)",
        [$p["id_prospecto"], $u["id"], dato("tipo"), dato("fecha"), dato("hora"), dato("resultado"), dato("descripcion")]
    );

    // Actualizar el estado del prospecto según el resultado
    $estado = in_array(dato("resultado"), ["Interesado", "No interesado"]) ? dato("resultado") : "En seguimiento";
    if ($p["estado"] !== "Convertido") {
        consulta("UPDATE prospectos SET estado = ? WHERE id_prospecto = ?", [$estado, $p["id_prospecto"]]);
    }
    responder(["ok" => true]);
}

if (accion() === "proxima") {
    $p = prospecto(dato("id"));
    consulta(
        "INSERT INTO actividades_prospecto (id_prospecto, id_responsable, tipo, fecha, hora, descripcion, programada)
         VALUES (?, ?, ?, ?, ?, ?, 1)",
        [$p["id_prospecto"], $u["id"], dato("tipo"), dato("fecha"), dato("hora"), dato("descripcion")]
    );
    responder(["ok" => true]);
}

error("Acción no válida.");
