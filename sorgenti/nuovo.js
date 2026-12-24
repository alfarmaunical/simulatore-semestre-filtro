/* ------------------------------------------------------------------ OGGI, RIPASSO, PROGRESSI, STRUMENTI */
const TABK="sf-tab-v1",SUBK="sf-subj-v1",PLK="sf-plan-v1",RVK="sf-rev-v1",ACTK="sf-act-v1",PAPK="sf-paper-v1",UIK="sf-ui-v1";
const NAVI={oggi:'<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',simula:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',allena:'<path d="M4 5h7v15H5a1 1 0 0 1-1-1zM20 5h-7v15h6a1 1 0 0 0 1-1z"/>',progressi:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'};
const TABS=[["oggi","Oggi"],["simula","Simula"],["allena","Allenati"],["progressi","Progressi"]];
function curTab(){const t=lsGet(TABK);return TABS.some(x=>x[0]===t)?t:"oggi";}
function navHTML(){const t=curTab();return `<nav class="tabs" aria-label="Sezioni"><div class="tabs-in">${TABS.map(([k,n])=>`<button data-act="tab" data-t="${k}" ${k===t?'aria-current="page"':""}><svg viewBox="0 0 24 24" aria-hidden="true">${NAVI[k]}</svg><span>${n}</span></button>`).join("")}</div></nav>`;}
function targets(){const p=lsGet(PLK);if(p&&Array.isArray(p.subs)&&p.subs.length)return ORDER.filter(s=>p.subs.includes(s));const r=lsGet(PGKEY);if(r&&r.v){const x=ORDER.filter(s=>r.v[s]==null);if(x.length)return x;}return ORDER.slice();}
function curS(){const s=lsGet(SUBK);return SUBJ[s]?s:targets()[0];}
function subjSeg(){const s=curS();return `<div class="subj-seg" role="group" aria-label="Materia">${ORDER.map(x=>`<button class="${SUBJ[x].cls}" data-act="subj" data-s="${x}" aria-pressed="${x===s}">${ICON[x]}<span>${esc(sname(x))}</span></button>`).join("")}</div>`;}
/* giorni di calendario locali */
function dayN(ts){const d=new Date(ts);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);}
const today=()=>dayN(Date.now());
function markAct(){const a=lsGet(ACTK)||{};const t=today();a[t]=(a[t]||0)+1;Object.keys(a).forEach(k=>{if(+k<t-60)delete a[k];});lsSet(ACTK,a);}
function actDays(){const D=new Set(Object.keys(lsGet(ACTK)||{}).map(Number));P.attempts.forEach(a=>D.add(dayN(a.date)));return D;}
function streak(){const D=actDays();let t=today(),n=0;if(!D.has(t))t--;while(D.has(t)){n++;t--;}return n;}

/* ripasso dilazionato: una domanda sbagliata o lasciata in bianco torna il giorno dopo e, se è giusta, ancora dopo 3 giorni; poi è chiusa.
   Con 18 giorni e circa 13 errori a prova, più ritorni di così creano un arretrato che nessuno smaltisce. */
const GAPS=[1,3];
function boxOf(st){return st[4]!=null?st[4]:st[1]>0?(st[1]>=st[2]?0:2):null;}
function dueDay(st){const b=boxOf(st);if(b==null||b>=GAPS.length)return Infinity;const d=dayN(st[3]),x=dayN(+APP2)-1;return d<x?Math.min(d+GAPS[b],x):d+GAPS[b];}
function isDue(st){return dueDay(st)<=today();}
function dueList(s){return BY[s].filter(q=>isDue(qstat(q.id))).sort((a,b)=>{const x=qstat(a.id),y=qstat(b.id);return dueDay(x)-dueDay(y)||boxOf(y)-boxOf(x)||(y[1]-y[2])-(x[1]-x[2]);});}
function learnStats(s){let run=0,done=0;BY[s].forEach(q=>{const b=boxOf(qstat(q.id));if(b==null)return;if(b>=GAPS.length)done++;else run++;});return {run,done};}

/* stima: media pesata delle ultime 6 simulazioni complete (contano di più le recenti), senza la prova ufficiale di cui si conoscono le risposte */
function realSims(s){return P.attempts.filter(a=>a.s===s&&a.mode==="exam"&&!a.uff&&(!a.fix||a.paper)&&(a.min||EXAM.minutes)<=EXAM.minutes);}
// scenari C e D e simulazioni difficili non contano: hanno un'altra taratura
function fcSims(s){return realSims(s).filter(a=>!a.hard&&a.sc!=="C"&&a.sc!=="D");}
function forecast(s){const L=fcSims(s).slice(-6);if(L.length<3)return {n:L.length};let W=0,m=0;L.forEach((a,i)=>{const w=i+1;W+=w;m+=w*a.score;});m/=W;let v=0;L.forEach((a,i)=>{v+=(i+1)*(a.score-m)**2;});const sd=Math.max(1.5,Math.sqrt(v/W));
  return {n:L.length,m,lo:Math.max(0,m-sd),hi:Math.min(EXAM.max,m+sd),k:m-sd>=EXAM.pass?"ok":m+sd<EXAM.pass?"bad":"mid"};}
