/* FIXLY - Hito 3: anuncios y conversaciones locales */

(() => {
    'use strict';

    const KEY = 'fixly_anuncios_hito3_v1';

    const $ = (s, root = document) => root.querySelector(s);

    const user = () =>
        window.FixlyUsuarios?.obtenerSesion() || null;

    const categories = {
        fontaneria: 'Fontanería',
        electricidad: 'Electricidad',
        informatica: 'Informática',
        pintura: 'Pintura',
        limpieza: 'Limpieza',
        mudanzas: 'Mudanzas'
    };

    const images = {
        fontaneria: 'fontaneria.png',
        electricidad: 'electricidad.png',
        informatica: 'informatica.png',
        pintura: 'pintura.png',
        limpieza: 'limpieza.png',
        mudanzas: 'mudanza.png'
    };

    const money = n => new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 2
    }).format(n);

    const budget = a => `${money(a.min)} – ${money(a.max)}`;

    const date = t => new Date(t).toLocaleString('es-ES', {
        dateStyle: 'short',
        timeStyle: 'short'
    });

    const id = () => globalThis.crypto?.randomUUID?.() ||
        `${Date.now()}-${Math.random().toString(36).slice(2)}`;


    // =========================================
    // ALMACENAMIENTO DE ANUNCIOS
    // =========================================

    const load = () => {
        try {
            const a = JSON.parse(
                localStorage.getItem(KEY) || '[]'
            );

            return Array.isArray(a) ? a : [];

        } catch {
            return [];
        }
    };

    const save = a =>
        localStorage.setItem(KEY, JSON.stringify(a));


    // =========================================
    // FUNCIONES AUXILIARES DEL DOM
    // =========================================

    const el = (tag, cls, txt) => {
        const e = document.createElement(tag);

        if (cls) e.className = cls;

        if (txt !== undefined) e.textContent = txt;

        return e;
    };

    const link = (txt, href, secondary = false) => {

        const a = el(
            'a',
            'ads-button' + (secondary ? ' ads-button-light' : ''),
            txt
        );

        a.href = href;

        return a;
    };

    const button = (txt, fn, secondary = false) => {

        const b = el(
            'button',
            'ads-button' + (secondary ? ' ads-button-light' : ''),
            txt
        );

        b.type = 'button';
        b.addEventListener('click', fn);

        return b;
    };

    const url = (mode, a, peer) =>
        'anuncios.html?' + new URLSearchParams({
            modo: mode,
            ...(a ? { id: a } : {}),
            ...(peer ? { contacto: peer } : {})
        });

    const status = text => {
        const e = $('#ads-status');

        if (e) e.textContent = text;
    };


    // =========================================
    // NOTIFICACIONES
    // =========================================
