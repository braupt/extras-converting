"use strict";
const store={busy:false,pending:false,timer:null,
 aplicar(raw){const d=migrar(JSON.parse(JSON.stringify(raw)));if(!d)return false;CAL=!!d.cal2;S=Object.assign(S,d);return true;},
 async init(){
  await fbListo;
  if(!window.FB){LISTO=true;setLive("off","Sin conexión");aviso("No se pudo conectar con la base de datos. Revisá el internet y abrí de nuevo.");pintarTodo();return;}
  this.timer=setTimeout(()=>{setLive("off","Sin conexión");$("status").textContent="No se pudo conectar todavía. Se sigue intentando…";},10000);
  try{const s0=await FB.getDoc(FB.ref);if(s0.exists())this.aplicar(s0.data());}catch(e){}
  LISTO=true;pintarTodo();
  // En vivo: cada cambio que guarda un líder llega solo a todos
  FB.onSnapshot(FB.ref,{includeMetadataChanges:true},snap=>{
    if(!snap.metadata.fromCache){clearTimeout(this.timer);setLive("on","En vivo");if(!this.busy)$("status").textContent=EDIT?"Lo que asignés lo ven todos al instante.":"Se actualiza solo cuando hay cambios.";}
    if(this.busy||this.pending||!snap.exists()||snap.metadata.hasPendingWrites)return;
    const d=snap.data();if(!d||canon(d)===canon(S))return;
    if(this.aplicar(d)){const antes=EDIT;actualizarEdit();if(antes!==EDIT){pintarTodo();return;}keepScroll(render);if(SH)pintarDia();const a=document.activeElement;if(!(a&&$("aj").contains(a)))renderAj();}
  },e=>{clearTimeout(this.timer);setLive("off","Sin conexión");$("status").textContent="Se perdió la conexión ("+(e&&e.code||"error")+"). Cerrá y abrí de nuevo.";});
 },
 async save(force){
  if((!EDIT&&!force)||!window.FB)return;
  if(this.busy){this.pending=true;return;}
  this.busy=true;
  const lim=addD(HOY(),-60),viejas=Object.keys(S.plan).filter(f=>f<lim);
  if(viejas.length){const n={...S.plan};viejas.forEach(f=>delete n[f]);S.plan=n;}
  try{await FB.setDoc(FB.ref,JSON.parse(JSON.stringify(S)));$("status").textContent="✓ Guardado "+new Date().toLocaleTimeString("es-CR",{hour:"2-digit",minute:"2-digit"});}
  catch(e){toast("No se pudo guardar ("+(e.code||"error")+")");$("status").textContent="⚠ No se pudo guardar: "+(e.code||e.message||"error");}
  this.busy=false;if(this.pending){this.pending=false;this.save(force);}
 }};
function pintarTodo(){actualizarEdit();document.body.classList.toggle("ro",!EDIT);
  $("modo").textContent=EDIT?"Podés asignar tus días libres · los demás solo miran":YO?"Falta el PIN de líderes para asignar":"Solo ver · si sos líder, escogé tu nombre";
  render();renderAj();}
