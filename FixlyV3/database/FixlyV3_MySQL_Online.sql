-- Fixly V3 | Instalación única en una base MySQL 8 vacía
-- Selecciona la base REMOTA en Workbench antes de ejecutar. Detente ante cualquier error.
-- No ejecutar sobre la base local de clase. No incluye usuarios ni claves de conexión.
SET NAMES utf8mb4;
SELECT DATABASE() AS base_destino;

-- schema.sql
-- MySQL 8.0.16+ · instalación inicial sin borrar datos
CREATE TABLE usuarios (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 nombre VARCHAR(80) NOT NULL,
 email VARCHAR(180) NOT NULL UNIQUE,
 telefono VARCHAR(20),
 ubicacion VARCHAR(150),
 password_hash VARCHAR(255),
 rol ENUM('cliente','profesional','administrador') NOT NULL DEFAULT 'cliente' 
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE categorias (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 slug VARCHAR(40) NOT NULL UNIQUE,
 nombre VARCHAR(60) NOT NULL UNIQUE,
 descripcion VARCHAR(255) NOT NULL,
 palabras VARCHAR(160) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE solicitudes (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 cliente_id INT UNSIGNED NOT NULL,
 categoria_id INT UNSIGNED NOT NULL,
 titulo VARCHAR(120) NOT NULL,
 descripcion TEXT NOT NULL,
 municipio VARCHAR(80) NOT NULL,
 presupuesto_min DECIMAL(9,2) CHECK (presupuesto_min >= 0),
 presupuesto_max DECIMAL(9,2) CHECK (presupuesto_max > 0),
 CHECK (presupuesto_min IS NULL OR presupuesto_max IS NULL OR presupuesto_min <= presupuesto_max),
 estado ENUM('Abierta','En curso','Finalizada','Cancelada') NOT NULL DEFAULT 'Abierta',
 creada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX recientes (creada,id),
 FOREIGN KEY (cliente_id) REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT,
 FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE ofertas (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 solicitud_id INT UNSIGNED NOT NULL,
 profesional_id INT UNSIGNED NOT NULL,
 importe DECIMAL(9,2) NOT NULL CHECK (importe > 0),
 propuesta TEXT NOT NULL,
 fecha DATE NOT NULL,
 estado ENUM('Pendiente','Aceptada','Rechazada') NOT NULL DEFAULT 'Pendiente',
 -- UNIQUE admite varios NULL pero solo una oferta aceptada por encargo.
 aceptada_para INT UNSIGNED GENERATED ALWAYS AS
   (CASE WHEN estado='Aceptada' THEN solicitud_id END) STORED UNIQUE,
 UNIQUE (solicitud_id,profesional_id),
 FOREIGN KEY (solicitud_id) REFERENCES solicitudes(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
 FOREIGN KEY (profesional_id) REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE servicios (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 oferta_id INT UNSIGNED NOT NULL UNIQUE,
 fecha_inicio DATE NOT NULL,
 fecha_fin DATE,
 estado ENUM('Programado','En curso','Finalizado','Cancelado') NOT NULL,
 CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio),
 CHECK (estado <> 'Finalizado' OR fecha_fin IS NOT NULL),
 FOREIGN KEY (oferta_id) REFERENCES ofertas(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE valoraciones (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 servicio_id INT UNSIGNED NOT NULL UNIQUE,
 puntuacion TINYINT UNSIGNED NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
 comentario TEXT,
 fecha DATE NOT NULL,
 FOREIGN KEY (servicio_id) REFERENCES servicios(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 03_actividad.sql
CREATE TABLE sesiones (
 token CHAR(64) PRIMARY KEY, usuario INT UNSIGNED NOT NULL, vence DATETIME NOT NULL,
 FOREIGN KEY(usuario) REFERENCES usuarios(id) ON DELETE CASCADE
);
CREATE TABLE chats (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, solicitud INT UNSIGNED NOT NULL, profesional INT UNSIGNED NOT NULL,
 UNIQUE(solicitud, profesional),
 FOREIGN KEY(solicitud) REFERENCES solicitudes(id), FOREIGN KEY(profesional) REFERENCES usuarios(id)
);
CREATE TABLE mensajes (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, chat INT UNSIGNED NOT NULL, autor INT UNSIGNED NOT NULL,
 texto VARCHAR(1500) NOT NULL, fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(chat) REFERENCES chats(id), FOREIGN KEY(autor) REFERENCES usuarios(id)
);
CREATE TABLE avisos (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, usuario INT UNSIGNED NOT NULL, texto VARCHAR(255) NOT NULL,
 destino VARCHAR(80) NOT NULL, leido BOOLEAN DEFAULT FALSE, fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(usuario) REFERENCES usuarios(id), INDEX(usuario,leido)
);
CREATE TABLE tickets (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, usuario INT UNSIGNED NOT NULL, asunto VARCHAR(120) NOT NULL,
 texto VARCHAR(1500) NOT NULL, respuesta VARCHAR(1500), cerrado BOOLEAN DEFAULT FALSE,
 fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(usuario) REFERENCES usuarios(id)
);

-- seed.sql
START TRANSACTION;
INSERT INTO usuarios (id,nombre,email) VALUES
(1,'Clara Gil','clara@example.org'),(2,'Pau Costa','pau@example.org'),(3,'Inés Roig','ines@example.org'),
(4,'Marc Vidal','marc@example.org'),(5,'Eva Soler','eva@example.org'),(6,'Joan Serra','joan@example.org'),
(7,'Alba Ruiz','alba@example.org'),(8,'Vicent Ferrer','vicent@example.org'),(9,'Lola Orts','lola@example.org');
UPDATE usuarios SET rol='profesional' WHERE id BETWEEN 4 AND 9;
INSERT INTO usuarios (nombre,email,rol) VALUES ('Núria Mas','nuria@example.org','administrador');
INSERT INTO categorias VALUES
(1,'fontaneria','Fontanería','Reparaciones de agua y saneamiento','tuberías fugas grifos'),(2,'electricidad','Electricidad','Iluminación e instalaciones','enchufes instalaciones luz'),
(3,'informatica','Informática','Redes y soporte técnico','ordenadores redes reparaciones wifi'),(4,'pintura','Pintura','Acabados de interior y exterior','paredes techos'),
(5,'limpieza','Limpieza','Higiene de viviendas y locales','hogar oficinas'),(6,'mudanzas','Mudanzas','Traslados y transporte','transporte traslado');

INSERT INTO solicitudes (id,cliente_id,categoria_id,titulo,descripcion,municipio,presupuesto_min,presupuesto_max,estado,creada) VALUES
(1,1,1,'Fuga bajo el fregadero','El sifón gotea al vaciar la pila. Hay espacio para acceder sin desmontar el mueble.','Moncada',45,65,'Abierta',NOW() - INTERVAL 1 DAY),
(2,2,3,'Ampliar la cobertura wifi','La conexión se pierde en el despacho. Quiero aprovechar una toma de red existente.','Burjassot',84,120,'Abierta',NOW() - INTERVAL 2 DAY),
(3,3,6,'Trasladar un piano digital','Teclado de 88 teclas con soporte desmontable. Ambos edificios tienen ascensor.','Godella',NULL,NULL,'Abierta',NOW() - INTERVAL 3 DAY),
(4,1,4,'Pintar el techo del salón','Techo de 22 m² con una mancha seca de una antigua filtración ya reparada.','Rocafort',133,190,'Abierta',NOW() - INTERVAL 4 DAY),
(5,2,5,'Limpieza después de una obra','Retirar polvo fino de ventanas y suelo en un bajo de 70 m² vacío.','València',105,150,'Abierta',NOW() - INTERVAL 5 DAY),
(6,3,2,'Revisar el timbre del portal','El pulsador de la planta baja falla de forma intermitente. Acceso con el conserje.','Paterna',56,80,'Abierta',NOW() - INTERVAL 6 DAY),
(7,1,3,'Recuperar fotos de un portátil','El equipo enciende pero la pantalla está rota. Aporto disco externo.','Alfara del Patriarca',38,55,'Abierta',NOW() - INTERVAL 7 DAY),
(8,2,6,'Mover ocho cajas de libros','Recogida en un segundo sin ascensor y entrega en una biblioteca del mismo barrio.','València',52,75,'Abierta',NOW() - INTERVAL 8 DAY),
(9,3,1,'Cambiar la cisterna del baño','El mecanismo pierde agua durante la noche. Busco una descarga de doble pulsador.','Bétera',63,90,'Abierta',NOW() - INTERVAL 9 DAY),
(10,1,4,'Renovar una persiana de madera','Lijar y barnizar dos hojas exteriores de 80 cm en una terraza accesible.','Meliana',98,140,'Abierta',NOW() - INTERVAL 10 DAY),
(11,2,5,'Limpiar cristales de una academia','Seis ventanales a pie de calle por dentro y por fuera antes de las clases.','Moncada',42,60,'Abierta',NOW() - INTERVAL 11 DAY),
(12,3,2,'Instalar dos lámparas de techo','Los puntos de luz ya existen y las lámparas están compradas.','Foios',49,70,'Abierta',NOW() - INTERVAL 12 DAY),
(13,1,3,'Configurar impresora de red','Conectar una impresora compartida a tres equipos Windows de una gestoría.','Mislata',35,50,'En curso',NOW() - INTERVAL 13 DAY),
(14,2,6,'Llevar un sofá a un bajo','Sofá de dos plazas de 160 cm. Trayecto de cuatro kilómetros.','Alboraia',59,85,'Finalizada',NOW() - INTERVAL 14 DAY),
(15,3,1,'Sustituir el grifo de la terraza','El mando está bloqueado. Necesito conservar la conexión para la manguera.','Massamagrell',NULL,NULL,'Cancelada',NOW() - INTERVAL 15 DAY);
INSERT INTO ofertas (solicitud_id,profesional_id,importe,propuesta,fecha,estado) VALUES
(1,8,48.50,'Incluyo juntas y prueba de estanqueidad.',CURDATE() - INTERVAL 0 DAY,'Pendiente'),(1,4,62,'Incluye sifón nuevo y montaje.',CURDATE() - INTERVAL 0 DAY,'Pendiente'),
(2,5,85,'Medición de señal y montaje.',CURDATE() - INTERVAL 1 DAY,'Pendiente'),(2,9,110,'Incluye punto de acceso.',CURDATE() - INTERVAL 1 DAY,'Pendiente'),
(4,4,180,'Dos manos y protección del suelo.',CURDATE() - INTERVAL 3 DAY,'Pendiente'),(5,7,135,'Equipo de dos personas.',CURDATE() - INTERVAL 4 DAY,'Pendiente'),
(6,5,70,'Revisión y ajuste.',CURDATE() - INTERVAL 5 DAY,'Pendiente'),(7,9,45,'Copia de archivos a domicilio.',CURDATE() - INTERVAL 6 DAY,'Pendiente'),
(8,6,75,'Carga y traslado.',CURDATE() - INTERVAL 7 DAY,'Pendiente'),(9,8,88,'Mecanismo incluido.',CURDATE() - INTERVAL 8 DAY,'Pendiente'),(10,4,130,'Barniz exterior incluido.',CURDATE() - INTERVAL 9 DAY,'Pendiente'),
(11,7,50,'Disponible a primera hora.',CURDATE() - INTERVAL 10 DAY,'Pendiente'),(12,5,65,'Montaje de las dos unidades.',CURDATE() - INTERVAL 11 DAY,'Pendiente'),
(13,9,50,'Prueba desde los tres equipos.',CURDATE() - INTERVAL 12 DAY,'Aceptada'),(14,6,80,'Transporte con mantas.',CURDATE() - INTERVAL 13 DAY,'Aceptada');
INSERT INTO servicios (id,oferta_id,fecha_inicio,fecha_fin,estado) VALUES
(1,14,CURDATE()-INTERVAL 2 DAY,NULL,'En curso'),
(2,15,CURDATE()-INTERVAL 9 DAY,CURDATE()-INTERVAL 9 DAY,'Finalizado');
INSERT INTO valoraciones (servicio_id,puntuacion,comentario,fecha) VALUES
(2,5,'Llegaron puntuales y protegieron el sofá durante todo el traslado.',CURDATE()-INTERVAL 8 DAY);
COMMIT;

-- Resultado esperado con los datos iniciales: 11 tablas, 15 solicitudes, 15 ofertas, 6 categorías.
SELECT DATABASE() AS base_destino,
 (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE() AND table_type='BASE TABLE') AS tablas,
 (SELECT COUNT(*) FROM solicitudes) AS solicitudes,
 (SELECT COUNT(*) FROM ofertas) AS ofertas,
 (SELECT COUNT(*) FROM categorias) AS categorias;