function notify(recipient, titulo, mensaje, enlace) {

    const key = 'fixly_notificaciones_' + recipient;
    const historial = 'fixly_avisos_' + recipient;

    try {

        const cantidad =
            Number(localStorage.getItem(key)) || 0;

        localStorage.setItem(
            key,
            String(cantidad + 1)
        );

        const avisos = JSON.parse(
            localStorage.getItem(historial) || '[]'
        );

        avisos.unshift({
            titulo: titulo || 'Nuevo mensaje',
            mensaje: mensaje || 'Tienes actividad nueva.',
            enlace: enlace || 'anuncios.html?modo=chat',
            fecha: Date.now()
        });

        localStorage.setItem(
            historial,
            JSON.stringify(avisos.slice(0, 30))
        );

    } catch (error) {
        console.warn('No se pudo guardar el aviso.');
    }
}


    // =========================================
    // VENTANA MODAL DE CONFIRMACION
    // =========================================

    function showDialog(title, description, actions, success = false) {

        let d = $('#ads-dialog');

        if (!d) {

            d = el('dialog', 'ads-dialog');
            d.id = 'ads-dialog';

            d.setAttribute(
                'aria-labelledby',
                'ads-dialog-title'
            );

            const inner = el('div');
            inner.id = 'ads-dialog-content';

            d.append(inner);
            document.body.append(d);
        }

        const content = $('#ads-dialog-content', d);

        content.replaceChildren();

        if (success) {

            const icon = el('div', 'ads-success-icon', '✓');

            icon.setAttribute('aria-hidden', 'true');

            content.append(icon);
        }

        const h = el('h2', '', title);
        h.id = 'ads-dialog-title';

        content.append(h, el('p', '', description));

        const row = el('div', 'ads-actions');

        row.append(...actions);
        content.append(row);

        if (!d.open) d.showModal();

        return d;
    }


    // =========================================
    // PUBLICAR UNA SOLICITUD
    // =========================================

    window.FixlyAnuncios = {

        publicar(form, message) {

            const u = user();

            if (!u) {

                message.classList.remove('success');

                message.textContent =
                    'Inicia sesión antes de publicar.';

                return;
            }

            const value = s => $(s, form)?.value.trim() || '';

            const cat = value('#categoria');

            const min = Number(value('#presupuesto-min'));
            const max = Number(value('#presupuesto-max'));

            if (
                !Object.hasOwn(categories, cat) ||
                !value('#presupuesto-min') ||
                !value('#presupuesto-max') ||
                !Number.isFinite(min) ||
                !Number.isFinite(max) ||
                min < 0 ||
                max < min
            ) {

                message.classList.remove('success');

                message.textContent =
                    'Comprueba la categoría y el presupuesto.';

                return;
            }

            const a = {
                id: id(),
                owner: u.id,
                ownerName: u.nombre,
                title: value('#titulo'),
                description: value('#descripcion'),
                category: cat,
                min: min,
                max: max,
                location: value('#ubicacion'),
                preferred: value('#fecha'),
                created: Date.now(),
                accepted: null,
                chats: []
            };

            try {

                const records = load();

                records.unshift(a);

                save(records);

            } catch {

                message.classList.remove('success');

                message.textContent =
                    'No se ha podido guardar la solicitud. Comprueba el almacenamiento del navegador.';

                return;
            }

            // Evitar publicaciones duplicadas

            const submit = $('button[type="submit"]', form);

            if (submit) submit.disabled = true;

            message.textContent =
                'Solicitud publicada en este navegador.';

            showDialog(
                '¡Solicitud publicada!',
                `Tu solicitud «${a.title}» ya está disponible en el tablón de FIXLY.`,
                [
                    link('Ver mis solicitudes', url('mias')),
                    link('Ver anuncios', url('todos'), true)
                ],
                true
            );

            $('#ads-dialog').addEventListener(
                'close',
                () => location.assign(url('mias')),
                { once: true }
            );
        }
    };


    // =========================================
    // INICIAR CONVERSACION CON EL CLIENTE
    // =========================================

    function getChat(a, professional) {

        return a.chats.find(
            c => c.professional === professional
        );
    }

    function startChat(a, u) {

        if (!u) {

            location.href = 'login.html';

            return;
        }

        if (u.id === a.owner || u.tipoUsuario !== 'profesional') {

            status(
                'Accede con una cuenta profesional para contactar con el cliente.'
            );

            return;
        }

        const all = load();

        const fresh = all.find(x => x.id === a.id);

        if (!fresh) return;

        if (!getChat(fresh, u.id)) {

            fresh.chats.push({
                professional: u.id,
                professionalName: u.nombre,
                messages: []
            });

            try {

                save(all);

            } catch {

                status('No se pudo abrir la conversación.');

                return;
            }
        }

        location.href = url('chat', a.id, u.id);
    }


    // =========================================
    // ACEPTAR UNA SOLICITUD
    // =========================================

    function accept(a, u) {

        if (!u) {

            location.href = 'login.html';

            return;
        }

        if (
            u.tipoUsuario !== 'profesional' ||
            u.id === a.owner
        ) {

            status(
                'Solo otro usuario profesional puede aceptar este anuncio.'
            );

            return;
        }

        const cancel = button(
            'Cancelar',
            () => $('#ads-dialog').close(),
            true
        );

        const confirm = button('Confirmar aceptación', () => {

            const all = load();

            const fresh = all.find(x => x.id === a.id);

            if (!fresh || fresh.accepted) {

                $('#ads-dialog').close();

                status('Este anuncio ya no está disponible.');

                render();

                return;
            }

            fresh.accepted = {
                id: u.id,
                name: u.nombre,
                date: Date.now()
            };

            if (!getChat(fresh, u.id)) {

                fresh.chats.push({
                    professional: u.id,
                    professionalName: u.nombre,
                    messages: []
                });
            }

            try {

                save(all);

            } catch {

                status('No se pudo guardar la aceptación.');

                $('#ads-dialog').close();

                return;
            }

           notify(
    fresh.owner,
    '¡Han aceptado tu anuncio!',
    u.nombre + ' está disponible para realizar el servicio.',
    url('mias', fresh.id)
);

            render();

            showDialog(
                '¡Solicitud aceptada!',
                `Has aceptado «${fresh.title}» en esta demostración. Contacta con ${fresh.ownerName} para organizar el trabajo.`,
                [
                    link(
                        'Hablar con el cliente',
                        url('chat', fresh.id, u.id)
                    ),

                    button(
                        'Cerrar',
                        () => $('#ads-dialog').close(),
                        true
                    )
                ],
                true
            );
        });

        showDialog(
            'Aceptar solicitud',
            `¿Quieres aceptar «${a.title}»? Presupuesto orientativo: ${budget(a)}. No implica pago ni contratación real.`,
            [cancel, confirm]
        );
    }

