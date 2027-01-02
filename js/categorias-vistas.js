function cat_draw() {
  const C = CT[cat_K],
    el = $c(),
    done = R(cat_K).filter(Boolean).length;
  let h = `<div class="row"><img class="slogo cat" src="${SERIES_LOGO[cat_K]}" alt="${C.n}"><h2>T${yr(cat_K)}</h2><span class="m">${C.teams.length} equipos · ${C.teams.length * 2} pilotos · ${C.gp.length} carreras · ${done} jugada(s)</span></div><div class="row">${[
    ["camp", "Campeonato"],
    ["eq", "Equipos"],
    ["ecm", "ECM y graduación"],
    ["car", "Carreras y resultados"],
    ["lu", "Line-up próxima temporada"],
  ]
    .map(([a, b]) => `<button data-ct="${a}" class="${cat_tab == a ? "on" : ""}">${b}</button>`)
    .join("")}</div>`;
  if (cat_tab == "lu") h += luCat();
  else if (cat_tab == "camp") {
    const { P, T } = table(cat_K);
    h += `<section><h2>Pilotos</h2><div style="overflow-x:auto"><table class="ctb"><tr><th>#</th><th>Piloto</th><th>Edad</th><th>Equipo</th><th>Pts</th><th>Vic.</th><th>Podios</th><th>${E(C.licN)} (${C.lic})</th></tr>${P.map((p, n) => `<tr><td>${n + 1}</td><td>${p.f} ${E(p.n)}</td><td>${p.a}</td><td>${lg(cat_K, p.t)} <span class="m">${E(C.teams[p.t][0])}</span></td><td><b>${p.pts}</b></td><td>${p.w}</td><td>${p.pd}</td><td>${p.pts >= C.lic ? '<span class="ok">✔ cumple</span>' : `<div class="bar"><i style="width:${(p.pts / C.lic) * 100}%"></i></div><span class="m">${p.pts}/${C.lic}</span>`}</td></tr>`).join("")}</table></div></section>
  <section style="margin-top:14px"><h2>Constructores</h2><table class="ctb"><tr><th>#</th><th>Equipo</th><th>Pts</th></tr>${T.map((t, n) => `<tr><td>${n + 1}</td><td>${lg(cat_K, t.i)} ${E(C.teams[t.i][0])}</td><td><b>${t.p}</b></td></tr>`).join("")}</table></section>`;
  } else if (cat_tab == "eq")
    h += `<div class="grid">${C.teams.map((t, i) => `<div class="card" style="--c:${t[1]}"><div class="top">${lg(cat_K, i, 1)}<div><b>${E(t[0])}</b><div class="m">Matriz: ${E(t[3])}</div></div></div>${(CS(cat_K).ro ? CS(cat_K).ro[i] : t[4]).map((p, j) => `<div class="line"><span>${pfl(cat_K, i * 2 + j, p[1])} ${E(p[0])}</span><input data-fl="${i * 2 + j}" value="${E(pfl(cat_K, i * 2 + j, p[1]))}" title="Bandera del piloto" style="width:64px"><input data-ag="${i * 2 + j}" type="number" min="14" max="40" value="${cat_page(cat_K, i * 2 + j, p[0])}" title="Edad" style="width:64px"></div>`).join("")}</div>`).join("")}</div>`;
  else if (cat_tab == "ecm") h += ecmHtml();
  else {
    wInit();
    const D = drs(cat_K),
      nx = C.gp.findIndex((_, i) => !R(cat_K)[i]),
      ok = typeof sample != "undefined" && sample,
      op = (v) =>
        `<option value="-1">Sin dato</option>` +
        D.map((d) => `<option value="${d.i}" ${v === d.i ? "selected" : ""}>${E(d.n)}</option>`).join("");
    h += `<div class="cal">${C.gp.map((g, i) => `<div class="gp ${R(cat_K)[i] ? "done" : i == nx ? "next" : ""} ${i == rd ? "sel" : ""}" data-rd="${i}"><b>R${i + 1}</b>${bnd(E(gpn(cat_K, i)))}${gpd(cat_K, i) ? `<div class="m">${E(gpd(cat_K, i))}</div>` : ""}</div>`).join("")}</div>
  <section><p class="m">Sede y fecha de la R${rd + 1}: pon la bandera y el nombre, por ejemplo 🇦🇿 Azerbaiyán.</p><div class="row"><input id="gp-n" value="${E(gpn(cat_K, rd))}" style="min-width:220px"><input id="gp-d" type="date" value="${E(gpd(cat_K, rd))}"><button data-ct="gpsave">Guardar sede y fecha</button></div><h2>R${rd + 1} · ${bnd(E(gpn(cat_K, rd)))}</h2><p class="m">Sube la captura del resultado y la IA lee posiciones y parrilla de salida, o acomoda a los pilotos a mano. Revisa el orden antes de confirmar. Baremo: carrera ${C.pts.join("-")} · clasificación ${C.q.join("-")} · vuelta rápida +1.</p>
  <div class="row"><input type="file" id="w-shot" accept="image/*" ${ok && !W.reading ? "" : "disabled"}><button data-ct="wreset">Restablecer orden</button></div>${ok ? "" : '<p class="m">La lectura por IA solo funciona en la página publicada.</p>'}<p>${W.reading ? "Leyendo la imagen…" : ""}</p>
  <div class="row"><label>Pole <select id="w-pole">${op(W.pole)}</select></label><label>Vuelta rápida <select id="w-fl">${op(W.fl)}</select></label></div>
  <div id="cwl">${wRows()}</div><div class="row"><button class="red" data-ct="wsave">Confirmar resultado</button><button data-ct="del" ${R(cat_K)[rd] ? "" : "disabled"}>Borrar resultado</button></div><p class="risk" id="ct-m">${E(W.msg)}</p></section>`;
  }
  el.innerHTML = h;
}

let W = null,
  wkey = "",
  dg = null;

