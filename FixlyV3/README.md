# Fixly V3 · Prueba local multiusuario

Esta versión utiliza Express para servir la web y la API desde el mismo origen. Conserva la V2 para la entrega de lectura. La V3 añade escritura a la misma base, así que los cambios en solicitudes también serán visibles desde la V2. Si quieres aislar las pruebas, haz primero una exportación con Workbench. No se incluye ninguna contraseña.

## Actualización desde FixlyV2 en Linux

1. Detén el servidor anterior con Ctrl+C. Abre FixlyV3 en VS Code. No pegues la carpeta encima de la anterior.
2. En MySQL Workbench, abre tu conexión administradora local. Si ya tienes fixly_p3_v2, omite schema.sql y seed.sql. Solo en una instalación desde cero ejecuta primero schema.sql y después seed.sql.
3. Ejecuta database/03_actividad.sql. Añade sesiones, chats, mensajes, avisos y tickets. No elimina las seis tablas originales.
4. Abre database/04_acceso.sql y ejecútalo entero una sola vez. Necesita MySQL 8.0.18 o superior. Guarda la contraseña generada que aparece en Result Grid. Es la clave de fixly_app_v3, distinta de las cuentas de la web. No compartas capturas de claves. Si perdiste la clave, un administrador puede ejecutar ALTER USER 'fixly_app_v3'@'localhost' IDENTIFIED BY RANDOM PASSWORD; y guardar la nueva.
5. En una terminal interactiva del directorio FixlyV3, con Node 22 o 24, ejecuta cada línea por separado.

```bash
cd backend
npm ci
npm run configurar
```

El asistente pide la ruta del socket que ya usabas en V2. Consulta SELECT @@socket; si no la recuerdas. Pega la clave de MySQL cuando la pida y pulsa Enter. No se mostrará al escribir. Si prefieres configurarlo a mano, copia backend/.env.example como backend/.env y completa DB_SOCKET y DB_PASSWORD entre comillas. Mantén DB_USER=fixly_app_v3. Nunca publiques .env.

6. Con la base recién instalada, ejecuta por separado

```bash
npm test
npm run demo
npm start
```

npm test verifica las lecturas originales y espera que las solicitudes de muestra sigan intactas. La línea Error en la prueba 500 es intencionada. Si modificas esas solicitudes después, algunas pruebas pueden dejar de coincidir. No vuelvas a cargar el seed para corregirlas.

npm run demo activa solo las cuentas de ejemplo que todavía no tienen contraseña. Genera claves distintas y las muestra una sola vez. Guárdalas en privado. Clara (clara@example.org) es cliente, Eva (eva@example.org) es profesional y Núria (nuria@example.org) atiende soporte como administradora. Ningún formulario público permite registrarse como administrador. En los arranques posteriores basta npm start desde backend.

7. Entra por http://127.0.0.1:3000/ en todas las ventanas. No uses Live Server, GitHub Pages ni archivos abiertos con doble clic. El servidor escucha en el propio ordenador. No se ha desplegado en Internet.

## Prueba de clase con dos cuentas y soporte

- Abre Chrome normal y otra ventana de incógnito. Dos pestañas normales comparten la misma cookie. Para un tercer usuario usa otro perfil o Firefox.
- Crea una cuenta cliente y otra profesional. El registro inicia sesión. Para salir pulsa tu nombre. Las cuentas antiguas del navegador no se importan. Evita reutilizar sus contraseñas.
- Como cliente, publica una solicitud. En Mis solicitudes se distingue como propia. Puedes editarla hasta recibir ofertas o cancelarla mientras esté abierta. Las canceladas siguen en el historial.
- Como profesional, busca el municipio en Anuncios. Abre la solicitud, pregunta al cliente por chat y envía el presupuesto. La cuenta profesional también puede publicar, pero no ofertar a su propio anuncio.
- Como cliente, abre Avisos y entra en la solicitud. Aceptar una oferta rechaza el resto, genera un servicio y quita el anuncio de la lista de abiertos. El profesional lo encuentra en Mis trabajos. El inicio conserva actividad reciente, incluidos encargos terminados.
- El cliente confirma el trabajo y deja una valoración. Ambas partes pueden guardar el justificante con Imprimir / PDF. Se trata de un resumen del servicio, sin pago ni factura fiscal.
- Abre un ticket en Soporte. Entra con Núria en otro perfil, responde y cierra. El autor recibe un aviso y puede consultar la respuesta.
- El contador de avisos, el chat abierto y los listados de inicio, anuncios y solicitudes comprueban cambios cada cuatro segundos con la pestaña visible. En otras vistas vuelve a entrar o recarga para ver novedades.

## Alcance técnico

- La aplicación guarda hashes scrypt con sal individual y usa una cookie HttpOnly SameSite Strict con sesión revocable de siete días en MySQL. No implementa JWT. Es una ampliación local de Hito 1 y no certifica el Hito 2.
- Los anuncios, ofertas y valoraciones son públicos. No escribas direcciones exactas, contraseñas ni datos privados en ellos. Los mensajes se limitan a los dos participantes. Soporte tiene acceso a los tickets, no a chats ajenos.
- No hay pagos, envío de correo, recuperación de contraseñas, verificación de identidad, despliegue público ni calendario de citas. La administración disponible corresponde a soporte.
- El navegador no lee ni migra el localStorage de V2. La ruta principal usa enlaces con # y las páginas anteriores redirigen a vistas equivalentes. Todos los datos compartidos proceden de una instancia común de MySQL.
- La API de lectura se conserva en src/controllers/lectura.js. Las operaciones de cuenta, servicio y soporte están en backend/src/routes/actividad.js. Las modificaciones del encargo bloquean la fila en una transacción para evitar aceptaciones simultáneas y guardar los avisos junto con el cambio.
- Evidencias en docs y pruebas.txt. El recorrido se probó en MySQL 8.4.13 con usuario de aplicación y Chromium. El entorno de prueba usó TCP local con clave pública fijada para la autenticación inicial. El asistente interactivo para el socket de Linux se debe ejecutar en el equipo de destino.