const FCT={ok:"Sopra il 18",mid:"In bilico",bad:"Sotto il 18"};
function r1(x){return fmt(Math.round(x*10)/10);}
function forecastHTML(){const T=targets(),pg=lsGet(PGKEY);
  let h=`<section class="panel stack"><div><h2>A che punto sei</h2><p class="muted small">Stima dalle ultime simulazioni di livello d'esame (non contano quelle difficili e gli scenari C e D). Non è una previsione del voto vero.</p></div><div class="fc">`;
  ORDER.forEach(s=>{const f=forecast(s),v=pg&&pg.v?pg.v[s]:null;const done=v!=null&&!T.includes(s);
    h+=`<div class="fc-row ${SUBJ[s].cls}"><div class="fc-h"><b>${esc(sname(s))}</b>${done?`<span class="pill ok">Superato: ${fmt(v)}</span>`:f.m!=null?`<span class="pill ${f.k==="mid"?"warn":f.k}">${FCT[f.k]}</span>`:`<span class="pill neutral">${f.n}/3 simulazioni</span>`}</div>
    ${done?"":f.m!=null?`<div class="fc-bar" role="img" aria-label="Tra ${r1(f.lo)} e ${r1(f.hi)} su 31"><i style="left:${f.lo/31*100}%;width:${Math.max(2,(f.hi-f.lo)/31*100)}%"></i><u style="left:${f.m/31*100}%"></u><s style="left:${18/31*100}%"></s></div><small class="muted">Di solito fai tra <b>${r1(f.lo)}</b> e <b>${r1(f.hi)}</b></small>`:`<small class="muted">Servono ${3-f.n} simulazion${3-f.n===1?"e":"i"} per la stima.</small>`}</div>`;});
  h+=`</div>`;
  const v={};let ok=true,any=false;ORDER.forEach(s=>{const p=pg&&pg.v?pg.v[s]:null,f=forecast(s);let x=p!=null?p:null;if(T.includes(s)){if(f.m==null){if(p==null)ok=false;}else{any=true;const y=Math.round(f.m*10)/10;if(y>=EXAM.pass&&(x==null||y>x))x=y;}}v[s]=x;});
  if(ok&&any){const g=pgScore(v);h+=`<p class="fc-tot">Se l'11 gennaio andasse come nelle tue simulazioni: ${g.n?`<b>${fmt(g.pts)} punti</b>, ${PGF[g.n].toLowerCase()} (${g.n} esam${g.n===1?"e":"i"} superat${g.n===1?"o":"i"})`:"<b>nessun esame superato</b>, ma c'è ancora tempo per recuperare"}.</p>`;}
  else if(!pg)h+=`<p class="muted small">Hai già superato qualche esame a dicembre? <button class="linkish" data-act="pgOpen">Inserisci i voti</button> per vedere il punteggio totale.</p>`;
  return h+`</section>`;}

/* piano di oggi */
const simOk=a=>a.mode==="exam"&&(!a.fix||a.paper)&&a.correct+a.wrong>=16;
function rvDay(){const r=lsGet("sf-rvd-v1");return r&&r.d===today()?r:{d:today(),n:0};}
function focusS(){const T=targets(),t=today();const ex=P.attempts.filter(a=>simOk(a)&&dayN(a.date)===t&&T.includes(a.s));if(ex.length)return ex[ex.length-1].s;
  const last=s=>{const L=realSims(s);return L.length?L[L.length-1].date:0;};
  return T.slice().sort((a,b)=>dayN(last(a)||0)-dayN(last(b)||0)||((forecast(a).m||0)-(forecast(b).m||0)))[0];}
function weakUnit(s){const U=Object.keys(SUBJ[s].units).map(u=>{let n=0,sn=0;BY[s].forEach(q=>{if(String(q.u)!==u)return;n++;if(qstat(q.id)[0])sn++;});return {u,r:sn/(n||1)};});return U.sort((a,b)=>a.r-b.r)[0].u;}
function tasks(){const t=today(),T=targets(),f=focusS(),A=P.attempts.filter(a=>dayN(a.date)===t);const L=[];const left=dayN(+APP2)-t;
  const due=T.map(s=>({s,n:dueList(s).length})).sort((a,b)=>b.n-a.n);const tot=due.reduce((a,x)=>a+x.n,0);
  const dn=rvDay().n,goal=Math.min(left<=2?15:30,dn+tot);
  if(goal){const ok=dn>=goal||!tot;L.push({ok,t:"Ripassa i tuoi errori",d:ok?(tot?"Fatto per oggi. Le altre tornano domani.":"Finito: per oggi non c'è altro da rivedere."):`${dn?`Fatte ${dn} di ${goal}. Ora`:`${goal} domande in tutto. Si parte da`} ${sname(due[0].s)}.`,b:dn?"Continua":"Ripassa",a:"review",x:`data-s="${due[0].s}"`});}
  if(left<=2){const fd=lsGet("sf-form-v1")===t;L.push({ok:fd,t:"Rileggi il formulario",d:"Dieci minuti a materia, senza imparare cose nuove.",b:"Apri",a:"form",x:`data-s="${f}"`});
    L.push({ok:!!(lsGet(ACTK)||{})[t],t:"20 flashcard",d:`Richiamo veloce di ${sname(f)}.`,b:"Inizia",a:"flash",x:`data-s="${f}"`});return L;}
  const day=A.find(a=>a.day),rec=P.attempts.some(a=>a.day&&dayN(a.date)>=t-5);
  if(!P.attempts.length&&!Object.keys(P.qs).length)L.push({ok:false,t:"Prova 5 domande",d:"Due minuti, senza timer e senza registrarti: vedi subito com'è fatto.",b:"Prova",a:"try5",x:`data-s="${f}"`});
  if(left<=6&&T.length>1&&(day||!rec))L.push({ok:!!day,t:"Tre prove di fila",d:"L'11 gennaio le prove sono lo stesso giorno: fai una prova generale con le pause.",b:"Prepara",a:"daySetup",x:""});
  else{const sim=A.find(simOk);
    L.push({ok:!!sim,t:`Una simulazione di ${sname(f)}`,d:sim?`Fatta: ${fmt(sim.score)} su 31.`:`31 domande in 50 minuti, senza interruzioni.`,b:"Inizia",a:"exam",x:`data-s="${f}"`});}
  const g=gapTopics(f)[0];const pr=A.some(a=>a.mode==="practice"&&!a.rv);
  if(g)L.push({ok:pr,t:"Allena il tuo punto debole",d:`${g.t.n} (${sname(f)}): ${g.pc}% esatte finora.`,b:"Allenati",a:"practiceTopic",x:`data-s="${f}" data-tp="${g.t.id}"`});
  else{const u=weakUnit(f);L.push({ok:pr,t:"Un argomento che hai visto poco",d:`${SUBJ[f].units[u]} (${sname(f)}), 15 domande con correzione subito.`,b:"Allenati",a:"unitGo",x:`data-s="${f}" data-u="${u}"`});}
  return L;}
