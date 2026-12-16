const router = require("express").Router();
const pool = require("../config/db");
const crypto = require("node:crypto");
const scrypt = require("node:util").promisify(crypto.scrypt);
const digest = (t) => crypto.createHash("sha256").update(t).digest("hex");
function check(ok, publico = "Acción no permitida", status = 403) {
  if (!ok) throw Object.assign(new Error(publico), { status, publico });
}
const id = (n) => {
  check(
    /^[1-9]\d{0,9}$/.test(n) && +n <= 4294967295,
    "Referencia incorrecta",
    400,
  );
  return +n;
};
const text = (v, max = 1500, min = 1) => {
  check(
    typeof v === "string" && v.trim().length >= min && v.trim().length <= max,
    "Revisa el texto de los campos",
    400,
  );
  return v.trim();
};
const price = (v) => {
  if (v == null || v === "") return null;
  check(/^\d{1,7}(\.\d{1,2})?$/.test(v) && +v > 0, "Importe no válido", 400);
  return +v;
};
const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
};
const attempts = new Map();
const writes = new Map();
setInterval(() => {
  const cutoff = Date.now() - 60000;
  for (const [email, times] of attempts) {
    if (times.at(-1) <= cutoff) attempts.delete(email);
  }
  for (const [ip, bucket] of writes) {
    if (bucket.start <= cutoff) writes.delete(ip);
  }
}, 60000).unref();
router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (
    req.method !== "GET" &&
    (!req.is("application/json") || req.get("X-Fixly") !== "1")
  )
    return res.status(403).json({ error: "Petición no permitida" });
  if (req.method === "POST") {
    const forwarded = process.env.RAILWAY_SERVICE_ID && req.get("X-Forwarded-For");
    const ip = forwarded ? forwarded.split(",").at(-1).trim() : req.ip;
    const now = Date.now();
    let bucket = writes.get(ip);
    if (!bucket || now - bucket.start >= 60000) {
      bucket = { start: now, actions: 0, auth: 0 };
      writes.set(ip, bucket);
    }
    const auth = /^\/(login|registro)\/?$/i.test(req.path);
    if (++bucket.actions > 100 || (auth && ++bucket.auth > 24)) {
      return res.set("Retry-After", "60").status(429)
        .json({ error: "Demasiados intentos. Espera un minuto." });
    }
  }
  next();
});
// Todas las mutaciones se confirman junto con sus avisos.
function route(method, path, fn, open = false) {
  router[method](path, async (req, res, next) => {
    let db;
    try {
      db = await pool.getConnection();
      const q = async (sql, ...args) => (await db.execute(sql, args))[0];
      const one = async (...args) => (await q(...args))[0];
      const token = digest(
        (req.headers.cookie || "").match(
          /(?:^|; *)fixly=([a-f0-9]{64})/,
        )?.[1] || "",
      );
      const u = await one(
        "SELECT u.id,nombre,rol,email FROM sesiones s JOIN usuarios u ON u.id=s.usuario WHERE token=? AND vence>NOW()",
        token,
      );
      check(open || u, "Inicia sesión para continuar", 401);
      if (method === "post") await db.beginTransaction();
      const notify = (uid, msg, to) =>
        q(
          "INSERT INTO avisos(usuario,texto,destino) VALUES(?,?,?)",
          uid,
          msg,
          to,
        );
      const data = await fn({
        q,
        one,
        u,
        token,
        b: req.body || {},
        p: req.params,
        res,
        notify,
      });
      if (method === "post") await db.commit();
      res.json(data || { ok: true });
    } catch (e) {
      if (db && method === "post") await db.rollback().catch(() => {});
      if (e.code === "ER_DUP_ENTRY")
        return res
          .status(409)
          .json({
            error: "Ya existe este registro. Revisa el correo o la operación.",
          });
      next(e);
    } finally {
      db?.release();
    }
  });
}
const get = (...a) => route("get", ...a),
  post = (...a) => route("post", ...a);
