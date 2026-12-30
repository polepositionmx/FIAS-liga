/* ----- Prensa y mensajes ----- */
const MEDIO = ["Serio", "Sensacionalista", "Filtrador"];

const TIT = {
  carrera: [
    ["{p} gana la carrera y suma para {e}", "{p} firma una victoria sólida"],
    ["¡Exhibición de {p}! El paddock, en llamas", "¡{p} arrasa y humilla a sus rivales!"],
    ["Fuentes internas: en {e} ya celebraban antes de la meta"],
  ],
  fichaje: [
    ["{e} cierra un acuerdo con {p}", "Oficial: {p} y {e} firman"],
    ["¡BOMBAZO! {p} se compromete con {e}", "¡Golpe de {e} en el mercado con {p}!"],
    ["Lo adelantamos: los números de {p} con {e} dan que hablar"],
  ],
  rescision: [
    ["{e} rescinde un contrato"],
    ["¡A la calle! Terremoto en {e}"],
    ["Cuentan que el vestuario de {e} está roto"],
  ],
  ultimatum: [
    ["Ultimátum sobre la mesa en {e}"],
    ["¡{p}, contra las cuerdas!"],
    ["Alguien de {e} asegura que la paciencia se acabó con {p}"],
  ],
  anulacion: [
    ["Anulado un acuerdo que afecta a {p}"],
    ["¡Escándalo! Papeles rotos en {e}"],
    ["Se susurra que la anulación de {p} traerá cola"],
  ],
};

const RUM = [
  "{p} habría cenado en secreto con {e}",
  "{e} prepara una oferta millonaria por {p}",
  "{p} estaría harto de su coche y mira hacia {e}",
];

const prensa = () => (S.prensa ??= { n: [], m: [], last: null, r: S.ronda });

function titular(k, i, t) {
  const m = Math.floor(rnd() * 3),
    x = uno(TIT[k][m])
      .replace("{p}", i < 0 ? "un piloto" : P[i][0])
      .replace("{e}", t < 0 ? "la parrilla" : TM[t][0]);
  prensa().n.unshift({ x, m, r: S.ronda, sc: 0 });
}

function mensaje(i) {
  const t = S.d[i].t,
    open = open_(i),
    mo = (S.mo && S.mo[i]) || 0,
    tipo = mo < 0 ? "amenaza" : open ? "renegociar" : "queja",
    ag = tipo != "queja" && AG(i) != TPN[t];
  const x = uno(
    {
      renegociar: [
        "Se acaba el contrato y queremos sentarnos a renegociar.",
        "Antes de escuchar a otros, hablemos de la renovación.",
      ],
      queja: [
        "No estoy contento con cómo van las cosas. ¿Hablamos?",
        "Jefe, el coche y las decisiones no me convencen.",
      ],
      amenaza: ["Si no cambia algo, nos vamos.", "Hay equipos llamando. Última oportunidad para hablar."],
    }[tipo],
  );
  prensa().m.unshift({
    i,
    t,
    x,
    tipo,
    de: ag ? AG(i) + " (agente de " + P[i][0] + ")" : P[i][0],
    r: S.ronda,
    id: Date.now() + "-" + i,
  });
}

function pulso() {
  const Q = prensa(),
    k = Q.last == null ? -1 : S.log.indexOf(Q.last),
    nuevas = k > 0 ? S.log.slice(0, k).reverse() : [];
  if (Q.last == null && S.log.length == 0) Q.last = "";
  else Q.last = S.log[0] ?? "";
  let hechos = 0;
  for (const l of nuevas) {
    const tipo = /rescind/i.test(l)
      ? "rescision"
      : /ultim[aá]tum/i.test(l)
        ? "ultimatum"
        : /anula/i.test(l)
          ? "anulacion"
          : /FIRMA\.|FIRMADO|cierra con|ficha al|fichado|renueva/i.test(l)
            ? "fichaje"
            : null;
    if (tipo && hechos++ < 4)
      titular(
        tipo,
        P.findIndex((p) => l.includes(p[0])),
        TM.findIndex((t) => l.includes(t[0])),
      );
  }
  if (S.ronda > Q.r) {
    const w = S.d.findIndex((d) => d.r[S.ronda - 1] == 1);
    if (w >= 0) titular("carrera", w, S.d[w].t);
    const real = (S.calls || []).filter((c) => !c.done && c.t != S.d[c.p].t),
      v = real.length && rnd() < 0.5 ? 1 : 0,
      x = v ? uno(real) : null,
      p = v ? x.p : Math.floor(rnd() * P.length),
      e = v ? x.t : uno(TM.map((_, t) => t).filter((t) => t != S.d[p].t));
    Q.n.unshift({ x: uno(RUM).replace("{p}", P[p][0]).replace("{e}", TM[e][0]), m: 2, r: S.ronda, sc: 1, v });
    const c = P.map((_, i) => i).filter((i) => open_(i) || risk(i) || ((S.mo && S.mo[i]) || 0) < 0);
    for (let n = 0; n < 2 && c.length; n++)
      if (n == 0 || rnd() < 0.35) mensaje(c.splice(Math.floor(rnd() * c.length), 1)[0]);
  }
  Q.r = S.ronda;
  Q.n = Q.n.slice(0, 30);
  Q.m = Q.m.slice(0, 15);
}

