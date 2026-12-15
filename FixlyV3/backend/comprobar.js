// Diagnóstico de solo lectura. No imprime host, credenciales ni datos de usuarios.
async function verificar() {
  const pool = require("./src/config/db");
  try {
    const cn = await pool.getConnection();
    try {
      const [estado] = await cn.query("SHOW SESSION STATUS LIKE 'Ssl_cipher'");
      const cifrado = estado[0]?.Value;
      if (!cifrado && pool.pool.config.connectionConfig.ssl) throw new Error("Falta TLS");
      const [tablas] = await cn.query("SHOW FULL TABLES WHERE Table_type='BASE TABLE'");
      const nombres = new Set(tablas.map(row => Object.values(row)[0]));
      const previstas = "usuarios categorias solicitudes ofertas servicios valoraciones sesiones chats mensajes avisos tickets".split(" ");
      if (process.env.DB_READ_ONLY === "true") previstas.splice(6);
      const faltan = previstas.filter(t => !nombres.has(t));
      if (faltan.length) throw new Error("Faltan tablas o permisos: " + faltan.join(", "));
      const [datos] = await cn.query(
        "SELECT DATABASE() base, (SELECT COUNT(*) FROM solicitudes) solicitudes, " +
        "(SELECT COUNT(*) FROM ofertas) ofertas, (SELECT COUNT(*) FROM categorias) categorias"
      );
      console.log({ ...datos[0], tablasVerificadas: previstas.length, cifrado: cifrado || "local sin TLS" });
    } finally { cn.release(); }
  } finally { await pool.end(); }
}
verificar().catch(e => {
  console.error("Error de conexión:", e.code || e.message);
  process.exitCode = 1;
});