function wInit() {
  const key = cat_K + ":" + rd;
  if (W && wkey == key) return;
  wkey = key;
  const r = R(cat_K)[rd];
  W = r
    ? {
        o: [...(r.o || []), ...(r.x || [])],
        st: { ...(r.s || {}) },
        g: { ...(r.g || {}) },
        pole: r.q && r.q.length ? r.q[0] : -1,
        fl: r.v == null ? -1 : r.v,
        msg: "",
        reading: 0,
      }
    : { o: table(cat_K).P.map((p) => p.i), st: {}, g: {}, pole: -1, fl: -1, msg: "", reading: 0 };
  if (r)
    (r.x || []).forEach((i) => {
      if (!W.st[i]) W.st[i] = "DNF";
    });
}

function wRows() {
  const D = drs(cat_K),
    C = CT[cat_K],
    cls = W.o.filter((i) => !W.st[i]),
    out = W.o.filter((i) => W.st[i]);
  const row = (i, k, o) =>
    `<div class="rrow${o ? " rout" : ""}" draggable="true" data-wr="${i}" style="--c:${C.teams[D[i].t][1]}"><span class="rpos">${o ? W.st[i] : k + 1}</span><span class="rname">${D[i].f} <b>${E(D[i].n)}</b> <span class="m">${E(C.teams[D[i].t][0])}</span>${wg(i, k, o)}${W.pole == i ? '<span class="rtag">POLE</span>' : ""}${W.fl == i ? '<span class="rtag">VR</span>' : ""}</span><span class="rctl"><label class="m" title="Posición de salida (parrilla)">Salida <input type="number" min="1" max="${D.length}" value="${W.g[i] || ""}" data-wg="${i}" placeholder="—" style="width:64px"></label><button data-wup="${i}" title="Subir">▲</button><button data-wdn="${i}" title="Bajar">▼</button>${o ? "" : `<input type="number" min="1" max="${cls.length}" value="${k + 1}" data-wpos="${i}">`}${["DNF", "DNS", "DSQ"].map((c) => `<button class="rst${W.st[i] == c ? " on" : ""}" data-wst="${i}" data-c="${c}">${c}</button>`).join("")}</span></div>`;
  return `<div class="m">Clasificados: <b>${cls.length}</b> · fuera: <b>${out.length}</b>. Arrastra, usa ▲▼ o escribe la posición. DNF, DNS y DSQ van al final sin puntos.</div><div class="m" style="color:${Object.keys(W.g).length == D.length ? "var(--ok)" : "var(--warn)"}">Parrilla: ${Object.keys(W.g).length}/${D.length} pilotos con posición de salida${Object.keys(W.g).length < D.length ? " · escríbela en «Salida»" : ""}</div><div class="rl">${cls.map((i, k) => row(i, k, 0)).join("")}${out.length ? '<div class="m" style="margin-top:8px">Sin clasificar</div>' : ""}${out.map((i, k) => row(i, k, 1)).join("")}</div>`;
}

const wg = (i, k, o) => {
  const g = W.g[i];
  if (!g) return "";
  if (o) return ` <span class="m">· salió P${g}</span>`;
  const d = g - (k + 1);
  return ` <span class="m">· salió P${g} ${d > 0 ? `<b style="color:#3ddc84">▲${d}</b>` : d < 0 ? `<b style="color:#ff5a5a">▼${-d}</b>` : "="}</span>`;
};

const wl = () => {
  const e = document.querySelector("#cwl");
  if (e) e.innerHTML = wRows();
};

const wGp = (i) => W.o.filter((x) => !!W.st[x] == !!W.st[i]).indexOf(i);

function wMove(i, to) {
  const o = W.o,
    g = !!W.st[i],
    idx = o.map((x, k) => k).filter((k) => !!W.st[o[k]] == g),
    p = Math.max(0, Math.min(idx.length - 1, to));
  o.splice(o.indexOf(i), 1);
  o.splice(idx[0] + p, 0, i);
  wl();
}

function wSt(i, c) {
  const o = W.o,
    ix = o.indexOf(i),
    was = W.st[i];
  o.splice(ix, 1);
  if (was == c) {
    delete W.st[i];
    o.splice(o.filter((x) => !W.st[x]).length, 0, i);
  } else {
    W.st[i] = c;
    if (was) o.splice(ix, 0, i);
    else o.push(i);
  }
  wl();
}

function wSave() {
  const C = CT[cat_K],
    cls = W.o.filter((i) => !W.st[i]),
    x = W.o.filter((i) => W.st[i]);
  if (!cls.length) {
    W.msg = "Necesito al menos un clasificado.";
    return cat_draw();
  }
  const bg = Object.entries(W.g)
    .map(([i, g]) => [+i, +g])
    .sort((a, b) => a[1] - b[1])
    .filter((a) => a[1] >= 1 && a[1] <= C.q.length)
    .map((a) => a[0]);
  const q = bg.length == C.q.length ? bg : W.pole >= 0 ? [W.pole] : bg;
  R(cat_K)[rd] = { o: cls, x, s: { ...W.st }, g: { ...W.g }, q, v: W.fl };
  W.msg = "Guardado: R" + (rd + 1);
  if (typeof save == "function") save();
  cat_draw();
}

function wApply(r) {
  const st = {},
    g = {},
    cl = [],
    seen = new Set(),
    bad = [];
  ((r && r.orden) || []).forEach((x) => {
    const i = cat_who(cat_K, x.nombre || "");
    if (i < 0 || seen.has(i)) {
      bad.push(x.nombre);
      return;
    }
    seen.add(i);
    const p = String(x.pos || "")
      .toUpperCase()
      .trim();
    if (+x.grid > 0) g[i] = +x.grid;
    if (/^\d+$/.test(p)) cl.push([+p, i]);
    else if (["DNF", "DNS", "DSQ"].includes(p)) st[i] = p;
    else bad.push(x.nombre);
  });
  cl.sort((a, b) => a[0] - b[0]);
  W.o = [...cl.map((a) => a[1]), ...W.o.filter((i) => !seen.has(i)), ...Object.keys(st).map(Number)];
  W.st = st;
  W.g = g;
  const pi = cat_who(cat_K, (r && r.pole) || ""),
    g1 = Object.keys(g).find((i) => g[i] == 1);
  W.pole = pi >= 0 ? pi : g1 != null ? +g1 : -1;
  const fi = cat_who(cat_K, (r && r.vuelta_rapida) || "");
  W.fl = fi;
  W.msg = `Leí ${seen.size} de ${drs(cat_K).length} pilotos${bad.length ? " · no reconozco: " + bad.join(", ") : ""}. Revisa el orden y confirma.`;
}

