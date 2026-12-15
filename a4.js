"use strict";
function misDias(){
  const t=miTurno();
  if(!t)return `<div class="md"><div class="mdh">📋 Días para asignar</div><div class="small muted">Escogé arriba <b>qué líder sos</b> para ver solo los días que te tocan.</div></div>`;
  const hl=ymd(monday(new Date()));const sem={};
  for(let i=1;i<=14;i++){const f=addD(HOY(),i);if(!activo(f)||!meToca(f))continue;const k=ymd(monday(parse(f)));(sem[k]=sem[k]||[]).push(f);}
  const ks=Object.keys(sem);
  const falta=ks.reduce((n,k)=>n+sem[k].filter(f=>!A(f).length&&!esNadie(f)).length,0);
  const fila=f=>{const l=A(f),d=parse(f),dn=DNOM[dowOf(d)];
    const est=esNadie(f)?`<span class="st no">🚫 Nadie</span>`:l.length?`<span class="st ok">✓ ${["dia","noche"].map(j=>{const n=l.filter(x=>x.j===j).length;return n?JOR[j].ic+" "+n:"";}).filter(Boolean).join("  ")}</span>`:`<span class="st fal">Falta</span>`;
    return `<button type="button" class="mdr${l.length||esNadie(f)?"":" pend2"}" data-dia="${f}"><span class="mdd"><b>${dn[0].toUpperCase()+dn.slice(1)} ${d.getDate()} ${MC[d.getMonth()]}</b>${feriado(f)?`<small class="ferc">🎉 ${esc(feriado(f))}</small>`:""}</span>${est}<span class="chev">›</span></button>`;};
  return `<div class="md"><div class="mdh">📋 Tus días para asignar <span class="small muted" style="font-weight:700">· ${esc(t.nombre)} libre</span></div>
    <div class="small muted" style="margin:-2px 0 8px">${falta?`Te faltan <b style="color:var(--amber)">${falta}</b> día${falta===1?"":"s"}.`:"✓ Tenés todo asignado."} Los días que trabajás los asigna el líder del turno libre.</div>
    ${ks.length?ks.map(k=>`<div class="mdw">${k===hl?"Esta semana":k===addD(hl,7)?"Próxima semana":"Semana del "+parse(k).getDate()}</div>${sem[k].map(fila).join("")}`).join(""):`<div class="small muted">No tenés días libres en las próximas 2 semanas.</div>`}</div>`;
}
// Texto corto de quién va un día: "☀️ Mateo, Che · 🌙 Joven"
function vanTxt(f){if(esNadie(f))return "Nadie";const l=A(f);if(!l.length)return "";
  return ["dia","noche"].map(j=>{const n=l.filter(x=>x.j===j).map(x=>esc(nombre(x.p)));return n.length?JOR[j].ic+" "+n.join(", "):"";}).filter(Boolean).join(" · ");}
function renderHoy(){
  const f=HOY(),m=addD(f,1);
  const lin=(x,et)=>`<div class="hl"><span class="hk">${et}</span><span class="hv">${vanTxt(x)||`<span class="muted">${x>HOY()&&editable(x)?`<button type="button" class="lnk" data-dia="${x}">+ Asignar</button>`:"Nadie asignado"}</span>`}</span></div>`;
  $("hoy2").innerHTML=`<div class="small muted" style="font-weight:800;margin-bottom:6px">HOY ${esc(corto(f).toUpperCase())} · trabajan ${trabajan(f).map(t=>jo(t).ic+" "+esc(letra(t))).join(" ")}${feriado(f)?" · 🎉 "+esc(feriado(f)):""}</div>${lin(f,"Hoy van")}${lin(m,"Mañana "+esc(corto(m)))}`;
}
// Bisemana en horizontal: 2 filas de 7 días
function renderGrid(){
  const t=miTurno(),hoy=HOY();
  const cab=DOW.map(d=>`<div class="gh">${d}</div>`).join("");
  const celda=f=>{const d=parse(f),l=A(f),nad=esNadie(f),past=f<hoy;
    let cls="gc",est="",click=false;
    if(t&&trabaja(t,f)){cls+=" trab";est="Trabajo";}
    else if(past){cls+=" pas";est=l.length?"✓ "+l.length:"—";}
    else if(nad){cls+=" nad";est="Nadie";click=editable(f);}
    else if(l.length){cls+=" ok";est="✓ "+l.length;click=editable(f);}
    else if(f===hoy){est="—";}
    else{cls+=editable(f)?" fal":"";est=editable(f)?"+":"";click=editable(f);}
    if(!t&&!past&&!l.length&&!nad)est=trabajan(f).map(x=>letra(x)).join("");
    if(f===hoy)cls+=" hoy";
    return `<button type="button" class="${cls}" ${click?`data-dia="${f}"`:"disabled"} aria-label="${fechaLarga(f)}"><b>${d.getDate()}</b><small>${est}</small>${feriado(f)?`<i class="fd" title="${esc(feriado(f))}"></i>`:""}</button>`;};
  const sem=k=>Array.from({length:7},(_,i)=>celda(addD(W0,k+i))).join("");
  $("grid").innerHTML=`<div class="g14">${cab}${sem(0)}${sem(7)}</div>`;
  const fs=Array.from({length:14},(_,i)=>addD(W0,i)).filter(feriado);
  $("ley").innerHTML=(t?`<span><i class="sw fal"></i>Falta</span><span><i class="sw ok"></i>Listo</span><span><i class="sw trab"></i>Trabajo (lo asigna el otro líder)</span>`:`<span>Escogé arriba qué líder sos para asignar tus días libres.</span>`)
    +(fs.length?`<span class="ferl">🎉 ${fs.map(f=>DOW[dowOf(parse(f))]+" "+parse(f).getDate()+": "+esc(feriado(f))).join(" · ")}</span>`:"");
}
function renderQuien(){
  const ds=Array.from({length:14},(_,i)=>addD(W0,i)).filter(f=>A(f).length||esNadie(f));
  $("quien").innerHTML=ds.length?ds.map(f=>`<div class="ql${f===HOY()?" hoy":""}"><span class="qd">${f===HOY()?"Hoy":esc(corto(f))}</span><span class="qv">${vanTxt(f)}</span></div>`).join(""):`<div class="small muted">Todavía no hay nadie asignado en esta bisemana.</div>`;
}
function renderHero(){
  const f=HOY(),tr=trabajan(f),lb=libresT(f),man=addD(f,1);
  $("hero").innerHTML=`<div class="row" style="gap:6px"><span class="small muted" style="font-weight:800">HOY ${esc(corto(f).toUpperCase())}</span>${tr.map(t=>`<span class="tchip" style="${cc(t)}">${jo(t).ic} ${esc(t.nombre)}</span>`).join("")}<span class="small muted">· libres ${lb.map(t=>esc(letra(t))).join(" y ")}</span></div>
   <div class="plan">
     <div class="pl"><small>Extra de hoy</small>${exVista(f)}</div>
     <div class="pl"><small>Mañana ${esc(corto(man))}</small>${editable(man)&&activo(man)?`<button type="button" class="heroEx" data-dia="${man}">${exVista(man)}</button>`:exVista(man)}</div>
   </div>
   ${feriado(f)?`<div style="margin-top:8px">${ferTag(f)} <span class="small muted">(hoy)</span></div>`:feriado(man)?`<div style="margin-top:8px">${ferTag(man)} <span class="small muted">(mañana)</span></div>`:""}
   ${lineaYo()}
   ${EDIT?misDias():""}`;
}
// Cuadrícula de la semana: para cada pareja de turnos, qué días trabaja y qué días está libre
