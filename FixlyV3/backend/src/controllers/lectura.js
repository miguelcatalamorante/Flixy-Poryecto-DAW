const db = require("../config/db");

exports.categorias = async (req, res) => {
  const [rows] = await db.execute(
    "SELECT slug AS id,nombre,palabras FROM categorias ORDER BY id",
  );
  res.json(rows);
};

// La agregación previa conserva una fila por solicitud incluso con varias ofertas.
const consulta = `
  SELECT s.id,s.cliente_id,c.slug,s.titulo,s.estado,s.municipio AS ubicacion,s.presupuesto_min,s.presupuesto_max,
         DATE_FORMAT(s.creada,'%d/%m/%Y') AS fecha,c.nombre AS categoria,
         COALESCE(o.total,0) AS ofertas,o.minimo
  FROM solicitudes s
  INNER JOIN categorias c ON c.id=s.categoria_id
  LEFT JOIN (
    SELECT solicitud_id,COUNT(*) AS total,MIN(importe) AS minimo
    FROM ofertas GROUP BY solicitud_id
  ) o ON o.solicitud_id=s.id`;

exports.listar = async (req, res) => {
  const [rows] = await db.execute(
    consulta + " ORDER BY s.creada DESC,s.id DESC",
  );
  res.json(rows);
};

exports.detalle = async (req, res) => {
  const { id } = req.params;
  if (!/^[1-9][0-9]{0,9}$/.test(id) || Number(id) > 4294967295)
    return res.status(400).json({ error: "Identificador no válido" });
  const [rows] = await db.execute(
    `SELECT s.id,s.cliente_id,c.slug,s.titulo,s.descripcion,s.municipio AS ubicacion,s.estado,
            s.presupuesto_min,s.presupuesto_max,c.nombre AS categoria,DATE_FORMAT(s.creada,'%d/%m/%Y') AS fecha
     FROM solicitudes s JOIN categorias c ON c.id=s.categoria_id WHERE s.id=?`,
    [id],
  );
  if (!rows.length)
    return res.status(404).json({ error: "Solicitud no encontrada" });
  const [ofertas] = await db.execute(
    `SELECT u.nombre AS profesional,o.id,o.profesional_id,se.id AS servicio_id,se.fecha_inicio,se.fecha_fin,o.importe,o.propuesta,o.estado,
            se.estado AS servicio,v.puntuacion,v.comentario
     FROM ofertas o
     LEFT JOIN servicios se ON se.oferta_id=o.id
     LEFT JOIN valoraciones v ON v.servicio_id=se.id
     JOIN usuarios u ON u.id=o.profesional_id WHERE o.solicitud_id=? ORDER BY o.importe,o.id`,
    [id],
  );
  res.json({ ...rows[0], ofertas });
};
