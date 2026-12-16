const $ = (s) => document.querySelector(s);
const main = $("main");
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const money = (n) =>
  Number(n).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
const budget = (s) =>
  [
    s.presupuesto_min && "Desde " + money(s.presupuesto_min),
    s.presupuesto_max && "Hasta " + money(s.presupuesto_max),
  ]
    .filter(Boolean)
    .join(" · ") || "Presupuesto abierto";
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
let user,
  page,
  arg,
  version = 0,
  timeout,
  busy = false,
  returnTo = "";
async function api(url, data) {
  const r = await fetch(
    "/api/" + url,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Fixly": "1" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const result = await r.json();
  if (!r.ok) throw new Error(result.error || "No se pudo completar la acción");
  return result;
}
function toast(msg) {
  clearTimeout(timeout);
  $("#toast").textContent = msg;
  $("#toast").hidden = false;
  timeout = setTimeout(() => ($("#toast").hidden = true), 4200);
}
const link = (to, title, style = "") =>
  `<a href="#${to}" class="${style} ${page === to ? "active" : ""}">${esc(title)}</a>`;
const button = (action, label, extra = "", style = "") =>
  `<button class="${style}" data-action="${action}" ${extra}>${label}</button>`;
const field = (key, label, type = "text", attrs = "required") =>
  `<label>${label}<input type="${type}" name="${key}" ${attrs}></label>`;
const area = (name, title) =>
  `<label>${title}<textarea name="${name}" required maxlength="1500"></textarea></label>`;
const form = (name, body, submit, attrs = "") =>
  `<form data-name="${name}" ${attrs}>${body}<button>${submit}</button></form>`;
const empty = (msg) => `<div class="panel">${esc(msg)}</div>`;
const pill = (v, own = false) =>
  `<span class="tag ${own ? "mine" : ""}">${esc(v)}</span>`;
const pro = () => user?.rol === "profesional";
let soloLectura = false;
function header(session) {
  soloLectura = session.soloLectura === true;
  user = session.usuario;
  $("header").innerHTML =
    `<nav><a class="logo" href="#inicio">fixly<span>.</span></a>
 ${link("inicio", "Inicio")}${link("anuncios", "Anuncios")}${user ? link("mias", "Mis solicitudes") + link("mensajes", "Mensajes") + link("tickets", "Soporte") : ""}
 <div class="push row">${soloLectura ? pill("Evaluación · Solo lectura", true) : user ? link("avisos", "Avisos (" + session.pendientes + ")", "count") + link("cuenta", user.nombre) : page === "login" ? link("registro", "Crear cuenta", "btn") : link("login", "Entrar") + link("registro", "Crear cuenta", "btn")}</div></nav>`;
}
function tabs() {
  if (soloLectura) return "";
  return (
    '<div class="tabs">' +
    link("anuncios", "Explorar anuncios") +
    link("mias", "Mis solicitudes") +
    (pro() ? link("trabajos", "Mis trabajos") : "") +
    link("mensajes", "Conversaciones") +
    "</div>"
  );
}
function auth(register) {
  return `<div class="auth"><h1>${register ? "Crea tu cuenta" : "Bienvenido a Fixly"}</h1>
 <p>Entorno de pruebas. Usa datos ficticios y una contraseña exclusiva. Las solicitudes y las ofertas son públicas.</p>
 ${form(
   register ? "registro" : "login",
   (register
     ? field(
         "nombre",
         "Nombre",
         "text",
         'required minlength="2" maxlength="80"',
       ) +
       '<label>Tipo de cuenta<select name="rol"><option value="cliente">Cliente · Solicitar servicios</option><option value="profesional">Profesional · Ofrecer y solicitar servicios</option></select></label>'
     : "") +
     field(
       "email",
       "Correo electrónico",
       "email",
       'required autocomplete="email" maxlength="180"',
     ) +
     field(
       "password",
       "Contraseña · mínimo 8 caracteres",
       "password",
       'required minlength="8" maxlength="128" autocomplete="' +
         (register ? "new" : "current") +
         '-password"',
     ),
   register ? "Registrarme" : "Entrar",
 )}
 ${register ? link("login", "Ya tengo cuenta") : link("registro", "Crear una cuenta")}</div>`;
}
function card(s, job) {
  return `<article><div class="row">${pill(s.estado)}${user?.id === s.cliente_id ? pill("Tu anuncio", true) : ""}<small>${esc(s.fecha)}</small></div>
 <small>${esc(s.categoria)} · ${esc(s.ubicacion)}</small>
 <h3>${link("detalle/" + s.id, s.titulo)}</h3>
 <strong>${budget(s)}</strong>
 <div class="row">${job ? pill(job.estado + " · " + money(job.importe), true) : "<small>" + s.ofertas + (s.ofertas === 1 ? " oferta" : " ofertas") + "</small>"}
 ${link("detalle/" + s.id, "Ver solicitud →", "push")}</div></article>`;
}
let filterList, refreshList;
async function listing(v) {
  const home = page === "inicio",
    work = page === "trabajos",
    mine = page === "mias";
  const [all, cats, jobs] = await Promise.all([
    api("solicitudes"),
    api("categorias"),
    work ? api("trabajos") : [],
  ]);
  if (v !== version) return;
  const byId = new Map(jobs.map((j) => [j.solicitud_id, j]));
  let list = all.filter((s) =>
    mine
      ? s.cliente_id === user.id
      : work
        ? byId.has(s.id)
        : home
          ? s.estado !== "Cancelada"
          : s.estado === "Abierta",
  );
  const heading = home
    ? "¿Qué necesitas solucionar hoy?"
    : mine
      ? "Mis solicitudes"
      : work
        ? "Mis trabajos"
        : "Encuentra solicitudes cerca de ti";
  main.innerHTML = `<div class="hero ${home ? "start" : ""}"><div class="eyebrow">${home && user ? "Hola, " + esc(user.nombre) : "Comunidad Fixly"}</div><h1>${heading}</h1>
 <p>${mine ? "Gestiona tus anuncios y compara las propuestas." : work ? "Consulta tus ofertas y los servicios que te han asignado." : home ? "Busca profesionales o publica lo que necesitas." : "Explora encargos abiertos por categoría y municipio."}</p>
 ${soloLectura ? "" : link("crear", "+ Publicar solicitud", "btn")}</div>
 ${home ? '<h2>Servicios populares</h2><div class="cats">' + cats.map((c) => `<a href="${soloLectura ? "#anuncios/"+esc(c.id) : "#crear/"+esc(c.id)}"><img alt="" src="/img/${esc(c.id === "mudanzas" ? "mudanza" : c.id)}.png">${esc(c.nombre)}</a>`).join("") + '</div><div class="row"><h2>Solicitudes de la comunidad</h2>' + link("anuncios", "Ver abiertas →", "push") + "</div>" : tabs()}
 <input id="buscar" type="search" aria-label="Buscar solicitudes" placeholder="Buscar por servicio, categoría o municipio">
 <p id="total" class="muted" role="status"></p><div class="grid" id="list"></div>`;
  filterList = () => {
    const query = normalize($("#buscar").value);
    const found = list.filter((s) =>
      normalize(
        [
          s.titulo,
          s.ubicacion,
          s.categoria,
          s.estado,
          cats.find((c) => c.id === s.slug)?.palabras,
        ].join(" "),
      ).includes(query),
    );
    $("#total").textContent = found.length + " resultados";
    $("#list").innerHTML =
      found.map((s) => card(s, byId.get(s.id))).join("") ||
      empty(
        query
          ? "Sin coincidencias. Prueba otro término."
          : work
            ? "Todavía no has enviado ofertas."
            : mine
              ? "Aún no has publicado ninguna solicitud."
              : "No hay solicitudes abiertas.",
      );
  };
  if (soloLectura && page === "anuncios" && arg) $("#buscar").value = cats.find(c => c.id === arg)?.nombre || "";
  filterList();
  $("#buscar").oninput = filterList;
  refreshList = async () => {
    if (work || v !== version) return;
    const rows = await api("solicitudes");
    if (v !== version || busy) return;
    const changed = rows.filter((s) =>
      mine
        ? s.cliente_id === user.id
        : home
          ? s.estado !== "Cancelada"
          : s.estado === "Abierta",
    );
    if (JSON.stringify(changed) !== JSON.stringify(list)) {
      list = changed;
      filterList();
    }
  };
}
async function create() {
  const cats = await api("categorias");
  return (
    "<h1>Publicar solicitud</h1><p>El anuncio será público. Evita poner datos de contacto o tu dirección exacta.</p>" +
    form(
      "publicar",
      '<label>Categoría<select name="categoria">' +
        cats
          .map(
            (c) =>
              `<option value="${esc(c.id)}" ${arg === c.id ? "selected" : ""}>${esc(c.nombre)}</option>`,
          )
          .join("") +
        "</select></label>" +
        field(
          "titulo",
          "Título",
          "text",
          'required minlength="4" maxlength="120"',
        ) +
        area("descripcion", "Describe el trabajo · mínimo 8 caracteres") +
        field(
          "municipio",
          "Municipio",
          "text",
          'required maxlength="80" minlength="2"',
        ) +
        '<div class="grid">' +
        field(
          "min",
          "Mínimo (€) · opcional",
          "number",
          'min="0.01" step="0.01"',
        ) +
        field(
          "max",
          "Máximo (€) · opcional",
          "number",
          'min="0.01" step="0.01"',
        ) +
        "</div>",
      "Publicar anuncio",
    )
  );
}
async function detail() {
  const s = await api("solicitudes/" + encodeURIComponent(arg));
  const owner = s.cliente_id === user?.id,
    open = s.estado === "Abierta";
  const mine = s.ofertas.find((o) => o.profesional_id === user?.id);
  const hired = s.ofertas.find((o) => o.estado === "Aceptada");
  let html =
    link("anuncios", "← Explorar anuncios") +
    `<section class="panel"><div class="row">${pill(s.estado)}${owner ? pill("Tu anuncio", true) : ""} <small>#${s.id} · ${esc(s.fecha)}</small></div>
 <h2>${esc(s.titulo)}</h2><p class="muted">${esc(s.categoria)} · ${esc(s.ubicacion)}</p><p>${esc(s.descripcion)}</p><strong>${budget(s)}</strong></section>`;
  if (owner && open && !s.ofertas.length)
    html +=
      "<details><summary>Editar anuncio</summary>" +
      form(
        "editar",
        field(
          "titulo",
          "Título",
          "text",
          'required maxlength="120" value="' + esc(s.titulo) + '"',
        ) +
          '<label>Descripción<textarea required name="descripcion" maxlength="1500">' +
          esc(s.descripcion) +
          "</textarea></label>" +
          field(
            "municipio",
            "Municipio",
            "text",
            'required maxlength="80" value="' + esc(s.ubicacion) + '"',
          ) +
          field(
            "min",
            "Mínimo (€)",
            "number",
            'min="0.01" step="0.01" value="' + esc(s.presupuesto_min) + '"',
          ) +
          field(
            "max",
            "Máximo (€)",
            "number",
            'min="0.01" step="0.01" value="' + esc(s.presupuesto_max) + '"',
          ),
        "Guardar cambios",
      ) +
      "</details>";
  if (owner && open)
    html += button("cancelar", "Cancelar solicitud", "", "soft");
  if (!soloLectura && !user && open) html += link("login", "Entra para contactar", "btn");
  if (pro() && !owner && open && !mine)
    html +=
      button("chat", "Preguntar al cliente") +
      form(
        "ofertar",
        field(
          "importe",
          "Tu precio (€)",
          "number",
          'required min="0.01" step="0.01"',
        ) + area("propuesta", "¿Qué incluye la oferta?"),
        "Enviar oferta",
      );
  if (hired && (owner || mine === hired)) {
    html += `<section class="panel"><h2>Justificante de servicio #${hired.servicio_id}</h2><p>${esc(hired.profesional)} · ${money(hired.importe)} · ${esc(hired.servicio)}</p><p>Inicio ${esc(hired.fecha_inicio)} ${hired.fecha_fin ? " · Fin " + esc(hired.fecha_fin) : ""}</p><div class="row">${button("imprimir", "Imprimir / PDF", "", "soft")}${owner && s.estado === "En curso" ? button("finalizar", "Confirmar trabajo terminado") : ""}</div></section>`;
    if (owner && s.estado === "Finalizada" && !hired.puntuacion)
      html += form(
        "valorar",
        '<label>Puntuación<select name="puntos">' +
          [5, 4, 3, 2, 1]
            .map((n) => '<option value="' + n + '">' + n + " / 5</option>")
            .join("") +
          "</select></label>" +
          area("comentario", "¿Cómo ha ido el servicio?"),
        "Publicar valoración",
      );
  }
  return (
    html +
    "<h2>Ofertas (" +
    s.ofertas.length +
    ")</h2>" +
    (s.ofertas
      .map(
        (
          o,
        ) => `<article><div class="row"><strong>${esc(o.profesional)} · ${money(o.importe)}</strong>${pill(o.estado)}${o === mine ? pill("Tu oferta", true) : ""}</div>
 <p>${esc(o.propuesta)}</p>${o.puntuacion ? "<p>★ " + o.puntuacion + "/5 · " + esc(o.comentario) + "</p>" : ""}
 <div class="row">${owner && open ? button("aceptar", "Aceptar oferta", 'data-oferta="' + o.id + '"') : ""}
 ${(owner || o === mine) && o.estado !== "Rechazada" ? button("chat", "Conversar", 'data-profesional="' + o.profesional_id + '"', "soft") : ""}</div></article>`,
      )
      .join("") || empty("Todavía no hay ofertas."))
  );
}
function bubbles(room) {
  return (
    room.mensajes
      .map(
        (m) =>
          `<div class="bubble ${m.autor === user.id ? "own" : ""}">${esc(m.texto)}<br><small>${esc(m.fecha)}</small></div>`,
      )
      .join("") || empty("Escribe el primer mensaje para acordar los detalles.")
  );
}
async function personal() {
  if (page === "cuenta")
    return (
      "<h1>" +
      esc(user.nombre) +
      "</h1><p>" +
      esc(user.email) +
      " · " +
      esc(user.rol) +
      "</p>" +
      tabs() +
      button("salir", "Cerrar sesión")
    );
  if (page === "avisos") {
    const list = await api("avisos");
    return (
      "<h1>Avisos</h1>" +
      (list.length
        ? button("leidos", "Marcar como leídos") +
          "<hr>" +
          list
            .map(
              (a) =>
                "<article>" +
                link(a.destino, (a.leido ? "" : "● ") + a.texto) +
                "<small>" +
                esc(a.fecha) +
                "</small></article>",
            )
            .join("")
        : empty("No tienes avisos."))
    );
  }
  if (page === "mensajes") {
    const list = await api("chats");
    return (
      tabs() +
      "<h1>Conversaciones</h1>" +
      (list
        .map(
          (c) =>
            "<article>" +
            link("chat/" + c.id, c.contacto) +
            "<small>" +
            esc(c.titulo) +
            "</small></article>",
        )
        .join("") ||
        empty(
          "Aquí aparecerán las conversaciones de tus solicitudes y ofertas.",
        ))
    );
  }
  if (page === "chat") {
    const c = await api("chats/" + encodeURIComponent(arg));
    return (
      link("mensajes", "← Conversaciones") +
      "<h2>" +
      esc(c.contacto) +
      "</h2>" +
      link("detalle/" + c.solicitud, c.titulo) +
      '<div id="historial">' +
      bubbles(c) +
      "</div>" +
      form("mensajes", area("texto", "Mensaje privado"), "Enviar")
    );
  }
  if (page === "tickets") {
    const list = await api("tickets");
    return (
      "<h1>Tickets de soporte</h1>" +
      (user.rol === "administrador"
        ? "<p>Solicitudes de ayuda de la comunidad</p>"
        : form(
            "tickets",
            field("asunto", "Asunto", "text", 'required maxlength="120"') +
              area("texto", "¿En qué podemos ayudarte?"),
            "Abrir ticket",
          )) +
      (list
        .map(
          (
            t,
          ) => `<article><div>${pill(t.cerrado ? "Resuelto" : "Abierto")}</div><strong>#${t.id} · ${esc(t.asunto)}</strong><small>${esc(t.nombre)} · ${esc(t.fecha)}</small><p>${esc(t.texto)}</p>
 ${t.cerrado ? "<strong>Respuesta de soporte</strong><p>" + esc(t.respuesta) + "</p>" : user.rol === "administrador" ? form("resolver", area("respuesta", "Respuesta"), "Responder y cerrar", 'data-ticket="' + t.id + '"') : ""}</article>`,
        )
        .join("") || empty("Sin tickets."))
    );
  }
  return empty("Página no encontrada.");
}
function go(next) {
  if (location.hash === "#" + next) return render();
  location.hash = next;
}
async function render() {
  const v = ++version;
  [page, arg = ""] = location.hash.slice(1).split("/");
  page = page || "inicio";
  main.textContent = "Cargando…";
  try {
    const session = await api("sesion");
    if (v !== version) return;
    header(session);
    if (soloLectura && !["inicio","anuncios","detalle"].includes(page)) return go("inicio");
    if (
      !user &&
      !["inicio", "anuncios", "detalle", "login", "registro"].includes(page)
    ) {
      returnTo = location.hash.slice(1);
      return go("login");
    }
    if (user && ["login", "registro"].includes(page)) return go("cuenta");
    if (["inicio", "anuncios", "trabajos", "mias"].includes(page))
      await listing(v);
    else {
      let body;
      if (page === "login" || page === "registro")
        body = auth(page === "registro");
      else if (page === "crear") body = await create();
      else if (page === "detalle") body = await detail();
      else body = await personal();
      if (v !== version) return;
      main.innerHTML = '<div class="narrow">' + body + "</div>";
    }
    window.scrollTo(0, 0);
    if ($("#historial"))
      $("#historial").scrollTop = $("#historial").scrollHeight;
  } catch (e) {
    if (v === version)
      main.innerHTML =
        empty(e.message) +
        button("retry", "Reintentar") +
        " " +
        link("inicio", "Inicio");
  }
}
async function act(el, name, data) {
  if (busy) return;
  const v = version;
  if (name === "retry") return render();
  if (name === "imprimir") return window.print();
  if (
    ["cancelar", "aceptar", "finalizar"].includes(name) &&
    !confirm(
      {
        cancelar: "¿Cancelar esta solicitud y rechazar sus ofertas?",
        aceptar: "¿Aceptar esta oferta y descartar las demás?",
        finalizar: "¿Confirmas que el servicio está terminado?",
      }[name],
    )
  )
    return;
  busy = true;
  el.disabled = true;
  try {
    const work = [
      "editar",
      "ofertar",
      "aceptar",
      "cancelar",
      "finalizar",
      "valorar",
    ].includes(name);
    const r = await api(work ? "encargo/" + encodeURIComponent(arg) : name, {
      ...data,
      accion: name,
      solicitud: arg,
      chat: arg,
    });
    if (version !== v) return;
    if (name === "salir") {
      returnTo = "";
      return go("inicio");
    }
    if (name === "login" || name === "registro") {
      const next = returnTo || "inicio";
      returnTo = "";
      return go(next);
    }
    if (name === "publicar") return go("detalle/" + r.id);
    if (name === "chat") return go("chat/" + r.id);
    toast(
      {
        ofertar: "Oferta enviada",
        mensajes: "Mensaje enviado",
        tickets: "Ticket abierto",
        resolver: "Respuesta enviada",
        valorar: "Valoración publicada",
      }[name] || "Cambios guardados",
    );
    await render();
    if (name === "mensajes") $("textarea")?.focus();
  } catch (e) {
    toast(e.message);
  } finally {
    busy = false;
    el.disabled = false;
  }
}
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  act(f.querySelector("button"), f.dataset.name, {
    ...f.dataset,
    ...Object.fromEntries(new FormData(f)),
  });
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]");
  if (b) act(b, b.dataset.action, b.dataset);
  if (e.target.closest('a[href="#login"]') && page === "detalle")
    returnTo = location.hash.slice(1);
});
window.addEventListener("hashchange", render);
render();
// Actualizar mensajes sin reemplazar el formulario que se está escribiendo.
let polling = false;
setInterval(async () => {
  if (soloLectura || document.hidden || busy || polling) return;
  polling = true;
  const v = version;
  try {
    const s = await api("sesion");
    if (v !== version || busy) return;
    if (s.usuario?.id !== user?.id) return render();
    if ($(".count")) $(".count").textContent = "Avisos (" + s.pendientes + ")";
    if ($("#buscar") && refreshList) await refreshList();
    if (page === "chat" && $("#historial")) {
      const c = await api("chats/" + encodeURIComponent(arg));
      if (v !== version || busy) return;
      const h = $("#historial"),
        markup = bubbles(c);
      if (h && h.innerHTML !== markup) {
        h.innerHTML = markup;
        h.scrollTop = h.scrollHeight;
      }
    }
  } catch {
  } finally {
    polling = false;
  }
}, 4000);
