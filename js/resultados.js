/* ===== Resultados: lista de pilotos ordenable + lectura de imagen ===== */
let imgLim = null;

const nrm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const lev = (a, b) => {
  const m = a.length,
    n = b.length,
    d = Array.from({ length: m + 1 }, (_, i) => {
      const r = Array(n + 1).fill(0);
      r[0] = i;
      return r;
    });
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1));
  return d[m][n];
};

function find(s) {
  const q = nrm(s);
  if (!q) return -1;
  const N = P.map((p) => nrm(p[0])),
    k = N.indexOf(q);
  if (k >= 0) return k;
  const cand = N.map((n, i) => i).filter((i) => N[i].includes(q) || q.includes(N[i]));
  if (cand.length == 1) return cand[0];
  const sc = N.map((n, i) => [lev(n, q) / Math.max(n.length, q.length), i]).sort((a, b) => a[0] - b[0]);
  return sc[0][0] <= 0.25 && sc[1][0] - sc[0][0] >= 0.08 ? sc[0][1] : -1;
}

const crash = (i, k) => !S.d[i].r[k] && !["DNS", "DSQ"].includes(S.rs?.[k + 1]?.[i]);

const stdOrder = () => P.map((_, i) => i).sort((a, b) => S.d[b].pts - S.d[a].pts || a - b);

function scanEnsure() {
  if (!scan.order || scan.order.length != P.length) {
    scan.order = stdOrder();
    scan.st = scan.st || {};
  }
}

const grp = (i) => (scan.st[i] ? 1 : 0),
  resGp = (i) => scan.order.filter((x) => grp(x) == grp(i)).indexOf(i);

function resMove(i, to) {
  const o = scan.order,
    g = grp(i),
    idx = o.map((x, k) => k).filter((k) => grp(o[k]) == g),
    base = idx[0],
    pos = Math.max(0, Math.min(idx.length - 1, to));
  o.splice(o.indexOf(i), 1);
  o.splice(base + pos, 0, i);
  scan.touched = 1;
  scan.ack = 0;
  renderRes();
}

function resSt(i, c) {
  const o = scan.order,
    ix = o.indexOf(i),
    was = scan.st[i];
  o.splice(ix, 1);
  if (was == c) {
    delete scan.st[i];
    o.splice(o.filter((x) => !scan.st[x]).length, 0, i);
  } else {
    scan.st[i] = c;
    if (was) o.splice(ix, 0, i);
    else o.push(i);
  }
  scan.touched = 1;
  scan.ack = 0;
  renderRes();
}

const gIn = (i) =>
  `<label class="m" title="Posición de salida (parrilla)">Salida <input type="number" min="1" max="24" value="${(scan.grd || {})[i] || ""}" data-rgrd="${i}" placeholder="—" style="width:64px"></label>`;
const gTag = (i, k, o) => {
  const g = (scan.grd || {})[i];
  if (!g) return "";
  if (o) return ` <span class="m">· salió P${g}</span>`;
  const d = g - (k + 1);
  return ` <span class="m">· salió P${g} ${d > 0 ? `<b style="color:#3ddc84">▲${d}</b>` : d < 0 ? `<b style="color:#ff5a5a">▼${-d}</b>` : "="}</span>`;
};

const rtag = (i) =>
  (scan.pole == i ? '<span class="rtag">POLE</span>' : "") +
  (scan.fl == i ? '<span class="rtag">VR</span>' : "");