// =========================================
// GESTION DE CITAS
// =========================================

function gestionarCita(a, u, actions, body) {

    if (!u || !a.accepted) return;

    const propietario = u.id === a.owner;
    const profesional = u.id === a.accepted.id;

    if (!propietario && !profesional) return;

    // Mostrar el estado de la cita

    if (a.cita) {

        const resumen = el(
            'div',
            'ads-appointment'
        );

        resumen.append(
            el(
                'strong',
                '',
                a.cita.estado === 'confirmada'
                    ? '✓ Cita confirmada'
                    : 'Cita pendiente de confirmación'
            ),
            el('p', '', date(a.cita.fecha))
        );

        body.append(resumen);
    }

    // El profesional propone una fecha

    if (profesional && a.cita?.estado !== 'confirmada') {

        actions.append(
            button('Proponer cita', () => {

                const input = el('input', 'ads-date');

                input.type = 'datetime-local';
                input.required = true;
                input.setAttribute(
                    'aria-label',
                    'Fecha y hora de la cita'
                );

                const error = el('p', 'ads-date-error');

                const confirmar = button(
                    'Enviar propuesta',
                    () => {

                        const fecha = new Date(input.value);

                        if (!input.value ||
                            !Number.isFinite(fecha.getTime()) ||
                            fecha.getTime() <= Date.now()) {

                            error.textContent =
                                'Selecciona una fecha futura.';

                            return;
                        }

                        const all = load();

                        const anuncio = all.find(
                            x => x.id === a.id
                        );

                        if (!anuncio ||
                            anuncio.accepted?.id !== u.id ||
                            anuncio.cita?.estado === 'confirmada') {
                            return;
                        }

                        anuncio.cita = {
                            fecha: fecha.toISOString(),
                            estado: 'pendiente'
                        };

                        try {
                            save(all);
                        } catch {
                            error.textContent =
                                'No se pudo guardar la cita.';
                            return;
                        }

                        notify(
                            anuncio.owner,
                            'Nueva propuesta de cita',
                            u.nombre + ' ha propuesto una cita.',
                            url('mias', anuncio.id)
                        );

                        $('#ads-dialog').close();

                        render();

                        showDialog(
                            '¡Propuesta enviada!',
                            'El cliente deberá confirmar la cita.',
                            [
                                button('Cerrar', () =>
                                    $('#ads-dialog').close()
                                )
                            ],
                            true
                        );
                    }
                );

                const modal = showDialog(
                    'Proponer una cita',
                    'Selecciona el día y la hora del servicio.',
                    [
                        button('Cancelar', () =>
                            $('#ads-dialog').close(), true
                        ),
                        confirmar
                    ]
                );

                const botones = $('.ads-actions', modal);

                botones.before(input, error);

            })
        );
    }

    // El cliente confirma la cita

    if (propietario && a.cita?.estado === 'pendiente') {

        actions.append(
            button('Confirmar cita', () => {

                showDialog(
                    'Confirmar cita',
                    `¿Confirmas la cita para ${date(a.cita.fecha)}?`,
                    [
                        button('Cancelar', () =>
                            $('#ads-dialog').close(), true
                        ),

                        button('Confirmar', () => {

                            const all = load();

                            const anuncio = all.find(
                                x => x.id === a.id
                            );

                            if (!anuncio ||
                                anuncio.owner !== u.id ||
                                anuncio.cita?.estado !== 'pendiente' ||
                                anuncio.cita.fecha !== a.cita.fecha) {
                                return;
                            }

                            anuncio.cita.estado = 'confirmada';

                            try {
                                save(all);
                            } catch {
                                status('No se pudo confirmar la cita.');
                                $('#ads-dialog').close();
                                return;
                            }

                            notify(
                                anuncio.accepted.id,
                                '¡Cita confirmada!',
                                u.nombre + ' ha confirmado el servicio.',
                                url('trabajos', anuncio.id)
                            );

                            $('#ads-dialog').close();

                            render();

                            showDialog(
                                '¡Cita confirmada con éxito!',
                                `Servicio acordado para el ${date(anuncio.cita.fecha)}.`,
                                [
                                    button('Volver a FIXLY', () =>
                                        $('#ads-dialog').close()
                                    )
                                ],
                                true
                            );

                        })
                    ]
                );

            })
        );
    }
}
    // =========================================
    // CREAR TARJETAS DE ANUNCIOS
    // =========================================

    function card(a, u) {

        const c = el('article', 'ads-card');
if (u?.id === a.owner) {
    c.classList.add('is-own');
}
        const image = el('img', 'ads-card-image');

        image.src = '../img/' + images[a.category];
        image.alt = '';
        image.loading = 'lazy';

        c.append(image);

        const body = el('div', 'ads-card-body');

        const tags = el('div', 'ads-meta');

        tags.append(

            el(
                'span',
                'ads-tag',
                categories[a.category] || a.category
            ),

            el(
                'span',
                'ads-tag' + (a.accepted ? ' is-accepted' : ''),
                a.accepted ? 'Aceptada' : 'Abierta'
            )
        );

        body.append(
            tags,

            el('h2', '', a.title),

            el('p', '', a.description),

            el('strong', 'ads-budget', budget(a)),

            el(
                'p',
                '',
                `Ubicación: ${a.location}
Cliente: ${a.ownerName}
Fecha preferida: ${a.preferred || 'Flexible'}
Publicada: ${date(a.created)}`
            )
        );

        if (a.accepted) {

            body.append(
                el('p', '', `Profesional: ${a.accepted.name}`)
            );
        }

        const actions = el('div', 'ads-actions');

        // El propietario puede consultar sus conversaciones

        if (u?.id === a.owner) {

            actions.append(
                link(
                    `Conversaciones (${a.chats.length})`,
                    url('chat', a.id),
                    true
                )
            );

        } else if (u?.tipoUsuario === 'profesional') {

            if (!a.accepted) {

                actions.append(
                    button(
                       'Confirmar disponibilidad',
() => accept(a, u)
                    )
                );
            }

            if (
                !a.accepted ||
                a.accepted.id === u.id ||
                getChat(a, u.id)
            ) {

                actions.append(
                    button(
                        'Hablar con el cliente',
                        () => startChat(a, u),
                        true
                    )
                );
            }

        } else if (!u) {

            actions.append(
                link('Iniciar sesión', 'login.html', true)
            );

        } else {

            actions.append(
                el(
                    'p',
                    '',
                    'Acceso de profesional necesario para aceptar.'
                )
            );
        }
if (u?.id === a.owner) {
    tags.prepend(
        el('span', 'ads-owner', 'Tu anuncio')
    );
}
gestionarCita(a, u, actions, body);
        body.append(actions);
        c.append(body);

        return c;
    }


    // =========================================
    // CONVERSACIONES ENTRE USUARIOS
    // =========================================

    function chatView(root, all, u, selected, peer) {

        if (!u) {

            root.append(
                el(
                    'p',
                    'ads-empty',
                    'Inicia sesión para consultar tus conversaciones.'
                ),

                link('Iniciar sesión', 'login.html')
            );

            return;
        }

        const pairs = all.flatMap(a =>

            a.chats.filter(c =>

                a.owner === u.id ||
                c.professional === u.id

            ).map(c => ({ a, c }))
        );

        const matching = selected
            ? pairs.filter(x => x.a.id === selected)
            : pairs;

        if (!matching.length) {

            root.append(
                el(
                    'p',
                    'ads-empty',
                    'Todavía no tienes conversaciones en esta vista.'
                )
            );

            return;
        }

        const list = el('div', 'ads-tabs');

        for (const { a, c } of matching) {

            const name = a.owner === u.id
                ? c.professionalName
                : a.ownerName;

            list.append(
                link(
                    `${name} · ${a.title}`,
                    url('chat', a.id, c.professional),
                    true
                )
            );
        }

        root.append(list);

        const pair = matching.find(x =>
            x.a.id === selected &&
            x.c.professional === peer
        ) || (
            matching.length === 1 ? matching[0] : null
        );

        if (!pair) return;

        const { a, c } = pair;

        const recipient = a.owner === u.id
            ? c.professional
            : a.owner;

        const name = a.owner === u.id
            ? c.professionalName
            : a.ownerName;

        const chat = el('section', 'ads-chat');

        chat.append(
            el('h2', '', name),
            el('p', '', a.title)
        );

        const log = el('div', 'ads-chat-log');

        log.setAttribute('role', 'log');

        log.setAttribute(
            'aria-label',
            'Mensajes de la solicitud'
        );

        for (const m of c.messages) {

            const bubble = el(
                'div',
                'ads-bubble' + (m.sender === u.id ? ' mine' : ''),
                m.text
            );

            bubble.append(
                el('small', '', date(m.time))
            );

            log.append(bubble);
        }

        chat.append(log);

        const f = el('form', 'ads-chat-form');

        const input = el('input');

        input.type = 'text';
        input.required = true;
        input.maxLength = 500;
        input.placeholder = 'Escribe un mensaje…';

        input.setAttribute(
            'aria-label',
            'Escribe un mensaje'
        );

        const send = el('button', 'ads-button', 'Enviar');

        send.type = 'submit';

        f.append(input, send);

        chat.append(f);

        root.append(chat);

        log.scrollTop = log.scrollHeight;


        // Enviar mensaje

        f.addEventListener('submit', e => {

            e.preventDefault();

            const text = input.value.trim();

            if (!text) return;

            const records = load();

            const fresh = records.find(x => x.id === a.id);

            const thread = fresh &&
                getChat(fresh, c.professional);

            if (
                !thread ||
                !(fresh.owner === u.id ||
                  thread.professional === u.id)
            ) return;

            thread.messages.push({
                sender: u.id,
                text: text,
                time: Date.now()
            });

            try {

                save(records);

            } catch {

                status('No se pudo guardar el mensaje.');

                return;
            }

          notify(
    recipient,
    'Nuevo mensaje',
    u.nombre + ': ' + text,
    url('chat', a.id, c.professional)
);

            input.value = '';

            render();

            $('#ads-content .ads-chat-form input')?.focus();

        });
    }


    // =========================================
    // MOSTRAR ANUNCIOS Y MIS SOLICITUDES
    // =========================================

    function render() {

        const root = $('#ads-content');

        if (!root) return;

        const params = new URLSearchParams(location.search);

        const mode = params.get('modo') || 'todos';

        const selected = params.get('id');

        const peer = params.get('contacto');

        const u = user();

        const all = load();

        const titles = {
            todos: 'Encuentra solicitudes cerca de ti',
            mias: 'Mis solicitudes',
            trabajos: 'Mis trabajos aceptados',
            chat: 'Conversaciones de anuncios'
        };

        $('#ads-title').textContent =
            titles[mode] || titles.todos;

        document.querySelectorAll(
            '.ads-tabs [data-mode]'
        ).forEach(a => {

            if (a.dataset.mode === mode) {

                a.setAttribute('aria-current', 'page');

            } else {

                a.removeAttribute('aria-current');
            }
        });

        const oldInput = $('.ads-chat-form input', root);

        const draft = oldInput?.value || '';

        const focused = document.activeElement === oldInput;

        root.replaceChildren();

        if (mode === 'chat') {

            chatView(root, all, u, selected, peer);

            const newInput = $('.ads-chat-form input', root);

            if (newInput && draft) {

                newInput.value = draft;

                if (focused) newInput.focus();
            }

            return;
        }

        if (
            (mode === 'mias' || mode === 'trabajos') &&
            !u
        ) {

            root.append(
                el(
                    'p',
                    'ads-empty',
                    'Inicia sesión para ver tus solicitudes o trabajos.'
                ),

                link('Iniciar sesión', 'login.html')
            );

            return;
        }

        let results = all.filter(a =>

            mode === 'mias'
                ? a.owner === u.id

                : mode === 'trabajos'
                    ? a.accepted?.id === u.id

                    : !a.accepted || a.id === selected
        );

        if (selected) {

            results = results.filter(
                a => a.id === selected
            );
        }
// Filtrar anuncios por título, categoría y ubicación

const normalizar = texto =>
    texto.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

const busqueda = normalizar(
    $('#buscar-anuncios')?.value || ''
);

if (busqueda) {

    results = results.filter(a => {

        const contenido = normalizar([
            a.title,
            a.description,
            categories[a.category] || '',
            a.location,
            a.ownerName
        ].join(' '));

        return contenido.includes(busqueda);
    });
}
        if (!results.length) {

            root.append(
                el(
                    'p',
                    'ads-empty',

                    mode === 'mias'
                        ? 'Todavía no has publicado ninguna solicitud.'

                        : mode === 'trabajos'
                            ? 'Todavía no has aceptado trabajos.'

                            : 'No hay anuncios disponibles en esta vista.'
                )
            );

        } else {

            const grid = el('div', 'ads-grid');

            for (const a of results) {

                grid.append(card(a, u));
            }

            root.append(grid);
        }

        if (mode === 'mias') {

            root.append(
                link(
                    'Ver solicitud original de demostración',
                    'detalle.html',
                    true
                )
            );
        }
    }


    // =========================================
    // ACTUALIZAR MIS SOLICITUDES EN EL DASHBOARD
    // =========================================

    function dashboard() {

        const root = $('#requests-list');

        if (!root) return;

        root.querySelectorAll('[data-hito3]').forEach(x => {

            x.remove();
        });

        const u = user();

        if (!u) return;

        const frag = document.createDocumentFragment();

        for (const a of load().filter(x => x.owner === u.id)) {

            const c = el('article', 'request-card');

            c.dataset.hito3 = 'true';

            const main = el('a', 'request-main');

            main.href = url('mias', a.id);

            const icon = el('span', 'request-icon', '✓');

            icon.setAttribute('aria-hidden', 'true');

            const info = el('div', 'request-info');

            const row = el('div', 'request-title-row');

            row.append(

                el('h3', '', a.title),

                el(
                    'span',
                    'request-status',
                    a.accepted ? 'Aceptada' : 'Abierta'
                )
            );

            const meta = el('div', 'request-meta');

            meta.append(
                el('span', '', a.location),
                el('span', '', date(a.created))
            );

            info.append(row, meta);

            main.append(icon, info);

            const count = el('a', 'request-offers');

            count.href = url('chat', a.id);

            count.append(
                el('strong', '', String(a.chats.length)),
                el('small', '', 'contactos')
            );

            const arrow = el('a', 'request-arrow', '›');

            arrow.href = main.href;

            arrow.setAttribute(
                'aria-label',
                'Ver ' + a.title
            );

            c.append(main, count, arrow);

            frag.append(c);
        }

        root.prepend(frag);
    }


    // =========================================
    // ACTUALIZAR MENU DE NAVEGACION
    // =========================================

    function navigation() {

        const nav = $('.dashboard-nav .nav-links');

        if (nav) {

            if (!nav.querySelector('a[href="anuncios.html"]')) {

                const li = el('li');

                const a = el('a', '', 'Anuncios');

                a.href = 'anuncios.html';

                li.append(a);

                nav.insertBefore(
                    li,
                    nav.children[1] || null
                );
            }

            nav.querySelectorAll('a').forEach(a => {

                if (
                    a.textContent.trim() === 'Mis solicitudes' &&
                    a.getAttribute('href') === 'detalle.html'
                ) {

                    a.href = url('mias');
                }
            });
        }

        const more = $('#mis-solicitudes .section-link');

        if (more) {

            more.href = url('mias');
        }

        const intro = $('.messages-intro');

        if (
            intro &&
            !intro.querySelector('[data-ads-chat]')
        ) {

            const a = link(
                'Conversaciones de anuncios',
                url('chat'),
                true
            );

            a.dataset.adsChat = 'true';

            intro.append(a);
        }
    }


    // =========================================
    // INICIALIZACION
    // =========================================

document.addEventListener('DOMContentLoaded', () => {

    navigation();

    render();

    dashboard();

    const buscador = $('#buscar-anuncios');
    const boton = $('#btn-buscar-anuncios');

    const modo = new URLSearchParams(location.search)
        .get('modo');

    // Ocultar el buscador en las conversaciones

    const barra = $('#ads-search');

    if (barra) {
        barra.hidden = modo === 'chat';
    }

    // Buscar mientras el usuario escribe

    buscador?.addEventListener('input', () => {
        render();
    });

    // Buscar pulsando el botón

    boton?.addEventListener('click', () => {
        render();
    });

});

    // Actualizar cuando otra pestaña modifica los datos

    window.addEventListener('storage', e => {

        if (e.key === KEY) {

            render();

            dashboard();
        }
    });


    // Actualizar al volver a una página anterior

    window.addEventListener('pageshow', e => {

        if (e.persisted) {

            render();

            dashboard();
        }
    });

})();