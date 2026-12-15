"use strict";
document.addEventListener("click",e=>{
  const t=e.target.closest("button");if(!t)return;const d=t.dataset;
  if(d.dia){abrirDia(d.dia);return;}
  if(t.id==="bReset"){modalReset();return;}
  if(d.pinok){probarPin();return;}
  if(t.id==="bLink"){const u=location.href.split("#")[0];if(navigator.share)navigator.share({title:"Extras Converting",url:u}).catch(()=>{});else copiar(u);return;}
  if(t.id==="bInst"){if(window.__inst){window.__inst.prompt();window.__inst=null;t.hidden=true;}return;}
  if(d.cambiapin){S.pinH="";PINOK="";pintarTodo();modalPin();return;}
  if(d.salir){YO="";try{localStorage.setItem("extras_yo","");}catch(e){}pintarTodo();return;}
  if(d.close)closeModal();
  if(d.jor&&SH){SH.j=d.jor;pintarDia();}
  if(d.pick&&SH){const f=SH.f,cur=A(f),k=cur.findIndex(x=>x.p===d.pick);
    if(k>=0){cur.splice(k,1);setA(f,cur);store.save();keepScroll(render);pintarDia();toast(`Quitaste a ${nombre(d.pick)}`);}
    else if(enJ(f,SH.j)>=cupo(f,SH.j)){toast(`Ya están los ${cupo(f,SH.j)} de ${SH.j==="dia"?"día":"noche"}. Tocá "+ Añadir otro espacio".`);}
    else{cur.push({p:d.pick,j:SH.j});setA(f,cur);store.save();keepScroll(render);pintarDia();flash(f);
      toast(`✓ ${nombre(d.pick)} va el ${fechaLarga(f).toLowerCase()} ${(JOR[SH.j]||JOR.dia).ic}`);}}
  if(d.mas&&SH){const k=SH.f+"|"+SH.j;S.mas={...(S.mas||{}),[k]:((S.mas||{})[k]||0)+1};store.save();pintarDia();toast("Listo: un espacio más");}
  if(d.nadie!==undefined&&SH){setNadie(SH.f,d.nadie==="1");store.save();keepScroll(render);flash(SH.f);if(d.nadie==="1"){const f=SH.f;closeModal();toast(`🚫 ${fechaLarga(f)}: nadie de extra`);}else pintarDia();}
  if(d.unpick!==undefined&&SH){const cur=A(SH.f),x=cur.splice(+d.unpick,1)[0];setA(SH.f,cur);store.save();keepScroll(render);pintarDia();if(x)toast(`Quitaste a ${nombre(x.p)}`);}
  if(d.swj!==undefined&&SH){const cur=A(SH.f),x=cur[+d.swj];if(x){x.j=x.j==="dia"?"noche":"dia";setA(SH.f,cur);store.save();keepScroll(render);pintarDia();}}
  if(d.reset){S.rolCustom=0;S.jCustom=0;S.turnos.forEach((t,i)=>{t.pat=(i<2?P:Q).slice();t.ref=ANCLA;t.j=i%2?"noche":"dia";});store.save();render();renderAj();toast("Rol estándar restaurado");}
  if(d.reset2){const n={};if(d.reset2==="fut")Object.entries(S.plan).forEach(([f,v])=>{if(f<=HOY())n[f]=v;});S.plan=n;store.save();closeModal();render();toast(d.reset2==="fut"?"Listo: se borró de mañana en adelante":"Listo: se borraron todos los extras");}
  if(d.pat){const[id,i]=d.pat.split("|");const x=S.turnos.find(y=>y.id===id);x.pat[+i]=!x.pat[+i];S.rolCustom=1;store.save();render();}
  if(d.preset){const[id,k]=d.preset.split("|");const x=S.turnos.find(y=>y.id===id);x.pat=(k==="P"?P:Q).slice();S.rolCustom=1;store.save();render();}
  if(d.add){const n=S.gente.filter(g=>g.t===d.add).length+1;S.gente.push({id:"p"+Date.now().toString(36),nombre:letra(S.turnos.find(x=>x.id===d.add))+n,rol:"Operario",t:d.add});store.save();render();}
  if(d.aus)modalAus(d.aus);
  if(d.del){const g=persona(d.del);if(!g)return;
    openModal(`<h3 style="margin:0 0 6px">¿Quitar a ${esc(g.nombre)}?</h3><p class="muted small">También se borran sus extras asignados.</p><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close="1">Cancelar</button><button class="btn primary" data-rm="${g.id}">Quitar</button></div>`);}
  if(d.rm){S.gente=S.gente.filter(x=>x.id!==d.rm);delete S.aus[d.rm];Object.keys(S.plan).forEach(k=>setA(k,A(k).filter(x=>x.p!==d.rm)));store.save();closeModal();render();}
  if(d.addaus){const a1=$("a1").value,a2=$("a2").value||a1;if(!a1){toast("Elegí la fecha");return;}
    (S.aus[d.addaus]=S.aus[d.addaus]||[]).push({d1:a1<=a2?a1:a2,d2:a1<=a2?a2:a1,m:$("am").value.trim()});store.save();modalAus(d.addaus);render();}
  if(d.rmaus){const[p,i]=d.rmaus.split("|");S.aus[p].splice(+i,1);store.save();modalAus(p);render();}
});
render();renderAj();store.init();
// App instalable: service worker (se actualiza sola) y botón de instalar
if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();window.__inst=e;$("bInst").hidden=false;});
// Si la página queda abierta y cambia el día, se vuelve a pintar sola
setInterval(()=>{if(DIA&&DIA!==HOY()){W0=inicioBis(HOY());render();}},60000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&DIA&&DIA!==HOY()){W0=inicioBis(HOY());render();}});