get(
  "/sesion",
  async ({ u, one }) => ({
    usuario: u || null,
    pendientes: u
      ? (
          await one(
            "SELECT COUNT(*) n FROM avisos WHERE usuario=? AND leido=0",
            u.id,
          )
        ).n
      : 0,
  }),
  true,
);
for (const action of ["registro", "login"])
  post(
    "/" + action,
    async ({ b, q, one, res, token }) => {
      const email = text(b.email, 180).toLowerCase();
      check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Correo incorrecto", 400);
      check(
        typeof b.password === "string" &&
          b.password.length >= 8 &&
          b.password.length <= 128,
        "Contraseña de 8 a 128 caracteres",
        400,
      );
      const tries = (attempts.get(email) || []).filter(
        (t) => Date.now() - t < 60000,
      );
      check(tries.length < 8, "Espera un minuto para volver a intentarlo", 429);
      attempts.set(email, [...tries, Date.now()]);
      let uid;
      if (action === "registro") {
        check(
          ["cliente", "profesional"].includes(b.rol),
          "Rol incorrecto",
          400,
        );
        const salt = crypto.randomBytes(16).toString("hex");
        const hash = (await scrypt(b.password, salt, 64)).toString("hex");
        uid = (
          await q(
            "INSERT INTO usuarios(nombre,email,password_hash,rol) VALUES(?,?,?,?)",
            text(b.nombre, 80, 2),
            email,
            salt + ":" + hash,
            b.rol,
          )
        ).insertId;
      } else {
        const row = await one(
          "SELECT id,password_hash FROM usuarios WHERE email=?",
          email,
        );
        const [salt, h] = (row?.password_hash || "dummy:").split(":");
        const actual = await scrypt(b.password, salt, 64);
        check(
          h?.length === 128 &&
            crypto.timingSafeEqual(actual, Buffer.from(h, "hex")),
          "Correo o contraseña incorrectos",
          401,
        );
        uid = row.id;
      }
      attempts.delete(email);
      const key = crypto.randomBytes(32).toString("hex");
      await q("DELETE FROM sesiones WHERE token=? OR vence<=NOW()", token);
      await q(
        "INSERT INTO sesiones VALUES(?,?,NOW()+INTERVAL 7 DAY)",
        digest(key),
        uid,
      );
      res.cookie("fixly", key, {
        ...cookieOptions,
        maxAge: 604800000,
      });
    },
    true,
  );
