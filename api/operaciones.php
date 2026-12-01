<?php
/* ==========================================
   OPERACIONES DE VENTA / RENTA
   GET  ?accion=listar              (incluye etapas)
   GET  ?accion=detalle&id=OPE001   (etapas, documentos e historial)
   POST accion=estado&id=OPE001&estado=...  (administrador o asesor)
========================================== */

require "conexion.php";

$u = usuario();

$SQL_BASE = "
    SELECT o.*, p.clave, p.nombre AS propiedad_nombre, p.tipo_inmueble, p.ciudad, p.colonia,
           p.precio AS precio_publicado, p.tipo_operacion, pr.nombre AS cliente, a.nombre AS asesor
    FROM operaciones o
    JOIN propiedades p  ON p.id_propiedad = o.id_propiedad
    JOIN prospectos pr  ON pr.id_prospecto = o.id_prospecto
    LEFT JOIN usuarios a ON a.id_usuario = o.id_asesor";

function filtroPerfil() {
    $u = usuario();
    switch ($u["rol"]) {
        case "asesor":      return [" WHERE o.id_asesor = ?", [$u["id"]]];
        case "propietario": return [" WHERE p.id_propietario = ?", [miPropietario()]];
        case "cliente":     return [" WHERE o.id_prospecto = ?", [miProspecto()]];
        default:            return [" WHERE 1 = 1", []];
    }
}

function etapas($idOperacion) {
    return todos("SELECT etapa, descripcion, estado FROM etapas_operacion
                  WHERE id_operacion = ? ORDER BY orden", [$idOperacion]);
}

function formato($o) {
    $rol = usuario()["rol"];
    $datos = [
        "id"              => codigo("OPE", $o["id_operacion"]),
        "propiedad"       => $o["clave"],
        "propiedadNombre" => $o["propiedad_nombre"],
        "tipoInmueble"    => $o["tipo_inmueble"],
        "ubicacion"       => $o["colonia"] . ", " . $o["ciudad"],
        "precioPublicado" => (float) $o["precio_publicado"],
        "tipo"            => $o["tipo"],
        "monto"           => (float) $o["precio_acordado"],
        "asesor"          => $o["asesor"],
        "estado"          => $o["estado"],
        "inicio"          => $o["fecha_inicio"],
        "etapas"          => etapas($o["id_operacion"])
    ];
    // Comisiones y datos del cliente solo para el personal de CasaFast
    if (in_array($rol, ["asesor", "administrador", "gerente"])) {
        $datos += [
            "cliente"       => $o["cliente"],
            "clienteId"     => codigo("PROS", $o["id_prospecto"]),
            "comision"      => (float) $o["comision"],
            "proximaAccion" => $o["proxima_accion"],
            "observaciones" => $o["observaciones"]
        ];
    }
    return $datos;
}


if (accion() === "listar") {
    [$where, $parametros] = filtroPerfil();
    responder(array_map("formato", todos($SQL_BASE . $where . " ORDER BY o.fecha_inicio DESC", $parametros)));
}

if (accion() === "detalle") {
    exigir("asesor", "administrador", "gerente");
    [$where, $parametros] = filtroPerfil();
    $parametros[] = numero(dato("id"));
    $o = uno($SQL_BASE . $where . " AND o.id_operacion = ?", $parametros);
    if (!$o) error("No se encontró la operación.", 404);

    $datos = formato($o);
    $datos["documentos"] = todos(
        "SELECT documento, descripcion, estado FROM documentos_operacion WHERE id_operacion = ?",
        [$o["id_operacion"]]
    );
    $datos["historial"] = todos(
        "SELECT h.fecha, h.actividad, h.descripcion, u.nombre AS responsable
         FROM actividades_operacion h LEFT JOIN usuarios u ON u.id_usuario = h.id_responsable
         WHERE h.id_operacion = ? ORDER BY h.fecha",
        [$o["id_operacion"]]
    );
    responder($datos);
}

if (accion() === "estado") {
    exigir("administrador", "asesor");
    $estado = dato("estado");
    $id = numero(dato("id"));

    if (!in_array($estado, ["En proceso", "Pendiente de documentación", "Concluida", "Cancelada"])) {
        error("Estado no válido.");
    }

    // El asesor solo cambia sus propias operaciones
    $o = uno("SELECT * FROM operaciones WHERE id_operacion = ?", [$id]);
    if (!$o || ($u["rol"] === "asesor" && $o["id_asesor"] != $u["id"])) error("Operación no encontrada.", 404);

    consulta("UPDATE operaciones SET estado = ?, fecha_cierre = IF(? = 'Concluida', CURDATE(), NULL)
              WHERE id_operacion = ?", [$estado, $estado, $id]);

    // Al concluir, la propiedad queda vendida o rentada
    if ($estado === "Concluida") {
        consulta("UPDATE propiedades SET estado = ? WHERE id_propiedad = ?",
            [$o["tipo"] === "Renta" ? "Rentada" : "Vendida", $o["id_propiedad"]]);
    }

    consulta("INSERT INTO actividades_operacion (id_operacion, id_responsable, fecha, actividad, descripcion)
              VALUES (?, ?, CURDATE(), 'Cambio de estado', ?)", [$id, $u["id"], "Estado cambiado a: $estado"]);

    responder(["ok" => true]);
}

error("Acción no válida.");