function todayHTML(){const dd=dayN(+APP2)-today(),T=targets(),L=dd>0?tasks():[],sk=streak(),dn=L.filter(x=>x.ok).length;
  let h=`<section class="panel today"><div class="cd">${dd>0?`<b>${dd}</b><span>giorn${dd===1?"o":"i"} al 2° appello<small>lunedì 11 gennaio, ore 11</small></span>`:dd===0?`<span class="cd-t">È oggi: in bocca al lupo!</span>`:`<span class="cd-t">Il 2° appello è passato</span>`}${sk>1?`<em>${sk} giorni di fila</em>`:""}</div>
  ${dd===0?`<p>Oggi niente domande nuove. Se ti tranquillizza, dai solo un'occhiata al formulario.</p><div><button class="btn" data-act="form" data-s="${T[0]}">Apri il formulario</button></div></section>`:dd<0?`<p class="muted">Le prove e le esercitazioni restano qui se vuoi continuare ad allenarti.</p></section>`:""}`;if(dd<=0)return h;
  h+=`<div class="row pl"><span class="muted small">Prepari:</span>${ORDER.map(s=>`<button class="chipb ${SUBJ[s].cls}" data-act="target" data-s="${s}" aria-pressed="${T.includes(s)}">${esc(sname(s))}</button>`).join("")}</div>
  <div class="task-h"><h2>Il tuo piano di oggi</h2><span class="mono muted">${dn}/${L.length}</span></div><ol class="tasks">`;
  L.forEach(x=>{h+=`<li class="${x.ok?"done":""}"><span class="tick" aria-hidden="true">${x.ok?"✓":""}</span><div><b>${esc(x.t)}</b><p>${esc(x.d)}</p></div>${x.b&&!x.ok?`<button class="btn small primary" data-act="${x.a}" ${x.x}>${x.b}</button>`:""}</li>`;});
  h+=`</ol>${dd<=2?`<p class="note">Da qui alla prova niente simulazioni lunghe: consolida quello che sai già e dormi bene.</p>`:""}</section>`;return h;}

/* sezione Simula */
function simRow(a,s,t,d,x){x=x||{};return `<button class="sim-row ${x.main?"main":""}" data-act="${a}" data-s="${s}" ${x.off?"disabled":""}><span><b>${t}</b><small>${d}</small></span><i aria-hidden="true">›</i></button>`;}
function simulaHTML(){const s=curS(),st=subjStats(s),ew=Math.min(31,everWrong(s).length),sc=lsGet("sf-scen-v1")||"B",pp=lsGet(PAPK);
  let h=`${subjSeg()}<section class="panel stack ${SUBJ[s].cls} simbox"><div><h2>${esc(SUBJ[s].name)}</h2><p class="muted small">21 a risposta multipla e 10 a completamento, 50 minuti. Esatta +1, errata −0,1, omessa 0. Si supera con 18.${st.at.length?` Finora ${st.at.length} prov${st.at.length===1?"a":"e"}, migliore ${fmt(st.best)}.`:""}</p></div>`;
  if(pp&&SUBJ[pp.s])h+=`<div class="confirm"><b>Hai una prova di ${esc(sname(pp.s))} su carta.</b><div class="row"><button class="btn primary small" data-act="paperFill">Inserisci le risposte</button><button class="btn ghost small" data-act="paperOpen">Rivedi o ristampa</button></div></div>`;
  h+=`<div class="sims">${simRow("exam",s,"Simulazione d'esame","Un gradino sopra il primo appello. Prima le domande che non hai mai visto",{main:1})}
  ${simRow("examHard",s,"Simulazione difficile","Solo le domande più impegnative")}
  ${simRow("examStile",s,"Stile 1° appello","Lo stesso stile della prova di dicembre")}
  ${simRow("errSim",s,"Solo i miei errori",ew?`${ew} domande che hai sbagliato, a tempo`:"Si attiva dopo i primi errori",{off:!ew})}
  ${simRow("paper",s,"Prova su carta","Stampala, falla a penna come all'esame, poi inserisci le risposte qui")}</div>
  <div class="scen"><h3>Scenari per il 2° appello</h3><div class="scen-tabs" role="radiogroup" aria-label="Scenario">${Object.keys(SCEN).map(k=>`<button class="scen-b ${k===sc?"on":""}" role="radio" aria-checked="${k===sc}" data-act="scenSel" data-sc="${k}"><b>${k} · ${esc(SCEN[k].t)}</b><span>${esc(SCEN[k].d)}</span></button>`).join("")}</div><div><button class="btn primary" data-act="examScen" data-s="${s}">Simula lo scenario ${sc}</button></div></div>
  <div class="scen"><h3>La prova ufficiale del 10 dicembre</h3><div class="row"><button class="btn" data-act="examUff" data-s="${s}">Rifalla a tempo</button><button class="btn" data-act="examFix" data-s="${s}">Correggi la tua</button></div><p class="note">Le soluzioni sono a cura di ALFARMA: per il voto fa fede l'esito pubblicato dal Ministero. Questa prova non entra in graduatoria.</p></div></section>`;
  h+=dayCardHTML();
  const S=[[7,"Livello 1° appello, seconda serie"],[4,"Livello 1° appello, prima serie"],[5,"Livello alto"],[6,"Livello massimo"],[3,"Avanzate"]];
  h+=`<details class="panel links"><summary><h3>Prove fisse da condividere</h3><small class="muted">Uguali per tutti, ognuna con il suo link</small></summary><div class="lk">${S.map(([n,t])=>`<div><b>${t}</b><span>${[["chem","chimica"],["fis","fisica"],["bio","biologia"]].map(([k,f])=>`<a class="${SUBJ[k].cls}" href="simulazioni/serie${n}/${f}/" target="_blank" rel="noopener">${esc(sname(k))}</a>`).join("")}</span></div>`).join("")}</div></details>`;
  return h;}