post(
  "/salir",
  async ({ q, res, token }) => {
    await q("DELETE FROM sesiones WHERE token=?", token);
    res.clearCookie("fixly", cookieOptions);
  },
  true,
);
get("/avisos", ({ u, q }) =>
  q("SELECT * FROM avisos WHERE usuario=? ORDER BY id DESC", u.id),
);
post("/leidos", async ({ u, q }) => {
  await q("UPDATE avisos SET leido=1 WHERE usuario=?", u.id);
});
get("/trabajos", ({ u, q }) =>
  q(
    "SELECT solicitud_id,estado,importe FROM ofertas WHERE profesional_id=?",
    u.id,
  ),
);
post("/publicar", async ({ u, b, q, one }) => {
  const cat = await one(
    "SELECT id FROM categorias WHERE slug=?",
    text(b.categoria, 40),
  );
  const min = price(b.min),
    max = price(b.max);
  check(
    cat && (!min || !max || min <= max),
    "Comprueba categoría y rango de precios",
    400,
  );
  const r = await q(
    "INSERT INTO solicitudes(cliente_id,categoria_id,titulo,descripcion,municipio,presupuesto_min,presupuesto_max) VALUES(?,?,?,?,?,?,?)",
    u.id,
    cat.id,
    text(b.titulo, 120, 4),
    text(b.descripcion, 1500, 8),
    text(b.municipio, 80, 2),
    min,
    max,
  );
  return { id: r.insertId };
});
post("/encargo/:id", async ({ u, b, q, one, p, notify }) => {
  const s = await one(
    "SELECT * FROM solicitudes WHERE id=? FOR UPDATE",
    id(p.id),
  );
  check(s, "Solicitud inexistente", 404);
  const owner = u.id === s.cliente_id,
    link = "detalle/" + s.id;
  const offers = await q("SELECT * FROM ofertas WHERE solicitud_id=?", s.id);
  const chosen = offers.find((o) => o.estado === "Aceptada");
  if (b.accion === "finalizar" || b.accion === "valorar") {
    check(owner && chosen);
    const service = await one(
      "SELECT * FROM servicios WHERE oferta_id=?",
      chosen.id,
    );
    if (b.accion === "finalizar") {
      check(
        s.estado === "En curso" && service?.estado === "En curso",
        "El servicio ya no está en curso",
        409,
      );
      await q(
        "UPDATE servicios SET estado='Finalizado',fecha_fin=CURDATE() WHERE id=?",
        service.id,
      );
      await q("UPDATE solicitudes SET estado='Finalizada' WHERE id=?", s.id);
      await notify(
        chosen.profesional_id,
        "Servicio finalizado · " + s.titulo,
        link,
      );
    } else {
      check(
        service?.estado === "Finalizado" && /^[1-5]$/.test(b.puntos),
        "Revisa la valoración",
        400,
      );
      await q(
        "INSERT INTO valoraciones(servicio_id,puntuacion,comentario,fecha) VALUES(?,?,?,CURDATE())",
        service.id,
        +b.puntos,
        text(b.comentario),
      );
      await notify(
        chosen.profesional_id,
        "Nueva valoración · " + s.titulo,
        link,
      );
    }
    return;
  }
  check(s.estado === "Abierta", "Esta solicitud ya no está abierta", 409);
  if (b.accion === "editar") {
    check(owner);
    check(
      !offers.length,
      "Ya has recibido ofertas. Las condiciones quedan bloqueadas.",
      409,
    );
    const min = price(b.min),
      max = price(b.max);
    check(!min || !max || min <= max, "Comprueba el rango de precios", 400);
    await q(
      "UPDATE solicitudes SET titulo=?,descripcion=?,municipio=?,presupuesto_min=?,presupuesto_max=? WHERE id=?",
      text(b.titulo, 120, 4),
      text(b.descripcion, 1500, 8),
      text(b.municipio, 80, 2),
      min,
      max,
      s.id,
    );
    return;
  }
  if (b.accion === "ofertar") {
    check(!owner && u.rol === "profesional");
    const amount = price(b.importe);
    check(amount, "Indica un importe", 400);
    await q(
      "INSERT INTO ofertas(solicitud_id,profesional_id,importe,propuesta,fecha) VALUES(?,?,?,?,CURDATE())",
      s.id,
      u.id,
      amount,
      text(b.propuesta),
    );
    await notify(
      s.cliente_id,
      "Nueva oferta de " + u.nombre + " · " + s.titulo,
      link,
    );
    return;
  }
  check(owner && ["aceptar", "cancelar"].includes(b.accion));
  const selected =
    b.accion === "aceptar" ? offers.find((o) => o.id === id(b.oferta)) : null;
  check(b.accion === "cancelar" || selected, "Oferta inexistente", 404);
  await q("UPDATE ofertas SET estado='Rechazada' WHERE solicitud_id=?", s.id);
  if (selected) {
    await q("UPDATE ofertas SET estado='Aceptada' WHERE id=?", selected.id);
    await q(
      "INSERT INTO servicios(oferta_id,fecha_inicio,estado) VALUES(?,CURDATE(),'En curso')",
      selected.id,
    );
  }
  await q(
    "UPDATE solicitudes SET estado=? WHERE id=?",
    selected ? "En curso" : "Cancelada",
    s.id,
  );
  for (const o of offers)
    await notify(
      o.profesional_id,
      (o === selected
        ? "Oferta aceptada"
        : selected
          ? "Otra oferta seleccionada"
          : "Solicitud cancelada") +
        " · " +
        s.titulo,
      link,
    );
});
const rooms = `SELECT c.*,s.titulo,s.cliente_id,IF(c.profesional=?,a.nombre,b.nombre) contacto,
 (SELECT MAX(id) FROM mensajes WHERE chat=c.id) ultimo
 FROM chats c JOIN solicitudes s ON s.id=c.solicitud
 JOIN usuarios a ON a.id=s.cliente_id JOIN usuarios b ON b.id=c.profesional
 WHERE (s.cliente_id=? OR c.profesional=?)`;
