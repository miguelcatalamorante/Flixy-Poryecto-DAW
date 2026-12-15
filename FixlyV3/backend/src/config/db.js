const mysql = require("mysql2/promise");
const fs = require("node:fs");
const path = require("node:path");
const { X509Certificate } = require("node:crypto");
const backend = path.resolve(__dirname, "../..");
require("dotenv").config({ path: path.join(backend, ".env") });

function connectionOptions(env) {
  const host = env.DB_HOST?.trim();
  const local = ["localhost", "127.0.0.1", "::1"].includes(host);
  const port = Number(env.DB_PORT || (local ? 3306 : 0));
  if (!host || !env.DB_USER || !env.DB_NAME || !Number.isInteger(port) ||
      port < 1 || port > 65535) {
    throw new Error("Revisa DB_HOST, DB_PORT, DB_USER y DB_NAME en backend/.env");
  }
  if (!local && !env.DB_PASSWORD) throw new Error("Falta DB_PASSWORD");
  const mode = env.DB_SSL_MODE || (local ? "local" : "verify-ca");
  let ssl;
  if (mode === "verify-ca" || mode === "verify-identity") {
    const file = path.resolve(backend, env.DB_SSL_CA || "ca.pem");
    if (!env.DB_CA_PEM && !fs.existsSync(file)) throw new Error("Falta el certificado de la CA en " + file);
    const ca = env.DB_CA_PEM?.replace(/\\n/g, "\n") || fs.readFileSync(file, "utf8");
    const cert = new X509Certificate(ca);
    if (!cert.ca || /PRIVATE KEY/.test(ca)) throw new Error("Se requiere la CA pública de MySQL");
    // Una CA dedicada permite validar la cadena aunque el proxy use otro nombre DNS.
    ssl = { ca, rejectUnauthorized: true, verifyIdentity: mode === "verify-identity" };
  } else if (!local || mode !== "local") {
    throw new Error("Para MySQL remoto utiliza verify-ca o verify-identity");
  }
  return {
    host, port, user: env.DB_USER, password: env.DB_PASSWORD, database: env.DB_NAME,
    socketPath: local && !ssl ? env.DB_SOCKET || undefined : undefined,
    ssl, waitForConnections: true, connectionLimit: 8, queueLimit: 40,
    dateStrings: true, connectTimeout: 20000, charset: "utf8mb4"
  };
}
module.exports = mysql.createPool(connectionOptions(process.env));