function prensaDraw() {
  const Q = prensa();
  $("#cat").innerHTML =
    `<div style="display:grid;gap:12px"><section><h2>Mensajes de agentes y pilotos</h2>${Q.m.map((m) => `<div class="line"><span><b>${esc(m.de)}</b> · R${m.r}<br>«${esc(m.x)}»</span><button data-msg="${m.id}">Abrir reunión</button></div>`).join("") || '<p class="m">No hay mensajes. Llegarán al guardar carreras.</p>'}</section><section><h2>Prensa del paddock</h2>${Q.n.map((n) => `<div class="line"><span><span class="m">${MEDIO[n.m]} · R${n.r}</span>${n.sc ? ' <b class="risk">sin confirmar</b>' : ""}<br>${esc(n.x)}</span></div>`).join("") || '<p class="m">Todavía no hay titulares.</p>'}</section></div>`;
}

function abrirMsg(id) {
  const Q = prensa(),
    m = Q.m.find((x) => x.id == id);
  if (!m || busy) return;
  const t = S.d[m.i].t,
    c = callOf(t);
  /* No pisa una reunión ya empezada del mismo equipo: lleva a ella y conserva el mensaje */
  if (!c || !c.rounds || c.settled) {
    if (c) c.done = true;
    S.calls = S.calls || [];
    const k = S.ult && S.ult[m.i] ? "Ultimátum" : open_(m.i) ? "Renovación" : "Queja";
    S.calls.push({ t, p: m.i, pr: 9, k, topic: m.x, deal: k == "Renovación" ? 1 : 0 });
    S.chat[t] = [];
    Q.m = Q.m.filter((x) => x != m);
  }
  save();
  tab = "Equipos";
  team = t;
  view = "Sala de reuniones";
  go("con");
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id == "clas") {
    S.clasico = !S.clasico;
    save();
    page == "prensa" ? prensaDraw() : draw();
  } else if (b.dataset.msg) abrirMsg(b.dataset.msg);
});

async function talk(t, text, user) {
  if (busy || !text || !callOf(t)) return;
  const cl = callOf(t);
  if (cl && cl.ended) return;
  busy = true;
  const i = who[t],
    c = (S.chat[t] = (S.chat[t] || []).filter((m) => m.c !== "Reunión en curso…")),
    rn = cl ? (cl.rounds || 0) + 1 : 0,
    last = !!cl && rn >= MAXR;
  const past = c.map((m) => (m.u ? "Observador: " : "") + m.c).join("\n");
  if (user) c.push({ u: 1, c: text });
  const out = { c: "Reunión en curso…" };
  c.push(out);
  draw();
  const note = cl
    ? `\nEsta es la ronda ${rn} de ${MAXR}. ${last ? "Es la última: cierra la reunión con acuerdos concretos (cifras y años si los hay) y termina con una línea que sea solo [FIN]." : "Si el tema ya quedó resuelto y todos se despidieron, termina con una línea que sea solo [FIN]."}`
    : "";
  try {
    let r = null;
    if (useIA(cl) || (!cl && sample && !S.clasico)) {
      r = await conIA(() =>
        sample(context(t, i) + "\nActa previa:\n" + past + note + "\n\n" + text, { cache: false }),
      );
      if (!r && cl) cl.clas = true;
    }
    if (!r) {
      if (!cl) throw { code: "sin_ia" };
      r = { text: ronda(t, i, cl, rn, user ? text : "") };
    }
    const fin = /\[\s*fin\s*\]/i.test(r.text);
    out.c = r.text.replace(/\s*\[\s*fin\s*\]\s*/gi, "").trim();
    const k = callOf(t);
    if (k) {
      k.rounds = rn;
      const ln =
        out.c
          .split("\n")
          .filter((x) => x.trim())
          .pop() || "";
      if (fin || rn >= MAXR || (rn >= 2 && BYE.test(ln))) k.ended = true;
    }
  } catch (e) {
    c.splice(c.indexOf(out), 1);
    $("#st").textContent =
      "La IA no respondió" + (e && e.code ? " (" + e.code + ")" : "") + ". Inténtalo de nuevo.";
  }
  S.chat[t] = c.slice(-16);
  busy = false;
  save();
  draw();
  if (callOf(t) && callOf(t).ended) settle(t);
}

