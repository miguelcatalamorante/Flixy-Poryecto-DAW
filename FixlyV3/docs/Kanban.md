# Fixly · Seguimiento del Proyecto 3

[Tablero en Trello](https://trello.com/b/RSvDoR8s/kanban-fixly) · [Abrir el Hito 1](https://flixy-poryecto-daw-production.up.railway.app/) · [Guía](../README.md)

Resumen del 16/12/2026 para consultar el avance sin acceso al espacio de trabajo de Trello.

## Terminado · Hito 1

| Tarea técnica | Evidencia |
| --- | --- |
| Traducir el modelo relacional a MySQL y definir claves, tipos y restricciones | [Esquema](../database/schema.sql) |
| Cargar datos de ejemplo y comprobar relaciones | [Datos iniciales](../database/seed.sql) |
| Separar configuración, rutas y controladores | [Pool](../backend/src/config/db.js) · [Rutas GET](../backend/src/routes/api.js) |
| Configurar CORS y gestionar errores HTTP | [Servidor](../backend/server.js) · [Pruebas](../backend/test.js) |
| Agrupar ofertas y consultar por identificador | [Controlador de lectura](../backend/src/controllers/lectura.js) |
| Sustituir datos simulados y conectar listado y detalle | [Interfaz](../js/app.js) |
| Desplegar MySQL y Express con TLS y cuenta de lectura | [Tarjeta de despliegue](https://trello.com/c/UTW3fOHY) · [Ficha pública](https://flixy-poryecto-daw-production.up.railway.app/html/detalle.html?id=1) |

La prueba externa mostró 14 solicitudes en Inicio, 12 en Anuncios y dos ofertas en la ficha 1. La API devolvió las 15 solicitudes, incluida la cancelada.

## Terminado · Ampliación local

Registro y sesiones, anuncios propios, ofertas, contratación, mensajería, avisos, tickets y valoraciones. [Prueba con tres perfiles](recorrido.txt).

## Revisión y entrega

- Revisar la reproducción en el equipo de clase y el acceso del profesor al tablero.
- Presentar los archivos en el aula virtual y comprobar el justificante.

## Próximos hitos

Revisar la rúbrica de CRUD y JWT, automatizar pruebas de escritura y preparar la defensa de la integración completa.