async function wRead(file) {
  if (typeof sample == "undefined" || !sample) {
    W.msg = "La lectura por IA solo funciona en la página publicada.";
    return cat_draw();
  }
  W.reading = 1;
  W.msg = "";
  cat_draw();
  try {
    let lim = null;
    try {
      lim = await sample.limits();
    } catch (_) {}
    if (lim && !lim.images) throw { code: "images_unavailable" };
    let imgs = [file];
    try {
      imgs = await tiles(file, lim && lim.images ? lim.images.maxCount : 1);
    } catch (_) {}
    const many = imgs.length > 1,
      pr = `Lee ${many ? "estas imágenes: son partes consecutivas, de arriba abajo y con un pequeño solapamiento, de una misma captura" : "esta imagen"} con el resultado de una carrera. Es una tabla con las columnas Pos, Name, Team y Grid; arriba puede indicar la vuelta rápida (Fastest Lap) y la pole (Pole). En la columna Pos hay un número o DNF, DNS o DSQ. Lee TODAS las filas, una por piloto${many ? ", sin repetir a los que aparezcan en dos partes" : ""}. Pilotos válidos (escribe cada nombre tal como está en esta lista): ${drs(
        cat_K,
      )
        .map((d) => d.n)
        .join(
          ", ",
        )}. Responde solo JSON: {"gp":string,"pole":string|null,"vuelta_rapida":string|null,"orden":[{"pos":string,"nombre":string,"grid":string|null}]} donde pos es exactamente lo que dice la columna Pos y grid es el número de la columna Grid de esa fila (o null). No inventes pilotos que no se vean.`;
    const out = await sample.json(pr, { images: imgs, cache: false });
    if (W) wApply(out);
  } catch (e) {
    const c = e && e.code;
    if (W)
      W.msg =
        {
          images_unavailable:
            "Esta página no tiene activada la lectura de imágenes. Acomoda el resultado a mano.",
          not_granted: "No diste permiso a Claude para usar esta página.",
          rate_limited: "Se alcanzó el límite de uso de Claude. Inténtalo más tarde.",
          image_rejected: "La imagen no es válida (JPG, PNG o WebP de menos de 20 MB).",
          invalid_json: "Claude no devolvió un resultado legible. Acomoda el orden a mano.",
        }[c] || "No pude leer la imagen. Acomoda el orden a mano.";
  }
  if (W) {
    W.reading = 0;
    cat_draw();
  }
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("#cat button,#cat .gp");
  if (!b) return;
  const d = b.dataset;
  if (d.rd != null) {
    rd = +d.rd;
    W = null;
    cat_draw();
    return;
  }
  if (d.wup != null && W) return wMove(+d.wup, wGp(+d.wup) - 1);
  if (d.wdn != null && W) return wMove(+d.wdn, wGp(+d.wdn) + 1);
  if (d.wst != null && W) return wSt(+d.wst, d.c);
  if (d.ct == "gpsave") {
    const n = document.querySelector("#gp-n").value.trim(),
      dt = document.querySelector("#gp-d").value;
    S.cat = S.cat || {};
    const o = (S.cat[cat_K] = S.cat[cat_K] || { r: [] });
    o.gp = o.gp || {};
    o.gp[rd] = { n: n || CT[cat_K].gp[rd], d: dt || "" };
    if (typeof save == "function") save();
    cat_draw();
    return;
  }
  if (d.ct == "close") {
    const b = e.target.closest("[data-ct]");
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = "Pulsa otra vez para confirmar (no se puede deshacer)";
      return;
    }
    if (done("super") && done("mega")) {
      closeSeason();
      if (typeof save == "function") save();
    }
    cat_draw();
    return;
  }
  if (d.ct == "wreset") {
    W = null;
    cat_draw();
    return;
  }
  if (d.ct == "wsave" && W) return wSave();
  if (d.ct == "del") {
    R(cat_K)[rd] = null;
    if (typeof save == "function") save();
    W = null;
    cat_draw();
    return;
  }
  if (d.ct) {
    cat_tab = d.ct;
    cat_draw();
  }
});

document.addEventListener("change", (e) => {
  const t = e.target;
  if (!t.closest || !t.closest("#cat")) return;
  if (t.dataset.rn != null) {
    const o = S.cat[cat_K],
      n = t.value.trim(),
      x = +t.dataset.rn;
    if (n && !["super", "mega"].some((k) => drs(k).some((d) => d.n == n))) o.ro[x >> 1][x & 1][0] = n;
    if (typeof save == "function") save();
    cat_draw();
    return;
  }
  if (t.dataset.ag != null) {
    S.cat = S.cat || {};
    const o = (S.cat[cat_K] = S.cat[cat_K] || { r: [] });
    o.ag = o.ag || {};
    const v = Math.round(+t.value);
    if (v >= 14 && v <= 40) o.ag[t.dataset.ag] = v;
    else delete o.ag[t.dataset.ag];
    if (typeof save == "function") save();
    cat_draw();
    return;
  }
  if (t.dataset.fl != null) {
    S.cat = S.cat || {};
    const o = (S.cat[cat_K] = S.cat[cat_K] || { r: [] });
    o.fl = o.fl || {};
    const v = t.value.trim();
    if (v) o.fl[t.dataset.fl] = v;
    else delete o.fl[t.dataset.fl];
    if (typeof save == "function") save();
    cat_draw();
    return;
  }
  if (t.id == "fz-q") {
    fz.q = t.value;
    fz.d = null;
    fzDraw();
    return;
  }
  if (t.id == "rum-f") {
    rf = t.value;
    rumDraw();
    return;
  }
  if (t.dataset.adj != null) {
    ADJ(cat_K)[t.dataset.adj] = Math.max(-3, Math.min(3, +t.value || 0));
    if (typeof save == "function") save();
    cat_draw();
    return;
  }
  if (!W) return;
  if (t.id == "w-shot") {
    if (t.files[0]) wRead(t.files[0]);
    return;
  }
  if (t.id == "w-pole") {
    W.pole = +t.value;
    wl();
  } else if (t.id == "w-fl") {
    W.fl = +t.value;
    wl();
  } else if (t.dataset.wg != null) {
    const n = Math.round(+t.value),
      i = +t.dataset.wg;
    if (n >= 1 && n <= drs(cat_K).length) {
      W.g[i] = n;
      if (n == 1) W.pole = i;
    } else delete W.g[i];
    wl();
  } else if (t.dataset.wpos) wMove(+t.dataset.wpos, (+t.value || 1) - 1);
});

