-- =========================================================
--  SAGI - Base de datos para compra, venta y renta de inmuebles
--  Motor: MySQL / MariaDB (XAMPP)
--  Contraseña de todos los usuarios de prueba: 123456
-- =========================================================

DROP DATABASE IF EXISTS sagi;
CREATE DATABASE sagi CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci;
USE sagi;

-- ---------------------------------------------------------
-- Usuarios del sistema
-- ---------------------------------------------------------
CREATE TABLE usuarios (
    id_usuario     INT AUTO_INCREMENT PRIMARY KEY,
    nombre         VARCHAR(100) NOT NULL,
    correo         VARCHAR(100) NOT NULL UNIQUE,
    telefono       VARCHAR(20),
    contrasena     VARCHAR(255) NOT NULL,          -- password_hash()
    rol            ENUM('gerente','administrador','asesor','propietario','cliente') NOT NULL,
    activo         TINYINT(1) DEFAULT 1,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- Propietarios (reg_propietario.html)
-- ---------------------------------------------------------
CREATE TABLE propietarios (
    id_propietario      INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario          INT NULL,                  -- cuenta para entrar al portal
    id_asesor           INT NULL,                  -- asesor que lo registró
    nombre              VARCHAR(100) NOT NULL,
    telefono            VARCHAR(20) NOT NULL,
    correo              VARCHAR(100),
    rfc                 VARCHAR(13),
    tipo_identificacion VARCHAR(30),
    calle_numero        VARCHAR(150),
    colonia             VARCHAR(100),
    ciudad              VARCHAR(100),
    codigo_postal       VARCHAR(10),
    observaciones       TEXT,
    fecha_registro      DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    FOREIGN KEY (id_asesor)  REFERENCES usuarios(id_usuario) ON DELETE SET NULL
);

-- ---------------------------------------------------------
-- Propiedades (reg_propiedad.html)
-- ---------------------------------------------------------
CREATE TABLE propiedades (
    id_propiedad            INT AUTO_INCREMENT PRIMARY KEY,
    clave                   VARCHAR(20) NOT NULL UNIQUE,   -- ej. CASA001
    id_propietario          INT NOT NULL,
    id_asesor               INT NULL,
    nombre                  VARCHAR(150) NOT NULL,
    tipo_inmueble           VARCHAR(30) NOT NULL,          -- Casa, Departamento...
    tipo_operacion          VARCHAR(10) NOT NULL,          -- Venta / Renta
    ciudad                  VARCHAR(100) NOT NULL,
    colonia                 VARCHAR(100) NOT NULL,
    calle_numero            VARCHAR(150) NOT NULL,
    codigo_postal           VARCHAR(10),
    habitaciones            INT,
    banos                   DECIMAL(3,1),
    superficie_terreno      DECIMAL(10,2),
    superficie_construccion DECIMAL(10,2),
    descripcion             TEXT,
    precio                  DECIMAL(14,2),                 -- venta o renta mensual
    exclusividad            VARCHAR(5),
    valor_avaluo            DECIMAL(14,2),
    deposito                DECIMAL(12,2),
    vigencia_contrato       VARCHAR(50),
    incremento_renta        VARCHAR(50),
    requisitos_inquilino    TEXT,
    observaciones           TEXT,
    visitas                 INT DEFAULT 0,
    estado                  VARCHAR(30) DEFAULT 'Pendiente de revisión',
                            -- Pendiente de revisión, Disponible, Apartada,
                            -- Vendida, Rentada, Rechazada
    fecha_registro          DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_propietario) REFERENCES propietarios(id_propietario),
    FOREIGN KEY (id_asesor)      REFERENCES usuarios(id_usuario) ON DELETE SET NULL
);

-- Ruta relativa a assets/img/propiedades/
CREATE TABLE imagenes_propiedad (
    id_imagen    INT AUTO_INCREMENT PRIMARY KEY,
    id_propiedad INT NOT NULL,
    ruta         VARCHAR(255) NOT NULL,
    FOREIGN KEY (id_propiedad) REFERENCES propiedades(id_propiedad) ON DELETE CASCADE
);

