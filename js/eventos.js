/* Reuniones estratégicas: solo en rondas clave o por urgencia; un piloto = una cita por semana */
const KEY = [3, 4, 6, 8, 10, 12, 15, 18, 21, 23],
  nextKey = () => KEY.find((k) => k > S.ronda);

function agenda() {
  const n = S.ronda,
    key = KEY.includes(n),
    items = [],
    rad = {};
  S.last = S.last || {};
  S.snap = S.snap || {};
  const fans = (i) => TM.map((_, k) => k).filter((k) => k != S.d[i].t && (rad[k] ??= radar(k)).includes(i));
  TM.forEach((_, t) => {
    const add = (p, pr, k, topic, deal, urgent) => {
        if (!key && !urgent) return;
        if (!urgent && n - (S.last[p] ?? -9) < 3) return;
        items.push({ t, p, pr: pr + (urgent ? 5 : 0) + rnd() * 0.9, k, topic, deal });
      },
      ms = mates(t);
    ms.forEach((i) => {
      const d = S.d[i],
        fin = d.r.filter((x, k) => crash(i, k)).length,
        mate = ms.find((j) => j != i);
      if (P[i][0] == "Nico Peraltti" && (n == 9 || n == 10))
        add(i, 1, "Ultimátum", "Ultimátum de la ronda 10: necesita ECM de 8", 0, 1);
      if (renew(t, i) && !signed(i) && n >= 3)
        add(
          i,
          n >= 4 ? 4 : 2.5,
          "Renovación",
          n >= 4 ? "Negociar su renovación" : "Sondear su renovación antes de que abra el mercado",
          1,
        );
      if (open_(i) && !renew(t, i) && n >= 8)
        add(i, 3, "Futuro", "Avisarle que de momento no habrá renovación");
      if (crash(i, d.r.length - 1) && fin >= 2)
        add(
          i,
          3,
          "Accidentes",
          "Hablar de sus abandonos y del costo de las reparaciones",
          0,
          d.r.length > 1 && crash(i, d.r.length - 2),
        );
      if (over(i) <= -6) add(i, 2.5, "Rendimiento", "Está rindiendo por debajo de lo que da el coche");
      if (over(i) >= 6 && ecm(i) >= 6)
        add(i, 2.5, "Rendimiento", "Rinde muy por encima de su coche: reconocerlo y hablar de su futuro");
      if (mate && avg(i) - avg(mate) >= 6)
        add(
          i,
          2.5,
          "Duelo interno",
          `Su compañero ${P[mate][0]} le saca ${Math.round(avg(i) - avg(mate))} puestos de media`,
        );
      if (risk(i)) add(i, 2, "Cláusula", "Su cláusula está en riesgo y hay que tranquilizarlo");
      if (ecm(i) >= 8 && d.s < value(i)) add(i, 3, "Sueldo", "El piloto quiere revisar su sueldo");
      if (!open_(i) && ecm(i) >= 7 && fans(i).length)
        add(
          i,
          3.5,
          "Retención",
          `${fans(i)
            .slice(0, 2)
            .map((k) => TM[k][0])
            .join(" y ")} lo tiene en la mira: asegurar su continuidad`,
        );
      if (d.r.at(-1) == 1) add(i, 1.5, "Felicitación", "Felicitarlo por la victoria y hablar del proyecto");
    });
    const dc = CAR[t] - (S.snap[t] ?? CAR[t]);
    if (Math.abs(dc) >= 6)
      add(
        star(t),
        3,
        "Evolución del coche",
        dc > 0
          ? `El coche ganó ${Math.round(dc)} puntos de fuerza con el desarrollo: fijar expectativas`
          : `El coche perdió ${Math.round(-dc)} puntos de fuerza: tranquilizarlo y hablar del plan de desarrollo`,
      );
    if (n >= 4)
      targets(t)
        .slice(0, 2)
        .forEach((i) => add(i, 3.5, "Oferta", "Presentarle una oferta para la temporada 9", 1));
  });
  const ut = new Set(),
    up = new Set();
  S.calls = [];
  items
    .sort((a, b) => b.pr - a.pr)
    .forEach((c) => {
      if (S.calls.length >= (key ? 3 : 2) || ut.has(c.t) || up.has(c.p)) return;
      ut.add(c.t);
      up.add(c.p);
      S.calls.push(c);
    });
  S.calls.forEach((c) => {
    S.last[c.p] = n;
    S.chat[c.t] = [];
  });
  if (key) TM.forEach((_, t) => (S.snap[t] = CAR[t]));
  shop();
}

