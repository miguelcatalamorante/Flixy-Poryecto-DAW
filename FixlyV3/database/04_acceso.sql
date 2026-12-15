-- Ejecutar UNA vez como administrador. Copiar la clave generada de Result Grid a backend/.env
CREATE USER 'fixly_app_v3'@'localhost' IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE ON fixly_p3_v2.* TO 'fixly_app_v3'@'localhost';
GRANT DELETE ON fixly_p3_v2.sesiones TO 'fixly_app_v3'@'localhost';
