const express = require("express");
const cors = require("cors");
const path = require("path");
const api = require("./src/routes/api");
const app = express();
app.disable("x-powered-by");
if (process.env.DB_READ_ONLY === "true") {
  app.use("/api", (req, res, next) => {
    if (req.method === "OPTIONS") return next();
    if (req.method !== "GET") return res.status(403).json({error: "Modo de evaluación de solo lectura"});
    if (req.path === "/sesion") return res.json({usuario:null, pendientes:0, soloLectura:true});
    if (/^\/(categorias|solicitudes)(\/[^/]+)?\/?$/.test(req.path)) return next();
    res.status(403).json({error: "Acceso limitado al catálogo"});
  });
}
app.use(express.json({ limit: "24kb" }));
app.use("/api", require("./src/routes/actividad"));
app.use(
  "/api",
  cors({
    origin: ["http://localhost:5500", "http://127.0.0.1:5500"],
    methods: ["GET"],
  }),
  api,
);
for (const dir of ["html", "css", "js", "img"])
  app.use("/" + dir, express.static(path.join(__dirname, "..", dir)));
app.get("/", (req, res) => res.redirect("/html/index.html"));
app.use((req, res) => res.status(404).json({ error: "Ruta no encontrada" }));
app.use((err, req, res, next) => {
  if (err.status && err.status < 500)
    return res
      .status(err.status)
      .json({ error: err.publico || "Petición no válida" });
  console.error(err.code || err.name);
  res.status(500).json({ error: "No se han podido consultar los datos" });
});
if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || "127.0.0.1";
  app.listen(port, host, () =>
    console.log("Fixly en http://" + host + ":" + port),
  );
}
module.exports = app;