get("/chats", ({ u, q }) =>
  q(rooms + " ORDER BY ultimo DESC,c.id DESC", u.id, u.id, u.id),
);
post("/chat", async ({ u, q, b, one }) => {
  const s = await one("SELECT * FROM solicitudes WHERE id=?", id(b.solicitud));
  check(s);
  const pro = s.cliente_id === u.id ? id(b.profesional) : u.id;
  check(pro !== s.cliente_id);
  const old = await one(
    "SELECT id FROM chats WHERE solicitud=? AND profesional=?",
    s.id,
    pro,
  );
  if (old) return old;
  check(
    (s.estado === "Abierta" && u.rol === "profesional" && pro === u.id) ||
      (await one(
        "SELECT id FROM ofertas WHERE solicitud_id=? AND profesional_id=? AND estado<>'Rechazada'",
        s.id,
        pro,
      )),
  );
  return {
    id: (
      await q("INSERT INTO chats(solicitud,profesional) VALUES(?,?)", s.id, pro)
    ).insertId,
  };
});
get("/chats/:id", async ({ u, q, one, p }) => {
  const room = await one(rooms + " AND c.id=?", u.id, u.id, u.id, id(p.id));
  check(room);
  return {
    ...room,
    mensajes: await q(
      "SELECT * FROM mensajes WHERE chat=? ORDER BY id",
      room.id,
    ),
  };
});
post("/mensajes", async ({ u, q, b, one, notify }) => {
  const room = await one(rooms + " AND c.id=?", u.id, u.id, u.id, id(b.chat));
  check(room);
  const to = room.profesional === u.id ? room.cliente_id : room.profesional;
  await q(
    "INSERT INTO mensajes(chat,autor,texto) VALUES(?,?,?)",
    room.id,
    u.id,
    text(b.texto),
  );
  await notify(
    to,
    "Mensaje de " + u.nombre + " · " + room.titulo,
    "chat/" + room.id,
  );
});
get("/tickets", ({ u, q }) =>
  q(
    "SELECT t.*,u.nombre FROM tickets t JOIN usuarios u ON u.id=t.usuario WHERE t.usuario=? OR ?=1 ORDER BY cerrado,id DESC",
    u.id,
    Number(u.rol === "administrador"),
  ),
);
post("/tickets", async ({ u, q, b, notify }) => {
  const r = await q(
    "INSERT INTO tickets(usuario,asunto,texto) VALUES(?,?,?)",
    u.id,
    text(b.asunto, 120),
    text(b.texto),
  );
  for (const a of await q("SELECT id FROM usuarios WHERE rol='administrador'"))
    await notify(a.id, "Nuevo ticket #" + r.insertId, "tickets");
});
post("/resolver", async ({ u, q, b, one, notify }) => {
  check(u.rol === "administrador");
  const t = await one(
    "SELECT * FROM tickets WHERE id=? FOR UPDATE",
    id(b.ticket),
  );
  check(t && !t.cerrado);
  await q(
    "UPDATE tickets SET respuesta=?,cerrado=1 WHERE id=?",
    text(b.respuesta),
    t.id,
  );
  await notify(t.usuario, "Ticket resuelto #" + t.id, "tickets");
});
module.exports = router;
