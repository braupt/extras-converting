"use strict";
function setNadie(f,on){const n={...S.plan};if(on)n[f]={nadie:true};else delete n[f];S.plan=n;}
function setA(f,arr){const n={...S.plan};if(arr.length)n[f]=arr.map(x=>({p:x.p,j:x.j}));else delete n[f];S.plan=n;}
function conteo(){const c={},a=addD(W0,-28),b=addD(W0,13);S.gente.forEach(g=>c[g.id]=0);
  Object.keys(S.plan).forEach(f=>{if(f>=a&&f<=b)A(f).forEach(x=>{if(c[x.p]!==undefined)c[x.p]++;});});return c;}
function lastBefore(pid,f){let best="";Object.keys(S.plan).forEach(d=>{if(d<f&&d>best&&A(d).some(x=>x.p===pid))best=d;});return best;}
function candidatos(f){return S.gente.map(g=>{const t=turnoDe(g.id);return {g,t,estado:ausente(g.id,f)?"ausente":(t&&trabaja(t,f)?"trabaja":"libre")};});}
// Descanso: no meter a alguien de día si sale de noche esa mañana, ni de noche si entra de día al día siguiente
function sinDescanso(x,f,j){
  if(S.descanso===false||!x.t)return "";
  const tj=x.t.j||"dia";
  if(j==="dia"&&tj==="noche"&&trabaja(x.t,addD(f,-1)))return "Sale de noche esa mañana";
  if(j==="dia"&&tj==="noche"&&trabaja(x.t,f))return "Entra de noche ese día";
  if(j==="noche"&&tj==="dia"&&trabaja(x.t,addD(f,1)))return "Entra de día al otro día";
  if(j==="noche"&&tj==="dia"&&trabaja(x.t,f))return "Sale de día ese día";
  return "";
}
// ¿La persona trabaja ese día? (su turno o un extra ya asignado). Ausente = no trabaja.
function trabajaEl(pid,d){if(ausente(pid,d))return false;const t=turnoDe(pid);return (t&&trabaja(t,d))||A(d).some(x=>x.p===pid);}
// Días seguidos que quedaría trabajando si hace el extra el día f (cuenta para atrás y para adelante)
function racha(pid,f){let n=1;for(let i=1;i<=14&&trabajaEl(pid,addD(f,-i));i++)n++;for(let i=1;i<=14&&trabajaEl(pid,addD(f,i));i++)n++;return n;}
function motivoNo(x,f,j){
  if(x.estado==="ausente")return "Ausente";
  if(x.estado==="trabaja"&&S.soloLibres)return `Trabaja ese día (${esc(x.t.nombre)} ${jo(x.t).ic})`;
  if(!puedeExtra(x.g))return "Su puesto no hace extras";
  const d=sinDescanso(x,f,j);if(d)return d;
  return "";
}
// Aviso (no bloquea): si con este extra pasaría del máximo de días seguidos
function avisoRacha(pid,f){const max=S.maxSeg||6;if(max>=14)return "";const n=racha(pid,f);return n>max?`${n} días seguidos`:"";}
const elegibles=(f,j)=>candidatos(f).filter(x=>!motivoNo(x,f,j||S.jDef));
const miTurno=()=>{const g=persona(YO);return g?turnoDe(g.id):null;};
// ¿Me toca asignar este día? Solo si mi turno está libre (los días que trabajo los asigna el líder del turno libre)
const meToca=f=>{const t=miTurno();return !t||!trabaja(t,f);};
const editable=f=>EDIT&&f>HOY()&&meToca(f);
const quienAsigna=f=>libresT(f).map(t=>{const l=S.gente.find(g=>g.t===t.id&&g.rol==="Líder");return l?l.nombre:letra(t);}).join(" o ");
const ordenJusto=(l,f,cnt)=>l.sort((a,b)=>cnt[a.g.id]-cnt[b.g.id]||lastBefore(a.g.id,f).localeCompare(lastBefore(b.g.id,f))||a.g.nombre.localeCompare(b.g.nombre));

