"use strict";
function resumenSemana(lun){
  const dias=Array.from({length:7},(_,i)=>addD(lun,i)),hoy=HOY();
  const grupos=[];
  S.turnos.forEach(t=>{const k=dias.map(f=>trabaja(t,f)?1:0).join("");let g=grupos.find(x=>x.k===k);if(!g){g={k,ts:[]};grupos.push(g);}g.ts.push(t);});
  const cab=dias.map(f=>{const d=parse(f);return `<div class="c7 h${f===hoy?" hoy":""}${feriado(f)?" fe":""}"><b>${DOW[dowOf(d)]}</b><small>${d.getDate()}${feriado(f)?" 🎉":""}</small></div>`;}).join("");
  return `<div class="g7">${cab}</div>`+grupos.map(g=>`<div class="glab">${g.ts.map(t=>chipT(t)).join("")}</div><div class="g7">${dias.map((f,i)=>`<div class="c7 ${g.k[i]==="1"?"tr":"li"}${f===hoy?" hoy":""}">${g.k[i]==="1"?"Trabaja":"Libre"}</div>`).join("")}</div>`).join("")
   +(dias.some(feriado)?`<div class="fers">${dias.filter(feriado).map(f=>`<span class="fer">🎉 ${DOW[dowOf(parse(f))]} ${parse(f).getDate()}: ${esc(feriado(f))}</span>`).join("")}</div>`:"");
}
function renderSemana(lun,idx){
  const hoy=HOY(),hl=ymd(monday(new Date()));
  const tag=lun===hl?"Esta semana":lun===addD(hl,7)?"Próxima semana":lun===addD(hl,-7)?"Semana pasada":"Semana";
  let h=`<div class="card week"><div class="wh"><span class="tag">${tag}</span><h2>${rangoTxt(lun,addD(lun,6))}</h2><div class="wsum">${resumenSemana(lun)}</div></div>`;
  for(let i=0;i<7;i++){
    const f=addD(lun,i),d=parse(f),act=activo(f);
    const tr=trabajan(f),lb=libresT(f);
    const ed=act&&editable(f);
    const cls="day"+(f===hoy?" today":"")+(f<hoy?" past":"")+(ed?"":" off");
    h+=`<button type="button" id="d${f}" class="${cls}" ${ed?`data-dia="${f}"`:"disabled"} aria-label="${fechaLarga(f)}${ed?", asignar extra":""}">
      <div class="d"><small>${DOW[dowOf(d)]}</small><b>${d.getDate()}</b><small>${MC[d.getMonth()]}</small></div>
      <div class="mid"><div class="shifts">${tr.map(t=>chipT(t)).join("")||`<span class="muted small">Nadie trabaja</span>`}</div>
        <div class="libres">Libres: <b>${lb.map(t=>esc(letra(t))).join(" y ")||"nadie"}</b>${f===hoy?" · <b style='color:var(--brand)'>HOY</b>":""}</div>${ferTag(f)}</div>
      <div class="ex">${exVista(f)}</div></button>`;
  }
  return h+`</div>`;
}
function render(){
  DIA=HOY();
  const lid=S.turnos.map(t=>S.gente.find(g=>g.t===t.id&&g.rol==="Líder")).filter(Boolean);
  if(YO&&!lid.some(g=>g.id===YO))YO="";
  $("yo").innerHTML=`<option value="">👀 Solo ver (no soy líder)</option>`+lid.map(g=>{const t=turnoDe(g.id);return `<option value="${g.id}" ${g.id===YO?"selected":""}>${esc(g.nombre)}${t?" · "+esc(t.nombre):""}</option>`;}).join("");
  renderHoy();renderGrid();renderQuien();
  $("wLabel").textContent="Bisemana "+rangoTxt(W0,addD(W0,13));
  $("weeks").innerHTML=renderSemana(W0,0)+renderSemana(addD(W0,7),1);
  const cnt=conteo(),max=Math.max(1,...Object.values(cnt));
  $("cnt").innerHTML=S.gente.map(g=>{const ti=turnoIdx(g.t);return `<div style="--cc:var(--c${ti%4})"><span style="min-width:70px;color:var(--cc)">${esc(g.nombre.split(" ")[0].slice(0,9))}</span><span class="bar"><i style="width:${cnt[g.id]/max*100}%"></i></span><b class="mono">${cnt[g.id]}</b></div>`;}).join("");
  renderEq();
}

/* ---------- panel del día ---------- */
let SH=null; // {f, j}
function flash(f){const el=document.getElementById("d"+f);if(el){el.classList.add("flash");setTimeout(()=>el.classList.remove("flash"),1600);}}
function abrirDia(f){if(!LISTO){toast("Cargando, un momento…");return;}if(!EDIT)return;if(f>HOY()&&!meToca(f)){toast(`Ese día trabajás. Lo asigna ${quienAsigna(f)}.`);return;}if(!editable(f)){toast("Hoy y días pasados no se asignan");return;}SH={f,j:S.jDef};pintarDia();$("ov").classList.add("show");}