/* Al cerrar una reunión, la IA resume lo acordado y se aplica: moral, sueldo y contrato */
/* La reunión corre sola: la IA hace todas las rondas, la cierra y aplica los acuerdos */
async function autoMeet(t) {
  let c = callOf(t);
  if (!c || busy || c.ended) return;
  who[t] = c.p;
  for (let n = 0; n < MAXR; n++) {
    c = callOf(t);
    if (!c || c.ended) break;
    const r0 = c.rounds || 0,
      first = !(S.chat[t] || []).length;
    await talk(
      t,
      first
        ? `Motivo de la reunión, convocada por el jefe: ${c.topic}. Haz una ronda: habla el jefe y responden el piloto o su agente.`
        : "Sigue la reunión con lo ya hablado: haz la siguiente ronda y ve cerrando acuerdos concretos.",
    );
    const k = callOf(t);
    if (!k || (k.rounds || 0) <= r0) break;
  }
}

async function settle(t) {
  const c = callOf(t);
  if (!c || c.settled || busy) return;
  const before = JSON.stringify(S);
  c.settled = true;
  busy = true;
  draw();
  const i = c.p,
    ch = (S.chat[t] || []).map((m) => (m.u ? "Observador: " : "") + m.c).join("\n"),
    deal = DEALK.includes(c.k);
  try {
    let r = null;
    if (useIA(c)) {
      r = await conIA(() =>
        sample.json(
          `Reunión (${c.k}: ${c.topic}) entre ${TPN[t]} (${TM[t][0]}) y ${P[i][0]} con su agente. Sueldo actual ${S.d[i].s} M€, contrato hasta T${S.d[i].f}. Acta:\n${ch}\nResponde solo JSON: {"acuerdo":boolean,"sueldo":number|null,"anios":entero de 1 a 4|null,"hasta":número|null,"moral":entero de -3 a 3 (cómo sale el piloto de la reunión),"resumen":string de una frase}. sueldo (M€ al año), anios (años del contrato nuevo desde la temporada 9) y hasta (última temporada del contrato, 9 a 11) solo si se acordaron explícitamente.`,
          { cache: false },
        ),
      );
      if (!r && !c.ne) throw { code: "sin respuesta; activa el Modo clásico" };
    }
    r = r || cierre(t, i, c);
    const own = S.d[i].t == t,
      mo = Math.max(-3, Math.min(3, Math.round(+r.moral || 0))),
      ef = [];
    S.mo = S.mo || {};
    if (mo) {
      S.mo[i] = Math.max(-3, Math.min(3, (S.mo[i] || 0) + mo));
      ef.push("moral " + (mo > 0 ? "+" : "") + mo + " (ahora " + (S.mo[i] > 0 ? "+" : "") + S.mo[i] + ")");
    }
    if (r.acuerdo && deal) {
      const s = Math.round(+r.sueldo * 10) / 10;
      let y = Math.round(+r.anios);
      if (!(y >= 1) && +r.hasta >= 9) y = Math.round(+r.hasta) - 8;
      if (S.ronda < 4) ef.push("acuerdo verbal: las firmas abren en la R4");
      else {
        const w = blocked(t, i, s, y);
        if (w) ef.push("sin firma: " + w.replace(/\.$/, ""));
        else {
          register(i, t, s, y);
          ef.push(`FIRMA T9: ${f(s)} · ${y} año(s)`);
          S.log.unshift(`${TM[t][0]} cierra con ${P[i][0]} tras la reunión: ${f(s)} por ${y} año(s).`);
        }
      }
    } else if (r.acuerdo && own) {
      const s = +r.sueldo;
      if (s >= 0.5 && s <= Math.max(value(i) * 1.5, S.d[i].s * 1.3) && s != S.d[i].s) {
        ef.push(`sueldo ${f(S.d[i].s)} → ${f(s)}`);
        S.d[i].s = Math.round(s * 10) / 10;
      }
      const h = Math.round(+r.hasta);
      if (h >= 9 && h <= 11 && h > S.d[i].f) {
        S.d[i].f = h;
        ef.push("contrato hasta T" + h);
      }
    }
    if (ef.length) hist.push(before);
    c.fx = ef.join(", ") || "sin cambios";
    S.log.unshift(
      `${TPN[t]} con ${P[i][0]} (${c.k.toLowerCase()}): ${r.resumen || "reunión cerrada"} · ${c.fx}.`,
    );
  } catch (e) {
    c.settled = false;
    $("#st").textContent =
      "No se pudieron aplicar los acuerdos" +
      (e && e.code ? " (" + e.code + ")" : "") +
      ". Pulsa «Aplicar acuerdos».";
  }
  busy = false;
  save();
  draw();
}

