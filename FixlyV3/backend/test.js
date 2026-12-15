const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const app = require("./server");
const pool = require("./src/config/db");
let server, base;
before(async () => {
  server = app.listen(0, "127.0.0.1");
  await require("node:events").once(server, "listening");
  base = "http://127.0.0.1:" + server.address().port;
});
after(async () => {
  server.close();
  await pool.end();
});
async function get(path, status = 200) {
  const res = await fetch(base + "/api/" + path);
  assert.equal(res.status, status);
  return res.json();
}
test("Seis categorías", async () =>
  assert.equal((await get("categorias")).length, 6));
test("Solicitudes únicas y recuentos coherentes con cada detalle", async () => {
  const lista = await get("solicitudes");
  assert.ok(lista.length >= 15);
  assert.equal(new Set(lista.map((s) => s.id)).size, lista.length);
  for (const s of lista) {
    const d = await get("solicitudes/" + s.id);
    assert.equal(d.ofertas.length, s.ofertas);
    assert.equal(d.ofertas[0]?.importe ?? null, s.minimo);
    assert.equal(d.titulo, s.titulo);
    assert.ok(!("email" in d));
  }
});
test("Importe exacto y orden ascendente", async () => {
  assert.deepEqual(
    (await get("solicitudes/1")).ofertas.map((o) => o.importe),
    ["48.50", "62.00"],
  );
});
test("Presupuesto abierto sin ofertas", async () => {
  const d = await get("solicitudes/3");
  assert.equal(d.presupuesto_min, null);
  assert.equal(d.presupuesto_max, null);
  assert.deepEqual(d.ofertas, []);
});
test("400 y 404", async () => {
  await get("solicitudes/abc", 400);
  await get("solicitudes/999999", 404);
});
test("CORS para Live Server y configuración privada", async () => {
  const origin = "http://127.0.0.1:5500";
  const r = await fetch(base + "/api/categorias", { headers: { origin } });
  assert.equal(r.headers.get("access-control-allow-origin"), origin);
  assert.equal((await fetch(base + "/backend/.env")).status, 404);
});
test("500 sin filtrar el error interno", async (t) => {
  t.mock.method(pool, "execute", async () => {
    throw new Error("fallo simulado");
  });
  assert.deepEqual(await get("solicitudes", 500), {
    error: "No se han podido consultar los datos",
  });
});
test("La oferta aceptada llega a servicio y solo el finalizado tiene reseña en el seed", async () => {
  const [activo] = (await get("solicitudes/13")).ofertas;
  const [fin] = (await get("solicitudes/14")).ofertas;
  assert.equal(activo.servicio, "En curso");
  assert.equal(activo.puntuacion, null);
  assert.equal(fin.estado, "Aceptada");
  assert.equal(fin.servicio, "Finalizado");
  assert.equal(fin.puntuacion, 5);
});