/* sezione Allenati */
function allenaHTML(){const s=curS(),due=dueList(s).length,ls=learnStats(s),er=errorPool(s).length,g=gapTopics(s)[0];
  let h=`${subjSeg()}<section class="panel stack ${SUBJ[s].cls}"><div class="rv"><div><h2>Ripasso dilazionato</h2><p class="muted">${due?`<b>${due}</b> domand${due===1?"a":"e"} da rivedere oggi.`:ls.run?"Niente in scadenza oggi: torna domani.":"Le domande che sbagli tornano qui il giorno dopo. Se le sai, ricompaiono una volta dopo tre giorni e poi sono chiuse."}</p>${ls.run+ls.done?`<p class="muted small">In ripasso ${ls.run} · imparate ${ls.done}</p>`:""}</div><button class="btn primary" data-act="review" data-s="${s}" ${due?"":"disabled"}>Ripassa${due?" "+Math.min(15,due):""}</button></div>
  <div class="tools"><button data-act="flash" data-s="${s}"><b>Flashcard</b><small>20 carte dai completamenti</small></button><button data-act="form" data-s="${s}"><b>${s==="bio"?"Schemi e numeri":"Formulario"}</b><small>Tutto in una pagina</small></button><button data-act="errors" data-s="${s}" ${er?"":"disabled"}><b>Errori</b><small>${er?er+" ancora aperti":"nessuno, per ora"}</small></button><button data-act="${g?"practiceTopic":"practice"}" data-s="${s}" ${g?`data-tp="${g.t.id}"`:""}><b>${g?"Punto debole":"Su misura"}</b><small>${g?esc(g.t.n):"scegli tu gli argomenti"}</small></button></div></section>
  <section class="panel stack ${SUBJ[s].cls}"><div class="row" style="justify-content:space-between"><div><h2>Argomenti</h2><p class="muted small">Tocca un argomento: 15 domande con correzione immediata.</p></div><button class="btn small" data-act="practice" data-s="${s}">Scegline più di uno</button></div><div class="ulist">`;
  Object.keys(SUBJ[s].units).forEach(u=>{let n=0,sn=0,r=0,w=0;BY[s].forEach(q=>{if(String(q.u)!==u)return;const x=qstat(q.id);n++;if(x[0])sn++;r+=x[2];w+=x[1];});const p=pct(r,r+w),k=r+w<5?"":p<50?"bad":p<75?"mid":"ok";
    h+=`<button class="urow" data-act="unitGo" data-s="${s}" data-u="${u}"><span><b>${esc(SUBJ[s].units[u])}</b><small>viste ${sn} di ${n}${r+w?` · ${p}% esatte`:""}</small></span><span class="um ${k}"><i style="width:${r+w?p:0}%"></i></span></button>`;});
  return h+`</div></section>`;}

/* sezione Progressi */
function chartHTML(s){const L=P.attempts.filter(a=>a.s===s&&a.mode==="exam"&&(!a.fix||a.paper)).slice(-20);if(L.length<2)return "";
  const W=380,H=150,x=i=>34+i*(W-50)/(L.length-1),y=v=>H-22-Math.max(0,v)/31*(H-36);
  return `<figure class="chart ${SUBJ[s].cls}"><figcaption><b>${esc(sname(s))}</b><small class="muted">ultime ${L.length} prove · ultimo ${fmt(L[L.length-1].score)} · migliore ${fmt(Math.max(...L.map(a=>a.score)))}</small></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Andamento dei punteggi di ${esc(sname(s))}">${[0,18,31].map(v=>`<line x1="30" x2="${W-10}" y1="${y(v)}" y2="${y(v)}" class="${v===18?"thr":"gr"}"/><text x="24" y="${y(v)+4}">${v}</text>`).join("")}<polyline points="${L.map((a,i)=>x(i)+","+y(a.score)).join(" ")}"/>${L.map((a,i)=>`<circle cx="${x(i)}" cy="${y(a.score)}" r="5" class="${a.score>=18?"":"f"}"><title>${ago(a.date)}: ${fmt(a.score)}</title></circle>`).join("")}</svg></figure>`;}
function attLabel(a){return a.late?"Prova scaduta":a.mode==="errsim"?"Solo errori":a.mode==="exam"?(a.paper?"Prova su carta":a.fix?"Correzione prova 10/12":a.sc?"Scenario "+a.sc:a.uff?"Prova ufficiale 10/12":a.sa?"Stile 1° appello":a.day?"Tre prove di fila":a.hard?"Difficile":"Simulazione"):a.rv?"Ripasso":"Esercitazione";}
function progHTML(){const tot=answeredTot("all"),ex=P.attempts.filter(a=>a.mode==="exam"&&(!a.fix||a.paper)),ch=ORDER.map(chartHTML).join("");let seen=0;Object.keys(P.qs).forEach(id=>{if(QI[id]&&P.qs[id][0])seen++;});
  let h=`<section class="kpis"><div><b>${ex.length}</b><span>simulazioni</span></div><div><b>${ex.filter(a=>a.score>=18).length}</b><span>superate</span></div><div><b>${seen}</b><span>domande viste</span></div><div><b>${tot.r+tot.w?pct(tot.r,tot.r+tot.w)+"%":"–"}</b><span>esatte</span></div></section>`;
  h+=forecastHTML();if(ch)h+=`<section class="panel stack"><h2>Andamento</h2>${ch}</section>`;
  h+=gapsSummaryHTML()+boardHTML()+histHTML();return h;}