/* PIN de líderes: se pide una vez por dispositivo */
function modalPin(){
  const nuevo=!S.pinH;
  openModal(`<h3 style="margin:0 0 4px">${nuevo?"Crear el PIN de líderes":"PIN de líderes"}</h3>
   <p class="muted small" style="margin:0 0 10px">${nuevo?"Inventá un PIN (4 a 8 números) y pasáselo solo a los otros líderes. Con él pueden asignar extras.":`Hola ${esc(nombre(YO))}. Poné el PIN para poder asignar. Se pide una sola vez en este celular.`}</p>
   <input type="password" inputmode="numeric" id="pin1" maxlength="8" placeholder="PIN" style="width:100%;font-size:22px;letter-spacing:6px;text-align:center">
   ${nuevo?`<input type="password" inputmode="numeric" id="pin2" maxlength="8" placeholder="Repetí el PIN" style="width:100%;font-size:22px;letter-spacing:6px;text-align:center;margin-top:8px">`:""}
   <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn" data-close="1">Solo ver</button><button class="btn primary" data-pinok="1">Entrar</button></div>`);
  setTimeout(()=>{const x=$("pin1");if(x)x.focus();},60);
}
async function probarPin(){
  const p1=($("pin1").value||"").trim(),p2=$("pin2")?($("pin2").value||"").trim():p1;
  if(!/^\d{4,8}$/.test(p1)){toast("El PIN son de 4 a 8 números");return;}
  if(p1!==p2){toast("Los dos PIN no son iguales");return;}
  const h=await huella(p1);
  if(S.pinH&&h!==S.pinH){toast("PIN incorrecto");$("pin1").value="";return;}
  if(!S.pinH){S.pinH=h;}
  PINOK=h;try{localStorage.setItem("extras_pin",h);}catch(e){}
  closeModal();pintarTodo();await store.save(true);toast("✓ Listo, ya podés asignar");
}


/* ---------- lógica ---------- */
const turnoIdx=id=>S.turnos.findIndex(t=>t.id===id);
const turnoDe=pid=>{const g=S.gente.find(x=>x.id===pid);return g?S.turnos.find(t=>t.id===g.t):null;};
const persona=id=>S.gente.find(x=>x.id===id);
const nombre=id=>{const g=persona(id);return g?g.nombre:"—";};
const letra=t=>(t.nombre.replace(/^turno\s*/i,"").trim()||"?").slice(0,2).toUpperCase();
const ausente=(pid,f)=>(S.aus[pid]||[]).some(a=>a.d1<=f&&f<=a.d2);
function trabaja(t,f){const a=parse(t.ref),b=parse(f);const n=Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);return !!t.pat[((n%14)+14)%14];}
const rango=()=>Array.from({length:14},(_,i)=>addD(W0,i));
const activo=f=>S.dias[dowOf(parse(f))];
const trabajan=f=>S.turnos.filter(t=>trabaja(t,f)).sort((a,b)=>(a.j==="noche")-(b.j==="noche"));
const libresT=f=>S.turnos.filter(t=>!trabaja(t,f));
/* Feriados de Costa Rica (fechas fijas + Jueves y Viernes Santo). Sin traslados en 2026 ni 2027. */
const FER_FIJOS={"01-01":"Año Nuevo","04-11":"Juan Santamaría","05-01":"Día del Trabajador","07-25":"Anexión de Guanacaste","08-02":"Virgen de los Ángeles","08-15":"Día de la Madre","08-31":"Día de la Persona Negra","09-15":"Independencia","12-01":"Abolición del Ejército","12-25":"Navidad"};
function pascua(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mes=Math.floor((h+l-7*m+114)/31),dia=((h+l-7*m+114)%31)+1;return ymd(new Date(y,mes-1,dia));}
function feriado(f){const fx=FER_FIJOS[f.slice(5)];if(fx)return fx;const p=pascua(+f.slice(0,4));if(f===addD(p,-3))return "Jueves Santo";if(f===addD(p,-2))return "Viernes Santo";return "";}
const ferTag=f=>{const n=feriado(f);return n?`<span class="fer">🎉 Feriado: ${esc(n)}</span>`:"";};
/* Cupo: cuántas personas de extra por jornada (día / noche) en un día. Se puede añadir otro espacio por día. */
const cupo=(f,j)=>(S.cupo||5)+((S.mas||{})[f+"|"+j]||0);
const enJ=(f,j)=>A(f).filter(x=>x.j===j).length;
// Asignaciones del día como lista [{p,j}] (acepta el formato viejo {p,j})
const A=f=>{const v=S.plan[f];if(!v)return [];return (Array.isArray(v)?v:[v]).filter(x=>x&&x.p).map(x=>({p:x.p,j:x.j||S.jDef}));};
const esNadie=f=>!!(S.plan[f]&&S.plan[f].nadie);
