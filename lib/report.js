// HTML-Bausteine für den PDF-Bericht. Farben ausschliesslich aus lib/reifegrad.mjs.
import { brand, gradeLevels, gradeOf, gradeOfAvg } from "./reifegrad.mjs";

export const esc = v => String(v ?? "").trim().replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

// Manrope aus dem eigenen Projekt; absolute Adresse, weil der Bericht in einem neuen Fenster entsteht.
const fontCss = base => `
@font-face{font-family:Manrope;font-style:normal;font-weight:200 800;font-display:swap;src:url(${base}/fonts/manrope-latin-ext-wght-normal.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:Manrope;font-style:normal;font-weight:200 800;font-display:swap;src:url(${base}/fonts/manrope-latin-wght-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`;
export const reportCss = `
*{box-sizing:border-box}
html{print-color-adjust:exact;-webkit-print-color-adjust:exact}
body{font:11px/1.5 Manrope,Arial,sans-serif;margin:0;color:${brand.text};font-variant-numeric:tabular-nums}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
/* Seitenrand 0: Kopf reicht bis zum Papierrand, die Browser-eigene Kopf- und Fusszeile entfällt. */
@page{size:A4;margin:0}
/* Seiten bildet paginate(). Knapp unter 297 mm, damit durch Rundung keine Leerseite entsteht. */
.page{position:relative;width:210mm;height:296.8mm;overflow:hidden;background:#fff}
.page+.page{break-before:page}
.page .content{padding:8mm 15mm 0}
.content>:first-child{margin-top:0}
.foot{position:absolute;left:15mm;right:15mm;bottom:8mm;display:grid;grid-template-columns:1fr auto 1fr;gap:10px;border-top:1px solid ${brand.line};padding-top:2mm;font-size:10px}
.foot span:last-child{text-align:right}
@media screen{body{background:#ddd}.page{margin:16px auto}}
h1{font:normal 32px/1.15 Georgia,"Times New Roman",serif;color:${brand.espresso};margin:0 0 6px}
h2{font:normal 20px/1.25 Georgia,"Times New Roman",serif;color:${brand.espresso};border-bottom:1px solid ${brand.bronze};padding-bottom:6px;margin:0 0 12px}
h3{font-size:13px;color:${brand.espresso};margin:18px 0 8px}
.band{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;background:${brand.espresso};color:#fff;padding:12px 15mm;font:15px/1.25 Georgia,"Times New Roman",serif;white-space:nowrap}
.band em{display:block;color:#E2BC8E}
.band .title{font-size:18px}
.notice{border:1px solid ${brand.line};border-left:4px solid ${brand.bronze};border-radius:6px;background:${brand.paper};padding:12px 16px;margin:0 0 12px}
.contact{display:flex;flex-wrap:wrap;gap:4px 20px;border:1px solid ${brand.line};border-radius:6px;padding:10px 16px;margin:0 0 22px}
.contact b{color:${brand.espresso}}
.notice p{margin:8px 0 0}
.notice .h{font:16px/1.3 Georgia,"Times New Roman",serif;color:${brand.espresso};margin:0}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0}
.kpi{border:1px solid ${brand.line};border-radius:6px;padding:12px;background:${brand.paper}}
.kpi .v{font:normal 26px/1.2 Georgia,"Times New Roman",serif;color:${brand.bronze}}
.kpi .l{font-size:10px;margin-top:6px}
.chip{display:inline-block;min-width:30px;text-align:center;border-radius:4px;padding:2px 9px;font-weight:700;font-size:13px;white-space:nowrap}
.kpi .chip{font:700 20px/1.3 Manrope,Arial,sans-serif;padding:2px 14px}
.legend{display:flex;flex-wrap:wrap;gap:3px;margin:10px 0 14px}
.legend span{border-radius:3px;padding:3px 8px;font-size:10px;font-weight:700}
.bar{display:grid;grid-template-columns:200px 1fr 60px;gap:14px;align-items:center;margin-bottom:5px;line-height:1.3}
.bar>span{min-width:0;hyphens:auto;overflow-wrap:anywhere}
.bar b{text-align:right}
.track{position:relative;height:13px;border-radius:3px;background:linear-gradient(to right,transparent calc(100% - 1px),${brand.line} 0) 0 0/20% 100%,${brand.track}}
.track.off{background:#E5E5E5}
.track i{position:absolute;left:0;top:0;bottom:0;border-radius:3px}
.track i.zero{width:11px;height:11px;top:1px;bottom:auto;left:-5px;border-radius:50%}
.axis{position:relative;height:14px;font-size:9px}.axis span{position:absolute;transform:translateX(-50%)}
.card{border:1px solid ${brand.line};border-radius:6px;padding:12px 14px;margin-bottom:10px}
.head{display:flex;gap:12px;align-items:flex-start;font-weight:700;margin-bottom:8px}
.head .id{color:${brand.bronze};white-space:nowrap}.head .t{flex:1}
.f{border-left:3px solid ${brand.bronze};padding:2px 0 2px 10px;margin-top:8px;overflow-wrap:anywhere;white-space:pre-line}
.f b{display:block;font-size:10px;color:${brand.bronze}}
.f.risk{border-color:${brand.bordeaux}}.f.risk b{color:${brand.bordeaux}}
.f.ai{border-color:${brand.ai}}.f.ai b{color:${brand.ai}}
.muted{color:#6B5F56}`;

