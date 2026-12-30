import React, { useEffect, useState } from "react";
import { brand, gradeCssVars, gradeLevels, gradeOf, gradeOfAvg } from "../lib/reifegrad.mjs";
import { contact } from "../lib/contact.mjs";

const ICONS = {
  home:<><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/></>,
  clipboard:<><path d="M8 5H5v16h14V5h-3"/><path d="M9 3h6v4H9zM9 14l2 2 4-4"/></>,
  chart:<path d="M3 21h18M6 17v-4M11 17V9M16 17V5"/>,
  folder:<path d="M3 6h6l2 2h10v11H3z"/>,
  save:<path d="M12 3v11m0 0 4-4m-4 4-4-4M4 17v4h16v-4"/>,
  sparkle:<path d="M10 4c1 4 2 5 6 6-4 1-5 2-6 6-1-4-2-5-6-6 4-1 5-2 6-6zM18 15c.5 2 1 2.5 3 3-2 .5-2.5 1-3 3-.5-2-1-2.5-3-3 2-.5 2.5-1 3-3z"/>,
  refresh:<path d="M20 11a8 8 0 1 0-1 5M20 5v6h-6"/>,
  chevron:<path d="m6 9 6 6 6-6"/>,
  arrow:<path d="M4 12h16m-6-6 6 6-6 6"/>,
  alert:<path d="M12 4 2.5 20h19zM12 10v5M12 17.5v.1"/>,
  check:<path d="m5 12 5 5 9-10"/>,
  close:<path d="m6 6 12 12M18 6 6 18"/>,
  menu:<path d="M4 7h16M4 12h16M4 17h16"/>,
  shield:<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM8.5 12l2.5 2.5 4.5-5"/>,
};
export const Icon = ({ name }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>;

const colors = g => ({ background:g.fill, color:g.ink });

export const GradeChip = ({ value, avg=false, big=false, suffix="" }) => {
  const g = avg ? gradeOfAvg(value) : gradeOf(value);
  return <span className={"chip"+(big?" big":"")} style={colors(g)}>{g.text}{g.percent!==null?suffix:""}</span>;
};

// Balkenfläche: Länge = Wert / 5, Farbe = Wert. 0 als Nullpunkt, ohne Wert schraffiert grau.
export const Track = ({ grade }) => (
  <span className={"track"+(grade.percent===null?" off":"")} style={{display:"block"}}>
    {grade.zero ? <i className="zero" style={{background:grade.fill}}/>
      : grade.percent!==null && <i style={{width:`${grade.percent}%`,background:grade.fill}}/>}
  </span>
);

export const GradeBars = ({ rows, avg=false, long=false }) => (
  <div className={"bars"+(long?" long":"")}>
    {rows.map(r => {
      const g = avg ? gradeOfAvg(r.value) : gradeOf(r.value);
      return (
        <div className="bar-row" key={r.key} title={`${r.label}: ${g.text}`}>
          <span className="lab">{r.label}</span><Track grade={g}/>
          <span className="val">{g.text}{r.extra&&<span className="extra">{r.extra}</span>}</span>
        </div>
      );
    })}
    <div className="bar-row" aria-hidden="true"><span className="lab"/><span className="axis">{gradeLevels.map(v=><span key={v} style={{left:`${v*20}%`}}>{v}</span>)}</span><span/></div>
  </div>
);

export const Legend = ({ scale, compact=false }) => (
  <ul className={"legend"+(compact?" compact":"")} aria-label="Legende Reifegrad">
    {scale.filter(c=>!compact||c.val!=="na").map(c => (
      <li key={c.val} style={colors(gradeOf(c.val))}>{compact?c.val:c.label}</li>
    ))}
  </ul>
);

export const Progress = ({ value, label }) => (
  <div className="progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}><i style={{width:`${value}%`}}/></div>
);

export function Donut({ title, dist, answered, total }) {
  const sum = dist.reduce((s,x)=>s+x.count,0)||1;
  let angle = -Math.PI/2;
  const at = (r,a) => [100+r*Math.cos(a),100+r*Math.sin(a)];
  const slices = dist.filter(d=>d.count>0).map(d => {
    const start=angle, sweep=d.count/sum*2*Math.PI; angle+=sweep;
    const [x1,y1]=at(90,start),[x2,y2]=at(90,start+sweep),[tx,ty]=at(66,start+sweep/2);
    return { ...d, g:gradeOf(d.v), sweep, tx, ty, pct:Math.round(d.count/sum*100),
      path:`M100,100 L${x1},${y1} A90,90,0,${sweep>Math.PI?1:0},1,${x2},${y2} Z` };
  });
  return (
    <figure>
      <figcaption>{title}</figcaption>
      <svg viewBox="0 0 200 200" role="img" aria-label={`${title}: ${slices.map(s=>`${s.g.text}: ${s.count}`).join(", ")||"keine Bewertungen"}`}>
        {!slices.length&&<circle cx="100" cy="100" r="90" fill="#E5E5E5"/>}
        {slices.map(s => (
          <g key={String(s.v)}>
            <title>{`Reifegrad ${s.g.text}: ${s.count} (${s.pct}%)`}</title>
            {s.sweep>6.283?<circle cx="100" cy="100" r="90" fill={s.g.fill}/>:<path d={s.path} fill={s.g.fill} stroke="white" strokeWidth="1.5"/>}
            {s.sweep>0.4&&<text x={s.tx} y={s.ty} textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="700" fill={s.g.ink}>{s.pct}%</text>}
          </g>
        ))}
        <circle cx="100" cy="100" r="42" fill="white"/>
        <text x="100" y="97" textAnchor="middle" fontSize="26" fontWeight="700" fill={brand.espresso}>{answered}</text>
        <text x="100" y="114" textAnchor="middle" fontSize="12" fill={brand.text}>von {total}</text>
      </svg>
      <ul className="counts">{slices.map(s=><li key={String(s.v)}><GradeChip value={s.v}/>{s.count}×</li>)}</ul>
    </figure>
  );
}

export const GradeFilter = ({ scale, value, onChange, extra=[] }) => (
  <div className="filters" role="group" aria-label="Filter nach Reifegrad">
    {[{v:"all",l:"Alle"},...extra].map(f => <button type="button" key={f.v} className="btn" aria-pressed={value===f.v} onClick={()=>onChange(f.v)}>{f.l}</button>)}
    {scale.map(c => <button type="button" key={c.val} data-grade={c.val} aria-pressed={value===c.val} title={c.label} onClick={()=>onChange(c.val)}>{c.val==="na"?"N/A":c.val}</button>)}
  </div>
);

export const GradePicker = ({ id, scale, value, onChange }) => (
  <fieldset className="grade-box">
    <legend>Reifegrad (Selbstbeurteilung)</legend>
    <div className="grades">
      {scale.map(c => (
        <label key={c.val} data-grade={c.val} title={c.label+" - "+c.desc}>
          <input className="sr-only" type="radio" name={"rating-"+id} value={c.val} checked={value===c.val} onChange={()=>onChange(c.val)}/>
          {c.val==="na" ? <>N/A<small>{c.desc}</small></> : <>{c.val}<small>{c.label.replace(/^\d - /,"")}</small></>}
        </label>
      ))}
    </div>
  </fieldset>
);

export const Accordion = ({ open, onToggle, title, children }) => (
  <div className="acc">
    <button type="button" aria-expanded={open} onClick={onToggle}>{title}<Icon name="chevron"/></button>
    {open&&<div>{children}</div>}
  </div>
);

export const Message = ({ type, children, onClose }) => (
  <div className={"msg "+type} role={type==="err"?"alert":"status"}>
    <Icon name={type==="err"?"alert":"check"}/><span>{children}</span>
    {onClose&&<button type="button" aria-label="Meldung schliessen" onClick={onClose}><Icon name="close"/></button>}
  </div>
);

const NAV = [["setup","Start","shield"],["audit","Fragebogen","clipboard"],["dashboard","Dashboard","home"],["report","Bericht","chart"]];

export const Contact = () => (
  <address className="contact"><b>Kontakt</b><span>{contact.name}</span><span>Mobile: <a href={`tel:${contact.tel}`}>{contact.mobile}</a></span><span>E-Mail: <a href={`mailto:${contact.email}`}>{contact.email}</a></span></address>
);

export function Shell({ view, setView, domains, activeDomain, setActiveDomain, progress, answered, total, loadSession, guardLoad, saveSession, ai, notice, clearNotice, children }) {
  const [menu,setMenu] = useState(false);
  // Auf dem Smartphone liegt das Menü über dem Inhalt: bei einer Meldung schliessen, damit sie sichtbar ist.
  const hasNotice = !!notice;
  useEffect(() => { if(hasNotice) setMenu(false); }, [hasNotice]);
  const go = fn => () => { fn(); setMenu(false); };
  return (
    <div className="assessment" style={gradeCssVars}>
      <header className="brand">
        <div className="brand-left">
          <button type="button" className="menu-btn" aria-expanded={menu} aria-controls="nav" aria-label="Menü" onClick={()=>setMenu(!menu)}><Icon name={menu?"close":"menu"}/></button>
          <span className="brand-name">IT-Security &amp; IT-Risk<em>Audit &amp; Advisory</em></span>
        </div>
        <span className="brand-title">ISO 27001 <span>Self Assessment</span></span>
      </header>
      <div className="layout">
        <nav id="nav" className={"sidebar"+(menu?" open":"")} aria-label="Hauptnavigation">
          <div className="tool-name"><Icon name="shield"/><div><b>ISO 27001</b><span>Self-Assessment</span></div></div>
          {NAV.map(([v,l,ic]) => (
            <React.Fragment key={v}>
              <button type="button" className="nav-item" aria-current={view===v?"page":undefined} onClick={go(()=>setView(v))}><Icon name={ic}/>{l}</button>
              {v==="audit"&&view==="audit"&&(
                <div className="subnav" role="group" aria-label="Bereiche">
                  {domains.map(d => (
                    <button type="button" key={d.name} aria-current={activeDomain===d.name?"true":undefined} onClick={go(()=>setActiveDomain(d.name))}>
                      {d.name}<span className="meta"><span>{d.count}/{d.total}</span><span>{d.pct}%</span></span>
                      <Progress value={d.pct} label={`Fortschritt ${d.name}`}/>
                    </button>
                  ))}
                </div>
              )}
            </React.Fragment>
          ))}
          <div className="side-group">
            <div style={{display:"flex",justifyContent:"space-between"}}><b>Gesamt</b><span>{answered}/{total} · {progress}%</span></div>
            <Progress value={progress} label="Fortschritt gesamt"/>
          </div>
          <div className="side-group">
            <label className="btn block"><Icon name="folder"/>Session laden<input className="sr-only" type="file" accept=".json" onClick={e=>{guardLoad(e);if(e.defaultPrevented)setMenu(false);}} onChange={e=>{loadSession(e);setMenu(false);}}/></label>
            <button type="button" className="btn block" onClick={saveSession}><Icon name="save"/>Session speichern</button>
          </div>
          {ai&&<div className="side-group" onClick={e=>{if(e.target.closest(".link"))setMenu(false);}}>{ai}</div>}
        </nav>
        <main className="main">
          {notice&&<div style={{marginBottom:24}}><Message type="err" onClose={clearNotice}>{notice}</Message></div>}
          {children}
          {view!=="report"&&<footer className="contact-foot"><Contact/></footer>}
        </main>
      </div>
    </div>
  );
}