document.addEventListener("dragstart", (e) => {
  const r = e.target.closest && e.target.closest("#cat [data-wr]");
  if (r) {
    dg = +r.dataset.wr;
    try {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", "x");
    } catch (_) {}
  }
});

document.addEventListener("dragover", (e) => {
  if (dg != null && e.target.closest && e.target.closest("#cat [data-wr]")) e.preventDefault();
});

document.addEventListener("drop", (e) => {
  const r = e.target.closest && e.target.closest("#cat [data-wr]");
  if (dg == null || !r || !W) return;
  e.preventDefault();
  const t = +r.dataset.wr;
  if (t != dg && !!W.st[t] == !!W.st[dg]) wMove(dg, wGp(t));
  dg = null;
});

const ADJ = (k) => {
  R(k);
  return (S.cat[k].adj = S.cat[k].adj || {});
};

const DEST = {
  "Red Bull Racing": "Honda Formula Dream Project",
  "Mercedes-AMG": "Sauber Mercedes Petronas Team",
};

function ecmAll(k) {
  const C = CT[k],
    { P, T } = table(k),
    rs = R(k).filter(Boolean),
    n = rs.length,
    lead = Math.max(1, P[0].pts),
    rk = {},
    dnf = {},
    dsq = {},
    pl = {};
  T.forEach((t, j) => (rk[t.i] = j));
  rs.forEach((r) => {
    (r.x || []).forEach((i) => {
      const c = (r.s && r.s[i]) || "DNF";
      if (c == "DSQ") dsq[i] = (dsq[i] || 0) + 1;
      else if (c == "DNF") dnf[i] = (dnf[i] || 0) + 1;
    });
    if (r.q && r.q.length) pl[r.q[0]] = (pl[r.q[0]] || 0) + 1;
  });
  const cl = (x) => Math.max(0, Math.min(10, x));
  return P.map((p) => {
    const par = C.teams[p.t][3] != "Independiente",
      p1 = n ? cl((7 * p.pts) / lead + Math.min(3, p.w + 0.5 * (p.pd - p.w) + 0.5 * (pl[p.i] || 0))) : 0,
      p2 = n ? cl(10 * (1 - (dnf[p.i] || 0) / n) - 2 * (dsq[p.i] || 0)) : 0,
      p3 = cl(
        5 + (par ? 1.5 : 0) + 2.4 * (1 - rk[p.t] / Math.max(1, C.teams.length - 1)) + (ADJ(k)[p.i] || 0),
      ),
      e = n ? +(0.4 * p1 + 0.3 * p2 + 0.3 * p3).toFixed(1) : null;
    return { ...p, p1, p2, p3, e, lv: e == null ? 0 : e >= 8.5 ? 1 : e >= 5.5 ? 2 : 3, ok: p.pts >= C.lic };
  });
}

function ecmHtml() {
  const C = CT[cat_K],
    L = ecmAll(cat_K),
    nv = ["—", "🟢 Nivel 1", "🟡 Nivel 2", "🔴 Nivel 3"],
    dic =
      cat_K == "mega"
        ? [
            "",
            "Súper Licencia + promoción prioritaria",
            "Súper Licencia + bolsa de libres",
            "Permanece en Mega",
          ]
        : ["", "Promoción prioritaria a Mega", "Promoción a prueba", "Permanece en Super"],
    S1 = [...L].sort((a, b) => (b.e ?? -1) - (a.e ?? -1) || b.pts - a.pts),
    el = S1.filter((x) => x.ok),
    dest = (x) => {
      const m = C.teams[x.t][3].replace(/ \(.*\)/, "");
      return m == "Independiente"
        ? "Libre (cantera independiente)"
        : cat_K == "mega"
          ? "Prioridad: " + m
          : "Prioridad: " + (DEST[m] || m);
    },
    n1 = (v) => (v == null ? "—" : v.toFixed(1));
  return `<section><h2>ECM de pilotos · Marco Neutro (40/30/30)</h2><p class="m">Rendimiento (40%): puntos relativos al líder, victorias, podios y poles. Trayectoria (30%): abandonos y descalificaciones. Identidad institucional (30%): academia y posición del equipo, más un ajuste manual del director (−3 a +3). Sin dinero ni factor coche. Nivel 1 ≥ 8,5 · Nivel 2 ≥ 5,5 · Nivel 3 por debajo.</p>
 <div style="overflow-x:auto"><table class="ctb"><tr><th>#</th><th>Piloto</th><th>Equipo</th><th>Pts</th><th>Rend.</th><th>Trayec.</th><th>Identidad</th><th>Ajuste</th><th>ECM</th><th>Dictamen</th><th>${E(C.licN)}</th></tr>${S1.map((x, i) => `<tr><td>${i + 1}</td><td>${x.f} ${E(x.n)}</td><td>${lg(cat_K, x.t)}</td><td>${x.pts}</td><td>${n1(x.e == null ? null : x.p1)}</td><td>${n1(x.e == null ? null : x.p2)}</td><td>${n1(x.p3)}</td><td><input type="number" step=".5" min="-3" max="3" style="width:64px" value="${ADJ(cat_K)[x.i] || 0}" data-adj="${x.i}"></td><td><b>${n1(x.e)}</b></td><td>${nv[x.lv]}<div class="m">${E(dic[x.lv] || "Sin carreras")}</div></td><td>${x.ok ? '<span class="ok">✔ cumple</span>' : x.pts + "/" + C.lic}</td></tr>`).join("")}</table></div></section>
 <section style="margin-top:14px"><h2>${cat_K == "mega" ? "Elegibles para fichar por Fórmula Ultra" : "Elegibles para subir a Fórmula Mega"} (≥ ${C.lic} pts)</h2><p class="m">${cat_K == "mega" ? "Un equipo de Ultra solo puede fichar pilotos de Mega que alcancen los 40 puntos de Súper Licencia (más la tasa de 25.000 € por punto). " : "Subir a Mega exige la Licencia de Promoción (30 puntos). "}Las academias de su matriz tienen prioridad.</p>${el.length ? `<table class="ctb"><tr><th>Piloto</th><th>Equipo</th><th>Pts</th><th>ECM</th><th>Prioridad</th></tr>${el.map((x) => `<tr><td>${x.f} ${E(x.n)}</td><td>${lg(cat_K, x.t)} <span class="m">${E(C.teams[x.t][0])}</span></td><td>${x.pts}</td><td>${n1(x.e)} ${nv[x.lv]}</td><td>${E(dest(x))}</td></tr>`).join("")}</table>` : '<p class="m">Ningún piloto ha alcanzado todavía los puntos requeridos.</p>'}</section>`;
}

