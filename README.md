# Fixly · Servicios locales

Fixly conecta a personas que necesitan resolver una tarea en casa con profesionales de su zona. El cliente publica lo que necesita, compara presupuestos y elige una oferta. El profesional puede preguntar por el trabajo antes de dar un precio y seguir el encargo hasta su cierre.

## Proyecto 3 · Hito 1

**[Abrir Fixly V3 en Railway](https://flixy-poryecto-daw-production.up.railway.app/)** · [Guía del profesor](FixlyV3/README.md) · [Kanban](FixlyV3/docs/Kanban.md) · [Trello](https://trello.com/b/RSvDoR8s/kanban-fixly)

La demo pública de lectura funciona sin registro ni instalación. Express y MySQL están alojados en Railway. El navegador solo se comunica con Express.

**Prueba rápida.** Busca «Moncada» en Anuncios, abre [Fuga bajo el fregadero](https://flixy-poryecto-daw-production.up.railway.app/html/detalle.html?id=1) y compara los importes de 48,50 € y 62,00 € con el [detalle JSON](https://flixy-poryecto-daw-production.up.railway.app/api/solicitudes/1).

El 16/12/2026 se verificaron [6 categorías](https://flixy-poryecto-daw-production.up.railway.app/api/categorias) y [15 solicitudes](https://flixy-poryecto-daw-production.up.railway.app/api/solicitudes). Inicio muestra 14 porque oculta la cancelada. Anuncios muestra las 12 abiertas.

## Versiones disponibles

**[Proyecto 2 en GitHub Pages](https://miguelcatalamorante.github.io/Flixy-Poryecto-DAW/html/login.html)** · **[Instalar Fixly V3](FixlyV3/README.md)** · **[Ver el código de V3](FixlyV3/)**

| Versión | Qué puedes probar | Dónde se guardan los datos |
| --- | --- | --- |
| [Proyecto 2 · Demo web](https://miguelcatalamorante.github.io/Flixy-Poryecto-DAW/html/index.html) | Navegación, formularios, filtros y diseño responsive | En el navegador, con datos de ejemplo |
| [Proyecto 3 · Hito 1](https://flixy-poryecto-daw-production.up.railway.app/) | Buscar solicitudes, consultar detalles y comparar ofertas | MySQL en Railway mediante la API GET |
| [Fixly V3 · ampliación local](FixlyV3/) | Cuentas independientes, anuncios compartidos, chat, contratación y soporte | En MySQL, a través de una API de Express |

> GitHub Pages publica la interfaz del Proyecto 2. Para probar V3 con varias cuentas, arranca el servidor local siguiendo la [guía de instalación](FixlyV3/README.md). Usa datos ficticios en las pruebas.

## Un encargo de principio a fin en la versión local

![Vista de escritorio de Fixly V3 con buscador, filtros y solicitudes abiertas](FixlyV3/docs/explorar.png)

En esta prueba, una clienta de Moncada necesita mejorar la cobertura wifi en la planta superior de su casa. Publica el anuncio con un presupuesto de 40 a 75 €. Un profesional le pregunta por la disponibilidad y ofrece hacer el trabajo por 55 €.

| Paso | Cliente | Profesional |
| --- | --- | --- |
| Publicación | Crea y consulta el anuncio en **Mis solicitudes**. | Lo encuentra en **Anuncios** buscando «Moncada». |
| Negociación | Responde por chat y compara las propuestas. | Envía una oferta con el precio y el trabajo incluido. |
| Contratación | Acepta una oferta. El anuncio deja de aparecer entre los abiertos. | Recibe un aviso y ve el encargo en **Mis trabajos**. |
| Cierre | Confirma el fin del trabajo y publica una valoración. | Consulta la reseña y guarda el justificante del servicio. |

<details>
<summary>Ver el anuncio en móvil y el servicio finalizado</summary>

<img src="FixlyV3/docs/anuncios.png" width="285" alt="Anuncio para cambiar el router en Moncada visto desde un móvil">

![Servicio terminado con importe acordado y valoración de la clienta](FixlyV3/docs/servicio.png)

</details>

## Cómo funciona V3

El navegador usa `fetch` para enviar peticiones a Express. El servidor comprueba la sesión y los permisos, consulta MySQL con `mysql2/promise` y devuelve JSON. La aplicación sirve la interfaz y la API desde el mismo origen.

| Componente | Implementación |
| --- | --- |
| Interfaz | [HTML](FixlyV3/html/index.html), [CSS responsive](FixlyV3/css/app.css) y [JavaScript](FixlyV3/js/app.js) |
| API REST | [Servidor Node.js y Express](FixlyV3/backend/server.js), [consultas de lectura](FixlyV3/backend/src/controllers/lectura.js) y [operaciones de usuario](FixlyV3/backend/src/routes/actividad.js) |
| Persistencia | [Modelo de servicios](FixlyV3/database/schema.sql) y [tablas de actividad](FixlyV3/database/03_actividad.sql) en MySQL |
| Verificación | [Pruebas de API](FixlyV3/backend/test.js), [resultados](FixlyV3/pruebas.txt) y [prueba entre cuentas](FixlyV3/docs/recorrido.txt) |

### Decisiones de diseño

- **Una solicitud, una oferta aceptada.** La API bloquea la solicitud mientras el cliente elige. La aceptación, el rechazo de las demás ofertas, la creación del servicio y los avisos se guardan en la misma transacción.
- **Presupuestos comparables.** El cliente puede dejar el precio abierto. Cuando llega la primera oferta, se bloquea la edición del anuncio para conservar las condiciones que vio el profesional.
- **Conversaciones privadas.** Solo el cliente y el profesional de cada chat pueden leerlo. El administrador atiende tickets de soporte sin acceder a conversaciones ajenas.
- **Valoraciones vinculadas al trabajo.** El cliente puede dejar una reseña por servicio finalizado. El justificante se puede imprimir o guardar como PDF.

## Evolución del proyecto

1. **Proyecto 1 · Diseño.** Definición de roles, casos de uso, modelo de datos y prototipo en Figma.
2. **Proyecto 2 · Frontend.** Interfaz adaptable, validaciones y navegación con HTML, CSS y JavaScript. Sigue en la raíz del repositorio para mantener los enlaces publicados.
3. **Proyecto 3 · Integración.** [FixlyV3](FixlyV3/) incorpora la API de lectura y amplía el flujo con sesiones, escritura en MySQL, mensajería y soporte. Consulta el [Kanban](FixlyV3/docs/Kanban.md) para ver las tareas pendientes.

<details>
<summary>Galería del Proyecto 2 · Siete pantallas del prototipo</summary>

**Dashboard principal**

![Dashboard principal del Proyecto 2](https://github.com/user-attachments/assets/7301b422-08f0-46fa-90f7-2e195a8f7a5f)

**Inicio de sesión**

![Inicio de sesión del Proyecto 2](https://github.com/user-attachments/assets/74c1ba35-f7d3-4b72-ab82-bcf6c95a2a51)

**Registro de usuarios**

![Registro de usuarios del Proyecto 2](https://github.com/user-attachments/assets/2cd66075-0160-4f44-b64e-4eeedb558b28)

**Publicar solicitud**

![Publicar solicitud del Proyecto 2](https://github.com/user-attachments/assets/370758d9-8661-463e-951b-9cb131dec127)

**Detalle de solicitud**

![Detalle de solicitud del Proyecto 2](https://github.com/user-attachments/assets/addce45d-b00a-41c8-aaa7-999a1a607805)

**Comparación de ofertas**

![Comparación de ofertas del Proyecto 2](https://github.com/user-attachments/assets/593cb4c0-82b4-440d-9ca9-50fde29fca16)

**Centro de mensajes**

![Centro de mensajes del Proyecto 2](https://github.com/user-attachments/assets/c947baf1-4d83-4dfc-babe-0a79c8a7fde6)

</details>

## Autor

**[Miguel Catalá Morante](https://github.com/miguelcatalamorante)** · Proyecto intermodular de 2.º de Desarrollo de Aplicaciones Web.