function histHTML(){const R=lsGet(RVK)||{},all=P.attempts.slice().reverse(),hist=all.slice(0,view.moreH?60:12);
  let h=`<section class="panel stack"><div class="row" style="justify-content:space-between"><h2>Storico</h2>${all.length?`<button class="btn ghost small" data-act="askreset">Azzera progressi</button>`:""}</div>`;
  if(view.confirmReset)h+=`<div class="confirm"><b>Cancellare tutto lo storico e le statistiche delle domande?</b><div class="row"><button class="btn danger" data-act="reset">Sì, azzera</button><button class="btn ghost" data-act="noreset">Annulla</button></div></div>`;
  if(!hist.length)return h+`<p class="muted">Qui trovi tutte le prove che fai, con punteggio e data.</p></section>`;
  h+=`<div class="hlist">${hist.map(a=>{const E=a.mode==="exam";return `<div class="hrow ${SUBJ[a.s].cls}"><span class="tag">${esc(sname(a.s))}</span><div><b>${attLabel(a)}</b><small class="muted">${ago(a.date)} · ${a.correct} esatte, ${a.wrong} errate, ${a.omitted} omesse</small></div><span class="hs ${E?(a.score>=18?"ok":"bad"):""}">${E?fmt(a.score):pct(a.correct,a.correct+a.wrong)+"%"}</span>${R[a.id]?`<button class="btn small" data-act="rev" data-id="${a.id}">Rivedi</button>`:""}</div>`;}).join("")}</div>`;
  if(all.length>hist.length&&!view.moreH)h+=`<div><button class="btn small" data-act="moreH">Mostra altre</button></div>`;
  return h+`<p class="note">Su questo dispositivo puoi rivedere la correzione delle ultime 15 prove.</p></section>`;}
function saveRev(a,ex){const R=lsGet(RVK)||{};R[a.id]={t:a.date,s:ex.s,m:ex.mode,it:ex.items.map(i=>[i.id,i.ord,i.ans,i.ok,i.how||0,Math.round((i.t||0)/1000),i.checked?1:0])};Object.keys(R).sort((x,y)=>R[y].t-R[x].t).slice(15).forEach(k=>delete R[k]);lsSet(RVK,R);}
function openRev(id){const r=(lsGet(RVK)||{})[id],a=P.attempts.find(x=>x.id===id);if(!r||!a)return;const items=r.it.filter(x=>QI[x[0]]).map(x=>({id:x[0],ord:x[1],ans:x[2],ok:x[3],how:x[4]||null,t:x[5]*1000,checked:!!x[6]}));go({name:"result",ex:{s:r.s,mode:r.m,items,opts:{}},a,filter:"all",old:true});}