let rf = "",
  anu = -1;

const RK = [
  [/Ultimátum a/, "⚠️", "Ultimátum", -1],
  [/Fichaje anulado/, "↩️", "Fichaje anulado", -1],
  [/propuesta de representante/, "📨", "Propuesta", 2],
  [/mueve el nombre/, "🗣️", "Rumor", 0],
  [/se reunió con/, "🤝", "Reunión", 1],
  [/FIRMA\./, "✅", "Fichaje cerrado", 4],
  [/Rechaza\./, "❌", "Oferta rechazada", 3],
  [/rescinde/, "✂️", "Rescisión", -1],
  [/ofrece/, "💶", "Oferta", 2],
  [/representante nuevo/, "🧑‍💼", "Agente", -1],
];

const rkind = (l) => RK.find((k) => k[0].test(l)) || [0, "📰", "Novedad", -1];

function rumNew() {
  const L = S.log || [];
  if (!S.rumSeen) return 0;
  const i = L.indexOf(S.rumSeen);
  return i < 0 ? L.length : i;
}

window.rumBadge = () => {
  const e = document.querySelector("#rumn");
  if (!e || typeof S == "undefined" || !S.log) return;
  const n = rumNew();
  e.textContent = n ? " · " + n + " nuevo" + (n > 1 ? "s" : "") : "";
};

/* Contratos multianuales: solo se rescinde si vence, hay cláusula propia cumplida o el ultimátum ya venció */
window.resc = (i) => {
  const d = S.d[i];
  if ((S.grad || []).some((x) => x.out == i)) return false;
  if (d.f <= 8) return true;
  const r = P[i][8];
  if (r && r.e && r.e <= 5.5 && ecm(i) < r.e) return true;
  return !!(S.ult && S.ult[i] && S.ult[i] < (S.temp || 8));
};

window.ultCheck = () => {
  if (typeof S == "undefined" || !S.d || !S.d.length || !(S.ronda >= 4)) return;
  S.ult = S.ult || {};
  let ch = 0;
  S.d.forEach((d, i) => {
    if (d.f > 8 && !S.ult[i] && !(S.deals || []).some((x) => x.p == i) && ecm(i) < 5.5) {
      S.ult[i] = S.temp || 8;
      S.log.unshift(
        `Ultimátum a ${P[i][0]} (${TM[d.t][0]}): su ECM ${ecm(i).toFixed(1)} es Caso C, pero tiene contrato hasta la T${d.f}. Su equipo lo respeta; debe mejorar la próxima temporada o podrá rescindirlo pagando el 35%.`,
      );
      ch = 1;
    }
  });
  if (ch && typeof save == "function") save();
};

function dests() {
  const D = {},
    dl = S.deals || [],
    add = (i, t, k) => {
      const o = (D[i] = D[i] || { sig: [], meet: [], int: [], wat: [] });
      if (!o[k].includes(t)) o[k].push(t);
    };
  dl.forEach((d) => add(d.p, d.t, "sig"));
  (S.inv || []).forEach((x) => {
    if (!dl.some((d) => d.p == x.p)) add(x.p, x.t, "meet");
  });
  TM.forEach((_, t) => {
    try {
      targets(t).forEach((i) => {
        if (!dl.some((d) => d.p == i) && S.d[i].t != t) add(i, t, "int");
      });
      watch(t).forEach((i) => {
        if (!dl.some((d) => d.p == i) && S.d[i].t != t) add(i, t, "wat");
      });
    } catch (e) {}
  });
  return D;
}

const dh = (x) =>
  x
    ? [
        ...x.sig.map((t) => "✅ " + TM[t][0]),
        ...x.meet.map((t) => "🤝 " + TM[t][0]),
        ...x.int.filter((t) => !x.meet.includes(t)).map((t) => "👀 " + TM[t][0]),
        ...x.wat.filter((t) => !x.meet.includes(t)).map((t) => "🔭 " + TM[t][0]),
      ].join(" · ")
    : "—";

