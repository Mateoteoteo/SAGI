<?php
/* ==========================================
   CITAS
   GET  ?accion=listar
   GET  ?accion=detalle&id=CIT001          (asesor)
   GET  ?accion=opciones                   (asesor: listas para reg_cita)
   POST accion=registrar                   (asesor)
   POST accion=solicitar                   (cliente)
   POST accion=estado&id=CIT001&estado=... (asesor; cliente solo cancelar)
========================================== */

require "conexion.php";

$u = usuario();

$SQL_BASE = "
    SELECT c.*, p.clave AS propiedad, p.nombre AS propiedad_nombre, a.nombre AS asesor,
           COALESCE(pr.nombre, po.nombre) AS cliente
    FROM citas c
    LEFT JOIN propiedades p   ON p.id_propiedad = c.id_propiedad
    LEFT JOIN usuarios a      ON a.id_usuario = c.id_asesor
    LEFT JOIN prospectos pr   ON pr.id_prospecto = c.id_prospecto
    LEFT JOIN propietarios po ON po.id_propietario = c.id_propietario";

function filtroPerfil() {
    $u = usuario();
    switch ($u["rol"]) {
        case "asesor":      return [" WHERE c.id_asesor = ?", [$u["id"]]];
        case "cliente":     return [" WHERE c.id_prospecto = ?", [miProspecto()]];
        case "propietario": return [" WHERE p.id_propietario = ? AND c.tipo_cliente = 'Prospecto'", [miPropietario()]];
        default:            return [" WHERE 1 = 1", []];
    }
}

function formato($c) {
    $datos = [
        "id"              => codigo("CIT", $c["id_cita"]),
        "tipo"            => $c["tipo"],
        "propiedad"       => $c["propiedad"],
        "propiedadNombre" => $c["propiedad_nombre"],
        "fecha"           => $c["fecha"],
        "hora"            => substr($c["hora"], 0, 5),
        "asesor"          => $c["asesor"],
        "estado"          => $c["estado"]
    ];
    // El propietario no ve quién es el cliente
    if (usuario()["rol"] !== "propietario") {
        $datos += [
            "cliente"       => $c["cliente"],
            "tipoCliente"   => $c["tipo_cliente"],
            "clienteId"     => $c["tipo_cliente"] === "Propietario"
                                 ? codigo("PROP", $c["id_propietario"])
                                 : codigo("PROS", $c["id_prospecto"]),
            "lugar"         => $c["lugar"],
            "direccion"     => $c["direccion"],
            "observaciones" => $c["observaciones"]
        ];
    }
    return $datos;
}


if (accion() === "listar") {
    [$where, $parametros] = filtroPerfil();
    responder(array_map("formato", todos($SQL_BASE . $where . " ORDER BY c.fecha DESC, c.hora", $parametros)));
}

if (accion() === "detalle") {
    exigir("asesor");
    $c = uno($SQL_BASE . " WHERE c.id_cita = ? AND c.id_asesor = ?", [numero(dato("id")), $u["id"]]);
    if (!$c) error("No se encontró la cita.", 404);
    responder(formato($c));
}

// Listas para los <select> del formulario de citas
if (accion() === "opciones") {
    exigir("asesor");
    responder([
        "Prospecto" => array_map(fn($f) => ["id" => codigo("PROS", $f["id_prospecto"]), "nombre" => $f["nombre"]],
            todos("SELECT id_prospecto, nombre FROM prospectos WHERE id_asesor = ? ORDER BY nombre", [$u["id"]])),
        "Propietario" => array_map(fn($f) => ["id" => codigo("PROP", $f["id_propietario"]), "nombre" => $f["nombre"]],
            todos("SELECT id_propietario, nombre FROM propietarios WHERE id_asesor = ? ORDER BY nombre", [$u["id"]])),
        "propiedades" => todos("SELECT clave, nombre FROM propiedades WHERE id_asesor = ? ORDER BY clave", [$u["id"]])
    ]);
}

if (accion() === "registrar") {
    exigir("asesor");
    $tipoCliente = dato("tipoCliente") === "Propietario" ? "Propietario" : "Prospecto";
    $idCliente = numero(dato("clienteCita"));
    $idPropiedad = valor("SELECT id_propiedad FROM propiedades WHERE clave = ?", [dato("propiedadCita")]) ?: null;

    consulta(
        "INSERT INTO citas (id_asesor, tipo_cliente, id_prospecto, id_propietario, id_propiedad,
                            tipo, fecha, hora, lugar, direccion, observaciones, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Programada')",
        [
            $u["id"], $tipoCliente,
            $tipoCliente === "Prospecto" ? $idCliente : null,
            $tipoCliente === "Propietario" ? $idCliente : null,
            $idPropiedad, dato("tipoCita"), dato("fechaCita"), dato("horaCita"),
            dato("lugarCita"), dato("direccionCita"), dato("observacionesCita")
        ]
    );
    responder(["ok" => true, "id" => codigo("CIT", ultimoId())]);
}

// El cliente pide una visita desde el catálogo; el asesor de la propiedad la confirma
if (accion() === "solicitar") {
    exigir("cliente");
    $p = uno("SELECT id_propiedad, id_asesor, calle_numero FROM propiedades WHERE clave = ? AND estado = 'Disponible'", [dato("propiedad")]);
    if (!$p) error("La propiedad no está disponible.");

    consulta(
        "INSERT INTO citas (id_asesor, tipo_cliente, id_prospecto, id_propiedad, tipo, fecha, hora,
                            lugar, direccion, observaciones, estado)
         VALUES (?, 'Prospecto', ?, ?, 'Visita', ?, ?, 'Inmueble', ?, ?, 'Pendiente')",
        [$p["id_asesor"], miProspecto(), $p["id_propiedad"], dato("fecha"), dato("hora"),
         $p["calle_numero"], dato("comentario")]
    );
    responder(["ok" => true]);
}

if (accion() === "estado") {
    $estado = dato("estado");
    $id = numero(dato("id"));

    if ($u["rol"] === "cliente") {
        if ($estado !== "Cancelada") error("Solo puedes cancelar tus citas.", 403);
        consulta("UPDATE citas SET estado = 'Cancelada' WHERE id_cita = ? AND id_prospecto = ?", [$id, miProspecto()]);
    } else {
        exigir("asesor");
        if (!in_array($estado, ["Programada", "Completada", "Cancelada"])) error("Estado no válido.");
        consulta("UPDATE citas SET estado = ? WHERE id_cita = ? AND id_asesor = ?", [$estado, $id, $u["id"]]);

        // Una visita completada suma una visita a la propiedad
        if ($estado === "Completada") {
            consulta("UPDATE propiedades SET visitas = visitas + 1
                      WHERE id_propiedad = (SELECT id_propiedad FROM citas WHERE id_cita = ? AND tipo = 'Visita')", [$id]);
        }
    }
    responder(["ok" => true]);
}

error("Acción no válida.");