function resRows() {
  scanEnsure();
  const o = scan.order,
    cls = o.filter((i) => !scan.st[i]),
    out = o.filter((i) => scan.st[i]);
  const row = (i, k, isOut) =>
    `<div class="rrow${isOut ? " rout" : ""}" draggable="true" data-rid="${i}" style="--c:${TM[S.d[i].t][2]}"><span class="rpos">${isOut ? scan.st[i] : k + 1}</span><span class="rname">${FL[i]} <b>${esc(P[i][0])}</b> <span class="m">${TM[S.d[i].t][0]}</span>${rtag(i)}${gTag(i, k, isOut)}</span><span class="rctl">${gIn(i)}<button data-rup="${i}" title="Subir">▲</button><button data-rdn="${i}" title="Bajar">▼</button>${isOut ? "" : `<input type="number" min="1" max="${cls.length}" value="${k + 1}" data-rpos="${i}" title="Ir a la posición">`}${["DNF", "DNS", "DSQ"].map((c) => `<button class="rst${scan.st[i] == c ? " on" : ""}" data-rst="${i}" data-c="${c}">${c}</button>`).join("")}</span></div>`;
  return `<div class="m">Clasificados: <b>${cls.length}</b>${["DNF", "DNS", "DSQ"].map((c) => ` · ${c}: <b>${out.filter((i) => scan.st[i] == c).length}</b>`).join("")}. Arrastra a los pilotos, usa ▲▼ o escribe su posición. DNF, DNS y DSQ los mandan al final, sin puntos.</div><div class="m" style="color:${Object.keys(scan.grd || {}).length == P.length ? "var(--ok)" : "var(--warn)"}">Parrilla: ${Object.keys(scan.grd || {}).length}/${P.length} pilotos con posición de salida${Object.keys(scan.grd || {}).length < P.length ? " (sin la parrilla completa el ECM no mide los puestos ganados). Escríbela en «Salida»." : ""}</div><div class="rl">${cls.map((i, k) => row(i, k, 0)).join("")}${out.length ? `<div class="m" style="margin-top:8px">Sin clasificar</div>` : ""}${out.map((i, k) => row(i, k, 1)).join("")}</div>`;
}

function renderRes() {
  const e = $("#reslist");
  if (e) e.innerHTML = resRows();
  const m = $("#err");
  if (m) m.textContent = scan.msg || "";
}

const resSection = (n) =>
  `<section><h2>Próxima carrera: ${bnd(GP[n])}</h2><p class="m">Sube la captura del resultado y la IA la lee, o acomoda a los pilotos a mano. Revisa el orden antes de confirmar.</p><div class="row"><input type="file" id="shot" accept="${imgLim && imgLim.mediaTypes ? imgLim.mediaTypes.join(",") : "image/*"}" ${sample && !busy && imgLim !== false ? "" : "disabled"}><button id="rreset">Restablecer orden</button></div>${imgLim === false ? `<p class="risk">La lectura de imágenes no está activada en esta página (se publicó sin el permiso de imágenes). Acomoda el resultado a mano.</p>` : !sample ? `<p class="m">La lectura por IA solo funciona en la página publicada.</p>` : ""}<p>${scan.reading ? "Leyendo la imagen…" : ""}</p><div class="row"><label>Pole <select id="pole">${opt([[-1, "Sin dato"], ...P.map((p, i) => [i, p[0]])], scan.pole)}</select></label><label>Vuelta rápida <select id="fl">${opt([[-1, "Sin dato"], ...P.map((p, i) => [i, p[0]])], scan.fl)}</select></label></div><div id="reslist">${resRows()}</div><div class="row"><button class="red" id="add">Confirmar resultado</button></div><p class="risk" id="err">${esc(scan.msg || "")}</p></section>`;

function resClick(b) {
  const d = b.dataset;
  if (d.rup != null) {
    resMove(+d.rup, resGp(+d.rup) - 1);
    return 1;
  }
  if (d.rdn != null) {
    resMove(+d.rdn, resGp(+d.rdn) + 1);
    return 1;
  }
  if (d.rst != null) {
    resSt(+d.rst, d.c);
    return 1;
  }
  if (b.id == "rreset") {
    scan.order = stdOrder();
    scan.st = {};
    scan.touched = 0;
    scan.ack = 0;
    scan.msg = "";
    renderRes();
    return 1;
  }
  if (b.id == "add") {
    confirmRes();
    return 1;
  }
  return 0;
}

let dragId = null;
const rowOf = (e) => (e.target && e.target.closest ? e.target.closest(".rrow") : null);

document.addEventListener("dragstart", (e) => {
  const r = rowOf(e);
  if (!r) return;
  dragId = +r.dataset.rid;
  try {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(dragId));
  } catch (x) {}
});

document.addEventListener("dragover", (e) => {
  if (dragId != null && rowOf(e)) e.preventDefault();
});

document.addEventListener("drop", (e) => {
  const r = rowOf(e);
  if (!r || dragId == null) return;
  e.preventDefault();
  const to = +r.dataset.rid,
    a = dragId;
  dragId = null;
  if (a != to && grp(a) == grp(to)) resMove(a, resGp(to));
});

