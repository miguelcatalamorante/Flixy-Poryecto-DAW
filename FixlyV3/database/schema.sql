-- MySQL 8.0.16+ · instalación inicial sin borrar datos
CREATE DATABASE fixly_p3_v2 CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE fixly_p3_v2;

CREATE TABLE usuarios (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 nombre VARCHAR(80) NOT NULL,
 email VARCHAR(180) NOT NULL UNIQUE,
 telefono VARCHAR(20),
 ubicacion VARCHAR(150),
 password_hash VARCHAR(255),
 rol ENUM('cliente','profesional','administrador') NOT NULL DEFAULT 'cliente' 
) ENGINE=InnoDB;

CREATE TABLE categorias (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 slug VARCHAR(40) NOT NULL UNIQUE,
 nombre VARCHAR(60) NOT NULL UNIQUE,
 descripcion VARCHAR(255) NOT NULL,
 palabras VARCHAR(160) NOT NULL
) ENGINE=InnoDB;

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
) ENGINE=InnoDB;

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
) ENGINE=InnoDB;

CREATE TABLE servicios (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 oferta_id INT UNSIGNED NOT NULL UNIQUE,
 fecha_inicio DATE NOT NULL,
 fecha_fin DATE,
 estado ENUM('Programado','En curso','Finalizado','Cancelado') NOT NULL,
 CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio),
 CHECK (estado <> 'Finalizado' OR fecha_fin IS NOT NULL),
 FOREIGN KEY (oferta_id) REFERENCES ofertas(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE valoraciones (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 servicio_id INT UNSIGNED NOT NULL UNIQUE,
 puntuacion TINYINT UNSIGNED NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
 comentario TEXT,
 fecha DATE NOT NULL,
 FOREIGN KEY (servicio_id) REFERENCES servicios(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;
