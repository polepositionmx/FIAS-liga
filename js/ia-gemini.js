/* ===== IA alternativa: Gemini (solo cuando la página corre fuera de Claude) ===== */
(() => {
  const E = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"),
    KS = "fu_gemini",
    cfg = () => {
      try {
        return JSON.parse(localStorage.getItem(KS) || "null");
      } catch (e) {
        return null;
      }
    },
    er = (c, m) => {
      const e = new Error(m || c);
      e.code = c;
      return e;
    };
  const b64 = (bl) =>
    new Promise((ok, ko) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result).split(",")[1]);
      r.onerror = ko;
      r.readAsDataURL(bl);
    });
  async function call(prompt, o, json) {
    const c = cfg();
    if (!c || !c.key) throw er("not_granted");
    const parts = [{ text: prompt }];
    for (const im of (o && o.images) || []) {
      if (!(im instanceof Blob)) throw er("image_rejected");
      parts.push({ inline_data: { mime_type: im.type || "image/png", data: await b64(im) } });
    }
    const body = { contents: [{ role: "user", parts }], generationConfig: { temperature: json ? 0.2 : 0.9 } };
    if (json) body.generationConfig.responseMimeType = "application/json";
    let r;
    try {
      r = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" +
          encodeURIComponent(c.model || "gemini-3.5-flash") +
          ":generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": c.key },
          body: JSON.stringify(body),
        },
      );
    } catch (e) {
      throw er("network", "No hay conexión con Google.");
    }
    if (r.status == 429) throw er("rate_limited");
    if (!r.ok) {
      let m = "";
      try {
        m = (await r.json()).error.message;
      } catch (e) {}
      throw er(
        r.status == 401 || r.status == 403 || /API key/i.test(m) ? "not_granted" : "image_rejected",
        m || "Error " + r.status,
      );
    }
    const d = await r.json();
    return (((d.candidates || [])[0] || {}).content || { parts: [] }).parts.map((p) => p.text || "").join("");
  }
  const fn = async (p, o) => ({ text: await call(p, o, false) });
  fn.json = async (p, o) => {
    const t = await call(p, o, true);
    try {
      return JSON.parse(t.replace(/^\s*```(?:json)?|```\s*$/g, "").trim());
    } catch (e) {
      throw er("invalid_json");
    }
  };
  fn.limits = async () => ({ images: { maxCount: 8 } });
  window.geminiSample = () => {
    const c = cfg();
    return c && c.key ? fn : null;
  };
  let iaMsg = "";
  window.iaDraw = () => {
    const c = cfg() || {},
      on = !!c.key;
    document.querySelector("#cat").innerHTML =
      `<div class="row"><button data-page="menu">← Menú</button></div><h2>🔑 IA alternativa (Gemini)</h2>
 <p class="m">Fuera de Claude, la lectura de capturas necesita una clave de la API de Gemini. Las reuniones, ofertas y contratos ya se resuelven por código y no la usan. La clave se guarda <b>solo en este navegador</b>; no se sube al repositorio ni se comparte.</p>
 <section><p><b>Estado:</b> ${on ? "✅ Clave guardada · modelo " + E(c.model || "gemini-3.5-flash") : "⚪ Sin clave: no se pueden leer capturas fuera de Claude."}</p>
 <ol class="m"><li>Crea una clave gratis en <b>aistudio.google.com/apikey</b>.</li><li>Pégala aquí y pulsa <b>Guardar y activar</b>.</li><li>Pulsa <b>Probar</b> para comprobar que responde.</li></ol>
 <div class="row"><input id="ia-k" type="password" placeholder="Clave de la API de Gemini" value="${E(c.key || "")}" style="min-width:300px"><input id="ia-m" value="${E(c.model || "gemini-3.5-flash")}" style="width:210px" title="Modelo"></div>
 <div class="row"><button class="red" data-ia="save">Guardar y activar</button><button data-ia="test">Probar</button><button data-ia="del">Borrar clave</button></div><p class="risk" id="ia-s">${E(iaMsg)}</p></section>
 <section style="margin-top:14px"><h2>Cuidados</h2><ul class="m"><li>Nunca escribas la clave dentro del archivo ni la subas a GitHub.</li><li>En Google AI Studio puedes limitar la clave a tu dominio (<b>tu-usuario.github.io</b>) y poner un tope de gasto.</li><li>En el plan gratuito, Google puede usar lo que envíes para mejorar sus productos.</li><li>Quien use la página desde otro navegador tendrá que poner su propia clave.</li></ul></section>`;
  };
  document.addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest("#cat [data-ia]");
    if (!b) return;
    const a = b.dataset.ia;
    if (a == "del") {
      localStorage.removeItem(KS);
      sample = null;
      iaMsg = "Clave borrada.";
      return window.iaDraw();
    }
    const k = document.querySelector("#ia-k").value.trim(),
      m = document.querySelector("#ia-m").value.trim() || "gemini-3.5-flash";
    if (!k) {
      iaMsg = "Pega primero la clave.";
      return window.iaDraw();
    }
    localStorage.setItem(KS, JSON.stringify({ key: k, model: m }));
    sample = window.geminiSample();
    try {
      imgLim = (await sample.limits()).images;
    } catch (x) {}
    if (a == "save") {
      iaMsg = "Guardada. La lectura de capturas ya usa Gemini.";
      return window.iaDraw();
    }
    iaMsg = "Probando…";
    window.iaDraw();
    try {
      const r = await sample("Responde solo con la palabra: listo");
      iaMsg = "✅ Conectado: Gemini respondió «" + r.text.trim().slice(0, 40) + "».";
    } catch (x) {
      iaMsg =
        "❌ " +
        ({
          not_granted: "La clave no es válida o no tiene permiso.",
          rate_limited: "Se alcanzó el límite de uso. Espera un poco.",
          network: "No hay conexión con Google.",
        }[x.code] || "No respondió: " + x.message);
    }
    window.iaDraw();
  });
})();