function anuDeal(k) {
  const d = S.deals[k];
  if (!d) return;
  const o = d.out;
  if (o != null && S.d[o].f < P[o][3]) S.d[o].f = P[o][3];
  S.log.unshift(
    `Fichaje anulado: ${P[d.p][0]} → ${TM[d.t][0]}${o != null ? `; ${P[o][0]} conserva su contrato` : ""}.`,
  );
  S.deals.splice(k, 1);
  anu = -1;
  if (typeof save == "function") save();
  rumDraw();
}

function rumHtml() {
  window.ultCheck();
  const L = S.log || [],
    nw = rumNew(),
    names = P.map((p) => p[0]),
    D = dests(),
    pl = names
      .map((n, i) => {
        const ev = L.filter((l) => l.includes(n) && !/Ultimátum/.test(l));
        let st = -1,
          rej = 0,
          sign = 0;
        ev.forEach((l) => {
          const k = rkind(l)[3];
          if (k >= 0) st = Math.max(st, k === 3 ? 2 : k);
          if (k === 3) rej = 1;
          if (k === 4) sign = 1;
        });
        const ia = L.findIndex((l) => l.startsWith("Fichaje anulado: " + n + " ")),
          isg = L.findIndex((l) => l.includes(n) && /FIRMA\./.test(l)),
          anul = ia >= 0 && (isg < 0 || ia < isg);
        if (anul) sign = 0;
        return { n, i, ev: ev.length, st, rej, sign, anul };
      })
      .filter((x) => x.st >= 0)
      .sort((a, b) => b.st - a.st || b.ev - a.ev),
    inP = new Set(pl.map((x) => x.i)),
    radarL = Object.keys(D)
      .map(Number)
      .filter((i) => !inP.has(i))
      .sort((a, b) => ecm(b) - ecm(a))
      .slice(0, 14),
    deals = (S.deals || [])
      .map(
        (d, k) =>
          `<tr><td><b>${E(names[d.p] || "?")}</b> <span class="m">(hoy ${E(TM[S.d[d.p].t][0])})</span></td><td>→ ${E(TM[d.t][0])}</td><td>${d.s} M€ · ${d.y} año(s)</td><td>${d.out != null && names[d.out] ? "Sustituye a " + E(names[d.out]) : ""}</td><td>${anu == k ? `<button class="red" data-anu="${k}">¿Seguro? Pulsa otra vez</button>` : `<button data-anu="${k}">Anular fichaje</button>`}</td></tr>`,
      )
      .join(""),
    ul = Object.keys(S.ult || {})
      .map((i) => {
        const e = ecm(+i),
          d = S.d[i];
        return `<tr><td><b>${E(names[i])}</b> <span class="m">${E(TM[d.t][0])}</span></td><td>T${d.f}</td><td>${e.toFixed(2)}</td><td>${e >= 5.5 ? "✔ Mejoró: el aviso queda sin efecto si se mantiene" : "⚠ Sigue en Caso C"}</td><td>Si en T${(S.ult[i] || 8) + 1} sigue en Caso C, podrá rescindirse al 35%</td></tr>`;
      })
      .join(""),
    f = rf ? L.filter((l) => l.includes(rf)) : L;
  return `<div class="row"><button data-page="con">← Contratos y pilotos</button><h2>Rumores y negociaciones</h2><span class="m">${L.length} movimientos${nw ? ` · <b>${nw} nuevo(s)</b> desde tu última visita` : ""}</span></div>
 <section><h2>Fichajes ya cerrados (para la próxima temporada)</h2>${deals ? `<table class="ctb"><tr><th>Piloto</th><th>Destino</th><th>Contrato</th><th></th><th></th></tr>${deals}</table>` : '<p class="m">Todavía no hay fichajes cerrados.</p>'}</section>
 <section style="margin-top:14px"><h2>Ultimátums por ECM bajo</h2><p class="m">Un piloto con contrato multianual y ECM en Caso C (menos de 5,5) no se rescinde: recibe un aviso para mejorar la temporada siguiente. Solo si no mejora, su equipo podrá rescindirlo pagando el 35% del salario restante. Las cláusulas propias del contrato (por ejemplo «Caso C: despido al 35%») siguen valiendo.</p>${ul ? `<table class="ctb"><tr><th>Piloto</th><th>Contrato</th><th>ECM hoy</th><th>Estado</th><th>Qué pasa después</th></tr>${ul}</table>` : '<p class="m">Nadie con contrato multianual tiene un ECM en Caso C por ahora.</p>'}</section>
 <section style="margin-top:14px"><h2>Cómo va cada negociación</h2><p class="m">Etapas: 🗣️ Rumor → 🤝 Reunión → 💶 Oferta → ✅ Firmada o ❌ Rechazada. Destinos: ✅ fichaje cerrado · 🤝 reunión con · 👀 equipo al que le falta piloto y lo tiene en su lista · 🔭 equipo que lo vigila aunque tenga contrato (ficharlo costaría su rescisión). Es el interés del equipo, no un deseo del piloto.</p>${pl.length ? `<table class="ctb"><tr><th>Piloto</th><th>Rumor</th><th>Reunión</th><th>Oferta</th><th>Resultado</th><th>Destino rumoreado</th></tr>${pl.map((x) => `<tr><td>${E(x.n)}</td>${[0, 1, 2].map((k) => `<td>${x.st >= k ? "●" : "○"}</td>`).join("")}<td>${x.anul ? "↩️ Anulada (conserva su contrato)" : x.sign ? "✅ Firmada" : x.rej ? "❌ Rechazada" : "⏳ En curso"}</td><td>${E(dh(D[x.i]))}</td></tr>`).join("")}</table>` : '<p class="m">No hay negociaciones registradas.</p>'}</section>
 ${radarL.length ? `<section style="margin-top:14px"><h2>En el radar (sin negociación abierta)</h2><table class="ctb"><tr><th>Piloto</th><th>Hoy</th><th>ECM</th><th>Equipos interesados</th></tr>${radarL.map((i) => `<tr><td>${E(names[i])}</td><td>${E(TM[S.d[i].t][0])}</td><td>${ecm(i).toFixed(1)}</td><td>${E(dh(D[i]))}</td></tr>`).join("")}</table></section>` : ""}
 <section style="margin-top:14px"><div class="row"><h2>Registro de movimientos</h2><select id="rum-f"><option value="">Todos los pilotos</option>${names.map((n) => `<option ${n == rf ? "selected" : ""}>${E(n)}</option>`).join("")}</select></div><p class="m">Lo más reciente arriba.</p>${
   f.length
     ? f
         .map((l) => {
           const k = rkind(l),
             isn = L.indexOf(l) < nw;
           return `<div class="line" style="padding:8px 0;border-bottom:1px solid var(--line)"><span>${k[1]} <b>${k[2]}</b>${isn ? ' <span class="rtag">NUEVO</span>' : ""}<div class="m">${E(l)}</div></span></div>`;
         })
         .join("")
     : '<p class="m">Sin movimientos para este piloto.</p>'
 }</section>`;
}

