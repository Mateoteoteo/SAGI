<?php
/* ==========================================
   CERRAR SESIÓN
========================================== */

require "conexion.php";

session_destroy();
responder(["ok" => true]);
