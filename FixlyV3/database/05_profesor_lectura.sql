-- Opcional. Ejecutar una vez como administrador en Railway, tras importar las tablas.
-- Guardar el resultado de CREATE USER en privado. Nunca enviar la cuenta root.
CREATE USER 'fixly_eval'@'%' IDENTIFIED BY RANDOM PASSWORD REQUIRE SSL;
GRANT SELECT ON railway.categorias TO 'fixly_eval'@'%';
GRANT SELECT ON railway.solicitudes TO 'fixly_eval'@'%';
GRANT SELECT ON railway.ofertas TO 'fixly_eval'@'%';
GRANT SELECT ON railway.servicios TO 'fixly_eval'@'%';
GRANT SELECT ON railway.valoraciones TO 'fixly_eval'@'%';
GRANT SELECT (id,nombre) ON railway.usuarios TO 'fixly_eval'@'%';
-- Al cerrar la evaluación, el administrador puede revocar el acceso:
-- DROP USER 'fixly_eval'@'%';
