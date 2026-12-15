"use strict";
function pintarDia(){
  const f=SH.f,cur=A(f),cnt=conteo(),tr=trabajan(f);
  const el=elegibles(f,SH.j);ordenJusto(el,f,cnt);
  const av={};el.forEach(x=>av[x.g.id]=avisoRacha(x.g.id,f));
  el.sort((a,b)=>(!!av[a.g.id])-(!!av[b.g.id]));
  const prev=A(addD(f,-1)).map(x=>x.p),ya=cur.map(x=>x.p);
  const sug=el.find(x=>!av[x.g.id]&&!prev.includes(x.g.id)&&!ya.includes(x.g.id))||el.find(x=>!av[x.g.id]&&!ya.includes(x.g.id));
  const lleno=enJ(f,SH.j)>=cupo(f,SH.j);
  const opt=x=>{const sel=ya.includes(x.g.id);const ul=lastBefore(x.g.id,f);const rol=(x.g.rol||"—").slice(0,4)+((x.g.rol||"").length>4?".":"");
    return `<button type="button" class="tile${sel?" sel":""}${lleno&&!sel?" dimt":""}${av[x.g.id]?" avt":""}" data-pick="${x.g.id}" style="${x.t?cc(x.t):""}" aria-pressed="${sel}" title="${esc(x.g.nombre)} · ${esc(x.g.rol||"")} · ${ul?"último "+ul:"sin extras recientes"}">
      ${sug&&sug.g.id===x.g.id&&!sel&&!lleno?`<span class="star">⭐</span>`:""}${sel?`<span class="ok">✓</span>`:""}
      <b>${esc(x.g.nombre)}</b><small>${esc(rol)} · <span class="mono">${cnt[x.g.id]}</span> ext</small>${av[x.g.id]&&!sel?`<small class="wv">⚠ ${av[x.g.id]}</small>`:""}</button>`;};
  let lista="";
  S.turnos.forEach(t=>{const l=el.filter(x=>x.g.t===t.id);if(l.length)lista+=`<div class="grp" style="${cc(t)}">${chipT(t)}<div class="tiles">${l.map(opt).join("")}</div></div>`;});
  const no=candidatos(f).filter(x=>!el.some(y=>y.g.id===x.g.id));
  const porque=x=>motivoNo(x,f,SH.j);
  const vanH=(x,i)=>{const g=persona(x.p),t=turnoDe(x.p),jj=JOR[x.j]||JOR.dia;
    const m=g?motivoNo(candidatos(f).find(y=>y.g.id===x.p),f,x.j):"",aw=g&&!m?avisoRacha(x.p,f):"";
    return `<div class="van${m?" bad":aw?" avv":""}" style="${t?cc(t):""}"><span class="av">${esc((g?g.nombre:"?").slice(0,1).toUpperCase())}</span>
      <span class="nm"><b>${esc(g?g.nombre:"—")}</b><small>${m?`<span class="w">⚠ ${m}</span>`:aw?`<span class="wv">⚠ Aviso: ${aw}</span>`:`${t?esc(t.nombre):""}`}</small></span>
      <button type="button" class="jsw" data-swj="${i}" aria-label="Cambiar jornada">${jj.ic} ${jj.n}</button>
      <button type="button" class="x sm" data-unpick="${i}" aria-label="Quitar a ${esc(g?g.nombre:"")}">✕</button></div>`;};
  $("modal").innerHTML=`<div class="grab"></div>
   <div class="mh"><div style="flex:1"><h3>${fechaLarga(f)}</h3>
     <div class="row" style="margin-top:6px;gap:6px">${tr.map(t=>`<span class="tchip" style="${cc(t)}">${jo(t).ic} ${jo(t).n}: ${esc(t.nombre)}</span>`).join("")||`<span class="muted small">Nadie trabaja</span>`}</div></div>
     <button class="x" data-close="1" aria-label="Cerrar">✕</button></div>
   ${feriado(f)?`<div style="margin-top:10px">${ferTag(f)}</div>`:""}
   ${esNadie(f)?`<div class="sec">Van de extra</div><div class="van nad"><span class="av">🚫</span><span class="nm"><b>Nadie ese día</b><small>Queda marcado que no va nadie de extra</small></span><button type="button" class="x sm" data-nadie="0" aria-label="Quitar">✕</button></div>`
   :["dia","noche"].map(j=>{const idx=cur.map((x,i)=>[x,i]).filter(([x])=>x.j===j);
      return `<div class="sec">${JOR[j].ic} Van de ${j==="dia"?"día":"noche"} <span style="text-transform:none;letter-spacing:0;font-weight:700">· ${idx.length} de ${cupo(f,j)}</span></div>`+
      (idx.length?idx.map(([x,i])=>vanH(x,i)).join(""):`<div class="small muted" style="padding:2px 2px 4px">Nadie todavía.</div>`);}).join("")
     +(cur.length?"":`<div class="row" style="margin-top:8px"><span class="sp"></span><button type="button" class="btn sm" data-nadie="1">🚫 Nadie ese día</button></div>`)}
   <div class="sec">Agregar persona</div>
   <div class="seg">${Object.entries(JOR).map(([k,j])=>`<button data-jor="${k}" class="${SH.j===k?"on":""}" aria-pressed="${SH.j===k}">${j.ic} ${j.n} · ${S.horas} h</button>`).join("")}</div>
   ${lleno?`<div class="lleno">Ya están los ${cupo(f,SH.j)} de ${SH.j==="dia"?"día":"noche"}. <button type="button" class="btn sm primary" data-mas="1">+ Añadir otro espacio</button></div>`:""}
   <div class="small muted" style="margin:8px 2px">${el.length} libre${el.length===1?"":"s"} para ${SH.j==="dia"?"el día":"la noche"} · ⭐ = le toca</div>
   ${lista||(()=>{const o=SH.j==="dia"?"noche":"dia";const n=elegibles(f,o).length;return `<div class="card small">Nadie puede cubrir ${SH.j==="dia"?"el día":"la noche"} ese día por descanso o porque trabaja.${n?` <button type="button" class="btn sm primary" data-jor="${o}" style="margin-top:8px">${JOR[o].ic} Ver ${n} para ${JOR[o].n.toLowerCase()}</button>`:""}</div>`;})()}
   ${no.length?`<details style="margin-top:10px"><summary class="adv">No disponibles (${no.length})</summary><div class="nolist">${no.map(x=>`<div><span>${esc(x.g.nombre)}</span><span>${porque(x)}</span></div>`).join("")}</div></details>`:""}
   <div class="row" style="margin-top:14px;position:sticky;bottom:-18px;background:var(--card);padding:10px 0 4px"><span class="sp"></span><button class="btn primary" data-close="1">Listo</button></div>`;
}

/* ---------- Mi gente / Ajustes ---------- */
function faseActual(t){const a=parse(t.ref),b=monday(new Date());const n=Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);return ((Math.floor(n/7)%2)+2)%2;}
