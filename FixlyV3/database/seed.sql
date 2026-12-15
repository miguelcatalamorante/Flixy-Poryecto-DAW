USE fixly_p3_v2;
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
