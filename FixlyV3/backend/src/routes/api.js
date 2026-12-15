const router = require("express").Router();
const lectura = require("../controllers/lectura");
const ruta = (fn) => (req, res, next) => fn(req, res).catch(next);
router.get("/categorias", ruta(lectura.categorias));
router.get("/solicitudes", ruta(lectura.listar));
router.get("/solicitudes/:id", ruta(lectura.detalle));
module.exports = router;
