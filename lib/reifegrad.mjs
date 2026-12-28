// Nur Darstellung. Fachwerte vor dem Aufruf im bestehenden Datenmodell validieren.
export const palette = Object.freeze(['#850F25','#E02B34','#FF8A12','#FFDA19','#9AD959','#14773D']);
const rgb = hex => hex.slice(1).match(/../g).map(c => parseInt(c,16));
export function reifegrad(value) {
  if (!Number.isFinite(value) || value < 0 || value > 5)
    return { fill:'#E5E5E5', ink:'#343638', percent:null, zero:false };
  const i = Math.floor(value), f = value-i;
  const a = rgb(palette[i]), b = rgb(palette[Math.ceil(value)]);
  const channels = a.map((x,k) => Math.round(x+(b[k]-x)*f));
  const fill = '#' + channels.map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
  const [r,g,blue] = channels.map(x=>x/255).map(x=>x<=0.04045 ? x/12.92 : ((x+0.055)/1.055)**2.4);
  const luminance = 0.2126*r + 0.7152*g + 0.0722*blue;
  const ink = f ? (luminance>0.17913?'#000000':'#FFFFFF') :
    ([0,1,5].includes(i)?'#FFFFFF':'#201A16');
  return { fill, ink, percent:value*20, zero:value===0 };
}

// ── Gemeinsame Ergänzungen für UI und PDF ─────────────────────────────

// Einzelbewertung: Zahl 0–5, "na" oder unbeantwortet. Liefert Farbe und Text.
export function gradeOf(raw) {
  if (raw === undefined || raw === null || raw === '') return { ...reifegrad(NaN), text:'offen' };
  if (raw === 'na') return { ...reifegrad(NaN), text:'N/A' };
  const n = Number(raw), g = reifegrad(n);
  return { ...g, text: g.percent === null ? 'ungültig' : String(raw) };
}
// Durchschnitt: Farbe aus dem exakten Wert, Anzeige wie bisher auf eine Stelle.
export function gradeOfAvg(avg) {
  return avg == null ? { ...reifegrad(NaN), text:'ohne Wert' } : { ...reifegrad(avg), text:avg.toFixed(1) };
}
export const gradeLevels = [0,1,2,3,4,5];
// CSS-Variablen --g0 … --g5 und --i0 … --i5 aus derselben Palette.
export const gradeCssVars = Object.fromEntries(gradeLevels.flatMap(v => {
  const g = reifegrad(v); return [[`--g${v}`,g.fill],[`--i${v}`,g.ink]];
}));

export const brand = Object.freeze({
  espresso:'#392C25', bronze:'#876240', paper:'#FAF8F5', active:'#EDE5DB', line:'#DED3C6',
  text:'#343638', ai:'#376774', bordeaux:'#7F2A3D', green:'#4F7046', track:'#F1ECE6',
});
