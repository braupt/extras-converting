"use strict";
window.addEventListener("error",e=>{const b=document.getElementById("errbox");if(b){b.style.display="block";b.textContent="⚠ Error: "+(e.message||e.error)+" — mandale captura a Claude";}});
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parse=f=>{const[y,m,d]=f.split("-").map(Number);return new Date(y,m-1,d);};
const addD=(f,n)=>{const d=parse(f);d.setDate(d.getDate()+n);return ymd(d);};
const DOW=["lun","mar","mié","jue","vie","sáb","dom"], DL=["L","M","X","J","V","S","D"];
const DNOM=["lunes","martes","miércoles","jueves","viernes","sábado","domingo"];
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const MC=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const dowOf=d=>(d.getDay()+6)%7;
const HOY=()=>ymd(new Date());
function toast(t){const e=$("toast");e.textContent=t;e.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display="none",2800);}
function monday(d){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-dowOf(x));return x;}
const keepScroll=fn=>{const y=window.scrollY;fn();window.scrollTo(0,y);};
const fechaLarga=f=>{const d=parse(f);const n=DNOM[dowOf(d)];return `${n[0].toUpperCase()+n.slice(1)} ${d.getDate()} de ${MESES[d.getMonth()]}`;};
const rangoTxt=(a,b)=>{const x=parse(a),y=parse(b);return x.getMonth()===y.getMonth()?`${x.getDate()} al ${y.getDate()} ${MC[y.getMonth()]}`:`${x.getDate()} ${MC[x.getMonth()]} al ${y.getDate()} ${MC[y.getMonth()]}`;};

/* ---------- estado ---------- */
// Ciclo de 14 días desde un lunes. Semana 1: trabaja L M, libre X J, trabaja V S D. Semana 2: solo X J.
const P=[1,1,0,0,1,1,1, 0,0,1,1,0,0,0].map(Boolean), Q=P.map(x=>!x);
// Ancla confirmada: el miércoles 4 nov 2026 trabajan A (día) y B (noche) → ciclo arranca el lunes 26 oct 2026
const ANCLA="2026-10-26";
const ROLES=["Líder","Operario","Asistente"];
const JOR={dia:{ic:"☀️",n:"Día"},noche:{ic:"🌙",n:"Noche"}};
const jo=t=>JOR[t&&t.j]||(t&&turnoIdx(t.id)%2?JOR.noche:JOR.dia);
const SEED=[
 [["Braulio","Líder"],["Ocon","Operario"],["Alex","Operario"],["Mainor","Asistente"]],
 [["Freiser","Líder"],["Kenned","Operario"],["Olger","Operario"],["Diana","Asistente"]],
 [["Jeankarlo","Líder"],["Mateo","Operario"],["Che","Operario"],["La pájara","Asistente"]],
 [["William","Líder"],["Joven","Operario"],["Allan","Asistente"]]
];
let CAL=true,LISTO=false;
let EDIT=false;                 // ¿puede asignar? Solo un líder que puso el PIN en este dispositivo
let YO="";try{YO=localStorage.getItem("extras_yo")||"";}catch(e){}   // "¿Quién sos?" se recuerda solo en este dispositivo
let PINOK="";try{PINOK=localStorage.getItem("extras_pin")||"";}catch(e){}   // huella del PIN ya validado en este dispositivo
const esLider=id=>{const g=persona(id);return !!g&&g.rol==="Líder";};
function actualizarEdit(){EDIT=!!YO&&esLider(YO)&&!!S.pinH&&PINOK===S.pinH;}
// Huella (SHA-256) del PIN: el PIN en sí nunca se guarda
async function huella(pin){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("extras-converting:"+pin));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");}
let S={v:4,cal2:1,descanso:true,horas:12,soloLibres:true,jDef:"dia",roles:{"Líder":true,"Operario":true,"Asistente":true},dias:[1,1,1,1,1,1,1].map(Boolean),turnos:[],gente:[],aus:{},plan:{}};
function aplicarSeed(){
  S.gente=[];S.aus={};S.plan={};
  SEED.forEach((l,ti)=>l.forEach(([n,r],i)=>S.gente.push({id:"p"+ti+"_"+(i+1),nombre:n,rol:r,t:"t"+ti})));
}
(function defaults(){
  const ref=ANCLA;
  S.turnos=[0,1,2,3].map(i=>({id:"t"+i,nombre:"Turno "+"ABCD"[i],pat:(i<2?P:Q).slice(),ref,j:i%2?"noche":"dia"}));
  aplicarSeed();
})();
let DIA="";                     // día que se pintó por última vez (para refrescar al pasar la medianoche)
// Bisemana = ciclo de 14 días del rol 5x2 (empieza en lunes)
function inicioBis(f){const a=parse(ANCLA),b=parse(f);const n=Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);return addD(ANCLA,Math.floor(n/14)*14);}
let W0=inicioBis(ymd(new Date()));   // lunes donde empieza la bisemana que se ve
const OPEN={};
const puedeExtra=g=>!g.rol||S.roles[g.rol]!==false;

/* ---------- guardado ---------- */
function migrar(d){
  if(!d||(d.v!==3&&d.v!==4))return null;
  (d.turnos||[]).forEach((t,i)=>{if(!t.j)t.j=i%2?"noche":"dia";});
  d.v=4;if(!d.jDef)d.jDef="dia";return d;
}
// Compara dos objetos sin importar el orden de las llaves
const canon=o=>JSON.stringify(o,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,x)=>(a[x]=v[x],a),{}):v);
function setLive(cls,txt){$("live").className="live "+cls;$("liveT").textContent=txt;}
function aviso(txt){const a=$("aviso");a.hidden=!txt;a.textContent=txt||"";}
/* Guardado COMPARTIDO: un solo documento ("equipo/extras") que todos leen en vivo.
   Solo quien puede editar (el dueño) escribe; los demás reciben los cambios al instante. */
const fbListo=new Promise(r=>{if(window.FB!==undefined)return r();window.addEventListener("fb-listo",r,{once:true});setTimeout(r,10000);});