const callOf = (t) => (S.calls || []).find((c) => c.t == t && !c.done);

function week() {
  const n = S.ronda,
    before = S.log.length;
  if (n >= 4 && window.gradAuto) window.gradAuto();
  if (n >= 4)
    TM.map((_, t) => [rnd(), t])
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1])
      .filter((t) => seats(t) > 0)
      .slice(0, 2)
      .forEach(offer);
  const ids = P.map((p, i) => i),
    win = ids.find((i) => S.d[i].r.at(-1) == 1),
    gem = ids.sort((a, b) => over(b) - over(a))[0],
    rt = TM.map((_, k) => k).filter((k) => radar(k).length),
    t = rt.length ? rt[Math.floor(rnd() * rt.length)] : -1,
    w = t >= 0 ? radar(t)[0] : null;
  S.news = [
    win == null ? `Semana ${n + 1} en el paddock` : `${P[win][0]} gana en ${GP[n - 1]}`,
    ...S.log.slice(0, S.log.length - before),
    `${P[gem][0]} es la joya oculta: ${carTxt(gem).toLowerCase()}.`,
    ...(w != null ? [`Rumor: ${TPN[t]} (${TM[t][0]}) fue visto cenando con el entorno de ${P[w][0]}.`] : []),
    ...ids
      .filter((i) => risk(i))
      .slice(0, 3)
      .map((i) => `Cláusula en vilo: ${P[i][0]}.`),
  ];
  if (n == 3) S.news.push("La próxima ronda abre el mercado de fichajes.");
  if (n == 9) S.news.push("Ultimátum: Peraltti se juega su asiento esta semana.");
  if (n == 11) S.news.push("Marco Agnese ya puede escuchar ofertas.");
  agenda();
  S.news.push(
    ...(S.calls.length
      ? S.calls.map((c) => `${TPN[c.t]} cita a ${P[c.p][0]}: ${c.k.toLowerCase()}.`)
      : [
          `Semana tranquila: ningún jefe convoca reuniones.${nextKey() ? " Próxima ronda de reuniones tras la R" + nextKey() + "." : ""}`,
        ]),
  );
  S.pend = false;
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const id = b.id;
  if (resClick(b)) return;
  if (b.dataset.tab) {
    tab = b.dataset.tab;
    team = null;
    driver = null;
    draw();
  } else if (b.dataset.pilot) {
    driver = +b.dataset.pilot;
    tab = "Pilotos";
    draw();
    scrollTo(0, 0);
  } else if (b.dataset.invite) {
    team = +b.dataset.invite;
    tab = "Equipos";
    view = "Sala de reuniones";
    draw();
    scrollTo(0, 0);
  } else if (b.dataset.team) {
    team = +b.dataset.team;
    view = "Plantilla";
    draw();
    scrollTo(0, 0);
  } else if (b.dataset.view) {
    view = b.dataset.view;
    draw();
  } else if (b.dataset.seat) {
    who[team] = +b.dataset.seat;
    draw();
    scrollTo(0, 0);
  } else if (b.dataset.cmp != null) {
    const k = +b.dataset.cmp;
    cmp = cmp.includes(k) ? cmp.filter((x) => x != k) : [...cmp, k].slice(-3);
    draw();
  } else if (b.dataset.findag != null) change(() => findAgent(+b.dataset.findag));
  else if (b.dataset.shop != null) change(() => agentShop(+b.dataset.shop));
  else if (b.dataset.acc != null) change(() => acceptProp(+b.dataset.acc));
  else if (id == "week") change(week);
  else if (id == "re") change(() => decide(team));
  else if (id == "undo") {
    const old = S.book || [];
    S = { ...JSON.parse(hist.pop()), chat: S.chat };
    const nb = S.book || [],
      gone = old.filter((b) => b.ap !== 0 && !nb.some((x) => x.r === b.r));
    if (gone.length) simApply(TM.map((_, t) => +(-gone.reduce((a, b) => a + b.f[t], 0)).toFixed(2)));
    save();
    draw();
  } else if (id == "all")
    change(() => {
      const o = TM.map((_, t) => [rnd(), t]).sort((a, b) => a[0] - b[0]);
      for (let k = 0; k < 2; k++)
        o.forEach(([, t]) => {
          if (seats(t) > 0) offer(t);
        });
    });
  else if (id == "go") {
    const t = +$("#one").value;
    change(() => offer(t));
  } else if (id == "sim") {
    autoMeet(team);
  } else if (id == "send") {
    const m = (draft[team] || "").trim();
    draft[team] = "";
    const c = callOf(team);
    if (c) {
      who[team] = c.p;
      talk(team, m, 1);
    }
  } else if (id == "verdict") {
    who[team] = callOf(team).p;
    verdict(team);
  } else if (id == "done") {
    const c = callOf(team);
    (async () => {
      if (c && !c.settled && (S.chat[team] || []).length > 1) await settle(team);
      change(() => {
        c.done = true;
        if (!c.settled) S.log.unshift(`${TPN[c.t]} se reunió con ${P[c.p][0]}: ${c.k.toLowerCase()}.`);
      });
    })();
  } else if (id == "clear") change(() => (S.chat[team] = []));
  else if (id == "apply") {
    const c = callOf(team);
    if (c) {
      c.settled = false;
      settle(team);
    }
  }
});

