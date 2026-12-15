"use strict";
function renderEq(){
  const mon=monday(new Date());
  $("eqBody").innerHTML=S.turnos.map((t,ti)=>{
    const gs=S.gente.filter(g=>g.t===t.id),fa=faseActual(t);
    return `<div class="crewbox" style="--cc:var(--c${ti%4})">
    <div class="row"><input type="text" value="${esc(t.nombre)}" maxlength="20" data-tn="${t.id}" style="width:140px;font-weight:800" aria-label="Nombre del turno">
    <select data-jt="${t.id}" aria-label="Jornada del turno"><option value="dia" ${t.j==="dia"?"selected":""}>☀️ Día</option><option value="noche" ${t.j==="noche"?"selected":""}>🌙 Noche</option></select></div>
    <div class="gt">Personas (${gs.length})</div>
    ${gs.map(g=>`<div class="person"><input type="text" value="${esc(g.nombre)}" maxlength="40" data-ren="${g.id}" aria-label="Nombre"><select data-rol="${g.id}" aria-label="Puesto" style="width:122px"><option value="">Sin puesto</option>${ROLES.map(r=>`<option ${g.rol===r?"selected":""}>${r}</option>`).join("")}</select><button class="btn sm" data-aus="${g.id}">Ausencias${(S.aus[g.id]||[]).length?" ("+S.aus[g.id].length+")":""}</button><button class="btn sm danger" data-del="${g.id}" aria-label="Quitar a ${esc(g.nombre)}">✕</button></div>`).join("")}
    <button class="btn sm" data-add="${t.id}" style="margin:6px 0 4px">+ Persona</button>
    <details data-adv="${t.id}" ${OPEN[t.id]?"open":""} style="margin-top:8px"><summary class="adv">Horario de este turno (avanzado)</summary>
      <div class="muted small" style="margin:8px 0 2px">Días que trabaja (ciclo de 2 semanas):</div>
      ${[0,1].map(w=>`<div class="pat"><span>Sem ${w+1}</span>${DL.map((d,i)=>`<button class="${t.pat[w*7+i]?"on":""}" data-pat="${t.id}|${w*7+i}" aria-pressed="${t.pat[w*7+i]}" aria-label="Semana ${w+1} ${DNOM[i]}">${d}</button>`).join("")}</div>`).join("")}
      <label class="l">Esta semana (lunes ${mon.getDate()} de ${MESES[mon.getMonth()]}) el turno está en</label>
      <select data-fase="${t.id}"><option value="0" ${fa===0?"selected":""}>Semana 1</option><option value="1" ${fa===1?"selected":""}>Semana 2</option></select>
      <div class="row" style="margin-top:10px"><button class="btn sm" data-preset="${t.id}|P">Usar patrón A</button><button class="btn sm" data-preset="${t.id}|Q">Usar patrón contrario</button></div>
    </details></div>`;}).join("");
}
function renderAj(){
  const hf=HOY(),ga=trabaja(S.turnos[0],hf)?"AB":"CD";
  $("ajBody").innerHTML=`<label class="l">Calibrar el rol: hoy ${fechaLarga(hf).toLowerCase()} trabajan</label><select id="hoySel"><option value="AB" ${ga==="AB"?"selected":""}>${esc(S.turnos[0].nombre)} y ${esc(S.turnos[1].nombre)}</option><option value="CD" ${ga==="CD"?"selected":""}>${esc(S.turnos[2].nombre)} y ${esc(S.turnos[3].nombre)}</option></select>${S.rolCustom||S.jCustom?`<button type="button" class="btn sm" data-reset="1" style="margin-top:6px">↺ Volver al rol estándar (hoy 4 nov: A día, B noche)</button>`:""}<div class="small muted" style="margin-top:4px">Solo se toca una vez si los días salen corridos. Después la app cambia sola cada día.</div>
  <label class="l">Personas de extra por jornada (día / noche)</label><select id="cC">${[1,2,3,4,5,6].map(n=>`<option ${(S.cupo||5)===n?"selected":""}>${n}</option>`).join("")}</select><div class="small muted" style="margin-top:4px">Si un día ocupan más, en el panel del día sale "+ Añadir otro espacio".</div>
  <label class="l">Horas de cada extra</label><input type="number" id="cH" min="1" max="24" value="${S.horas}" style="width:110px">
  <label class="l">Jornada del extra por defecto</label><select id="cJ"><option value="dia" ${S.jDef==="dia"?"selected":""}>☀️ Día</option><option value="noche" ${S.jDef==="noche"?"selected":""}>🌙 Noche</option></select>
  <label class="l">Avisar si alguien pasa de estos días seguidos (turno + extras)</label><select id="cM">${[5,6,7,8].map(n=>`<option value="${n}" ${(S.maxSeg||6)===n?"selected":""}>${n} días${n===6?" (avisa en el 7.º)":""}</option>`).join("")}<option value="99" ${(S.maxSeg||6)===99?"selected":""}>Sin límite</option></select>
  <label class="l">Respetar descanso entre jornadas</label><select id="cD"><option value="1" ${S.descanso!==false?"selected":""}>Sí: no meter de día a quien sale de noche, ni de noche a quien entra de día (recomendado)</option><option value="0" ${S.descanso===false?"selected":""}>No</option></select>
  <label class="l">¿Quién puede hacer el extra?</label><select id="cL"><option value="1" ${S.soloLibres?"selected":""}>Solo quien está libre ese día (recomendado)</option><option value="0" ${S.soloLibres?"":"selected"}>Cualquiera</option></select>
  <label class="l">Puestos que pueden hacer extra</label><div class="checks">${ROLES.map(r=>`<label><input type="checkbox" data-rolx="${r}" ${S.roles[r]!==false?"checked":""}>${r}</label>`).join("")}</div>
  <label class="l">Días en que se necesita extra</label><div class="checks">${DOW.map((n,i)=>`<label><input type="checkbox" data-dow="${i}" ${S.dias[i]?"checked":""}>${n}</label>`).join("")}</div>

  <div class="gt">Líderes</div><div class="row"><button type="button" class="btn sm" data-cambiapin="1">🔑 Cambiar PIN</button><button type="button" class="btn sm" data-salir="1">Salir (solo ver)</button></div>
  <div class="gt">Borrar asignaciones</div><button type="button" class="btn sm danger" id="bReset">↺ Reiniciar extras…</button>`;
}

/* ---------- modales ---------- */
const openModal=h=>{SH=null;$("modal").innerHTML=h;$("ov").classList.add("show");const b=$("modal").querySelector("button");if(b)b.focus();};
const closeModal=()=>{SH=null;$("ov").classList.remove("show");$("modal").innerHTML="";};
$("ov").addEventListener("click",e=>{if(e.target===$("ov"))closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("ov").classList.contains("show"))closeModal();if(e.key==="Enter"&&e.target&&(e.target.id==="pin1"||e.target.id==="pin2"))probarPin();});
document.addEventListener("toggle",e=>{const id=e.target&&e.target.dataset&&e.target.dataset.adv;if(id)OPEN[id]=e.target.open;},true);