-- Ruta relativa a assets/documentos/
CREATE TABLE documentos_propiedad (
    id_documento INT AUTO_INCREMENT PRIMARY KEY,
    id_propiedad INT NOT NULL,
    nombre       VARCHAR(150) NOT NULL,
    estado       VARCHAR(20) DEFAULT 'Pendiente',   -- Pendiente / Recibido
    archivo      VARCHAR(255),
    FOREIGN KEY (id_propiedad) REFERENCES propiedades(id_propiedad) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- Prospectos / clientes (reg_prospecto.html)
-- ---------------------------------------------------------
CREATE TABLE prospectos (
    id_prospecto    INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario      INT NULL,                       -- cuenta de cliente
    id_asesor       INT NULL,
    nombre          VARCHAR(100) NOT NULL,
    telefono        VARCHAR(20) NOT NULL,
    correo          VARCHAR(100),
    medio_contacto  VARCHAR(30),
    operacion       VARCHAR(10) NOT NULL,           -- Compra / Renta
    tipo_propiedad  VARCHAR(30),
    ciudad_interes  VARCHAR(100),
    zona_interes    VARCHAR(100),
    presupuesto_min DECIMAL(14,2),
    presupuesto_max DECIMAL(14,2),
    habitaciones    VARCHAR(15),
    banos           VARCHAR(15),
    comentarios     TEXT,
    estado          VARCHAR(30) DEFAULT 'Nuevo',
                    -- Nuevo, En seguimiento, Interesado, No interesado, Convertido
    fecha_registro  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    FOREIGN KEY (id_asesor)  REFERENCES usuarios(id_usuario) ON DELETE SET NULL
);

-- Seguimiento (seg_prospectos.html). programada = 1 → próxima actividad
CREATE TABLE actividades_prospecto (
    id_actividad   INT AUTO_INCREMENT PRIMARY KEY,
    id_prospecto   INT NOT NULL,
    id_responsable INT NULL,
    tipo           VARCHAR(30) NOT NULL,
    fecha          DATE NOT NULL,
    hora           TIME,
    resultado      VARCHAR(40),
    descripcion    TEXT,
    programada     TINYINT(1) DEFAULT 0,
    FOREIGN KEY (id_prospecto)   REFERENCES prospectos(id_prospecto) ON DELETE CASCADE,
    FOREIGN KEY (id_responsable) REFERENCES usuarios(id_usuario) ON DELETE SET NULL
);

-- ---------------------------------------------------------
-- Citas (reg_cita.html)
-- ---------------------------------------------------------
CREATE TABLE citas (
    id_cita        INT AUTO_INCREMENT PRIMARY KEY,
    id_asesor      INT NULL,
    tipo_cliente   VARCHAR(15) NOT NULL,            -- Prospecto / Propietario
    id_prospecto   INT NULL,
    id_propietario INT NULL,
    id_propiedad   INT NULL,
    tipo           VARCHAR(20) NOT NULL,            -- Visita, Reunión, Firma
    fecha          DATE NOT NULL,
    hora           TIME NOT NULL,
    lugar          VARCHAR(20),                     -- Inmueble, Oficina, Domicilio, Virtual
    direccion      VARCHAR(255),
    observaciones  TEXT,
    estado         VARCHAR(20) DEFAULT 'Programada', -- Pendiente, Programada, Completada, Cancelada
    FOREIGN KEY (id_asesor)      REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    FOREIGN KEY (id_prospecto)   REFERENCES prospectos(id_prospecto) ON DELETE CASCADE,
    FOREIGN KEY (id_propietario) REFERENCES propietarios(id_propietario) ON DELETE CASCADE,
    FOREIGN KEY (id_propiedad)   REFERENCES propiedades(id_propiedad) ON DELETE SET NULL
);

-- ---------------------------------------------------------
-- Operaciones de venta / renta
-- ---------------------------------------------------------
CREATE TABLE operaciones (
    id_operacion    INT AUTO_INCREMENT PRIMARY KEY,
    id_propiedad    INT NOT NULL,
    id_prospecto    INT NOT NULL,
    id_asesor       INT NULL,
    tipo            VARCHAR(10) NOT NULL,           -- Venta / Renta
    precio_acordado DECIMAL(14,2),
    comision        DECIMAL(12,2),
    estado          VARCHAR(30) DEFAULT 'En proceso',
                    -- En proceso, Pendiente de documentación, Concluida, Cancelada
    fecha_inicio    DATE,
    fecha_cierre    DATE,
    proxima_accion  TEXT,
    observaciones   TEXT,
    FOREIGN KEY (id_propiedad) REFERENCES propiedades(id_propiedad),
    FOREIGN KEY (id_prospecto) REFERENCES prospectos(id_prospecto),
    FOREIGN KEY (id_asesor)    REFERENCES usuarios(id_usuario) ON DELETE SET NULL
);

CREATE TABLE etapas_operacion (
    id_etapa     INT AUTO_INCREMENT PRIMARY KEY,
    id_operacion INT NOT NULL,
    etapa        VARCHAR(100) NOT NULL,
    descripcion  TEXT,
    estado       VARCHAR(20) DEFAULT 'Pendiente',   -- Pendiente, En proceso, Completada, Cancelada
    orden        INT DEFAULT 0,
    FOREIGN KEY (id_operacion) REFERENCES operaciones(id_operacion) ON DELETE CASCADE
);

CREATE TABLE documentos_operacion (
    id_documento INT AUTO_INCREMENT PRIMARY KEY,
    id_operacion INT NOT NULL,
    documento    VARCHAR(100) NOT NULL,
    descripcion  TEXT,
    estado       VARCHAR(20) DEFAULT 'Pendiente',   -- Pendiente / Recibido
    FOREIGN KEY (id_operacion) REFERENCES operaciones(id_operacion) ON DELETE CASCADE
);

CREATE TABLE actividades_operacion (
    id_actividad   INT AUTO_INCREMENT PRIMARY KEY,
    id_operacion   INT NOT NULL,
    id_responsable INT NULL,
    fecha          DATE NOT NULL,
    actividad      VARCHAR(100) NOT NULL,
    descripcion    TEXT,
    FOREIGN KEY (id_operacion)   REFERENCES operaciones(id_operacion) ON DELETE CASCADE,
    FOREIGN KEY (id_responsable) REFERENCES usuarios(id_usuario) ON DELETE SET NULL
);


-- =========================================================
--  DATOS DE PRUEBA (ficticios). Contraseña: 123456
-- =========================================================
SET @clave = '$2y$12$HC5twPL6gnszdukxCj3S2e0cvucaq2m4UHN4A9KN29KGWIs4UDSYW';

INSERT INTO usuarios (id_usuario, nombre, correo, telefono, contrasena, rol, activo) VALUES
(1, 'Laura Gómez',      'gerente@casafast.com', '667 100 0001', @clave, 'gerente',       1),
(2, 'Sofía Medina',     'admin@casafast.com',   '667 100 0002', @clave, 'administrador', 1),
(3, 'Carlos Ruiz',      'asesor@casafast.com',  '667 100 0003', @clave, 'asesor',        1),
(4, 'Daniela Ortiz',    'daniela@casafast.com', '667 100 0004', @clave, 'asesor',        1),
(5, 'Miguel Herrera',   'miguel@casafast.com',  '667 100 0005', @clave, 'asesor',        0),
(6, 'Juan Pérez López', 'juan@ejemplo.com',     '667 123 4567', @clave, 'propietario',   1),
(7, 'Roberto Sánchez',  'roberto@ejemplo.com',  '667 111 2233', @clave, 'cliente',       1);

INSERT INTO propietarios (id_propietario, id_usuario, id_asesor, nombre, telefono, correo, rfc, tipo_identificacion, calle_numero, colonia, ciudad, codigo_postal, observaciones) VALUES
(1, 6,    3, 'Juan Pérez López', '667 123 4567', 'juan@ejemplo.com',   'PELJ850315ABC', 'INE',       'Av. Álvaro Obregón 125', 'Centro',      'Culiacán', '80000', 'Interesado en vender sus inmuebles.'),
(2, NULL, 4, 'María López',      '667 987 6543', 'maria@ejemplo.com',  'LOMA900101XYZ', 'INE',       'Calle Hidalgo 456',      'Centro',      'Culiacán', '80000', NULL),
(3, NULL, 3, 'Carlos Ramírez',   '667 555 1234', 'carlos@ejemplo.com', NULL,            'Pasaporte', 'Blvd. Las Torres 789',   'Villa Verde', 'Culiacán', '80100', NULL);

INSERT INTO propiedades (id_propiedad, clave, id_propietario, id_asesor, nombre, tipo_inmueble, tipo_operacion, ciudad, colonia, calle_numero, codigo_postal, habitaciones, banos, superficie_terreno, superficie_construccion, descripcion, precio, exclusividad, valor_avaluo, deposito, visitas, estado) VALUES
(1, 'CASA001', 1, 3, 'Casa residencial',     'Casa',         'Venta', 'Culiacán', 'Las Quintas', 'Av. Ejemplo #123',      '80060', 3, 2, 150, 120, 'Casa residencial en Las Quintas, con tres habitaciones, dos baños y amplios espacios para la convivencia familiar.', 2500000, 'Sí', 2450000, NULL, 6, 'Disponible'),
(2, 'DEP002',  2, 4, 'Departamento moderno', 'Departamento', 'Renta', 'Culiacán', 'Centro',      'Calle Hidalgo #456',    '80000', 2, 1, 85,  85,  'Departamento moderno en el Centro, ideal para quien busca un espacio funcional cerca de servicios.',             8000,    'Sí', NULL,    8000, 4, 'Disponible'),
(3, 'CASA003', 1, 3, 'Casa familiar',        'Casa',         'Venta', 'Culiacán', 'Villa Verde', 'Blvd. Las Torres #789', '80100', 3, 2, 140, 110, 'Casa familiar en Villa Verde, con tres habitaciones, dos baños y espacios adecuados para una familia.',           1800000, 'No', 1750000, NULL, 2, 'Pendiente de revisión');

INSERT INTO imagenes_propiedad (id_propiedad, ruta) VALUES
(1, 'Casa001/Casa001.jpg'), (1, 'Casa001/Casa001(1).jpg'), (1, 'Casa001/Casa001(2).jpg'), (1, 'Casa001/Casa001(3).jpg'), (1, 'Casa001/Casa001(4).jpg'),
(2, 'Casa002/Casa002.jpg'), (2, 'Casa002/Casa002(1).jpg'), (2, 'Casa002/Casa002(2).jpg'),
(3, 'Casa003/Casa003.jpg'), (3, 'Casa003/Casa003(1).jpg'), (3, 'Casa003/Casa003(2).jpg'), (3, 'Casa003/Casa003(3).jpg'), (3, 'Casa003/Casa003(4).jpg');

INSERT INTO documentos_propiedad (id_propiedad, nombre, estado, archivo) VALUES
(1, 'Identificación oficial.pdf',    'Recibido',  'CASA001/Identificacion.pdf'),
(1, 'Escrituras.pdf',                'Pendiente', NULL),
(1, 'Comprobante de domicilio.pdf',  'Recibido',  NULL),
(2, 'Identificación oficial.pdf',    'Recibido',  NULL),
(2, 'Contrato de arrendamiento.pdf', 'Pendiente', NULL),
(3, 'Identificación oficial.pdf',    'Recibido',  NULL),
(3, 'Escrituras.pdf',                'Pendiente', NULL),
(3, 'Avalúo.pdf',                    'Recibido',  NULL);

INSERT INTO prospectos (id_prospecto, id_usuario, id_asesor, nombre, telefono, correo, medio_contacto, operacion, tipo_propiedad, ciudad_interes, zona_interes, presupuesto_min, presupuesto_max, habitaciones, banos, comentarios, estado) VALUES
(1, 7,    3, 'Roberto Sánchez', '667 111 2233', 'roberto@ejemplo.com',  'WhatsApp',  'Compra', 'Casa',         'Culiacán', 'Tres Ríos',   1500000, 2500000, '3', '2', 'Busca una casa en Tres Ríos.',       'En seguimiento'),
(2, NULL, 4, 'Laura Martínez',  '667 222 3344', 'laura@ejemplo.com',    'Teléfono',  'Renta',  'Departamento', 'Culiacán', 'Centro',      7000,    10000,   '2', '1', 'Busca un departamento para rentar.', 'Nuevo'),
(3, NULL, 3, 'Gabriela Torres', '667 333 4455', 'gabriela@ejemplo.com', 'Instagram', 'Compra', 'Casa',         'Culiacán', 'Las Quintas', 1000000, 1800000, '3', '2', 'Busca una casa familiar.',           'Interesado'),
(4, NULL, 3, 'Andrés Ramírez',  '667 444 5566', NULL,                   'Presencial','Compra', 'Casa',         'Culiacán', 'Villa Verde', 1500000, 1900000, '3', '2', NULL,                                 'Convertido');

INSERT INTO actividades_prospecto (id_prospecto, id_responsable, tipo, fecha, hora, resultado, descripcion, programada) VALUES
(1, 3, 'Llamada', '2026-11-21', '10:00', 'Contacto establecido', 'Se estableció contacto inicial con el prospecto.', 0),
(1, 3, 'Mensaje', '2026-11-23', '12:30', 'Interesado',           'El prospecto confirmó su interés en CASA001.',     0),
(1, 3, 'Visita',  '2026-12-03', '10:00', NULL,                   'Visita a CASA001.',                                 1);

INSERT INTO citas (id_asesor, tipo_cliente, id_prospecto, id_propietario, id_propiedad, tipo, fecha, hora, lugar, direccion, observaciones, estado) VALUES
(3, 'Prospecto',   1, NULL, 1, 'Visita',  '2026-12-03', '10:00', 'Inmueble', 'Av. Ejemplo #123',   NULL, 'Programada'),
(4, 'Prospecto',   2, NULL, 2, 'Visita',  '2026-12-04', '12:00', 'Inmueble', 'Calle Hidalgo #456', NULL, 'Programada'),
(3, 'Prospecto',   3, NULL, 3, 'Visita',  '2026-11-25', '09:00', 'Inmueble', NULL,                 NULL, 'Completada'),
(3, 'Prospecto',   1, NULL, 3, 'Visita',  '2026-11-24', '16:00', 'Inmueble', NULL,                 'El cliente canceló.', 'Cancelada'),
(4, 'Propietario', NULL, 2, 2, 'Reunión', '2026-12-05', '11:00', 'Oficina',  NULL,                 NULL, 'Programada');

INSERT INTO operaciones (id_operacion, id_propiedad, id_prospecto, id_asesor, tipo, precio_acordado, comision, estado, fecha_inicio, fecha_cierre, proxima_accion, observaciones) VALUES
(1, 1, 1, 3, 'Venta', 2450000, 122500, 'En proceso', '2026-11-20', NULL,         'Solicitar y revisar los documentos pendientes.', 'Operación de compraventa en revisión.'),
(2, 2, 2, 4, 'Renta', 8000,    8000,   'En proceso', '2026-11-22', NULL,         'Solicitar el comprobante de domicilio.',         'Renta en negociación del contrato.'),
(3, 3, 4, 3, 'Venta', 1750000, 87500,  'Concluida',  '2026-10-02', '2026-10-30', NULL,                                              'Operación concluida.');

INSERT INTO etapas_operacion (id_operacion, etapa, descripcion, estado, orden) VALUES
(1, 'Negociación',   'Acuerdo comercial entre las partes.',          'Completada', 1),
(1, 'Documentación', 'Recopilación y revisión de documentos.',       'En proceso', 2),
(1, 'Formalización', 'Firma de escrituras.',                         'Pendiente',  3),
(1, 'Cierre',        'Finalización de la operación.',                'Pendiente',  4),
(2, 'Negociación',   'Acuerdo de las condiciones de arrendamiento.', 'Completada', 1),
(2, 'Documentación', 'Documentos del arrendatario.',                 'En proceso', 2),
(2, 'Formalización', 'Firma del contrato de arrendamiento.',         'Pendiente',  3),
(3, 'Negociación',   'Acuerdo comercial entre las partes.',          'Completada', 1),
(3, 'Formalización', 'Firma de escrituras.',                         'Completada', 2);

INSERT INTO documentos_operacion (id_operacion, documento, descripcion, estado) VALUES
(1, 'Identificación oficial',   'Identificación del cliente.',         'Recibido'),
(1, 'Escrituras del inmueble',  'Documento que acredita la propiedad.', 'Pendiente'),
(2, 'Identificación oficial',   'Identificación del cliente.',         'Recibido'),
(2, 'Comprobante de domicilio', 'Para verificar el domicilio.',        'Pendiente'),
(3, 'Escrituras del inmueble',  'Documento que acredita la propiedad.', 'Recibido');

INSERT INTO actividades_operacion (id_operacion, id_responsable, fecha, actividad, descripcion) VALUES
(1, 3, '2026-11-20', 'Inicio de operación', 'Se inició el proceso de compraventa.'),
(1, 3, '2026-11-22', 'Negociación',         'Se acordó el precio de la propiedad.'),
(2, 4, '2026-11-22', 'Inicio de operación', 'Se inició el proceso de arrendamiento.'),
(3, 3, '2026-10-30', 'Cierre',              'Se firmaron las escrituras.');