/* tempo per domanda */
function tickQ(){const ex=view.ex;if(view.name!=="exam"||!ex||ex.submitted)return;const n=Date.now(),it=ex.items[ex.cur];if(ex._t0&&it)it.t=(it.t||0)+Math.min(n-ex._t0,600000);ex._t0=n;}
function timeHTML(ex,a){if(a.fix||a.mode==="practice")return "";const T=ex.items.map((it,i)=>({i:i+1,t:it.t||0,ok:it.ok,k:QI[it.id].t}));const sum=T.reduce((x,y)=>x+y.t,0);if(sum<60000)return "";
  const av=k=>{const L=T.filter(x=>x.k===k);return L.length?L.reduce((x,y)=>x+y.t,0)/L.length:0;};const sl=T.slice().sort((x,y)=>y.t-x.t).slice(0,3).filter(x=>x.t>90000);const lost=T.filter(x=>x.t>150000&&x.ok!==true);
  return `<section class="panel stack"><h3>Come hai usato il tempo</h3><div class="counts"><div><b>${fmtTime(sum/T.length)}</b><span>media a domanda</span></div><div><b>${fmtTime(av("mc"))}</b><span>multipla</span></div><div><b>${fmtTime(av("fill"))}</b><span>completamento</span></div></div>${sl.length?`<p class="muted">Le più lente: ${sl.map(x=>`la ${x.i} (${fmtTime(x.t)}${x.ok===true?", esatta":x.ok===false?", errata":", omessa"})`).join(", ")}.</p>`:""}${lost.length>1?`<p class="muted">Su ${lost.length} domande hai speso più di due minuti e mezzo senza prendere il punto: all'esame segnale e passa oltre, ci torni alla fine.</p>`:""}</section>`;}

/* flashcard */
function startFlash(s){const D=BY[s].filter(q=>q.t==="fill"&&!q.uf);const L=shuffle(D).map(q=>{const st=qstat(q.id);return [isDue(st)?-1:stale(q),q];}).sort((a,b)=>a[0]-b[0]).slice(0,20).map(x=>x[1].id);addRecents(s,L);go({name:"flash",s,L,i:0,rev:false,ok:0,ko:[]});}
function flashHTML(){const v=view,s=v.s,n=v.L.length;let h=`<div class="wrap stack ${SUBJ[s].cls}"><div><button class="btn ghost back" data-act="home">← Esci</button></div>`;
  if(v.i>=n)return h+`<section class="panel stack fl-end"><p class="eyebrow">Flashcard di ${esc(sname(s))}</p><h2>${v.ok} su ${n} le sapevi</h2><p class="muted">${v.ko.length?"Quelle da rivedere tornano domani nel ripasso dilazionato.":"Tutte giuste: ottimo."}</p>${v.ko.length?`<ul class="ko">${v.ko.map(id=>`<li>${esc(QI[id].q)} <b>${esc(QI[id].c[0])}</b></li>`).join("")}</ul>`:""}<div class="row"><button class="btn primary" data-act="flash" data-s="${s}">Altre 20 carte</button><button class="btn" data-act="home">Fine</button></div></section></div>`;
  const q=QI[v.L[v.i]];
  return h+`<div class="fl-top"><div class="bar-track"><div class="bar-fill" style="width:${v.i/n*100}%"></div></div><span class="mono">${v.i+1}/${n}</span></div><section class="panel flash" ${v.rev?"":'data-act="flip"'}><p class="eyebrow">${esc(SUBJ[s].units[q.u])}</p><p class="qtext">${esc(q.q)}</p>${v.rev?`<div class="fl-a"><b>${esc(q.c[0])}</b><p>${esc(q.e)}</p></div>`:`<p class="muted">Rispondi a mente, poi gira la carta.</p>`}</section>
  <div class="fl-b">${v.rev?`<button class="btn bad" data-act="flNo">Da rivedere</button><button class="btn good" data-act="flOk">La sapevo</button>`:`<button class="btn primary" data-act="flip">Gira la carta</button>`}</div></div>`;}
function flashGrade(ok){const v=view,id=v.L[v.i];recordAnswer(QI[id],ok);if(ok)v.ok++;else v.ko.push(id);v.i++;v.rev=false;save();if(v.i===v.L.length)markAct();render();window.scrollTo(0,0);}

/* formulario */
function formHTML(){const s=view.s;return `<div class="wrap stack ${SUBJ[s].cls}"><div class="row noprint" style="justify-content:space-between"><button class="btn ghost back" data-act="home">← Torna indietro</button><button class="btn small" data-act="print">Stampa</button></div><header class="page-head"><h1>${s==="bio"?"Schemi e numeri di Biologia":"Formulario di "+esc(sname(s))}</h1></header>${subjSeg().replace(/data-act="subj"/g,'data-act="form"').replace('class="subj-seg"','class="subj-seg noprint"')}
  <div class="form-g">${FORM[s].map(([t,R])=>`<section class="panel"><h3>${esc(t)}</h3><dl>${R.map(([a,b,c])=>`<div><dt>${esc(a)}</dt><dd><b>${esc(b)}</b>${c?`<small>${esc(c)}</small>`:""}</dd></div>`).join("")}</dl></section>`).join("")}</div></div>`;}

/* prova su carta */
function newPaper(s){const L=buildExam(s);const p={s,t:Date.now(),it:L.map(q=>[q.id,q.t==="mc"?optOrder(q):null])};lsSet(PAPK,p);addRecents(s,L.map(q=>q.id));return p;}
function paperHTML(){const p=lsGet(PAPK);if(!p)return `<div class="wrap"><button class="btn" data-act="home">← Torna indietro</button></div>`;const s=p.s,I=p.it.filter(x=>QI[x[0]]);
  let h=`<div class="wrap stack paperwrap"><div class="stack noprint"><div><button class="btn ghost back" data-act="home">← Torna indietro</button></div><section class="panel stack"><h2>Prova di ${esc(sname(s))} su carta</h2><p class="muted">Stampala o salvala in PDF, falla a penna in 50 minuti, poi inserisci qui le risposte: la correzione è automatica. Se la stampa non parte, apri il sito in Chrome o Safari invece che da Instagram.</p><div class="row"><button class="btn primary" data-act="print">Stampa la prova</button><button class="btn" data-act="paperFill">Inserisci le risposte</button><button class="btn ghost" data-act="paperNew" data-s="${s}">Generane un'altra</button></div></section></div>
  <div class="paper"><header><div><b>ALFARMA</b> · Simulazione del semestre filtro</div><h1>${esc(SUBJ[s].name)}</h1><p>31 domande · 50 minuti · esatta +1, errata −0,1, omessa 0 · si supera con 18</p><p class="pn">Nome ______________________________ Data ______________</p></header>`;
  I.forEach(([id,ord],i)=>{const q=QI[id];if(i===0)h+=`<h2>Risposta multipla</h2>`;if(q.t==="fill"&&QI[(I[i-1]||I[0])[0]].t==="mc")h+=`<h2>Completamento</h2>`;h+=`<div class="pq"><p><b>${i+1}.</b> ${esc(q.q)}</p>${ord?`<ol type="A">${ord.map(o=>`<li>${esc(q.o[o])}</li>`).join("")}</ol>`:`<p class="pl">Risposta: ______________________________</p>`}</div>`;});
  return h+`</div></div>`;}

/* segnala un errore */
function reportHTML(){const r=view.rep;if(!r)return "";const q=QI[r.id];
  return `<div class="overlay" data-act="repClose"><div class="dialog stack" role="dialog" aria-modal="true" aria-label="Segnala un errore">${r.done?`<h3>${r.done==="ok"?"Grazie, segnalazione inviata":"Invio non riuscito"}</h3><p class="muted">${r.done==="ok"?"La controlliamo e, se serve, correggiamo la domanda.":"Controlla la connessione e riprova tra poco."}</p><button class="btn primary" data-act="repClose">Chiudi</button>`:`<h3>Cosa non va in questa domanda?</h3><p class="muted small">${esc(q.q.slice(0,140))}${q.q.length>140?"…":""}</p><div class="row">${["Risposta sbagliata","Testo poco chiaro","Sinonimo non accettato","Altro"].map(k=>`<button class="chipb" data-act="repKind" data-k="${k}" aria-pressed="${r.k===k}">${k}</button>`).join("")}</div><textarea id="rep-n" maxlength="300" rows="3" placeholder="Spiega in breve (facoltativo). Non scrivere dati personali.">${esc(r.n||"")}</textarea><div class="row"><button class="btn primary" data-act="repSend" ${r.k&&!r.busy?"":"disabled"}>${r.busy?"Invio…":"Invia"}</button><button class="btn ghost" data-act="repClose">Annulla</button></div>`}</div></div>`;}
function renderRep(){let el=document.getElementById("rep-root");if(!el){el=document.createElement("div");el.id="rep-root";document.body.appendChild(el);}const had=!!el.innerHTML;el.innerHTML=view.ask?askHTML():reportHTML();if(el.innerHTML&&!had){const f=el.querySelector(".btn,.chipb");if(f)f.focus();}}
function repNote(){const t=$("#rep-n");if(t&&view.rep)view.rep.n=t.value;}
async function repSend(){repNote();const r=view.rep;r.busy=true;renderRep();let ok=false;try{const j=await api({act:"segnala",id:r.id,k:r.k,n:(r.n||"").trim()});ok=!!(j&&j.ok);}catch(e){}if(view.rep===r){r.busy=false;r.done=ok?"ok":"no";renderRep();}}
function repBtn(id){return ONLINE?`<button class="linkish rep" data-act="rep" data-id="${esc(id)}">Segnala un errore</button>`:"";}

/* immagine da condividere */
function shareCard(a){const c=document.createElement("canvas");c.width=1080;c.height=1350;const g=c.getContext("2d");const bg=g.createLinearGradient(0,0,700,1350);bg.addColorStop(0,"#0b2846");bg.addColorStop(1,"#164a78");g.fillStyle=bg;g.fillRect(0,0,1080,1350);
  g.strokeStyle="rgba(207,224,241,.10)";g.lineWidth=3;for(let r=0;r<9;r++)for(let q=0;q<8;q++){const cx=q*150+(r%2?75:0),cy=r*165+40;g.beginPath();for(let k=0;k<6;k++){const an=Math.PI/3*k+Math.PI/6;g[k?"lineTo":"moveTo"](cx+86*Math.cos(an),cy+86*Math.sin(an));}g.closePath();g.stroke();}
  const T=(t,y,f,col)=>{g.font=f;g.fillStyle=col;g.textAlign="center";g.fillText(t,540,y);};
  const im=document.createElement("img");im.src=LOGO;return new Promise(res=>{const draw=()=>{try{g.drawImage(im,400,90,280,280*im.naturalHeight/im.naturalWidth);}catch(e){}
    T("Simulatore Semestre Filtro",400,"700 44px Quicksand,sans-serif","#cfe0f1");T(sname(a.s),500,"700 76px Quicksand,sans-serif","#ffffff");
    g.lineWidth=34;g.strokeStyle="rgba(255,255,255,.14)";g.beginPath();g.arc(540,800,215,0,7);g.stroke();g.lineCap="round";g.strokeStyle=a.score>=18?"#5fe0a0":"#f4c542";g.beginPath();g.arc(540,800,215,-Math.PI/2,-Math.PI/2+Math.max(.02,Math.min(1,a.score/31))*2*Math.PI);g.stroke();
    T(fmt(a.score),835,"700 130px 'JetBrains Mono',monospace","#ffffff");T("su 31",900,"600 40px Figtree,sans-serif","#cfe0f1");
    T(attLabel(a)+" · "+a.correct+" esatte, "+a.wrong+" errate",1120,"600 38px Figtree,sans-serif","#cfe0f1");T("alfarmaunical.github.io/simulatore-semestre-filtro",1205,"700 36px Figtree,sans-serif","#ffffff");T("@alfarmaunical",1275,"600 36px Figtree,sans-serif","#9fc3e8");
    c.toBlob(b=>res(b),"image/png");};im.onload=draw;im.onerror=draw;if(im.complete&&im.naturalWidth)draw();});}
async function doShare(){const a=view.a;const b=await shareCard(a);if(!b)return;const f=new File([b],"simulazione-"+a.s+".png",{type:"image/png"});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return;}}catch(e){if(e&&e.name==="AbortError")return;}
  const u=URL.createObjectURL(b);const l=document.createElement("a");l.href=u;l.download=f.name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);}