document.addEventListener("dragend", () => {
  dragId = null;
});

function confirmRes() {
  scanEnsure();
  const o = scan.order,
    err = (m) => {
      scan.msg = m;
      const e = $("#err");
      if (e) e.textContent = m;
    };
  if (o.length != P.length || new Set(o).size != P.length)
    return err("Deben aparecer los 24 pilotos, sin repetir.");
  const cls = o.filter((i) => !scan.st[i]),
    out = o.filter((i) => scan.st[i]),
    pole = scan.pole,
    fl = scan.fl;
  if (fl >= 0 && scan.st[fl] && scan.st[fl] != "DNF")
    return err(`${P[fl][0]} quedó ${scan.st[fl]}: no puede tener la vuelta rápida.`);
  if (!scan.touched && !scan.ack) {
    scan.ack = 1;
    return err(
      "No moviste a ningún piloto: este orden es solo la clasificación actual del campeonato. Revísalo y, si es correcto, pulsa otra vez «Confirmar resultado».",
    );
  }
  const st = { ...scan.st },
    grd = { ...(scan.grd || {}) };
  scan = blankScan();
  change(() => {
    S.ronda++;
    S.pend = true;
    S.news = null;
    if (pole >= 0) S.d[pole].pts++;
    if (fl >= 0) S.d[fl].pts++;
    cls.forEach((i, k) => {
      const d = S.d[i];
      d.r.push(k + 1);
      d.pts += PTS[k] || 0;
    });
    out.forEach((i) => S.d[i].r.push(0));
    P.forEach((_, i) => {
      const d = S.d[i];
      d.g = d.g || [];
      while (d.g.length < d.r.length - 1) d.g.push(0);
      d.g.push(grd[i] || 0);
    });
    (S.rs = S.rs || {})[S.ronda] = st;
    (S.pf = S.pf || {})[S.ronda] = [pole, fl];
    S.book = S.book || [];
    if (!S.book.some((b) => b.r === S.ronda && b.aud))
      S.book.push({ r: S.ronda, f: flows(S.ronda).map((x) => +x.toFixed(2)), ap: 0 });
    (S.eh = S.eh || {})[S.ronda] = P.map((_, i) => +ecm(i).toFixed(1));
    (S.ch = S.ch || {})[S.ronda] = CAR.slice();
    libSave(S.ronda);
  });
  syncBook();
}

/* Captura grande: se corta en partes (≈1 MP) para que el texto no se achique al enviarla */
async function tiles(file, max) {
  const bmp = await createImageBitmap(file),
    W = bmp.width,
    H = bmp.height,
    MP = 1.1e6;
  if (W * H <= MP * 1.2 || max < 2) {
    bmp.close && bmp.close();
    return [file];
  }
  const th = Math.max(300, Math.floor(MP / W)),
    ov = Math.min(90, Math.round(th * 0.08)),
    out = [];
  for (let y = 0; ; y += th - ov) {
    const h = Math.min(th, H - y),
      cv = document.createElement("canvas");
    cv.width = W;
    cv.height = h;
    cv.getContext("2d").drawImage(bmp, 0, y, W, h, 0, 0, W, h);
    out.push(await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.92)));
    if (y + h >= H) break;
  }
  bmp.close && bmp.close();
  return out.length <= max && out.every(Boolean) ? out : [file];
}

