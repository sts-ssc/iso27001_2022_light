// HTML-Bausteine für den PDF-Bericht. Farben ausschliesslich aus lib/reifegrad.mjs.
import { brand, gradeLevels, gradeOf, gradeOfAvg } from "./reifegrad.mjs";

export const esc = v => String(v ?? "").trim().replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

// Manrope aus dem eigenen Projekt; absolute Adresse, weil der Bericht in einem neuen Fenster entsteht.
const fontCss = base => `
@font-face{font-family:Manrope;font-style:normal;font-weight:200 800;font-display:swap;src:url(${base}/fonts/manrope-latin-ext-wght-normal.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:Manrope;font-style:normal;font-weight:200 800;font-display:swap;src:url(${base}/fonts/manrope-latin-wght-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`;
// Druckdialog erst öffnen, wenn die Schrift geladen ist.
export const printWhenReady = (w, ms) => setTimeout(() => (w.document.fonts?.ready ?? Promise.resolve()).then(() => w.print()), ms);

export const reportCss = `
*{box-sizing:border-box}
html{print-color-adjust:exact;-webkit-print-color-adjust:exact}
body{font:11px/1.5 Manrope,Arial,sans-serif;margin:0;color:${brand.text};font-variant-numeric:tabular-nums}
@page{size:A4;margin:18mm 15mm}
@media screen{body{max-width:900px;margin:0 auto;padding:32px}}
.pb{break-before:page}
h1{font:normal 32px/1.15 Georgia,"Times New Roman",serif;color:${brand.espresso};margin:0 0 6px}
h2{font:normal 20px/1.25 Georgia,"Times New Roman",serif;color:${brand.espresso};border-bottom:1px solid ${brand.bronze};padding-bottom:6px;margin:24px 0 12px;break-after:avoid}
h3{font-size:13px;color:${brand.espresso};margin:18px 0 8px;break-after:avoid}
.band{display:flex;align-items:center;gap:14px;background:${brand.espresso};color:#fff;padding:14px 18px;font:18px/1.2 Georgia,"Times New Roman",serif}
.band svg{width:42px;height:42px;flex:none}
.band span{border-left:1px solid #EBD7B6;padding-left:14px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0}
.kpi{border:1px solid ${brand.line};border-radius:6px;padding:12px;background:${brand.paper}}
.kpi .v{font:normal 26px/1.2 Georgia,"Times New Roman",serif;color:${brand.bronze}}
.kpi .l{font-size:10px;margin-top:6px}
.chip{display:inline-block;min-width:30px;text-align:center;border-radius:4px;padding:2px 9px;font-weight:700;font-size:13px;white-space:nowrap}
.kpi .chip{font:700 20px/1.3 Manrope,Arial,sans-serif;padding:2px 14px}
.legend{display:flex;flex-wrap:wrap;gap:3px;margin:10px 0 14px;break-inside:avoid}
.legend span{border-radius:3px;padding:3px 8px;font-size:10px;font-weight:700}
.bar{display:grid;grid-template-columns:200px 1fr 60px;gap:14px;align-items:center;margin-bottom:5px;break-inside:avoid;line-height:1.3}
.bar b{text-align:right}
.track{position:relative;height:13px;border-radius:3px;background:linear-gradient(to right,transparent calc(100% - 1px),${brand.line} 0) 0 0/20% 100%,${brand.track}}
.track.off{background:#E5E5E5}
.track i{position:absolute;left:0;top:0;bottom:0;border-radius:3px}
.track i.zero{width:11px;height:11px;top:1px;bottom:auto;left:-5px;border-radius:50%}
.axis{position:relative;height:14px;font-size:9px}.axis span{position:absolute;transform:translateX(-50%)}
.card{border:1px solid ${brand.line};border-radius:6px;padding:12px 14px;margin-bottom:10px;break-inside:avoid}
.head{display:flex;gap:12px;align-items:flex-start;font-weight:700;margin-bottom:8px}
.head .id{color:${brand.bronze};white-space:nowrap}.head .t{flex:1}
.f{border-left:3px solid ${brand.bronze};padding:2px 0 2px 10px;margin-top:8px;overflow-wrap:anywhere;white-space:pre-line}
.f b{display:block;font-size:10px;color:${brand.bronze}}
.f.risk{border-color:${brand.bordeaux}}.f.risk b{color:${brand.bordeaux}}
.f.ai{border-color:${brand.ai}}.f.ai b{color:${brand.ai}}
table{width:100%;border-collapse:collapse}
thead{display:table-header-group}tr{break-inside:avoid}
th{background:${brand.espresso};color:#fff;text-align:left}
th,td{padding:7px 10px;border-bottom:1px solid ${brand.line}}
.num{text-align:right}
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
export const band    = `<div class="band"><svg viewBox="0 0 64 64" fill="#ebd7b6"><path d="M59 25A28 28 0 1 1 54 15" fill="none" stroke="#ebd7b6" stroke-width="3.2"/><path d="M48 16 56 9 57 19ZM16 40h7v8h-7zm12-7h7v15h-7zm12-8h7v23h-7z"/><path d="M15 36Q31 30 45 16" stroke="#ebd7b6" stroke-width="1.8" fill="none"/><path d="m39 16 9-3-3 9z"/></svg><span>Security, Compliance &amp;<br>Business Excellence</span></div>`;
export const page    = (title,body) => `<!DOCTYPE html><html lang="de-CH"><head><meta charset="utf-8"><title>${title}</title><style>${fontCss(window.location.origin)}${reportCss}</style></head><body>${body}</body></html>`;
