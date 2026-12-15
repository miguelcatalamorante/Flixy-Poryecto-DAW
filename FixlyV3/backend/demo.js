// Desde la terminal local únicamente. Activa cuentas ficticias que aún no tienen clave.
const db = require("./src/config/db");
if (process.env.DB_READ_ONLY === "true" || process.env.NODE_ENV === "production") {
  throw new Error("Demo desactivada para evaluación y producción");
}
const crypto = require("node:crypto");
async function setup() {
  for (const email of [
    "clara",
    "pau",
    "ines",
    "marc",
    "eva",
    "joan",
    "alba",
    "vicent",
    "lola",
    "nuria",
  ]) {
    const salt = crypto.randomBytes(16).toString("hex");
    const password = crypto.randomBytes(15).toString("base64url");
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    const [r] = await db.execute(
      "UPDATE usuarios SET password_hash=? WHERE email=? AND password_hash IS NULL",
      [salt + ":" + hash, email + "@example.org"],
    );
    if (r.affectedRows) console.log(email + "@example.org", password);
  }
}
setup()
  .catch((e) => {
    console.error(e.code);
    process.exitCode = 1;
  })
  .finally(() => db.end());