const css = g => `background:${g.fill};color:${g.ink}`;
const track = g => `<div class="track${g.percent===null?" off":""}">${g.zero?`<i class="zero" style="background:${g.fill}"></i>`:g.percent!==null?`<i style="width:${g.percent}%;background:${g.fill}"></i>`:""}</div>`;

export const chip    = v => { const g=gradeOf(v); return `<span class="chip" style="${css(g)}">${g.text}</span>`; };
export const chipAvg = v => { const g=gradeOfAvg(v); return `<span class="chip" style="${css(g)}">${g.text}</span>`; };
export const bar     = (label,v) => { const g=gradeOf(v); return `<div class="bar"><span>${label}</span>${track(g)}<b>${g.text}</b></div>`; };
export const barAvg  = (label,v) => { const g=gradeOfAvg(v); return `<div class="bar"><span>${label}</span>${track(g)}<b>${g.text}</b></div>`; };
export const axis    = `<div class="bar"><span></span><div class="axis">${gradeLevels.map(v=>`<span style="left:${v*20}%">${v}</span>`).join("")}</div><b></b></div>`;
export const legend  = scale => `<div class="legend">${scale.map(c=>`<span style="${css(gradeOf(c.val))}">${c.label}</span>`).join("")}</div>`;
export const field   = (cls,label,text) => text ? `<div class="f ${cls}"><b>${label}</b>${esc(text)}</div>` : "";
const band = title => `<div class="band"><div>IT-Security &amp; IT-Risk<em>Audit &amp; Advisory</em></div><div class="title">${title}</div></div>`;
const foot = (date,no,total) => `<div class="foot"><span>Datum: ${date}</span><span>Copyright by Stefan Schelling</span><span>${no} / ${total}</span></div>`;

// Verteilt die Bausteine auf A4-Seiten mit Kopf, Fuss und Seitenzahl. Das geschieht hier und nicht per CSS,
// weil Browser «Seite / Total» und wiederholte Kopfzeilen unterschiedlich unterstützen.
function paginate(doc, title, date) {
  const src = doc.getElementById("src"), pages = [];
  let content, limit;
  const newPage = () => {
    const p = doc.createElement("div"); p.className = "page";
    p.innerHTML = band(title) + `<div class="content"></div>` + foot(date,"","");
    doc.body.append(p); pages.push(p);
    content = p.querySelector(".content");
    limit = p.querySelector(".foot").getBoundingClientRect().top - p.getBoundingClientRect().top - 12;
  };
  const fits = el => el.getBoundingClientRect().bottom - content.parentNode.getBoundingClientRect().top <= limit;
  const isTitle = el => /^H[23]$/.test(el?.tagName);
  // Karte, die auf keine ganze Seite passt: Felder und nötigenfalls deren Text aufteilen.
  const split = card => {
    const shell = () => { const s = card.cloneNode(false); content.append(s); return s; };
    const queue = [...card.children]; let box = shell();
    while (queue.length) {
      const f = queue.shift(); box.append(f);
      if (fits(box)) continue;
      const node = f.lastChild, full = node?.nodeType === 3 ? node.data : "";
      let lo = 0, hi = full.length;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; node.data = full.slice(0, mid); if (fits(box)) lo = mid; else hi = mid - 1; }
      if (lo > 80) {
        const space = full.slice(0, lo + 1).search(/\s\S*$/), at = space > 0 ? space : lo;
        node.data = full.slice(0, at);
        const rest = f.cloneNode(true); rest.lastChild.data = full.slice(at).trimStart();
        queue.unshift(rest);
      } else {
        if (full) node.data = full;
        if (box.children.length === 1) continue; // allein auf der Seite: nicht weiter teilbar
        f.remove(); queue.unshift(f);
      }
      newPage(); box = shell();
    }
  };
  for (const el of [...src.children]) {
    if (!content || (el.tagName === "H2" && !el.hasAttribute("data-same-page"))) newPage(); // jeder Bereich beginnt auf einer neuen Seite, die Zusammenfassung folgt auf den Hinweis
    content.append(el);
    if (fits(el)) continue;
    // Überschriften wandern mit, damit sie nicht allein am Seitenende stehen.
    const move = [el]; while (isTitle(move[0].previousElementSibling)) move.unshift(move[0].previousElementSibling);
    if (move[0].previousElementSibling) { newPage(); content.append(...move); if (fits(el)) continue; }
    if (el.classList.contains("card")) { el.remove(); split(el); }
  }
  src.remove();
  pages.forEach((p,i) => { p.querySelector(".foot").outerHTML = foot(date, i + 1, pages.length); });
}

// Schreibt den Bericht ins neue Fenster. Seiten erst bilden, wenn die Schrift geladen ist, sonst stimmt der Umbruch nicht.
export function printReport(w, title, date, body) {
  const doc = w.document;
  doc.write(`<!DOCTYPE html><html lang="de-CH"><head><meta charset="utf-8"><title>${title}</title><style>${fontCss(window.location.origin)}${reportCss}</style></head><body><div id="src">${body}</div></body></html>`);
  doc.close();
  const fonts = doc.fonts ? Promise.all(["400 11px Manrope","700 11px Manrope"].map(f => doc.fonts.load(f))).then(() => doc.fonts.ready).catch(() => {}) : Promise.resolve();
  setTimeout(() => fonts.then(() => { paginate(doc, title, date); w.print(); }), 600);
}