document.addEventListener("input", (e) => {
  const x = e.target;
  if (x.id == "msg") draft[team] = x.value;
  if (x.id == "pole" || x.id == "fl") {
    scan[x.id] = +x.value;
    scan.ack = 0;
    renderRes();
  }
});

document.addEventListener("change", (e) => {
  const el = e.target,
    d = el.dataset,
    v = el.value;
  if (d.rpos != null) {
    resMove(+d.rpos, Math.round(+v) - 1);
  } else if (d.rgrd != null) {
    scan.grd = scan.grd || {};
    const n = Math.round(+v);
    if (n >= 1 && n <= 24) scan.grd[+d.rgrd] = n;
    else delete scan.grd[+d.rgrd];
    scan.touched = 1;
    scan.ack = 0;
    renderRes();
  } else if (el.id == "shot") {
    if (el.files[0]) read(el.files[0]);
    el.value = "";
  } else if (el.id == "sort") {
    sortBy = v;
    draw();
  } else if (d.mf != null) {
    mf[d.mf] = d.mf == "lib" ? v : v === "" ? (d.mf == "ecm" ? 0 : 99) : +v;
    draw();
  } else if (el.id == "rp") {
    who[team] = +v;
    draw();
  } else if (d.s != null) {
    if (+v >= 0.5) change(() => (S.d[d.s].s = +v));
    else draw();
  } else if (d.f != null) {
    if (+v >= 8 && +v <= 11) change(() => (S.d[d.f].f = Math.round(v)));
    else draw();
  }
});

const KEYS = [
    "Red Bull",
    "Audi",
    "Aston",
    "Cadillac",
    "Ferrari",
    "Williams",
    "Mercedes",
    "McLaren",
    "Alpine",
    "Ultra FU",
    "Haas",
    "APX",
  ],
  tid = (n) => KEYS.findIndex((k) => n.includes(k));
