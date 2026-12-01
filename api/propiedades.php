<?php
/* ==========================================
   PROPIEDADES
   GET  ?accion=listar
   GET  ?accion=detalle&id=CASA001
   POST accion=registrar  (asesor, con fotos y documentos)
   POST accion=estado     (administrador: aprobar / rechazar)
   POST accion=asignar    (gerente: cambiar asesor)
========================================== */

require "conexion.php";

$u = usuario();

$SQL_BASE = "
    SELECT p.*, a.nombre AS asesor, pr.nombre AS propietario,
           pr.telefono AS tel_propietario, pr.correo AS correo_propietario,
           (SELECT ruta FROM imagenes_propiedad i
             WHERE i.id_propiedad = p.id_propiedad ORDER BY id_imagen LIMIT 1) AS imagen
    FROM propiedades p
    JOIN propietarios pr ON pr.id_propietario = p.id_propietario
    LEFT JOIN usuarios a ON a.id_usuario = p.id_asesor";

// Filtro según el perfil: cada quien ve solo lo que le corresponde
function filtroPerfil() {
    $u = usuario();
    switch ($u["rol"]) {
        case "asesor":      return [" WHERE p.id_asesor = ?", [$u["id"]]];
        case "propietario": return [" WHERE p.id_propietario = ?", [miPropietario()]];
        case "cliente":     return [" WHERE p.estado = 'Disponible'", []];
        default:            return [" WHERE 1 = 1", []];
    }
}

// Convierte la fila de la base al formato que usa el frontend
function formato($p) {
    $datos = [
        "clave"        => $p["clave"],
        "nombre"       => $p["nombre"],
        "tipo"         => $p["tipo_inmueble"],
        "operacion"    => $p["tipo_operacion"],
        "precio"       => (float) $p["precio"],
        "estado"       => $p["estado"],
        "ciudad"       => $p["ciudad"],
        "colonia"      => $p["colonia"],
        "habitaciones" => (int) $p["habitaciones"],
        "banos"        => (float) $p["banos"],
        "terreno"      => (float) $p["superficie_terreno"],
        "construccion" => (float) $p["superficie_construccion"],
        "descripcion"  => $p["descripcion"],
        "imagen"       => $p["imagen"]
    ];

    // El cliente no ve información interna ni datos del propietario
    if (usuario()["rol"] !== "cliente") {
        $datos += [
            "direccion"     => $p["calle_numero"],
            "cp"            => $p["codigo_postal"],
            "asesor"        => $p["asesor"],
            "idAsesor"      => (int) $p["id_asesor"],
            "propietarioId" => codigo("PROP", $p["id_propietario"]),
            "propietario"   => $p["propietario"],
            "telefono"      => $p["tel_propietario"],
            "correo"        => $p["correo_propietario"],
            "exclusividad"  => $p["exclusividad"],
            "avaluo"        => $p["valor_avaluo"] !== null ? (float) $p["valor_avaluo"] : null,
            "deposito"      => $p["deposito"] !== null ? (float) $p["deposito"] : null,
            "vigencia"      => $p["vigencia_contrato"],
            "incremento"    => $p["incremento_renta"],
            "requisitos"    => $p["requisitos_inquilino"],
            "observaciones" => $p["observaciones"],
            "visitas"       => (int) $p["visitas"]
        ];
    }
    return $datos;
}


/* ---------- LISTAR ---------- */

if (accion() === "listar") {
    [$where, $parametros] = filtroPerfil();
    $filas = todos($SQL_BASE . $where . " ORDER BY p.id_propiedad", $parametros);
    responder(array_map("formato", $filas));
}


/* ---------- DETALLE ---------- */

if (accion() === "detalle") {
    [$where, $parametros] = filtroPerfil();
    $parametros[] = strtoupper(dato("id") ?? "");
    $p = uno($SQL_BASE . $where . " AND p.clave = ?", $parametros);

    if (!$p) error("No existe o no tienes acceso a esta propiedad.", 404);

    $datos = formato($p);
    $datos["imagenes"] = array_column(
        todos("SELECT ruta FROM imagenes_propiedad WHERE id_propiedad = ? ORDER BY id_imagen", [$p["id_propiedad"]]),
        "ruta"
    );

    if ($u["rol"] !== "cliente") {
        $datos["documentos"] = todos(
            "SELECT id_documento AS id, nombre, estado, archivo
             FROM documentos_propiedad WHERE id_propiedad = ?",
            [$p["id_propiedad"]]
        );
    }
    responder($datos);
}


/* ---------- REGISTRAR (ASESOR) ---------- */

