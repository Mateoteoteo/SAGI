<?php
/* ==========================================
   REPORTES (GERENTE)
   GET ?accion=ventas → monto de operaciones por mes (últimos 6 meses)
========================================== */

require "conexion.php";

exigir("gerente");

if (accion() === "ventas") {
    responder(todos(
        "SELECT DATE_FORMAT(fecha_inicio, '%Y-%m') AS mes,
                SUM(precio_acordado) AS monto,
                COUNT(*) AS operaciones
         FROM operaciones
         WHERE estado <> 'Cancelada'
           AND fecha_inicio >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
         GROUP BY mes ORDER BY mes"
    ));
}

error("Acción no válida.");