const context = (t, i) =>
  `Roleplay de una liga ficticia de carreras. Responde en español y breve, como diálogo. Interpretas al jefe ${TPN[t]} (${TM[t][0]}), que decide por sí mismo, y a ${P[i][0]} con su agente (${AG(i)}). Sueldo actual ${S.d[i].s} M€, contrato hasta T${S.d[i].f} con ${TM[S.d[i].t][0]}, valor estimado ${value(i)} M€, ECM ${ecm(i).toFixed(1)}, cláusulas: ${P[i][7]}. Jefe: enfoque ${foco(t)}, tope de nómina ${FOC[foco(t)]} M€. Rotura de contrato posterior a T8: ${buyout(i).toFixed(1)} M€. Plan del jefe (respétalo): ${mates(
    t,
  )
    .map((k) => P[k][0] + ": " + status(t, k).why)
    .join(
      "; ",
    )}. Solo busca fichajes si su plan lo pide. Coche del jefe ${CAR[t]} puntos, coche actual del piloto ${CAR[S.d[i].t]} (máx ${Math.max(...CAR)}); ${carTxt(i)}. ${AG(i) == TPN[t] ? "El jefe es a la vez el agente del piloto: refleja ese doble papel." : TPN.includes(AG(i)) ? AG(i) + " es agente del piloto y también jefe de " + TM[TPN.indexOf(AG(i))][0] + "." : ""} Cuando el tema quede resuelto y todos se despidan, cierra con una última línea que sea solo [FIN] (nunca antes). Escribe cada intervención como \"Nombre: texto\".`;

const blocked = (t, p, s, y) =>
  !(s >= 0.5 && y >= 1 && y <= 4)
    ? "Cifras no válidas."
    : signed(p)
      ? "Ese piloto ya tiene acuerdo T9."
      : S.d[p].f > 8
        ? "Ya tiene contrato vigente para T9."
        : !can(t, p)
          ? S.d[p].t == t
            ? "El jefe no desea renovarlo."
            : "El jefe no lo tiene en la mira."
          : seats(t) <= 0
            ? "No hay asientos libres."
            : "";

async function verdict(t) {
  busy = true;
  draw();
  const p = who[t];
  let msg;
  try {
    const r = MEET.veredicto(t, p);
    const w = r.acuerdo ? blocked(t, p, +r.sueldo, Math.round(r.anios)) : "";
    if (r.acuerdo && !w) {
      hist.push(JSON.stringify(S));
      register(p, t, +r.sueldo, Math.round(r.anios));
      msg = `FIRMADO: ${P[p][0]}, ${f(r.sueldo)}, ${Math.round(r.anios)} año(s). ${r.motivo}`;
      S.log.unshift(`${TM[t][0]}: ${msg}`);
    } else msg = `Sin firma. ${w || r.motivo}`;
    (S.chat[t] ??= []).push({ c: msg });
  } catch (e) {
    $("#st").textContent = "No se pudo obtener el veredicto.";
  }
  busy = false;
  save();
  draw();
}
