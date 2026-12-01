<?php
/* ==========================================
   CONEXIÓN Y FUNCIONES COMUNES DE LA API
   Todos los archivos de la API incluyen este.
========================================== */

session_start();
header("Content-Type: application/json; charset=utf-8");

// Datos de conexión (los de XAMPP por defecto)
$db = new PDO(
    "mysql:host=localhost;dbname=sagi;charset=utf8mb4",
    "root",
    "",
    [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]
);

// Cualquier error de base de datos se devuelve como JSON
set_exception_handler(function ($e) {
    http_response_code(500);
    echo json_encode(["error" => "Error del servidor: " . $e->getMessage()]);
});


/* ---------- RESPUESTAS ---------- */

function responder($datos) {
    echo json_encode($datos);
    exit;
}

function error($mensaje, $codigo = 400) {
    http_response_code($codigo);
    responder(["error" => $mensaje]);
}


/* ---------- SESIÓN Y PERMISOS ---------- */

// Usuario que inició sesión, o error 401 si no hay sesión
function usuario() {
    if (empty($_SESSION["usuario"])) {
        error("Debes iniciar sesión.", 401);
    }
    return $_SESSION["usuario"];
}

// Detiene la petición si el perfil no está en la lista
function exigir(...$roles) {
    $u = usuario();
    if (!in_array($u["rol"], $roles)) {
        error("Tu perfil no tiene permiso para esta acción.", 403);
    }
    return $u;
}


/* ---------- PARÁMETROS ---------- */

// Toma un valor de GET o POST; cadena vacía se vuelve null
function dato($nombre) {
    $valor = $_POST[$nombre] ?? $_GET[$nombre] ?? null;
    if (is_string($valor)) $valor = trim($valor);
    return $valor === "" ? null : $valor;
}

function accion() {
    return dato("accion");
}

// "PROS003" → 3
function numero($clave) {
    return (int) preg_replace("/\D/", "", $clave ?? "");
}

// (PROS, 3) → "PROS003"
function codigo($prefijo, $id) {
    return $prefijo . str_pad($id, 3, "0", STR_PAD_LEFT);
}


/* ---------- CONSULTAS RÁPIDAS ---------- */

function consulta($sql, $parametros = []) {
    global $db;
    $sentencia = $db->prepare($sql);
    $sentencia->execute($parametros);
    return $sentencia;
}

function todos($sql, $parametros = []) {
    return consulta($sql, $parametros)->fetchAll();
}

function uno($sql, $parametros = []) {
    return consulta($sql, $parametros)->fetch() ?: null;
}

function valor($sql, $parametros = []) {
    return consulta($sql, $parametros)->fetchColumn();
}

function ultimoId() {
    global $db;
    return (int) $db->lastInsertId();
}


/* ---------- REGISTROS LIGADOS AL USUARIO ---------- */

// id_propietario del usuario con perfil propietario
function miPropietario() {
    return (int) valor("SELECT id_propietario FROM propietarios WHERE id_usuario = ?", [usuario()["id"]]);
}

// id_prospecto del usuario con perfil cliente (lo crea si no existe)
function miProspecto() {
    $u = usuario();
    $id = valor("SELECT id_prospecto FROM prospectos WHERE id_usuario = ?", [$u["id"]]);
    if ($id) return (int) $id;

    $datos = uno("SELECT nombre, telefono, correo FROM usuarios WHERE id_usuario = ?", [$u["id"]]);
    consulta(
        "INSERT INTO prospectos (id_usuario, nombre, telefono, correo, medio_contacto, operacion)
         VALUES (?, ?, ?, ?, 'Portal web', 'Compra')",
        [$u["id"], $datos["nombre"], $datos["telefono"] ?? "", $datos["correo"]]
    );
    return ultimoId();
}
