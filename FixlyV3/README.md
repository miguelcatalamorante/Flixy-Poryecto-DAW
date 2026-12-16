# Fixly V3 · Guía de instalación y pruebas

[Volver al proyecto](../README.md) · [Scripts SQL](database/) · [Pruebas de API](backend/test.js) · [Kanban](https://trello.com/b/RSvDoR8s/kanban-fixly)

**[Abrir Fixly V3 en Railway](https://flixy-poryecto-daw-production.up.railway.app/)** · [Ficha de Moncada](https://flixy-poryecto-daw-production.up.railway.app/html/detalle.html?id=1) · [Tablero de Trello](https://trello.com/b/RSvDoR8s/kanban-fixly)

La demo pública del Hito 1 funciona en modo de lectura. Basta con abrir el enlace. El profesor puede consultar los anuncios y las ofertas sin instalar programas, iniciar sesión ni recibir credenciales de MySQL.

1. Abre **Inicio**. La portada muestra 14 solicitudes. Pulsa **Anuncios** para ver solo las 12 abiertas.
2. Busca **Moncada** y entra en **Fuga bajo el fregadero**. Las propuestas aparecen por importe ascendente, primero 48,50 € y después 62,00 €.
3. Compara la ficha con el [JSON de la solicitud 1](https://flixy-poryecto-daw-production.up.railway.app/api/solicitudes/1). En la [solicitud 3](https://flixy-poryecto-daw-production.up.railway.app/api/solicitudes/3) el presupuesto está abierto y todavía no hay ofertas.

## Comprobación del despliegue · 16 de diciembre de 2026

| Recurso público | Resultado observado |
| --- | --- |
| [GET /api/categorias](https://flixy-poryecto-daw-production.up.railway.app/api/categorias) | Seis categorías |
| [GET /api/solicitudes](https://flixy-poryecto-daw-production.up.railway.app/api/solicitudes) | 15 registros, incluidos uno en curso, uno finalizado y uno cancelado |
| [GET /api/solicitudes/1](https://flixy-poryecto-daw-production.up.railway.app/api/solicitudes/1) | Dos propuestas para la misma solicitud |
| [detalle.html?id=1](https://flixy-poryecto-daw-production.up.railway.app/html/detalle.html?id=1) | Abre la vista de detalle con los datos del servidor |

El listado de la API conserva todos los estados. Inicio excluye las canceladas y Anuncios filtra por estado abierto. El JavaScript de V3 consume la API con `fetch` y `async/await`. El prototipo histórico del Proyecto 2 se conserva en otra carpeta del repositorio.

El [Dockerfile](../Dockerfile) empaqueta el frontend y el backend. Express sirve ambos desde el mismo dominio HTTPS. El proceso comprueba la conexión antes de arrancar, escucha en `0.0.0.0` y toma el puerto de `PORT`. El perfil público usa `DB_READ_ONLY=true` y la cuenta `fixly_eval`. Railway proporciona `DB_PASSWORD` y la CA pública en `DB_CA_PEM`. MySQL se alcanza por la red interna con TLS. En el arranque se verificaron seis tablas y el cifrado TLS_AES_128_GCM_SHA256.

[Seguimiento del hito sin cuenta de Trello](docs/Kanban.md) · [Pruebas automatizadas](backend/test.js) · [Registro de pruebas en entorno aislado](docs/pruebas-tls.txt)

## Opcional · Ejecutar Express en el equipo con MySQL remoto

Esta alternativa está destinada a quien ya tenga acceso autorizado a la base. El acceso web del primer apartado es suficiente para la evaluación pública.

Necesitas Node.js 22 o 24 con npm, acceso a Internet y los datos de evaluación facilitados en privado. La base ya está cargada. No ejecutes scripts SQL ni la demo sobre ella.

1. Descomprime la entrega o clona el repositorio. Abre la carpeta que contiene `FixlyV3`.
2. En la terminal ejecuta `cd FixlyV3/backend` y después `npm ci`.
3. En una copia limpia, duplica [la plantilla](backend/.env.railway.example) como `.env` dentro de `backend`. Si ya tienes un entorno personal, consérvalo en una carpeta separada.
4. Completa `DB_HOST` con el dominio del proxy TCP, `DB_PORT` con el puerto externo y `DB_PASSWORD` con la clave de evaluación entre comillas. Mantén `fixly_eval`, `railway` y `DB_READ_ONLY=true`. Guarda la CA pública recibida en `backend/ca.pem`.
5. Ejecuta en la misma terminal, en este orden, y detente si falla un paso.

```bash
npm run comprobar
npm test
npm start
```

El diagnóstico debe indicar base `railway`, seis tablas verificadas y un cifrado TLS. En la importación inicial había 15 solicitudes, 15 ofertas y 6 categorías. La suite contiene ocho pruebas y utiliza datos de referencia que pueden variar con las escrituras. La línea «Error» durante el caso 500 es intencionada. Comprueba el resumen final.

Abre [Inicio](http://127.0.0.1:3000/), busca «Moncada» y entra en una ficha. Contrasta los datos con [categorías](http://127.0.0.1:3000/api/categorias), [listado](http://127.0.0.1:3000/api/solicitudes) y [detalle](http://127.0.0.1:3000/api/solicitudes/1). En evaluación, la API bloquea escrituras y datos privados. Para detener Express pulsa Ctrl+C.

### Preparación del acceso por el responsable de la base

- En una base **vacía** seleccionada en Workbench se puede importar [el instalador](database/FixlyV3_MySQL_Online.sql) una sola vez. Omite este paso en la instancia ya cargada.
- Solo en una nueva instancia con el esquema railway, ejecuta una vez como administrador [05_profesor_lectura.sql](database/05_profesor_lectura.sql). Guarda la clave generada. Reserva la clave para el servicio web. Retirar esa cuenta interrumpe la demo pública.
- La cuenta usa `REQUIRE SSL` y solo tiene SELECT sobre cinco tablas completas y dos campos de usuarios. Utiliza datos ficticios. Mantén las claves de administración y escritura fuera de la entrega. Si una clave se expone, renuévala y actualiza el entorno antes de reiniciar.
- Para la aplicación completa en remoto se usa una cuenta de escritura independiente (`fixly_app_v3`) con `DB_READ_ONLY=false` y TLS. El diagnóstico comprueba once tablas en ese perfil.
- El modo `verify-ca` valida la cadena contra la CA dedicada de la instancia, sin comparar el DNS del proxy. Si el certificado cubre el nombre usado, elige `verify-identity`. Ante un error TLS revisa la CA y el destino. El backend rechaza conexiones remotas sin TLS. [Pruebas reproducidas en MySQL aislado](docs/pruebas-tls.txt).

## Alternativa local · Linux y MySQL

### Si ya lo tienes configurado

Desde la raíz del repositorio, con MySQL iniciado y `FixlyV3/backend/.env` configurado, ejecuta:

```bash
cd FixlyV3/backend
npm start
```

Abre [Fixly](http://127.0.0.1:3000/) en el navegador. Usa Ctrl+C para detener Express. No necesitas Live Server.

## Primera instalación local

Necesitas Git, Node.js 22 o 24 con npm y MySQL Server 8.0.18 o superior. Puedes ejecutar los scripts desde MySQL Workbench con una cuenta administradora local.

### 1. Obtener el código

Si ya tienes el repositorio, abre la carpeta `FixlyV3/backend` en la terminal y ejecuta `npm ci`. Para una copia nueva:

```bash
git clone https://github.com/miguelcatalamorante/Flixy-Poryecto-DAW.git
cd Flixy-Poryecto-DAW/FixlyV3/backend
npm ci
```

### 2. Preparar MySQL

| Situación | Scripts que debes ejecutar en orden |
| --- | --- |
| Instalación nueva | [schema.sql](database/schema.sql) → [seed.sql](database/seed.sql) → [03_actividad.sql](database/03_actividad.sql) → [04_acceso.sql](database/04_acceso.sql) |
| Ya tienes las seis tablas de V2 con sus datos | [03_actividad.sql](database/03_actividad.sql) → [04_acceso.sql](database/04_acceso.sql) |
| Ya tienes las once tablas y el usuario de V3 | Pasa a la configuración de la conexión. |

V2 y V3 comparten la base `fixly_p3_v2`. Exporta una copia antes de probar cambios si quieres conservar el estado inicial. No repitas la carga de datos.

Ejecuta `04_acceso.sql` una sola vez. Guarda en privado la contraseña generada para `fixly_app_v3` que aparece en **Result Grid**. La aplicación necesita permisos de escritura. La cuenta de lectura de V2 no los tiene.

### 3. Conectar el backend

En Workbench consulta la ruta local:

```sql
SELECT @@socket;
```

Desde `FixlyV3/backend`, ejecuta:

```bash
npm run configurar
```

Introduce la ruta y la contraseña de MySQL. La terminal oculta la contraseña mientras la escribes. El asistente comprueba la conexión y crea `.env`. Si prefieres configurarlo manualmente, copia [.env.example](backend/.env.example) como `.env` y completa `DB_SOCKET` y `DB_PASSWORD`. No subas el archivo con tus credenciales.

### 4. Probar y arrancar

Ejecuta los comandos de uno en uno desde la misma terminal:

```bash
npm test
npm run demo
npm start
```

- **npm test** ejecuta ocho pruebas sobre los datos iniciales. Una simula un fallo HTTP 500. Comprueba el recuento final. Si modificas las solicitudes de ejemplo, algunos resultados esperados pueden cambiar.
- **npm run demo** es opcional. Activa las cuentas de prueba que aún no tienen clave y muestra sus contraseñas una sola vez. Guárdalas en privado.
- **npm start** inicia el servidor. Abre [la web local](http://127.0.0.1:3000/) o consulta [las solicitudes en JSON](http://127.0.0.1:3000/api/solicitudes).

## Prueba local con tres perfiles

| Perfil | Cuenta de ejemplo | Qué comprobar |
| --- | --- | --- |
| Cliente | `clara@example.org` | Publicar, aceptar una oferta, finalizar y valorar |
| Profesional | `eva@example.org` | Buscar, contactar y enviar una propuesta |
| Administración | `nuria@example.org` | Responder y cerrar tickets de soporte |

- Abre Chrome normal y otra ventana de incógnito. Dos pestañas normales comparten la misma cookie. Para un tercer usuario usa otro perfil o Firefox.
- Crea una cuenta cliente y otra profesional. El registro inicia sesión. Para salir pulsa tu nombre. Las cuentas antiguas del navegador no se importan. Evita reutilizar sus contraseñas.
- Como cliente, publica una solicitud. En Mis solicitudes se distingue como propia. Puedes editarla hasta recibir ofertas o cancelarla mientras esté abierta. Las canceladas siguen en el historial.
- Como profesional, busca el municipio en Anuncios. Abre la solicitud, pregunta al cliente por chat y envía el presupuesto. La cuenta profesional también puede publicar, pero no ofertar a su propio anuncio.
- Como cliente, abre Avisos y entra en la solicitud. Aceptar una oferta rechaza el resto, genera un servicio y quita el anuncio de la lista de abiertos. El profesional lo encuentra en Mis trabajos. El inicio conserva actividad reciente, incluidos encargos terminados.
- El cliente confirma el trabajo y deja una valoración. Ambas partes pueden guardar el justificante con Imprimir / PDF. Se trata de un resumen del servicio, sin pago ni factura fiscal.
- Abre un ticket en Soporte. Entra con Núria en otro perfil, responde y cierra. El autor recibe un aviso y puede consultar la respuesta.
- El contador de avisos, el chat abierto y los listados de inicio, anuncios y solicitudes comprueban cambios cada cuatro segundos con la pestaña visible. En otras vistas vuelve a entrar o recarga para ver novedades.

## Comprobaciones de la API

Con el servidor arrancado y los datos originales, abre estas rutas en el navegador.

| Petición GET | Resultado esperado |
| --- | --- |
| [/api/categorias](http://127.0.0.1:3000/api/categorias) | Seis categorías |
| [/api/solicitudes/1](http://127.0.0.1:3000/api/solicitudes/1) | Dos ofertas ordenadas por importe |
| [/api/solicitudes/3](http://127.0.0.1:3000/api/solicitudes/3) | Presupuesto abierto y lista de ofertas vacía |
| [/api/solicitudes/14](http://127.0.0.1:3000/api/solicitudes/14) | Servicio finalizado y valoración de cinco puntos |
| [/api/solicitudes/abc](http://127.0.0.1:3000/api/solicitudes/abc) | HTTP 400 por identificador inválido |

## Problemas frecuentes

| Síntoma | Qué revisar |
| --- | --- |
| `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` en Linux | Comprueba que `DB_SOCKET` coincide con `SELECT @@socket;` y reinicia Express. |
| `ER_ACCESS_DENIED_ERROR` | Verifica el usuario y la clave en `.env`. Si perdiste la clave, un administrador puede regenerarla con `ALTER USER 'fixly_app_v3'@'localhost' IDENTIFIED BY RANDOM PASSWORD;`. Actualiza la configuración y reinicia el servidor. |
| `EADDRINUSE` | Detén la instancia anterior que ocupa el puerto 3000. |
| Ambas ventanas muestran la misma cuenta | Usa perfiles de navegador distintos. Las pestañas normales comparten la cookie de sesión. |

## Alcance técnico

- La aplicación guarda hashes scrypt con sal individual y usa una cookie HttpOnly SameSite Strict con sesión revocable de siete días en MySQL. No implementa JWT. Es una ampliación local de Hito 1 y no certifica el Hito 2.
- Los anuncios, ofertas y valoraciones son públicos. No escribas direcciones exactas, contraseñas ni datos privados en ellos. Los mensajes se limitan a los dos participantes. Soporte tiene acceso a los tickets, no a chats ajenos.
- No hay pagos, envío de correo, recuperación de contraseñas, verificación de identidad ni calendario de citas. La administración disponible corresponde a soporte.
- El navegador no lee ni migra el localStorage de V2. La ruta principal usa enlaces con # y las páginas anteriores redirigen a vistas equivalentes. Todos los datos compartidos proceden de una instancia común de MySQL.
- La API de lectura se conserva en src/controllers/lectura.js. Las operaciones de cuenta, servicio y soporte están en backend/src/routes/actividad.js. Las modificaciones del encargo bloquean la fila en una transacción para evitar aceptaciones simultáneas y guardar los avisos junto con el cambio.
- Evidencias en docs y pruebas.txt. El recorrido se probó en MySQL 8.4.13 con usuario de aplicación y Chromium. El entorno de prueba usó TCP local con clave pública fijada para la autenticación inicial. El asistente interactivo para el socket de Linux se debe ejecutar en el equipo de destino.
