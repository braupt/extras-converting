"use strict";
function modalAus(pid){
  const l=S.aus[pid]||[];
  openModal(`<h3 style="margin:0 0 4px">Ausencias de ${esc(nombre(pid))}</h3><p class="muted small">Vacaciones, incapacidad o permiso. Esos días no aparece para el extra.</p>
  ${l.map((a,i)=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="mono">${a.d1}${a.d2!==a.d1?" → "+a.d2:""}</span><span class="muted small">${esc(a.m||"")}</span><span class="sp"></span><button class="btn sm danger" data-rmaus="${pid}|${i}">Quitar</button></div>`).join("")||`<p class="muted small">Sin ausencias.</p>`}
  <label class="l">Desde</label><input type="date" id="a1"><label class="l">Hasta (opcional)</label><input type="date" id="a2"><label class="l">Motivo (opcional)</label><input type="text" id="am" maxlength="40" style="width:100%">
  <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn" data-close="1">Cerrar</button><button class="btn primary" data-addaus="${pid}">Agregar</button></div>`);
}
async function copiar(text){
  try{await navigator.clipboard.writeText(text);toast("Copiado ✓ Pegalo en WhatsApp");}
  catch(e){openModal(`<h3 style="margin:0 0 8px">Copiá este mensaje</h3><textarea class="cp" id="cp" readonly>${esc(text)}</textarea><div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn primary" data-close="1">Listo</button></div>`);setTimeout(()=>{const t=$("cp");if(t){t.focus();t.select();}},50);}
}

/* ---------- eventos ---------- */
$("wPrev").onclick=()=>{W0=addD(W0,-14);render();};
$("wNext").onclick=()=>{W0=addD(W0,14);render();};
$("wHoy").onclick=()=>{W0=inicioBis(HOY());render();};
function modalReset(){
  const fut=Object.keys(S.plan).filter(f=>f>HOY()).reduce((n,f)=>n+A(f).length,0),tot=Object.keys(S.plan).reduce((n,f)=>n+A(f).length,0);
  openModal(`<h3 style="margin:0 0 6px">Reiniciar extras</h3><p class="muted small" style="margin:0 0 12px">Las personas, turnos y ajustes no se borran. Solo las asignaciones de extra.</p>
  <button class="btn full" data-reset2="fut" style="width:100%;text-align:left;margin-bottom:8px"><b>Borrar de mañana en adelante</b><br><span class="small muted">${fut} asignado${fut===1?"":"s"} · lo de hoy y lo pasado se queda para los contadores</span></button>
  <button class="btn full danger" data-reset2="all" style="width:100%;text-align:left;margin-bottom:12px"><b>Borrar todo</b><br><span class="small muted">${tot} asignado${tot===1?"":"s"} · los contadores vuelven a 0</span></button>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-close="1">Cancelar</button></div>`);
}
$("bWa").onclick=()=>{
  // Solo de mañana en adelante (de las 2 semanas que ves), sin turnos ni contadores
  const dias=rango().filter(f=>activo(f)&&f>HOY()&&(A(f).length||esNadie(f)));
  if(!dias.length){toast("Todavía no has asignado ningún día para copiar");return;}
  let s=`*Extras Converting*\n`,sem="";
  dias.forEach(f=>{const d=parse(f),lun=ymd(monday(d));
    if(lun!==sem){sem=lun;s+=`\n_Semana ${rangoTxt(lun,addD(lun,6))}_\n`;}
    const l=A(f),dn=DOW[dowOf(d)];
    const txt=l.length?["dia","noche"].map(j=>{const n=l.filter(x=>x.j===j).map(x=>nombre(x.p));return n.length?JOR[j].ic+" "+n.join(", "):"";}).filter(Boolean).join(" · "):"Nadie";
    s+=`${dn[0].toUpperCase()+dn.slice(1)} ${d.getDate()}: ${txt}${feriado(f)?" 🎉 ("+feriado(f)+")":""}\n`;});
  copiar(s);
};
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.id==="yo"){YO=t.value;try{localStorage.setItem("extras_yo",YO);}catch(e){}pintarTodo();if(YO&&!EDIT)modalPin();return;}
  if(t.id==="hoySel"){fijarHoy(t.value);S.rolCustom=1;store.save();render();renderAj();toast("Listo. Los turnos de cada día se recalcularon.");}
  if(t.dataset.ren){const g=persona(t.dataset.ren);if(g&&t.value.trim()){g.nombre=t.value.trim();store.save();render();}}
  if(t.dataset.rol){const g=persona(t.dataset.rol);if(g){g.rol=t.value;store.save();render();}}
  if(t.dataset.tn){const x=S.turnos.find(y=>y.id===t.dataset.tn);if(x&&t.value.trim()){x.nombre=t.value.trim();store.save();render();}}
  if(t.dataset.jt){const x=S.turnos.find(y=>y.id===t.dataset.jt);x.j=t.value;S.jCustom=1;store.save();render();}
  if(t.dataset.fase){const x=S.turnos.find(y=>y.id===t.dataset.fase);const k=faseActual(x)-(+t.value);x.ref=addD(x.ref,7*k);S.rolCustom=1;store.save();render();}
  if(t.id==="cH"){S.horas=Math.max(1,Math.min(24,+t.value||12));store.save();render();}
  if(t.id==="cC"){S.cupo=+t.value;store.save();render();}
  if(t.id==="cJ"){S.jDef=t.value;store.save();}
  if(t.id==="cM"){S.maxSeg=+t.value;store.save();render();}
  if(t.id==="cD"){S.descanso=t.value==="1";store.save();render();}
  if(t.id==="cL"){S.soloLibres=t.value==="1";store.save();render();}
  if(t.dataset.rolx){S.roles[t.dataset.rolx]=t.checked;store.save();render();}
  if(t.dataset.dow!==undefined){S.dias[+t.dataset.dow]=t.checked;store.save();render();}
});