function rumHtml2() {
  window.ultCheck();
  const L = S.log || [],
    nw = rumNew(),
    names = P.map((p) => p[0]),
    D = dests(),
    dl = S.deals || [],
    tc = (t) => `<span class="rmt" style="--c:${TM[t][2]}">${E(TM[t][0])}</span>`,
    pn = (i) => `${cat_FL[i] || ""} <b>${E(names[i])}</b>`,
    chips = (x) => {
      if (!x) return '<span class="m">Ningún equipo señalado todavía</span>';
      const a = [
        ...x.sig.map((t) => `<span class="rmch">✅ Firma con ${tc(t)}</span>`),
        ...x.meet.map((t) => `<span class="rmch">🤝 Se reunió con ${tc(t)}</span>`),
        ...x.int
          .filter((t) => !x.meet.includes(t))
          .map((t) => `<span class="rmch">👀 ${tc(t)} quiere ficharlo</span>`),
        ...x.wat
          .filter((t) => !x.meet.includes(t))
          .map((t) => `<span class="rmch">🔭 ${tc(t)} lo vigila</span>`),
      ];
      return a.length ? a.join("") : '<span class="m">Ningún equipo señalado todavía</span>';
    },
    pl = names
      .map((n, i) => {
        const ev = L.filter((l) => l.includes(n) && !/Ultimátum/.test(l));
        let st = -1,
          rej = 0,
          sign = 0;
        ev.forEach((l) => {
          const k = rkind(l)[3];
          if (k >= 0) st = Math.max(st, k === 3 ? 2 : k);
          if (k === 3) rej = 1;
          if (k === 4) sign = 1;
        });
        const ia = L.findIndex((l) => l.startsWith("Fichaje anulado: " + n + " ")),
          isg = L.findIndex((l) => l.includes(n) && /FIRMA\./.test(l)),
          anul = ia >= 0 && (isg < 0 || ia < isg);
        if (anul) sign = 0;
        return { n, i, st, rej, sign, anul };
      })
      .filter((x) => x.st >= 0),
    ord = (x) => (x.anul || x.sign || x.rej ? 1 : 0),
    cur = pl.filter((x) => !ord(x)).length;
  pl.sort((a, b) => ord(a) - ord(b) || b.st - a.st);
  const inP = new Set(pl.map((x) => x.i)),
    radarL = Object.keys(D)
      .map(Number)
      .filter((i) => !inP.has(i) && !dl.some((d) => d.p == i))
      .sort((a, b) => ecm(b) - ecm(a))
      .slice(0, 12),
    ult = Object.keys(S.ult || {}),
    f = rf ? L.filter((l) => l.includes(rf)) : L;
  const step = (x) => {
    const dn = [x.st >= 0, x.st >= 1, x.st >= 2, x.sign || x.rej || x.anul];
    return `<div class="rms">${["Rumor", "Reunión", "Oferta", "Resultado"].map((s, k) => `<div class="rs"><i class="${dn[k] ? "on" : ""}"></i><span>${s}</span></div>`).join("")}</div>`;
  };
  const badge = (x) =>
    x.anul ? "↩️ Anulado" : x.sign ? "✅ Firmó" : x.rej ? "❌ Rechazó la oferta" : "⏳ En curso";
  const card = (x) =>
    `<div class="rmc" style="--c:${TM[S.d[x.i].t][2]}"><div class="row" style="justify-content:space-between;gap:6px"><div>${pn(x.i)}<div class="m">Hoy en ${tc(S.d[x.i].t)} · ECM ${ecm(x.i).toFixed(1)}</div></div><span class="rmb">${badge(x)}</span></div>${step(x)}<div style="margin-top:8px">${chips(D[x.i])}</div></div>`;
  return `<style>.rm .rmh{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0}.rm .rmk{background:#161b27;border:1px solid var(--line);border-radius:12px;padding:12px}.rm .rmk b{display:block;font-size:1.7rem}.rm .rmg{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:12px}.rm .rmc{background:#161b27;border:1px solid var(--line);border-left:4px solid var(--c,#555);border-radius:12px;padding:14px}.rm .rmt{display:inline-block;padding:1px 9px;border-radius:99px;border:1px solid var(--c);color:var(--c);font-size:.8rem}.rm .rms{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:12px 0 2px}.rm .rs i{display:block;height:6px;border-radius:3px;background:#2b3244}.rm .rs i.on{background:var(--warn)}.rm .rs span{display:block;text-align:center;font-size:.7rem;color:var(--mut);margin-top:3px}.rm .rmb{padding:3px 10px;border-radius:99px;font-size:.8rem;font-weight:700;background:#262d3f;white-space:nowrap}.rm .rmch{display:block;margin:5px 0;font-size:.9rem}.rm .rmf{padding:10px 0;border-bottom:1px solid var(--line)}.rm h2{margin:26px 0 4px;font-size:1.2rem}.rm .sub{color:var(--mut);font-size:.88rem;margin:0 0 12px}</style>
 <div class="rm"><div class="row"><button data-page="con">← Contratos y pilotos</button></div><h2 style="margin-top:12px">📰 Rumores y negociaciones</h2><p class="sub">Lo que se mueve en el mercado de pilotos, explicado paso a paso.</p>
 <div class="rmh"><div class="rmk"><b>${nw}</b>novedades desde tu última visita</div><div class="rmk"><b>${cur}</b>negociaciones en curso</div><div class="rmk"><b>${dl.length}</b>fichajes cerrados</div><div class="rmk"><b>${ult.length}</b>ultimátums activos</div></div>
 <details><summary class="m" style="cursor:pointer">¿Qué significan los iconos?</summary><p class="sub">🗣️ rumor: el agente mueve su nombre · 🤝 reunión con un equipo · 💶 oferta · ✅ firmó · ❌ rechazó · ↩️ anulado · 👀 el equipo tiene un asiento por cubrir y lo tiene en su lista · 🔭 el equipo lo vigila aunque tenga contrato (costaría su rescisión). Es el interés del equipo, no un deseo del piloto.</p></details>
 <h2>🔥 Negociaciones</h2><p class="sub">Cada tarjeta es un piloto. La barra amarilla muestra hasta dónde llegó la negociación.</p>${pl.length ? `<div class="rmg">${pl.map(card).join("")}</div>` : '<p class="m">No hay negociaciones registradas.</p>'}
 <h2>✅ Fichajes y renovaciones cerrados</h2><p class="sub">Se harán efectivos la próxima temporada.</p>${dl.length ? `<div class="rmg">${dl.map((d, k) => `<div class="rmc" style="--c:${TM[d.t][2]}"><div>${pn(d.p)}</div><div style="margin:6px 0">${S.d[d.p].t == d.t ? "🔁 Renueva con " + tc(d.t) : tc(S.d[d.p].t) + " → " + tc(d.t)}</div><div class="m">${d.s} M€ al año · ${d.y} año(s)${d.out != null && names[d.out] ? " · ocupa el lugar de " + E(names[d.out]) : ""}</div><div style="margin-top:10px">${anu == k ? `<button class="red" data-anu="${k}">¿Seguro? Pulsa otra vez</button>` : `<button data-anu="${k}">Anular fichaje</button>`}</div></div>`).join("")}</div>` : '<p class="m">Todavía no hay fichajes cerrados.</p>'}
 ${gradCards()}<h2>⚠️ Ultimátums</h2><p class="sub">Un piloto con contrato largo y mal rendimiento (ECM menor a 5,5) no se despide: se le avisa. Si la temporada siguiente no mejora, su equipo podrá rescindirlo pagando el 35%.</p>${
   ult.length
     ? `<div class="rmg">${ult
         .map((i) => {
           const e = ecm(+i),
             d = S.d[i];
           return `<div class="rmc" style="--c:${TM[d.t][2]}"><div class="row" style="justify-content:space-between"><div>${pn(+i)}<div class="m">${tc(d.t)} · contrato hasta T${d.f}</div></div><span class="rmb">${e >= 5.5 ? "✔ Mejoró" : "⚠ Sigue mal"}</span></div><div style="margin-top:8px" class="m">ECM actual <b>${e.toFixed(2)}</b> (el mínimo es 5,5). Aviso dado en T${S.ult[i]}.</div></div>`;
         })
         .join("")}</div>`
     : '<p class="m">Nadie con contrato largo tiene un ECM bajo por ahora.</p>'
 }
 ${radarL.length ? `<h2>👀 En el radar</h2><p class="sub">Pilotos que suenan para algún equipo, sin negociación abierta.</p><div class="rmg">${radarL.map((i) => `<div class="rmc" style="--c:${TM[S.d[i].t][2]}">${pn(i)}<div class="m">Hoy en ${tc(S.d[i].t)} · ECM ${ecm(i).toFixed(1)}</div><div style="margin-top:6px">${chips(D[i])}</div></div>`).join("")}</div>` : ""}
 <h2>🗞️ Últimos movimientos</h2><div class="row"><select id="rum-f"><option value="">Todos los pilotos</option>${names.map((n) => `<option ${n == rf ? "selected" : ""}>${E(n)}</option>`).join("")}</select><span class="m">Lo más reciente arriba</span></div>${
   f.length
     ? f
         .map((l) => {
           const k = rkind(l),
             isn = L.indexOf(l) < nw;
           return `<div class="rmf"><span style="font-size:1.2rem">${k[1]}</span> <b>${k[2]}</b>${isn ? ' <span class="rtag">NUEVO</span>' : ""}<div class="m">${E(l)}</div></div>`;
         })
         .join("")
     : '<p class="m">Sin movimientos para este piloto.</p>'
 }</div>`;
}

