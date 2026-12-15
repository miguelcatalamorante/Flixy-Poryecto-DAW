// Configuración interactiva para terminal Linux. Nunca imprime la clave de MySQL.
const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const rl = require("node:readline/promises").createInterface({
  input: process.stdin,
  output: process.stdout,
});
async function run() {
  if (fs.existsSync(".env"))
    throw Error("Ya existe .env. Se conserva sin cambios.");
  const socket =
    (
      await rl.question(
        "Ruta de SELECT @@socket (Enter para /var/run/mysqld/mysqld.sock): ",
      )
    ).trim() || "/var/run/mysqld/mysqld.sock";
  if (!fs.existsSync(socket) || !fs.statSync(socket).isSocket())
    throw Error("Comprueba la ruta del socket en Workbench.");
  const stty = (arg) => execFileSync("stty", [arg], { stdio: "inherit" });
  let password;
  try {
    stty("-echo");
    password = await rl.question(
      "Clave generada por 04_acceso.sql (pega y pulsa Enter): ",
    );
  } finally {
    stty("echo");
    console.log();
  }
  if (!password) throw Error("Falta la contraseña");
  const quote = ['"', "'", "`"].find((c) => !password.includes(c));
  if (!quote) throw Error("Configura .env manualmente");
  const mysql = require("mysql2/promise");
  const db = await mysql.createConnection({
    socketPath: socket,
    user: "fixly_app_v3",
    password,
    database: "fixly_p3_v2",
  });
  try {
    await db.query("SELECT id FROM tickets LIMIT 1");
  } finally {
    await db.end();
  }
  fs.writeFileSync(
    ".env",
    fs
      .readFileSync(".env.example", "utf8")
      .replace(/^DB_SOCKET=.*$/m, () => "DB_SOCKET=" + socket)
      .replace(
        /^DB_PASSWORD=.*$/m,
        () => "DB_PASSWORD=" + quote + password + quote,
      ),
    { flag: "wx", mode: 0o600 },
  );
  console.log("Conexión comprobada y .env guardado.");
}
run()
  .catch((e) => {
    console.error(e.code || e.message);
    process.exitCode = 1;
  })
  .finally(() => rl.close());
