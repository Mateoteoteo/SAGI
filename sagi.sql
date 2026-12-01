-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 01-12-2026 a las 08:37:33
-- Versión del servidor: 10.11.19-MariaDB
-- Versión de PHP: 8.5.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `sagi`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `actividades_operacion`
--

CREATE TABLE `actividades_operacion` (
  `id_actividad` int(11) NOT NULL,
  `id_operacion` int(11) NOT NULL,
  `id_responsable` int(11) DEFAULT NULL,
  `fecha` date NOT NULL,
  `actividad` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `actividades_operacion`
--

INSERT INTO `actividades_operacion` (`id_actividad`, `id_operacion`, `id_responsable`, `fecha`, `actividad`, `descripcion`) VALUES
(1, 1, 3, '2026-11-20', 'Inicio de operación', 'Se inició el proceso de compraventa.'),
(2, 1, 3, '2026-11-22', 'Negociación', 'Se acordó el precio de la propiedad.'),
(3, 2, 4, '2026-11-22', 'Inicio de operación', 'Se inició el proceso de arrendamiento.'),
(4, 3, 3, '2026-10-30', 'Cierre', 'Se firmaron las escrituras.');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `actividades_prospecto`
--

CREATE TABLE `actividades_prospecto` (
  `id_actividad` int(11) NOT NULL,
  `id_prospecto` int(11) NOT NULL,
  `id_responsable` int(11) DEFAULT NULL,
  `tipo` varchar(30) NOT NULL,
  `fecha` date NOT NULL,
  `hora` time DEFAULT NULL,
  `resultado` varchar(40) DEFAULT NULL,
  `descripcion` text DEFAULT NULL,
  `programada` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `actividades_prospecto`
--

INSERT INTO `actividades_prospecto` (`id_actividad`, `id_prospecto`, `id_responsable`, `tipo`, `fecha`, `hora`, `resultado`, `descripcion`, `programada`) VALUES
(1, 1, 3, 'Llamada', '2026-11-21', '10:00:00', 'Contacto establecido', 'Se estableció contacto inicial con el prospecto.', 0),
(2, 1, 3, 'Mensaje', '2026-11-23', '12:30:00', 'Interesado', 'El prospecto confirmó su interés en CASA001.', 0),
(3, 1, 3, 'Visita', '2026-12-03', '10:00:00', NULL, 'Visita a CASA001.', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `citas`
--

CREATE TABLE `citas` (
  `id_cita` int(11) NOT NULL,
  `id_asesor` int(11) DEFAULT NULL,
  `tipo_cliente` varchar(15) NOT NULL,
  `id_prospecto` int(11) DEFAULT NULL,
  `id_propietario` int(11) DEFAULT NULL,
  `id_propiedad` int(11) DEFAULT NULL,
  `tipo` varchar(20) NOT NULL,
  `fecha` date NOT NULL,
  `hora` time NOT NULL,
  `lugar` varchar(20) DEFAULT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `estado` varchar(20) DEFAULT 'Programada'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `citas`
--

INSERT INTO `citas` (`id_cita`, `id_asesor`, `tipo_cliente`, `id_prospecto`, `id_propietario`, `id_propiedad`, `tipo`, `fecha`, `hora`, `lugar`, `direccion`, `observaciones`, `estado`) VALUES
(1, 3, 'Prospecto', 1, NULL, 1, 'Visita', '2026-12-03', '10:00:00', 'Inmueble', 'Av. Ejemplo #123', NULL, 'Cancelada'),
(2, 4, 'Prospecto', 2, NULL, 2, 'Visita', '2026-12-04', '12:00:00', 'Inmueble', 'Calle Hidalgo #456', NULL, 'Programada'),
(3, 3, 'Prospecto', 3, NULL, 3, 'Visita', '2026-11-25', '09:00:00', 'Inmueble', NULL, NULL, 'Completada'),
(4, 3, 'Prospecto', 1, NULL, 3, 'Visita', '2026-11-24', '16:00:00', 'Inmueble', NULL, 'El cliente canceló.', 'Cancelada'),
(5, 4, 'Propietario', NULL, 2, 2, 'Reunión', '2026-12-05', '11:00:00', 'Oficina', NULL, NULL, 'Programada');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `documentos_operacion`
--

CREATE TABLE `documentos_operacion` (
  `id_documento` int(11) NOT NULL,
  `id_operacion` int(11) NOT NULL,
  `documento` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `estado` varchar(20) DEFAULT 'Pendiente'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `documentos_operacion`
--

INSERT INTO `documentos_operacion` (`id_documento`, `id_operacion`, `documento`, `descripcion`, `estado`) VALUES
(1, 1, 'Identificación oficial', 'Identificación del cliente.', 'Recibido'),
(2, 1, 'Escrituras del inmueble', 'Documento que acredita la propiedad.', 'Pendiente'),
(3, 2, 'Identificación oficial', 'Identificación del cliente.', 'Recibido'),
(4, 2, 'Comprobante de domicilio', 'Para verificar el domicilio.', 'Pendiente'),
(5, 3, 'Escrituras del inmueble', 'Documento que acredita la propiedad.', 'Recibido');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `documentos_propiedad`
--

CREATE TABLE `documentos_propiedad` (
  `id_documento` int(11) NOT NULL,
  `id_propiedad` int(11) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `estado` varchar(20) DEFAULT 'Pendiente',
  `archivo` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `documentos_propiedad`
--

INSERT INTO `documentos_propiedad` (`id_documento`, `id_propiedad`, `nombre`, `estado`, `archivo`) VALUES
(1, 1, 'Identificación oficial.pdf', 'Recibido', 'CASA001/Identificacion.pdf'),
(2, 1, 'Escrituras.pdf', 'Pendiente', NULL),
(3, 1, 'Comprobante de domicilio.pdf', 'Recibido', NULL),
(4, 2, 'Identificación oficial.pdf', 'Recibido', NULL),
(5, 2, 'Contrato de arrendamiento.pdf', 'Pendiente', NULL),
(6, 3, 'Identificación oficial.pdf', 'Recibido', NULL),
(7, 3, 'Escrituras.pdf', 'Pendiente', NULL),
(8, 3, 'Avalúo.pdf', 'Recibido', NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `etapas_operacion`
--

CREATE TABLE `etapas_operacion` (
  `id_etapa` int(11) NOT NULL,
  `id_operacion` int(11) NOT NULL,
  `etapa` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `estado` varchar(20) DEFAULT 'Pendiente',
  `orden` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `etapas_operacion`
--

INSERT INTO `etapas_operacion` (`id_etapa`, `id_operacion`, `etapa`, `descripcion`, `estado`, `orden`) VALUES
(1, 1, 'Negociación', 'Acuerdo comercial entre las partes.', 'Completada', 1),
(2, 1, 'Documentación', 'Recopilación y revisión de documentos.', 'En proceso', 2),
(3, 1, 'Formalización', 'Firma de escrituras.', 'Pendiente', 3),
(4, 1, 'Cierre', 'Finalización de la operación.', 'Pendiente', 4),
(5, 2, 'Negociación', 'Acuerdo de las condiciones de arrendamiento.', 'Completada', 1),
(6, 2, 'Documentación', 'Documentos del arrendatario.', 'En proceso', 2),
(7, 2, 'Formalización', 'Firma del contrato de arrendamiento.', 'Pendiente', 3),
(8, 3, 'Negociación', 'Acuerdo comercial entre las partes.', 'Completada', 1),
(9, 3, 'Formalización', 'Firma de escrituras.', 'Completada', 2);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `imagenes_propiedad`
--

CREATE TABLE `imagenes_propiedad` (
  `id_imagen` int(11) NOT NULL,
  `id_propiedad` int(11) NOT NULL,
  `ruta` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `imagenes_propiedad`
--

INSERT INTO `imagenes_propiedad` (`id_imagen`, `id_propiedad`, `ruta`) VALUES
(1, 1, 'Casa001/Casa001.jpg'),
(2, 1, 'Casa001/Casa001(1).jpg'),
(3, 1, 'Casa001/Casa001(2).jpg'),
(4, 1, 'Casa001/Casa001(3).jpg'),
(5, 1, 'Casa001/Casa001(4).jpg'),
(6, 2, 'Casa002/Casa002.jpg'),
(7, 2, 'Casa002/Casa002(1).jpg'),
(8, 2, 'Casa002/Casa002(2).jpg'),
(9, 3, 'Casa003/Casa003.jpg'),
(10, 3, 'Casa003/Casa003(1).jpg'),
(11, 3, 'Casa003/Casa003(2).jpg'),
(12, 3, 'Casa003/Casa003(3).jpg'),
(13, 3, 'Casa003/Casa003(4).jpg');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `operaciones`
--

CREATE TABLE `operaciones` (
  `id_operacion` int(11) NOT NULL,
  `id_propiedad` int(11) NOT NULL,
  `id_prospecto` int(11) NOT NULL,
  `id_asesor` int(11) DEFAULT NULL,
  `tipo` varchar(10) NOT NULL,
  `precio_acordado` decimal(14,2) DEFAULT NULL,
  `comision` decimal(12,2) DEFAULT NULL,
  `estado` varchar(30) DEFAULT 'En proceso',
  `fecha_inicio` date DEFAULT NULL,
  `fecha_cierre` date DEFAULT NULL,
  `proxima_accion` text DEFAULT NULL,
  `observaciones` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `operaciones`
--

INSERT INTO `operaciones` (`id_operacion`, `id_propiedad`, `id_prospecto`, `id_asesor`, `tipo`, `precio_acordado`, `comision`, `estado`, `fecha_inicio`, `fecha_cierre`, `proxima_accion`, `observaciones`) VALUES
(1, 1, 1, 3, 'Venta', 2450000.00, 122500.00, 'En proceso', '2026-11-20', NULL, 'Solicitar y revisar los documentos pendientes.', 'Operación de compraventa en revisión.'),
(2, 2, 2, 4, 'Renta', 8000.00, 8000.00, 'En proceso', '2026-11-22', NULL, 'Solicitar el comprobante de domicilio.', 'Renta en negociación del contrato.'),
(3, 3, 4, 3, 'Venta', 1750000.00, 87500.00, 'Concluida', '2026-10-02', '2026-10-30', NULL, 'Operación concluida.');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `propiedades`
--

CREATE TABLE `propiedades` (
  `id_propiedad` int(11) NOT NULL,
  `clave` varchar(20) NOT NULL,
  `id_propietario` int(11) NOT NULL,
  `id_asesor` int(11) DEFAULT NULL,
  `nombre` varchar(150) NOT NULL,
  `tipo_inmueble` varchar(30) NOT NULL,
  `tipo_operacion` varchar(10) NOT NULL,
  `ciudad` varchar(100) NOT NULL,
  `colonia` varchar(100) NOT NULL,
  `calle_numero` varchar(150) NOT NULL,
  `codigo_postal` varchar(10) DEFAULT NULL,
  `habitaciones` int(11) DEFAULT NULL,
  `banos` decimal(3,1) DEFAULT NULL,
  `superficie_terreno` decimal(10,2) DEFAULT NULL,
  `superficie_construccion` decimal(10,2) DEFAULT NULL,
  `descripcion` text DEFAULT NULL,
  `precio` decimal(14,2) DEFAULT NULL,
  `exclusividad` varchar(5) DEFAULT NULL,
  `valor_avaluo` decimal(14,2) DEFAULT NULL,
  `deposito` decimal(12,2) DEFAULT NULL,
  `vigencia_contrato` varchar(50) DEFAULT NULL,
  `incremento_renta` varchar(50) DEFAULT NULL,
  `requisitos_inquilino` text DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `visitas` int(11) DEFAULT 0,
  `estado` varchar(30) DEFAULT 'Pendiente de revisión',
  `fecha_registro` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `propiedades`
--

INSERT INTO `propiedades` (`id_propiedad`, `clave`, `id_propietario`, `id_asesor`, `nombre`, `tipo_inmueble`, `tipo_operacion`, `ciudad`, `colonia`, `calle_numero`, `codigo_postal`, `habitaciones`, `banos`, `superficie_terreno`, `superficie_construccion`, `descripcion`, `precio`, `exclusividad`, `valor_avaluo`, `deposito`, `vigencia_contrato`, `incremento_renta`, `requisitos_inquilino`, `observaciones`, `visitas`, `estado`, `fecha_registro`) VALUES
(1, 'CASA001', 1, 3, 'Casa residencial', 'Casa', 'Venta', 'Culiacán', 'Las Quintas', 'Av. Ejemplo #123', '80060', 3, 2.0, 150.00, 120.00, 'Casa residencial en Las Quintas, con tres habitaciones, dos baños y amplios espacios para la convivencia familiar.', 2500000.00, 'Sí', 2450000.00, NULL, NULL, NULL, NULL, NULL, 6, 'Disponible', '2026-11-30 23:59:02'),
(2, 'DEP002', 2, 4, 'Departamento moderno', 'Departamento', 'Renta', 'Culiacán', 'Centro', 'Calle Hidalgo #456', '80000', 2, 1.0, 85.00, 85.00, 'Departamento moderno en el Centro, ideal para quien busca un espacio funcional cerca de servicios.', 8000.00, 'Sí', NULL, 8000.00, NULL, NULL, NULL, NULL, 4, 'Disponible', '2026-11-30 23:59:02'),
(3, 'CASA003', 1, 3, 'Casa familiar', 'Casa', 'Venta', 'Culiacán', 'Villa Verde', 'Blvd. Las Torres #789', '80100', 3, 2.0, 140.00, 110.00, 'Casa familiar en Villa Verde, con tres habitaciones, dos baños y espacios adecuados para una familia.', 1800000.00, 'No', 1750000.00, NULL, NULL, NULL, NULL, NULL, 2, 'Pendiente de revisión', '2026-11-30 23:59:02');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `propietarios`
--

CREATE TABLE `propietarios` (
  `id_propietario` int(11) NOT NULL,
  `id_usuario` int(11) DEFAULT NULL,
  `id_asesor` int(11) DEFAULT NULL,
  `nombre` varchar(100) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `correo` varchar(100) DEFAULT NULL,
  `rfc` varchar(13) DEFAULT NULL,
  `tipo_identificacion` varchar(30) DEFAULT NULL,
  `calle_numero` varchar(150) DEFAULT NULL,
  `colonia` varchar(100) DEFAULT NULL,
  `ciudad` varchar(100) DEFAULT NULL,
  `codigo_postal` varchar(10) DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `fecha_registro` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `propietarios`
--

INSERT INTO `propietarios` (`id_propietario`, `id_usuario`, `id_asesor`, `nombre`, `telefono`, `correo`, `rfc`, `tipo_identificacion`, `calle_numero`, `colonia`, `ciudad`, `codigo_postal`, `observaciones`, `fecha_registro`) VALUES
(1, 6, 3, 'Juan Pérez López', '667 123 4567', 'juan@ejemplo.com', 'PELJ850315ABC', 'INE', 'Av. Álvaro Obregón 125', 'Centro', 'Culiacán', '80000', 'Interesado en vender sus inmuebles.', '2026-11-30 23:59:02'),
(2, NULL, 4, 'María López', '667 987 6543', 'maria@ejemplo.com', 'LOMA900101XYZ', 'INE', 'Calle Hidalgo 456', 'Centro', 'Culiacán', '80000', NULL, '2026-11-30 23:59:02'),
(3, NULL, 3, 'Carlos Ramírez', '667 555 1234', 'carlos@ejemplo.com', NULL, 'Pasaporte', 'Blvd. Las Torres 789', 'Villa Verde', 'Culiacán', '80100', NULL, '2026-11-30 23:59:02');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `prospectos`
--

CREATE TABLE `prospectos` (
  `id_prospecto` int(11) NOT NULL,
  `id_usuario` int(11) DEFAULT NULL,
  `id_asesor` int(11) DEFAULT NULL,
  `nombre` varchar(100) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `correo` varchar(100) DEFAULT NULL,
  `medio_contacto` varchar(30) DEFAULT NULL,
  `operacion` varchar(10) NOT NULL,
  `tipo_propiedad` varchar(30) DEFAULT NULL,
  `ciudad_interes` varchar(100) DEFAULT NULL,
  `zona_interes` varchar(100) DEFAULT NULL,
  `presupuesto_min` decimal(14,2) DEFAULT NULL,
  `presupuesto_max` decimal(14,2) DEFAULT NULL,
  `habitaciones` varchar(15) DEFAULT NULL,
  `banos` varchar(15) DEFAULT NULL,
  `comentarios` text DEFAULT NULL,
  `estado` varchar(30) DEFAULT 'Nuevo',
  `fecha_registro` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `prospectos`
--

INSERT INTO `prospectos` (`id_prospecto`, `id_usuario`, `id_asesor`, `nombre`, `telefono`, `correo`, `medio_contacto`, `operacion`, `tipo_propiedad`, `ciudad_interes`, `zona_interes`, `presupuesto_min`, `presupuesto_max`, `habitaciones`, `banos`, `comentarios`, `estado`, `fecha_registro`) VALUES
(1, 7, 3, 'Roberto Sánchez', '667 111 2233', 'roberto@ejemplo.com', 'WhatsApp', 'Compra', 'Casa', 'Culiacán', 'Tres Ríos', 1500000.00, 2500000.00, '3', '2', 'Busca una casa en Tres Ríos.', 'En seguimiento', '2026-11-30 23:59:02'),
(2, NULL, 4, 'Laura Martínez', '667 222 3344', 'laura@ejemplo.com', 'Teléfono', 'Renta', 'Departamento', 'Culiacán', 'Centro', 7000.00, 10000.00, '2', '1', 'Busca un departamento para rentar.', 'Nuevo', '2026-11-30 23:59:02'),
(3, NULL, 3, 'Gabriela Torres', '667 333 4455', 'gabriela@ejemplo.com', 'Instagram', 'Compra', 'Casa', 'Culiacán', 'Las Quintas', 1000000.00, 1800000.00, '3', '2', 'Busca una casa familiar.', 'Interesado', '2026-11-30 23:59:02'),
(4, NULL, 3, 'Andrés Ramírez', '667 444 5566', NULL, 'Presencial', 'Compra', 'Casa', 'Culiacán', 'Villa Verde', 1500000.00, 1900000.00, '3', '2', NULL, 'Convertido', '2026-11-30 23:59:02');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id_usuario` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `correo` varchar(100) NOT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `contrasena` varchar(255) NOT NULL,
  `rol` enum('gerente','administrador','asesor','propietario','cliente') NOT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `fecha_registro` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id_usuario`, `nombre`, `correo`, `telefono`, `contrasena`, `rol`, `activo`, `fecha_registro`) VALUES
(1, 'Laura Gómez', 'gerente@casafast.com', '667 100 0001', '$2y$12$HC5twPL6gnszdukxCj3S2e0cvucaq2m4UHN4A9KN29KGWIs4UDSYW', 'gerente', 1, '2026-11-30 23:59:02'),
(2, 'Sofía Medina', 'admin@casafast.com', '667 100 0002', '$2y$12$HC5twPL6gnszdukxCj3S2e0cvucaq2m4UHN4A9KN29KGWIs4UDSYW', 'administrador', 1, '2026-11-30 23:59:02'),
(3, 'Carlos Ruiz', 'asesor@casafast.com', '667 100 0003', '$2y$12$HC5twPL6gnszdukxCj3S2e0cvucaq2m4UHN4A9KN29KGWIs4UDSYW', 'asesor', 1, '2026-11-30 23:59:02'),
(4, 'Daniela Ortiz', 'daniela@casafast.com', '667 100 0004', '$2y$12$HC5twPL6gnszdukxCj3S2e0cvucaq2m4UHN4A9KN29KGWIs4UDSYW', 'asesor', 1, '2026-11-30 23:59:02'),
(5, 'Miguel Herrera', 'miguel@casafast.com', '667 100 0005', '$2y$12$HC5twPL6gnszdukxCj3S2e0cvucaq2m4UHN4A9KN29KGWIs4UDSYW', 'asesor', 1, '2026-11-30 23:59:02'),
(6, 'Juan Pérez López', 'juan@ejemplo.com', '667 123 4567', '$2y$12$HC5twPL6gnszdukxCj3S2e0cvucaq2m4UHN4A9KN29KGWIs4UDSYW', 'propietario', 1, '2026-11-30 23:59:02'),
(7, 'Roberto Sánchez', 'roberto@ejemplo.com', '667 111 2233', '$2y$12$HC5twPL6gnszdukxCj3S2e0cvucaq2m4UHN4A9KN29KGWIs4UDSYW', 'cliente', 1, '2026-11-30 23:59:02'),
(8, 'Mateo Félix', 'mateof415@gmail.com', NULL, '$2y$12$ESH4UFqP9mBX55M/lf9OiOy.8mMPi4/s9vhkGe7438g2CovVOBTba', 'cliente', 1, '2026-12-01 00:10:53');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `actividades_operacion`
--
ALTER TABLE `actividades_operacion`
  ADD PRIMARY KEY (`id_actividad`),
  ADD KEY `id_operacion` (`id_operacion`),
  ADD KEY `id_responsable` (`id_responsable`);

--
-- Indices de la tabla `actividades_prospecto`
--
ALTER TABLE `actividades_prospecto`
  ADD PRIMARY KEY (`id_actividad`),
  ADD KEY `id_prospecto` (`id_prospecto`),
  ADD KEY `id_responsable` (`id_responsable`);

--
-- Indices de la tabla `citas`
--
ALTER TABLE `citas`
  ADD PRIMARY KEY (`id_cita`),
  ADD KEY `id_asesor` (`id_asesor`),
  ADD KEY `id_prospecto` (`id_prospecto`),
  ADD KEY `id_propietario` (`id_propietario`),
  ADD KEY `id_propiedad` (`id_propiedad`);

--
-- Indices de la tabla `documentos_operacion`
--
ALTER TABLE `documentos_operacion`
  ADD PRIMARY KEY (`id_documento`),
  ADD KEY `id_operacion` (`id_operacion`);

--
-- Indices de la tabla `documentos_propiedad`
--
ALTER TABLE `documentos_propiedad`
  ADD PRIMARY KEY (`id_documento`),
  ADD KEY `id_propiedad` (`id_propiedad`);

--
-- Indices de la tabla `etapas_operacion`
--
ALTER TABLE `etapas_operacion`
  ADD PRIMARY KEY (`id_etapa`),
  ADD KEY `id_operacion` (`id_operacion`);

--
-- Indices de la tabla `imagenes_propiedad`
--
ALTER TABLE `imagenes_propiedad`
  ADD PRIMARY KEY (`id_imagen`),
  ADD KEY `id_propiedad` (`id_propiedad`);

--
-- Indices de la tabla `operaciones`
--
ALTER TABLE `operaciones`
  ADD PRIMARY KEY (`id_operacion`),
  ADD KEY `id_propiedad` (`id_propiedad`),
  ADD KEY `id_prospecto` (`id_prospecto`),
  ADD KEY `id_asesor` (`id_asesor`);

--
-- Indices de la tabla `propiedades`
--
ALTER TABLE `propiedades`
  ADD PRIMARY KEY (`id_propiedad`),
  ADD UNIQUE KEY `clave` (`clave`),
  ADD KEY `id_propietario` (`id_propietario`),
  ADD KEY `id_asesor` (`id_asesor`);

--
-- Indices de la tabla `propietarios`
--
ALTER TABLE `propietarios`
  ADD PRIMARY KEY (`id_propietario`),
  ADD KEY `id_usuario` (`id_usuario`),
  ADD KEY `id_asesor` (`id_asesor`);

--
-- Indices de la tabla `prospectos`
--
ALTER TABLE `prospectos`
  ADD PRIMARY KEY (`id_prospecto`),
  ADD KEY `id_usuario` (`id_usuario`),
  ADD KEY `id_asesor` (`id_asesor`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `correo` (`correo`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `actividades_operacion`
--
ALTER TABLE `actividades_operacion`
  MODIFY `id_actividad` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `actividades_prospecto`
--
ALTER TABLE `actividades_prospecto`
  MODIFY `id_actividad` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `citas`
--
ALTER TABLE `citas`
  MODIFY `id_cita` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `documentos_operacion`
--
ALTER TABLE `documentos_operacion`
  MODIFY `id_documento` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `documentos_propiedad`
--
ALTER TABLE `documentos_propiedad`
  MODIFY `id_documento` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `etapas_operacion`
--
ALTER TABLE `etapas_operacion`
  MODIFY `id_etapa` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `imagenes_propiedad`
--
ALTER TABLE `imagenes_propiedad`
  MODIFY `id_imagen` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT de la tabla `operaciones`
--
ALTER TABLE `operaciones`
  MODIFY `id_operacion` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `propiedades`
--
ALTER TABLE `propiedades`
  MODIFY `id_propiedad` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `propietarios`
--
ALTER TABLE `propietarios`
  MODIFY `id_propietario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `prospectos`
--
ALTER TABLE `prospectos`
  MODIFY `id_prospecto` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `actividades_operacion`
--
ALTER TABLE `actividades_operacion`
  ADD CONSTRAINT `actividades_operacion_ibfk_1` FOREIGN KEY (`id_operacion`) REFERENCES `operaciones` (`id_operacion`) ON DELETE CASCADE,
  ADD CONSTRAINT `actividades_operacion_ibfk_2` FOREIGN KEY (`id_responsable`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL;

--
-- Filtros para la tabla `actividades_prospecto`
--
ALTER TABLE `actividades_prospecto`
  ADD CONSTRAINT `actividades_prospecto_ibfk_1` FOREIGN KEY (`id_prospecto`) REFERENCES `prospectos` (`id_prospecto`) ON DELETE CASCADE,
  ADD CONSTRAINT `actividades_prospecto_ibfk_2` FOREIGN KEY (`id_responsable`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL;

--
-- Filtros para la tabla `citas`
--
ALTER TABLE `citas`
  ADD CONSTRAINT `citas_ibfk_1` FOREIGN KEY (`id_asesor`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL,
  ADD CONSTRAINT `citas_ibfk_2` FOREIGN KEY (`id_prospecto`) REFERENCES `prospectos` (`id_prospecto`) ON DELETE CASCADE,
  ADD CONSTRAINT `citas_ibfk_3` FOREIGN KEY (`id_propietario`) REFERENCES `propietarios` (`id_propietario`) ON DELETE CASCADE,
  ADD CONSTRAINT `citas_ibfk_4` FOREIGN KEY (`id_propiedad`) REFERENCES `propiedades` (`id_propiedad`) ON DELETE SET NULL;

--
-- Filtros para la tabla `documentos_operacion`
--
ALTER TABLE `documentos_operacion`
  ADD CONSTRAINT `documentos_operacion_ibfk_1` FOREIGN KEY (`id_operacion`) REFERENCES `operaciones` (`id_operacion`) ON DELETE CASCADE;

--
-- Filtros para la tabla `documentos_propiedad`
--
ALTER TABLE `documentos_propiedad`
  ADD CONSTRAINT `documentos_propiedad_ibfk_1` FOREIGN KEY (`id_propiedad`) REFERENCES `propiedades` (`id_propiedad`) ON DELETE CASCADE;

--
-- Filtros para la tabla `etapas_operacion`
--
ALTER TABLE `etapas_operacion`
  ADD CONSTRAINT `etapas_operacion_ibfk_1` FOREIGN KEY (`id_operacion`) REFERENCES `operaciones` (`id_operacion`) ON DELETE CASCADE;

--
-- Filtros para la tabla `imagenes_propiedad`
--
ALTER TABLE `imagenes_propiedad`
  ADD CONSTRAINT `imagenes_propiedad_ibfk_1` FOREIGN KEY (`id_propiedad`) REFERENCES `propiedades` (`id_propiedad`) ON DELETE CASCADE;

--
-- Filtros para la tabla `operaciones`
--
ALTER TABLE `operaciones`
  ADD CONSTRAINT `operaciones_ibfk_1` FOREIGN KEY (`id_propiedad`) REFERENCES `propiedades` (`id_propiedad`),
  ADD CONSTRAINT `operaciones_ibfk_2` FOREIGN KEY (`id_prospecto`) REFERENCES `prospectos` (`id_prospecto`),
  ADD CONSTRAINT `operaciones_ibfk_3` FOREIGN KEY (`id_asesor`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL;

--
-- Filtros para la tabla `propiedades`
--
ALTER TABLE `propiedades`
  ADD CONSTRAINT `propiedades_ibfk_1` FOREIGN KEY (`id_propietario`) REFERENCES `propietarios` (`id_propietario`),
  ADD CONSTRAINT `propiedades_ibfk_2` FOREIGN KEY (`id_asesor`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL;

--
-- Filtros para la tabla `propietarios`
--
ALTER TABLE `propietarios`
  ADD CONSTRAINT `propietarios_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL,
  ADD CONSTRAINT `propietarios_ibfk_2` FOREIGN KEY (`id_asesor`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL;

--
-- Filtros para la tabla `prospectos`
--
ALTER TABLE `prospectos`
  ADD CONSTRAINT `prospectos_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL,
  ADD CONSTRAINT `prospectos_ibfk_2` FOREIGN KEY (`id_asesor`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