let rtab = "ul";

document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-rt]");
  if (b) {
    rtab = b.dataset.rt;
    rumDraw();
  }
});

function rumDraw() {
  const e = $c();
  e.innerHTML = rumHtml2();
  const sub = e.querySelector(".rm>p.sub");
  sub.insertAdjacentHTML(
    "afterend",
    `<div class="row">${[
      ["ul", "Ultra"],
      ["mega", "Mega"],
      ["super", "Super"],
    ]
      .map(([k, n]) => `<button data-rt="${k}" class="${rtab == k ? "on" : ""}">${n}</button>`)
      .join("")}</div>`,
  );
  if (rtab != "ul") {
    const tabs = sub.nextElementSibling;
    while (tabs.nextSibling) tabs.nextSibling.remove();
    tabs.insertAdjacentHTML("afterend", catMoves(rtab));
  }
  if (S.log && S.log[0] && S.rumSeen !== S.log[0]) {
    S.rumSeen = S.log[0];
    if (typeof save == "function") save();
  }
}

document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("[data-anu]");
  if (a) {
    const k = +a.dataset.anu;
    if (anu != k) {
      anu = k;
      rumDraw();
    } else anuDeal(k);
    return;
  }
  const b = e.target.closest && e.target.closest("[data-rum]");
  if (b) {
    rf = P[+b.dataset.rum][0];
    go("rum");
  }
});