function applyScan(r) {
  const grd = {},
    rows = Array.isArray(r && r.orden) ? r.orden : [],
    seen = new Set(),
    cls = [],
    out = [],
    st = {},
    bad = [];
  rows.forEach((x, k) => {
    const i = find(x && x.nombre),
      gv = Math.round(+(x && x.grid)),
      ps = String(x && x.pos != null ? x.pos : "")
        .trim()
        .toUpperCase();
    if (i < 0) {
      bad.push(x && x.nombre);
      return;
    }
    if (seen.has(i)) return;
    seen.add(i);
    if (gv > 0 && gv <= 24) grd[i] = gv;
    const code = /^(DSQ|DQ)/.test(ps)
      ? "DSQ"
      : /^DNS/.test(ps)
        ? "DNS"
        : /^(DNF|OUT|RET|ABD)/.test(ps)
          ? "DNF"
          : "";
    if (code) {
      out.push(i);
      st[i] = code;
    } else {
      const n = parseInt(ps);
      cls.push([n > 0 ? n : 1000 + k, i]);
    }
  });
  const miss = P.map((_, i) => i).filter((i) => !seen.has(i)),
    order = [...cls.sort((a, b) => a[0] - b[0]).map((x) => x[1]), ...miss, ...out];
  const q = nrm(r && r.gp).slice(0, 5),
    n =
      q.length >= 4
        ? GP.findIndex((g, k) => k < S.ronda && nrm(g.slice(g.indexOf(" ") + 1)).slice(0, 5) == q)
        : -1,
    msg = [];
  msg.push(
    n >= 0
      ? `Ojo: la imagen parece ser de ${GP[n]}, que ya está guardada como R${n + 1}. No la confirmes otra vez.`
      : `Leído${r && r.gp ? ": " + r.gp : ""}. Revisa el orden y confirma.`,
  );
  if (bad.length) msg.push("No reconocí: " + bad.join(", ") + ".");
  if (miss.length)
    msg.push("No aparecen en la imagen (revísalos): " + miss.map((i) => P[i][0]).join(", ") + ".");
  scan = {
    order,
    st,
    grd,
    pole: find(r && r.pole),
    fl: find(r && r.vuelta_rapida),
    msg: msg.join(" "),
    touched: 1,
    ack: 0,
    reading: 0,
  };
}

async function read(file) {
  if (!sample) {
    scan.msg = "La lectura por IA solo funciona en la página publicada.";
    renderRes();
    return;
  }
  busy = true;
  scan.reading = 1;
  scan.msg = "";
  draw();
  try {
    let lim = null;
    try {
      lim = await sample.limits();
    } catch (e) {}
    if (lim && !lim.images) {
      imgLim = false;
      throw { code: "images_unavailable" };
    }
    if (lim && lim.images) imgLim = lim.images;
    let imgs = [file];
    try {
      imgs = await tiles(file, lim && lim.images ? lim.images.maxCount : 1);
    } catch (e) {}
    const many = imgs.length > 1,
      prompt = `Lee ${many ? "estas imágenes: son partes consecutivas, de arriba abajo y con un pequeño solapamiento, de una misma captura" : "esta imagen"} con el resultado de una carrera. Es una tabla con las columnas Pos, Name, Team y Grid; arriba puede indicar el Gran Premio, la vuelta rápida (Fastest Lap) y la pole (Pole). En la columna Pos hay un número (1, 2, 3…) o DNF, DNS o DSQ. Lee TODAS las filas, de arriba abajo, una por piloto${many ? ", sin repetir a los que aparezcan en dos partes" : ""}. Pilotos válidos (escribe cada nombre tal como está en esta lista, aunque la imagen no lleve acentos): ${P.map((p) => p[0]).join(", ")}. Responde solo JSON: {"gp":string,"pole":string|null,"vuelta_rapida":string|null,"orden":[{"pos":string,"nombre":string,"grid":string|null}]} donde pos es exactamente lo que dice la columna Pos ("1", "2", …, "DNF", "DNS" o "DSQ"). grid es el número de la columna Grid (posición de salida) de esa fila, o null si no se ve. No inventes pilotos que no se vean.`;
    applyScan(await sample.json(prompt, { images: imgs, cache: false }));
  } catch (e) {
    const c = e && e.code,
      M = {
        images_unavailable:
          "Esta página no tiene activada la lectura de imágenes (hay que publicarla con el permiso de imágenes). Acomoda el resultado a mano.",
        not_granted: "No diste permiso a Claude para usar esta página, así que no puedo leer la imagen.",
        rate_limited: "Se alcanzó el límite de uso de Claude. Inténtalo más tarde.",
        image_rejected: "La imagen no es válida (usa JPG, PNG o WebP de menos de 20 MB).",
        invalid_json: "Claude no devolvió un resultado legible. Prueba otra vez o acomoda el orden a mano.",
        refused: "Claude no pudo procesar esa imagen.",
      };
    scan.reading = 0;
    scan.msg =
      M[c] || `No pude leer la imagen${c ? " (" + c + ")" : ""}. Prueba otra vez o acomoda el orden a mano.`;
  }
  busy = false;
  scan.reading = 0;
  draw();
}