function fijarHoy(grupo){
  const hoy=HOY(),m=ymd(monday(new Date()));
  S.turnos[0].pat=P.slice();S.turnos[1].pat=P.slice();S.turnos[2].pat=Q.slice();S.turnos[3].pat=Q.slice();
  for(const k of [0,-7]){const ref=addD(m,k);S.turnos.forEach(t=>t.ref=ref);if(trabaja(S.turnos[0],hoy)===(grupo==="AB"))return;}
}

/* ---------- piezas visuales ---------- */
const cc=t=>`--cc:var(--c${turnoIdx(t.id)%4})`;
const chipT=(t,dim)=>`<span class="tchip${dim?" dim":""}" style="${cc(t)}">${jo(t).ic} ${esc(letra(t))}</span>`;
function chip1(f,x){
  const g=persona(x.p);if(!g)return "";
  const t=turnoDe(g.id);let w="";
  {const m=motivoNo({g,t,estado:ausente(g.id,f)?"ausente":(t&&trabaja(t,f)?"trabaja":"libre")},f,x.j);if(m)w=m.replace(/<[^>]+>/g,"").replace(/\s*\(.*\)/,"");}
  const aw=w?"":avisoRacha(g.id,f);
  return `<span class="pchip sm${w?" bad":aw?" avp":""}${x.p===YO?" me":""}" style="${t?cc(t):""}" title="${esc(w||aw||"")}"><b>${w||aw?"⚠ ":""}${esc(g.nombre)}</b></span>`;
}
function exChip(f){
  if(esNadie(f))return `<span class="nadie">🚫 Nadie</span>`;
  const l=A(f);if(!l.length)return `<span class="add">+ Asignar</span>`;
  return `<span class="stack">${["dia","noche"].map(j=>{const lj=l.filter(x=>x.j===j);return lj.length?`<span class="jl"><span class="jic">${JOR[j].ic}</span>${lj.map(x=>chip1(f,x)).join("")}</span>`:"";}).join("")}</span>`;
}

/* ---------- vista ---------- */
function pendientes(){const out=[];for(let i=1;i<=14;i++){const f=addD(HOY(),i);if(activo(f)&&!A(f).length&&!esNadie(f))out.push(f);}return out;}
const corto=x=>{const d=parse(x);return DOW[dowOf(d)]+" "+d.getDate();};
// Lo que se muestra de extra para un día, según si se puede editar o no
function exVista(f){
  if(!activo(f))return `<span class="small muted">Sin extra</span>`;
  if(A(f).length||esNadie(f))return exChip(f);
  if(editable(f))return `<span class="add">+ Asignar</span>`;
  if(f>HOY()&&EDIT&&!meToca(f))return `<span class="small muted asg">Lo asigna<br><b>${esc(quienAsigna(f))}</b></span>`;
  return `<span class="small muted">${f<HOY()?"—":f===HOY()?"Nadie":"Por asignar"}</span>`;
}
function lineaYo(){
  const g=persona(YO);if(!g)return "";
  const hoy=HOY(),t=turnoDe(YO),tr=t&&trabaja(t,hoy);let prox="";
  for(let i=0;i<=60&&!prox;i++){const f=addD(hoy,i);const x=A(f).find(y=>y.p===YO);if(x)prox=`${i===0?"hoy":i===1?"mañana":fechaLarga(f).toLowerCase()} ${(JOR[x.j]||JOR.dia).ic}`;}
  return `<div class="tu">${esc(g.nombre)}: hoy ${tr?`trabajás ${jo(t).ic}`:"estás libre"} · ${prox?`tu próximo extra es <b>${prox}</b>`:"no tenés extras asignados"}</div>`;
}
// Lista clara de los días que le tocan a este líder (próximas 2 semanas), con su estado