if (accion() === "registrar") {
    exigir("asesor");

    $tipos = [
        "casa" => ["Casa", "CASA"], "departamento" => ["Departamento", "DEP"],
        "terreno" => ["Terreno", "TER"], "local" => ["Local comercial", "LOC"],
        "oficina" => ["Oficina", "OFI"], "otro" => ["Otro", "INM"]
    ];
    [$tipo, $prefijo] = $tipos[dato("tipoInmueble")] ?? ["Otro", "INM"];
    $operacion = dato("operacion") === "renta" ? "Renta" : "Venta";

    // Buscar al propietario por teléfono; si no existe se registra
    $idPropietario = valor("SELECT id_propietario FROM propietarios WHERE telefono = ?", [dato("telefonoPropietario")]);
    if (!$idPropietario) {
        consulta(
            "INSERT INTO propietarios (id_asesor, nombre, telefono, correo) VALUES (?, ?, ?, ?)",
            [$u["id"], dato("nombrePropietario"), dato("telefonoPropietario"), dato("correoPropietario")]
        );
        $idPropietario = ultimoId();
    }

    // Clave: la que escribió el asesor o una automática (CASA004, DEP005...)
    $clave = strtoupper(dato("claveInmueble") ?? "");
    if ($clave === "" || valor("SELECT COUNT(*) FROM propiedades WHERE clave = ?", [$clave])) {
        $siguiente = (int) valor("SELECT IFNULL(MAX(id_propiedad), 0) + 1 FROM propiedades");
        $clave = codigo($prefijo, $siguiente);
    }

    consulta(
        "INSERT INTO propiedades
            (clave, id_propietario, id_asesor, nombre, tipo_inmueble, tipo_operacion, ciudad, colonia,
             calle_numero, codigo_postal, habitaciones, banos, superficie_terreno, superficie_construccion,
             descripcion, precio, exclusividad, valor_avaluo, deposito, vigencia_contrato,
             incremento_renta, requisitos_inquilino, observaciones)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
            $clave, $idPropietario, $u["id"], dato("nombreInmueble"), $tipo, $operacion,
            dato("ciudad"), dato("colonia"), dato("direccion"), dato("codigoPostal"),
            dato("habitaciones"), dato("banos"), dato("superficieTerreno"), dato("superficieConstruccion"),
            dato("descripcion"),
            $operacion === "Venta" ? dato("precioVenta") : dato("rentaMensual"),
            dato("exclusividad") === "si" ? "Sí" : (dato("exclusividad") === "no" ? "No" : null),
            dato("avaluoVenta"), dato("deposito"), dato("vigencia"), dato("incremento"),
            dato("requisitos"), dato("observaciones")
        ]
    );
    $idPropiedad = ultimoId();

    // Guardar fotografías en assets/img/propiedades/CLAVE/
    $fotos = guardarArchivos("fotografias", "../assets/img/propiedades/$clave/", ["jpg", "jpeg", "png", "webp"]);
    foreach ($fotos as $archivo) {
        consulta("INSERT INTO imagenes_propiedad (id_propiedad, ruta) VALUES (?, ?)", [$idPropiedad, "$clave/$archivo"]);
    }

    // Guardar documentos en assets/documentos/CLAVE/ (quedan pendientes de revisión)
    $docs = guardarArchivos("documentos", "../assets/documentos/$clave/", ["pdf", "jpg", "jpeg", "png"]);
    foreach ($docs as $archivo) {
        consulta(
            "INSERT INTO documentos_propiedad (id_propiedad, nombre, estado, archivo) VALUES (?, ?, 'Pendiente', ?)",
            [$idPropiedad, $archivo, "$clave/$archivo"]
        );
    }

    responder(["ok" => true, "clave" => $clave]);
}


/* ---------- APROBAR / RECHAZAR (ADMINISTRADOR) ---------- */

if (accion() === "estado") {
    exigir("administrador");
    $estado = dato("estado");
    if (!in_array($estado, ["Disponible", "Rechazada", "Pendiente de revisión"])) {
        error("Estado no válido.");
    }
    consulta("UPDATE propiedades SET estado = ? WHERE clave = ?", [$estado, dato("id")]);
    responder(["ok" => true]);
}


/* ---------- ASIGNAR ASESOR (GERENTE) ---------- */

if (accion() === "asignar") {
    exigir("gerente");
    consulta("UPDATE propiedades SET id_asesor = ? WHERE clave = ?", [dato("idAsesor"), dato("id")]);
    responder(["ok" => true]);
}

error("Acción no válida.");


/* ---------- SUBIR ARCHIVOS ---------- */

// Guarda los archivos de un <input type="file" name="campo[]" multiple>
function guardarArchivos($campo, $carpeta, $extensiones) {
    $guardados = [];
    if (empty($_FILES[$campo]["name"][0])) return $guardados;

    if (!is_dir($carpeta)) mkdir($carpeta, 0777, true);

    foreach ($_FILES[$campo]["name"] as $i => $nombre) {
        $extension = strtolower(pathinfo($nombre, PATHINFO_EXTENSION));
        if ($_FILES[$campo]["error"][$i] !== UPLOAD_ERR_OK || !in_array($extension, $extensiones)) continue;

        // Nombre seguro: solo letras, números, guiones y puntos
        $limpio = preg_replace("/[^A-Za-z0-9._-]/", "_", basename($nombre));
        $limpio = time() . "_" . $i . "_" . $limpio;

        if (move_uploaded_file($_FILES[$campo]["tmp_name"][$i], $carpeta . $limpio)) {
            $guardados[] = $limpio;
        }
    }
    return $guardados;
}