/* aspetto */
function applyUI(){const u=lsGet(UIK)||{};const r=document.documentElement;if(u.th)r.dataset.theme=u.th;else delete r.dataset.theme;r.classList.toggle("big",!!u.big);}
function uiHTML(){const u=lsGet(UIK)||{};return `<div class="ui"><button data-act="theme">Tema: ${u.th==="dark"?"scuro":u.th==="light"?"chiaro":"automatico"}</button><button data-act="big" aria-pressed="${!!u.big}">Testo ${u.big?"normale":"più grande"}</button>${installEvt?`<button data-act="install">Installa l'app</button>`:""}</div>`;}
let installEvt=null;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e;if(view.name==="home"&&!view.who)render();});
/* esercitazioni: ogni risposta verificata si salva subito */
function checkNow(ex){const it=ex.items[ex.cur];checkItem(it);it.checked=true;if(!it.rec){it.rec=true;recordAnswer(QI[it.id],it.ok);if(ex.mode==="review"){const r=rvDay();r.n++;lsSet("sf-rvd-v1",r);}save();}}
/* prova a tempo scaduta mentre si era altrove */
function isLate(dr){return !!dr.timed&&examLeft(dr)<=0;}
function lateFix(dr){lsSet(DKEY,null);if(dr.opts&&dr.opts.day){delete dr.opts.day;lsSet(YKEY,null);}dr.mode="late";dr.pid=null;dr._t0=null;view={name:"exam",ex:dr};pushNav();submitExam();}
const STARTS=["exam","examHard","examUff","examStile","examScen","examFix","errSim","paperFill","dayStart"];
function askHTML(){const k=view.ask;return `<div class="overlay" data-act="repClose"><div class="dialog stack" role="alertdialog" aria-modal="true" aria-label="${esc(k.msg)}"><h3>${esc(k.msg)}</h3><p class="muted">${esc(k.d)}</p><div class="row">${k.go?`<button class="btn primary" data-act="resume">Riprendi quella</button><button class="btn" data-act="askYes">Inizia la nuova</button>`:`<button class="btn primary" data-act="repClose">Ho capito</button>`}</div></div></div>`;}
/* focus: dopo ogni ridisegno torna sul controllo appena usato; nelle finestre resta dentro */
function focusKey(){const e=document.activeElement;if(!e||!e.dataset||!e.dataset.act)return null;return {a:e.dataset.act,d:JSON.stringify(e.dataset)};}
function focusBack(k){if(!k||document.activeElement!==document.body)return;const L=[...document.querySelectorAll(`#app [data-act="${k.a}"]`)].filter(e=>!e.disabled);const e=L.find(x=>JSON.stringify(x.dataset)===k.d)||(L.length===1?L[0]:k.a==="check"?document.querySelector("#app [data-act=next]"):null);if(e)e.focus({preventScroll:true});}
function trapTab(e){const D=[...document.querySelectorAll(".overlay .dialog")].pop();if(!D)return false;const F=[...D.querySelectorAll("button,input,textarea,a[href]")].filter(x=>!x.disabled&&x.offsetParent);if(!F.length)return false;const i=F.indexOf(document.activeElement);if(i<0||(e.shiftKey&&i===0)||(!e.shiftKey&&i===F.length-1)){e.preventDefault();F[e.shiftKey?(i<=0?F.length-1:0):0].focus();}return true;}
function actNew(a,d){const ex=view.ex;
  if(STARTS.includes(a)){const dr=lsGet(DKEY);if(dr&&dr.items&&!isLate(dr)&&dr.items.some(i=>i.ans!=null)){view.ask={go:1,a,ds:Object.assign({},d),msg:`Hai una prova di ${sname(dr.s)} a metà`,d:"Se ne inizi un'altra, le risposte che hai dato si perdono."};renderRep();return true;}}
  switch(a){
  case "askYes":{const k=view.ask;view.ask=null;renderRep();lsSet(DKEY,null);act(k.a,k.ds);return true;}
  case "resume":view.ask=null;renderRep();return false;
  case "lateFix":{const dr=lsGet(DKEY);if(dr)lateFix(dr);return true;}
  case "try5":{const L=shuffle(BY[d.s].filter(q=>(q.sa||q.lv===2)&&!q.uf));const M=L.filter(q=>q.t==="mc").slice(0,4).concat(L.filter(q=>q.t==="fill").slice(0,1));startExam(d.s,M,"practice");return true;}
  case "tab":lsSet(TABK,d.t);if(view.name==="home"){view={name:"home"};render();window.scrollTo(0,0);}else go({name:"home"});return true;
  case "subj":lsSet(SUBK,d.s);render();return true;
  case "target":{let T=targets();T=T.includes(d.s)?T.filter(x=>x!==d.s):T.concat(d.s);if(T.length)lsSet(PLK,{subs:ORDER.filter(s=>T.includes(s))});render();return true;}
  case "review":{const r=rvDay(),k=Math.min(15,Math.max(1,(r.n<30?30:r.n+15)-r.n));const L=dueList(d.s).slice(0,k);if(L.length)startExam(d.s,L,"review");return true;}
  case "unitGo":{const L=pick(BY[d.s].filter(q=>String(q.u)===String(d.u)&&!q.uf),15).sort((x,y)=>x.t===y.t?0:(x.t==="mc"?-1:1));if(L.length)startExam(d.s,L,"practice");return true;}
  case "redoBad":{const L=view.ex.items.filter(i=>i.ok!==true).map(i=>QI[i.id]);if(L.length)startExam(view.ex.s,L,"errors");return true;}
  case "rev":openRev(d.id);return true;
  case "moreH":view.moreH=true;render();return true;
  case "flash":startFlash(d.s);return true;
  case "flip":view.rev=true;render();return true;
  case "flOk":flashGrade(true);return true;
  case "flNo":flashGrade(false);return true;
  case "form":lsSet("sf-form-v1",today());go({name:"form",s:d.s});return true;
  case "print":window.print();return true;
  case "paper":newPaper(d.s);go({name:"paper"});return true;
  case "paperNew":newPaper(d.s);render();return true;
  case "paperOpen":go({name:"paper"});return true;
  case "paperFill":{const p=lsGet(PAPK);if(p){const I=p.it.filter(x=>QI[x[0]]);lsSet(DKEY,null);startExam(p.s,I.map(x=>QI[x[0]]),"exam",{fix:true,paper:true,raw:I.map(x=>x[1])});}return true;}
  case "strike":{const it=ex.items[ex.cur],o=+d.o;it.k=it.k||[];it.k=it.k.includes(o)?it.k.filter(x=>x!==o):it.k.concat(o);if(it.k.includes(o)&&it.ans===o)it.ans=null;persistDraft();render();return true;}
  case "rep":view.rep={id:d.id};renderRep();return true;
  case "repKind":repNote();view.rep.k=d.k;renderRep();return true;
  case "repSend":repSend();return true;
  case "repClose":view.rep=view.ask=null;renderRep();return true;
  case "share":doShare();return true;
  case "theme":{const u=lsGet(UIK)||{};u.th=u.th==="dark"?"light":u.th==="light"?"":"dark";lsSet(UIK,u);applyUI();render();return true;}
  case "big":{const u=lsGet(UIK)||{};u.big=!u.big;lsSet(UIK,u);applyUI();render();return true;}
  case "install":if(installEvt){const e=installEvt;installEvt=null;e.prompt();render();}return true;
  }return false;}
