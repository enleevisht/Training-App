/* PeakPlan v12 — datentreue Fortschrittsmessungen und adaptive RUDE-Kalenderverschiebung. */
'use strict';

const WEEKDAYS = ['Mo','Di','Mi','Do','Fr','Sa','So'];
const TYPES = {kraft:'Kraft',boulder:'Bouldern',run:'Laufen',prehab:'Prehab',rest:'Regeneration',other:'Sonstiges'};
const KIND_COLORS = {kraft:'purple',boulder:'lime',run:'blue',prehab:'orange',rest:'',other:''};
const TEMPLATES = {
  rude_a:{name:'RUDE · Einheit A',type:'kraft',duration:105,description:'Exakte Phase-A-Einheit aus dem RUDE-18-Wochen-Plan.',steps:[]},
  rude_b:{name:'RUDE · Einheit B',type:'boulder',duration:105,description:'Exakte Phase-B-Einheit aus dem RUDE-18-Wochen-Plan.',steps:[]},
  rude_accessory:{name:'RUDE · Antagonisten',type:'prehab',duration:50,description:'Die ergänzende Antagonisteneinheit aus dem RUDE-Plan.',steps:[]},
  rude_easy_run:{name:'RUDE · Lockerer Lauf',type:'run',duration:40,description:'Optional 30–45 Minuten locker im Sprechtempo.',steps:[['Lockerer Lauf','30–45 Minuten locker · RPE 3–4 · nicht auf Kosten der Kraftschlüsseleinheiten']]},
  max_limit: {
    name:'Finger-MAX + Limit-Bouldern 50°', type:'kraft',duration:100,
    description:'Qualität vor Volumen. Zuerst gezieltes Aufwärmen, danach Maximalkraft und kurze harte Boulder.',
    steps:[
      ['Aufwärmen','20–25 min progressiv: leichte Boulder, Schulterkontrolle und Fingeraktivierung'],
      ['Fingerboard 15 mm','4–5 × 5 s schwer; 3–4 min Satzpause; keine Wiederholung bis zum Versagen'],
      ['Weighted Pull-ups','4 × 3 Wdh., RPE 8; 3–4 min Pause – nur bei beschwerdefreier Schulter'],
      ['50°-Heimwand','20–30 min schwere Einzelzüge für Outdoor 8A/8B; wenige hochwertige Versuche und lange Pausen'],
      ['Cool-down / Log','5–10 min; Kraftwerte, Projekte, RPE dokumentieren']
    ]
  },
  prehab: {
    name:'Antagonisten + Schulterpflege',type:'prehab',duration:55,
    description:'Kontrollierte Belastung und Bewegungsqualität – nur schmerzfrei.',
    steps:[
      ['Mobilisieren','10 min kontrollierte Schulter- und Brustwirbelsäulenbewegung'],
      ['Außenrotation','3 × 10–12 leicht bis moderat; keine provokanten Positionen'],
      ['Face Pulls','3 × 12 technisch sauber'],
      ['Drückbewegung','3 × 8–12 in schmerzfreier Variante'],
      ['Rumpf','3 × 30–45 s schmerzfreie Stabilisation']
    ]
  },
  intervals: {
    name:'Laufintervalle',type:'run',duration:55,
    description:'Optionale Qualitätseinheit. Nur einplanen, wenn sie den Kraft-/Boulder-Fokus nicht beeinträchtigt.',
    steps:[
      ['Einlaufen','15 min locker + 3 kurze Steigerungen'],
      ['Hauptteil','3 × 8 min zügig, RPE 7–8; 3 min lockeres Traben zwischen den Intervallen'],
      ['Auslaufen','10–15 min sehr locker'],
      ['Log','Distanz, Pace, Herzfrequenz, Gefühl und RPE notieren']
    ]
  },
  finger_volume: {
    name:'Finger-Volumen + Weighted Pull-ups',type:'kraft',duration:85,
    description:'Submaximales Finger-Volumen / Kapazität und Zugkraft. Basis für langfristige Kraftentwicklung.',
    steps:[
      ['Aufwärmen','20 Minuten progressiv mit schmerzfreier Schulter- und Fingeraktivierung'],
      ['Finger-Pickups / Hangboard','4–5 × 8–12 Sekunden kontrolliert bei ungefähr 70–80 % deiner vergleichbaren Maximalbelastung; 2–3 min Pause, nicht bis zum Versagen'],
      ['Weighted Pull-ups','4 × 3–5 Wiederholungen, RPE 7–8, lange Pausen, nur bei beschwerdefreier Schulter'],
      ['Kurzer 50°-Transfer','Optional 10–15 min saubere Züge an der Heimwand, keine Maximalversuche'],
      ['Log','Last, Leiste, Griffart, Haltedauer und Wiederholungen protokollieren']
    ]
  },
  max_transfer: {
    name:'50°-Limit / Power-Transfer',type:'boulder',duration:95,
    description:'Zweite hochwertige Krafteinheit mit gezieltem Transfer auf harte Boulderzüge.',
    steps:[
      ['Aufwärmen','20–25 min stufenweise auf Finger- und Schulterniveau'],
      ['Fingerkraft','4 × 5 s, 15-mm-Leiste, RPE 8–9; lange Pausen'],
      ['50°-Limit','35–45 min schwere Sequenzen an der Heimwand, projektähnliche Griffe und Körperpositionen; lange Pausen'],
      ['Technik-Links','15 min einzelne harte Zugfolgen verbinden, nicht auspowern'],
      ['Log','Griff, Last, Boulder/Grad, Versuche, Schultergefühl']
    ]
  },
  rest: {
    name:'Regeneration / frei',type:'rest',duration:0,
    description:'Geplanter Ruhetag. Bewegung nach Lust und Energie, keine Pflicht.',
    steps:[['Erholung','Optional 15–30 min Spaziergang oder leichte Mobilität']]
  },
  board_volume: {
    name:'Board / Outdoor-Volumen',type:'boulder',duration:125,
    description:'Optionaler Outdoor- oder 50°-Wandtag mit hochwertiger Projektarbeit statt ermüdendem Junk-Volumen.',
    steps:[
      ['Aufwärmen','20 min zunehmend schwere Boulder'],
      ['Qualitätsblock','45–60 min Board oder Outdoor, 3–6 anspruchsvolle Boulder'],
      ['Technik / Volumen','20–30 min kontrolliert unter dem persönlichen Limit'],
      ['Log','Probleme, Grad, Versuche und RPE festhalten']
    ]
  },
  easy_run: {
    name:'Locker laufen',type:'run',duration:70,
    description:'Optionaler lockerer Dauerlauf ohne feste Wochentage – keine unnötige Ermüdung für Fingerkraft und Outdoor-Transfer.',
    steps:[
      ['Locker anlaufen','10 min wirklich entspannt'],
      ['Grundlagenlauf','Insgesamt ca. 10–15 km bei unterhaltungsfähigem Tempo; Distanz bei Bedarf kürzen'],
      ['Log','Distanz, Dauer, mittlere HF und Belastungsgefühl']
    ]
  }
};
const DEFAULT_WEEK = [
  {template:'max_limit',time:'18:00'}, {template:'prehab',time:'18:00'},
  {template:'intervals',time:'18:00'}, {template:'max_transfer',time:'18:00'},
  {template:'rest',time:'18:00'}, {template:'board_volume',time:'11:00'},
  {template:'easy_run',time:'10:00'}
];

function initialState(){return {version:1,week:structuredClone(DEFAULT_WEEK),exceptions:{},logs:{},settings:{alertMinutes:60,exportDays:90,reminderRelease:2,adaptiveEnabled:true,blockStart:dateKey(new Date()),rollingStart:dateKey(new Date()),scheduleMode:'rolling',planMode:'rude',rudeStart:'2026-12-01',rudeTarget:'2027-04-05',rudeCalendarAnchor:'2026-12-01',rudeAutoCalendar:true,recoveryDays:2,trainingTime:'18:00',boardChoice:'home',weakness:'tension',coachMode:'auto',fingerMethod:'nohang',edgeDepth:12,lastIcsSignature:"",lastIcsAt:"",lastIcsCount:0},checkins:{},liveSessions:{},customExercises:[],createdAt:new Date().toISOString()};}
/* v3: Lokaler, transparenter Adaptionsalgorithmus. Keine Cloud, keine Black-Box-Prognose. */
const ADAPTIVE_VERSION = 12;
function historyBefore(date,days=28){
  const start=plusDays(date,-days);
  return Object.entries(state.logs).flatMap(([d,byId])=>{
    if(d>=date||d<start)return [];
    return Object.entries(byId).filter(([,log])=>log?.status==='done').map(([sid,log])=>({date:d,sid,log}));
  }).sort((a,b)=>b.date.localeCompare(a.date));
}
function checks(date){return state.checkins?.[date]||{};}
function numOrNull(x){return x===null||x===undefined||x===''?null:Number.isFinite(Number(x))?Number(x):null;}
function assess(date,type){
  const c=checks(date),h7=historyBefore(date,7),h3=historyBefore(date,3),h2=historyBefore(date,2),h14=historyBefore(date,14);
  const reasons=[];let fatigue=0, level='normal';
  const shoulder=numOrNull(c.shoulder),sleep=numOrNull(c.sleep),energy=numOrNull(c.energy),soreness=numOrNull(c.soreness);
  if(energy!==null&&energy<=3){fatigue+=2;reasons.push('Energie heute niedrig');}
  else if(energy!==null&&energy<=5){fatigue+=1;reasons.push('Energie heute reduziert');}
  if(sleep!==null&&sleep<=4){fatigue+=2;reasons.push('Schlafqualität niedrig');}
  else if(sleep!==null&&sleep<=6){fatigue+=1;reasons.push('Schlafqualität mäßig');}
  if(soreness!==null&&soreness>=7){fatigue+=2;reasons.push('Starker Muskelkater');}
  else if(soreness!==null&&soreness>=5){fatigue+=1;reasons.push('Erhöhter Muskelkater');}
  const isPull=['kraft','boulder'].includes(type);
  const heavyClimb=h2.filter(x=>['kraft','boulder'].includes(x.log.snapshot?.type)&&Number(x.log.rpe)>=8);
  const hardAny=h3.filter(x=>Number(x.log.rpe)>=8);
  if(isPull&&heavyClimb.length){fatigue+=2;reasons.push('Harte Finger-/Boulderbelastung in den letzten 48 h');}
  if(hardAny.length>=2){fatigue+=1;reasons.push('Mehrere harte Einheiten in den letzten 72 h');}
  const recent7=h7.filter(x=>x.log.snapshot?.type!=='rest');
  if(recent7.length>=5){fatigue+=1;reasons.push('Mindestens fünf absolvierte Einheiten in sieben Tagen');}
  const missed=Object.entries(state.logs).some(([d,v])=>d<date&&d>=plusDays(date,-7)&&Object.values(v).some(x=>x?.status==='skipped'));
  if(missed)reasons.push('Ausgefallene Einheiten werden nicht automatisch nachgeholt');
  if(fatigue>=4)level='recovery';else if(fatigue>=2)level='reduced';
  if(isPull&&shoulder!==null&&shoulder>=3){level=shoulder>=6?'recovery':'protect';reasons.unshift('Schulterbeschwerden '+shoulder+'/10: keine maximale Zug-/Fingerbelastung');}
  if(isPull&&shoulder===null&&date<=dateKey(new Date())){if(level==='normal')level='reduced';reasons.unshift('Aktueller Schulterstatus fehlt – zunächst keine maximale Zugbelastung einplanen');}
  if(shoulder!==null&&shoulder>=6&&type==='prehab'){level='recovery';reasons.unshift('Deutliche Schulterbeschwerden: nicht in Schmerz hinein trainieren');}
  if(!h14.length&&!Object.keys(c).length)reasons.push('Noch keine Verlaufsdaten oder Tagesformangaben – Basisprogramm');
  return {level,fatigue,reasons,hasCheckin:Object.keys(c).length>0,shoulder,history:h14};
}
function latestMetric(history,type,key){
  return history.filter(x=>numOrNull(x.log[key])!==null&&(key==='finger'?['max_limit','max_transfer'].includes(x.log.snapshot?.templateId):x.log.snapshot?.type===type)).slice(0,3);
}
function strengthTarget(date,type,key,increment){
  const arr=latestMetric(historyBefore(date,35),type,key);
  if(!arr.length)return {text:'Noch kein vergleichbarer Wert protokolliert – Belastung nach sauberer Technik und RPE 8 wählen.',progress:false};
  const last=Number(arr[0].log[key]);
  const good=arr.length>=2&&arr.slice(0,2).every(x=>x.log.quality==='ziel'&&Number(x.log.rpe)<=8&&numOrNull(x.log.shoulder)!==null&&Number(x.log.shoulder)<=2)
    &&Number(arr[0].log[key])>=Number(arr[1].log[key]);
  const value=(good?last+increment:last);
  return {text:`Letzter dokumentierter Wert: ${last} kg. ${good?`Vorsichtiger nächster Versuch: ${value} kg (+${increment} kg) bei unverändertem Protokoll und RPE ≤ 8.`:`Orientierungswert: ${value} kg nur bei gleicher Griff-/Satz-/Zeitvorgabe; bei hoher RPE reduzieren.`}`,progress:good};
}
function adaptedProgram(base,date){
  return window.PeakCoach?.workout(base,state,date) || base;
}
function adaptiveTag(s){
  if(!s.adaptive)return '';
  const cfg={normal:['lime','Coach · freigegeben'],reduced:['orange','Volumen angepasst'],protect:['orange','Belastungsschutz'],recovery:['red','Regeneration']};
  const [cl,txt]=cfg[s.adaptive.level]||cfg.normal;
  return `<span class="pill ${cl}">${txt}</span>`;
}
function phaseCard(date){
 if(state.settings.planMode==='rude'){
  const p=PeakRude.stage(date,state.settings);
  return `<section class="panel coach-panel"><div class="between"><div><div class="eyebrow">ZIELPROJEKT · RUDE 8B+ · VAL DAONE</div><h2 style="margin:7px 0">${esc(p.name)}</h2></div><span class="pill ${p.deload?'orange':'lime'}">Woche ${p.week}/18</span></div>
  <div class="phase-bar"><div style="width:${Math.min(100,Math.round(p.week/18*100))}%"></div></div>
  <p class="hint" style="margin:10px 0 8px">Originalplan: 18 Wochen · Start ${esc(state.settings.rudeStart)} · Zieltermin ${esc(p.target)} (zunächst angenommen). Alle Trainingstage als 6-Tage-Mikrozyklus vorausgeplant: A → Antagonisten → Ruhe → B → optionaler Lauf → Ruhe. Verschieben möglich. ${p.deload?'Diese Woche ist im Originalplan als Entlastung markiert.':''}</p>
  <button class="button small quiet" data-action="open-coach" data-date="${date}">Exakte Übungen und Steuerung ↗</button></section>`;
 }
 const p=PeakCoach.phase(date,state.settings,state), r=PeakCoach.readiness(state,date,'kraft');
 return `<section class="panel coach-panel"><div class="between"><div><div class="eyebrow">LANGFRISTIGES ZIEL · OUTDOOR 8A → 8B</div><h2 style="margin:7px 0">${esc(p.name)}</h2></div><span class="pill ${p.deload?'orange':'lime'}">${p.stageDone} / ${p.stageSize} Reize</span></div>
 <div class="phase-bar"><div style="width:${Math.round(100*(p.stageDone/p.stageSize))}%"></div></div>
 <p class="hint" style="margin:10px 0 8px">${esc(p.goal)}. Der Trainingsblock entwickelt sich nach dokumentierten Schlüsselreizen statt Kalenderwochen. ${p.deload?'Heute einen leichteren Schlüsselreiz erwägen.':'Kein starrer Zeitraum; berufliche und familiäre Pausen verschieben den Block nicht automatisch.'}</p>
 <div class="coach-mini"><span>Schlüsselreize im aktuellen Zyklus: <strong>${p.index} / 26</strong></span><span>Datenbasis: <strong>${esc(r.confidence)}</strong></span></div>
 <button class="button small quiet" data-action="open-coach" data-date="${date}">Warum dieser Trainingsblock? ↗</button></section>`;
}

function coachInsight(date){
 if(state.settings.planMode==='rude'){
  const p=PeakRude.stage(date,state.settings),current=getSessions(date)[0],slot=PeakRude.calendarSlot(state,date);
  return `<section class="panel coach-insight"><div class="eyebrow">RUDE · MAKROZYKLUS / MIKROZYKLUS</div><h2 style="font-size:18px;margin:7px 0">${esc(current?.title||'RUDE-Plan')}</h2><p class="hint">Woche ${p.week}/18 · ${esc(p.name)}${slot?.microDay?' · Mikrozyklustag '+slot.microDay+'/6':''}. Die Tagesfolge ist vorgeplant; tatsächlich absolvierte und verschobene Einheiten bleiben nachvollziehbar. Kein automatischer Übungstausch.</p><p class="hint">${[1,4,8,12].includes(p.week)?'Diagnostikwoche: 15-mm-M5 je Hand, 10-mm-M5 erst nach Eingewöhnung, Front Lever, Referenz-Crux/Hook; Weighted-Pull-up-3RM in Woche 1/8/12. Tests ersetzen Arbeitssätze und werden verteilt.':'Standardisierte M5-Werte und projektbezogene Versuche dokumentieren. Eine nicht verifizierte Rude-Replik nicht als echtes Projekt simulieren.'}</p><button class="button small quiet" data-action="open-coach" data-date="${date}">Originalübungen A/B ansehen ↗</button></section>`;
 }
 const plan=PeakCoach.decision(state,date,'kraft');
 const names={beibehalten:'Plan beibehalten',reduzieren:'Dosis reduzieren',wiedereinstieg:'Kontrollierter Wiedereinstieg',schutz:'Belastung schützen',pause:'Heute Pause respektieren'};
 return `<section class="panel coach-insight"><div class="between"><div><div class="eyebrow">COACH-ENTSCHEIDUNG · ${esc(niceDate(date,true))}</div><h2 style="font-size:18px;margin:7px 0">${esc(names[plan.strategy]||'Plan prüfen')}</h2></div><span class="pill ${plan.strategy==='beibehalten'?'lime':'orange'}">${plan.mode==='auto'?'Auto':'Manuell'}</span></div>
 <p class="hint" style="margin:9px 0">${esc(plan.why[0])}</p><div class="hint">${plan.diagnosis.key&&plan.mode==='auto'?`Wiederkehrender Hinweis: ${esc(plan.diagnosis.signal)} (${esc(plan.diagnosis.confidence)}).`:'Kein belastbar bestätigtes Defizit – Fokus bleibt auf der Maximalkraft.'}</div>
 <button class="button small quiet" style="margin-top:12px" data-action="open-coach" data-date="${date}">Entscheidung erklären ↗</button></section>`;
}
function openCoach(date){
 if(state.settings.planMode==='rude'){
   const p=PeakRude.stage(date,state.settings), n=PeakCoach.nextSession(state,date),
    a=PeakRude.sample(date,'A',state.settings),b=PeakRude.sample(date,'B',state.settings);
   const explain=x=>`<div class="panel"><strong>${esc(x.title)}</strong>${stepList(x.steps)}</div>`;
   modal=`<h2>RUDE 2027 · Originaltrainingsplan</h2><p class="modal-sub">Woche ${p.week}/18 · ${esc(p.name)} · Zieltermin ${esc(p.target)}</p>
    <div class="panel"><p class="hint">Der Plan entspricht den A-/B-Einheiten aus der vereinbarten Datei PeakPlan_RUDE_2027.json. Sätze, Wiederholungen, Hold-Zeiten, RPE/M5 und Pausen werden separat gezeigt. Originalplan und tatsächlich absolvierte Übungen bleiben unterscheidbar.</p>
    <p class="hint">Nächster Reiz: <strong>${esc(n.title)}</strong> · frühestens ${esc(n.earliest)}. Der 6-Tage-Mikrozyklus wird vollständig vorausgeplant. Verschobene Schlüsseltermine verankern die folgende Tagesfolge neu; ausgefallene Einheiten werden nicht gedoppelt.</p></div>
    <div class="panel"><strong>Makrozyklus · alle Phasen</strong>${PeakRude.phases.map(q=>`<div class="step"><div class="step-index">${esc(q.weeks[0])}–${esc(q.weeks[1])}</div><div><div class="step-name">${esc(q.name)}</div><div class="step-detail">${q.deloadWeeks?.length?'Deload Woche '+q.deloadWeeks.join(', '):q.reducedWeeks?'Reduktion Woche 16 auf 75 %':q.id==='taper'?'Letzte 14 Tage: Taper-Termine und Ruhe':'A- und B-Einheiten gemäß Original'}</div></div></div>`).join('')}</div>
    <div class="panel"><strong>6-Tage-Mikrozyklus · genaue Tagesabfolge</strong>${PeakRude.microcycle.map(q=>`<div class="step"><div class="step-index">${q.day}</div><div><div class="step-name">${esc(q.label)}</div><div class="step-detail">${esc(q.type==='optional'?'Optional, 30–45 Minuten locker':q.type==='rest'?'Ruhetag':q.type==='accessory'?'5 vereinbarte Ausgleichsübungen':'Phasenabhängige Originaleinheit')}</div></div></div>`).join('')}</div>
    ${explain(a)}${explain(b)}<div class="panel"><strong>Antagonisteneinheit – vollständig</strong>${stepList(PeakRude.spec.accessory.exercises.map(x=>[x.exercise,PeakRude.format(x)]))}</div><div class="panel"><strong>Regeln aus dem Originalplan</strong><p class="hint">Bei allen sauberen Sätzen und RPE ≤ 8: nächste vergleichbare Last +1 bis +1,25 kg. Bei RPE 9: halten. Bei mehrfachen Fehlschlägen: −5 bis −10 %. Nur nach aktualisiertem, standardisiertem M5 testen/skalieren. Deload: Wo. 4/8/12 (ca. 55 % Umfang), Wo. 16 reduziert (75 %). Taper in den letzten zwei Wochen. Kein fußloses Campusboard; Schmerz vor Leistung.</p><p class="hint">Rude-Replik zunächst generische Simulation, keine verifizierte Griff-/Bewegungsreplik. Der Originalplan ersetzt keine medizinische Freigabe bei anhaltenden Schulterbeschwerden.</p></div>
    <div class="modal-footer"><button class="button primary" data-action="close-modal">Schließen</button></div>`;render();return;
 }
 const p=PeakCoach.phase(date,state.settings,state), a=PeakCoach.readiness(state,date,'kraft'),plan=PeakCoach.decision(state,date,'kraft');
 modal=`<h2>Dein Trainingscoach</h2><p class="modal-sub">Transparente Heuristik · Zyklus ${p.cycle} · ${p.index}/26 Schlüsselreize</p>
 <div class="panel coach-panel"><strong>${esc(p.name)}</strong><p class="hint" style="margin:8px 0">${esc(p.goal)}. ${esc(p.emphasis)}.</p><p class="hint">Flexibler Block seit ${esc(p.start)} · Übergänge durch absolvierte Schlüsselreize, nicht durch Kalendertage. Pausen werden nicht automatisch nachgeholt.</p></div>
 <div class="subhead">AKTUELLE ENTSCHEIDUNG</div><div class="panel"><strong>${esc(plan.why[0])}</strong><p class="hint" style="margin:8px 0">${esc(plan.why.slice(1).join(" "))}</p><p class="hint">Defizitdaten: ${esc(plan.diagnosis.observations)} unabhängige Selbstberichte. ${esc(plan.diagnosis.reason)}</p></div>
 <div class="subhead">WAS DER COACH BERÜCKSICHTIGT</div><div class="panel"><p class="hint">Aktuelle Belastung, harte Klettereinheiten der letzten 48–72 Stunden, RPE, Tagesform, Schmerzangaben und vergleichbare Lastprotokolle. Datenbasis: ${esc(a.confidence)}. Keine validierte individuelle Verletzungs- oder Leistungsprognose.</p><p class="hint">Flexible Reihenfolge: Finger-MAX/50°-Limit → submaximales Finger-Volumen/Weighted Pull-ups → 50°-Limit/Power. Zwischen Schlüsselreizen sind zunächst zwei volle Erholungstage vorgesehen. Basis-, Maximalkraft- und Transferphase folgen dem Umfang tatsächlich absolvierter Schlüsselreize; die Dosis kann an Tagesform, Schmerzen und Verlauf angepasst werden. Das ist eine Trainerheuristik, kein nachgewiesenes Optimum.</p></div>
 <div class="subhead">STUDIEN & GRENZEN</div><div class="panel">${PeakCoach.SOURCES.map(x=>`<div class="source-entry"><a target="_blank" rel="noopener noreferrer" href="${attr(x.url)}">${esc(x.name)} ↗</a><div class="hint">${esc(x.claim)}</div></div>`).join('')}</div>
 <div class="modal-footer"><button class="button primary" data-action="close-modal">Schließen</button></div>`;render();
}
function checkinPanel(date){
 const c=checks(date),a=PeakCoach.readiness(state,date,'kraft');
 const has=Object.keys(c).length>0;
 return `<div class="panel checkin-panel"><div class="between"><div><div class="subhead" style="margin:0 0 5px">TAGESFORM · ${esc(niceDate(date,true))}</div><strong>${has?`Energie ${esc(c.energy??'–')}/10 · Schlaf ${esc(c.sleep??'–')}/10`:'Noch kein Tagescheck'}</strong><div class="hint" style="margin-top:5px">${has?`Muskelkater ${esc(c.soreness??'–')}/10 · Schulter ${esc(c.shoulder??'–')}/10 · Finger ${esc(c.fingerPain??'–')}/10`:'Ergänzt deine Leistungsdaten und beeinflusst Trainingsintensität.'}</div><div class="hint" style="margin-top:5px">Zeitbudget: ${esc(c.minutesAvailable||'offen')} Minuten · Wunsch: ${esc(c.sessionWish==='light'?'reduziert':c.sessionWish==='off'?'heute frei':c.sessionWish==='return'?'Wiedereinstieg':'normal')}</div></div><button class="button small primary" data-action="open-checkin" data-date="${date}">${has?'Ändern':'Eintragen'}</button></div></div>`;
}
function openCheckin(date){
 const c=checks(date);
 function optionSelect(name,label,values){return `<div class="field"><label>${label}</label><select name="${name}"><option value="">Nicht erfasst</option>${values.map(i=>`<option value="${i}" ${numOrNull(c[name])===i?'selected':''}>${i} / 10</option>`).join('')}</select></div>`;}
 modal=`<h2>Tagesform erfassen</h2><p class="modal-sub">${esc(niceDate(date))} · Lokal auf deinem iPhone.</p><form id="checkin-form" data-date="${date}" class="form-col"><div class="form-grid">${optionSelect('energy','Energie · 10 = top',[1,2,3,4,5,6,7,8,9,10])}${optionSelect('sleep','Schlafqualität · 10 = top',[1,2,3,4,5,6,7,8,9,10])}${optionSelect('soreness','Muskelkater · 10 = stark',[0,1,2,3,4,5,6,7,8,9,10])}${optionSelect('shoulder','Schulterschmerz · 10 = stark',[0,1,2,3,4,5,6,7,8,9,10])}${optionSelect('fingerPain','Fingerschmerz · 10 = stark',[0,1,2,3,4,5,6,7,8,9,10])}</div><div class="form-grid" style="margin-top:12px"><div class="field"><label>Heute verfügbare Zeit</label><select name="minutesAvailable"><option value="">Keine Begrenzung</option>${[30,45,60,90,120,150].map(v=>`<option value="${v}" ${Number(c.minutesAvailable)===v?'selected':''}>${v} Minuten</option>`).join('')}</select></div><div class="field"><label>Mein Wunsch heute</label><select name="sessionWish"><option value="normal" ${c.sessionWish!=='off'&&c.sessionWish!=='light'?'selected':''}>Coach entscheidet</option><option value="light" ${c.sessionWish==='light'?'selected':''}>Heute reduziert</option><option value="off" ${c.sessionWish==='off'?'selected':''}>Heute frei</option><option value="return" ${c.sessionWish==='return'?'selected':''}>Wiedereinstieg nach Pause</option></select></div></div><p class="hint">Warnregel: Ab 3/10 Finger- oder Schulterschmerz entfallen schwere Griff-/Zuglasten. Ab 5/10 wird für entsprechende Einheiten Regeneration vorgeschlagen. Dies ist keine medizinische Diagnostik.</p><div class="modal-footer"><button class="button primary" type="submit">Tagesplan aktualisieren</button><button class="button quiet" type="button" data-action="close-modal">Abbrechen</button></div></form>`;
 render();
}

let state = initialState();
let view = 'today';
let calendarMode = 'month';
let selectedDate = dateKey(new Date());
let calendarAnchor = selectedDate;
let modal = '';
let pendingQuickSessionId = null;
let noticeTimer;

function pad(n){return String(n).padStart(2,'0');}
function dateKey(d){return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;}
function parseDate(s){const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d,12,0,0,0);}
function plusDays(s,n){const d=parseDate(s);d.setDate(d.getDate()+n);return dateKey(d);}
function weekday(s){return (parseDate(s).getDay()+6)%7;}
function monday(s){return plusDays(s,-weekday(s));}
function niceDate(s,short=false){return new Intl.DateTimeFormat('de-DE',short?{day:'numeric',month:'short'}:{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(parseDate(s));}
function monthLabel(s){return new Intl.DateTimeFormat('de-DE',{month:'long',year:'numeric'}).format(parseDate(s));}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function attr(v){return esc(v);}
function id(){return 'custom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);}
function badge(kind){return `<span class="pill ${KIND_COLORS[kind]||''}">${esc(TYPES[kind]||'Training')}</span>`;}
function clone(x){return structuredClone(x);}
function getException(date){return state.exceptions[date] || {added:[],hidden:[]};}
function getSessions(date){
 const idx=weekday(date), spec=state.week[idx], ex=getException(date), oldLog=state.logs[date]?.['weekly-'+idx];
 let result=[];
 // Beim Wechsel von v7 bleiben alte Trainingstage mit Log sichtbar, ohne sie weiter zu wiederholen.
 if(oldLog && ['done','skipped','moved'].includes(oldLog.status)){
  const old=oldLog.plannedSnapshot||oldLog.snapshot;
  if(old)result.push(clone(old));
  else if(spec?.template&&TEMPLATES[spec.template]){
   const t=TEMPLATES[spec.template];result.push({id:'weekly-'+idx,templateId:spec.template,title:t.name,type:t.type,time:spec.time||'18:00',duration:t.duration,description:t.description,steps:clone(t.steps),origin:'legacy'});
  }
 }
 for(const entry of ex.added||[]){
  const raw={...clone(entry),origin:entry.origin||'custom'};
  if(state.logs[date]?.[raw.id]?.status==='moved')continue;
  if(raw.templateId==='rude_accessory'&&!raw.steps?.length)raw.steps=PeakRude.spec.accessory.exercises.map(x=>[x.exercise,PeakRude.format(x)]);
  const saved=state.logs[date]?.[raw.id];
  result.push(saved?.status==='done'?(saved.plannedSnapshot||saved.snapshot||raw):(raw.origin==='coach'?{...adaptedProgram(raw,date),date}:raw));
 }
 // Abgeschlossene automatisch erzeugte Einheiten müssen auch nach dem Training
 // im Kalender bleiben, sonst verschwinden ihre Details und der Live-Satzverlauf.
 for(const [loggedId,completedLog] of Object.entries(state.logs[date]||{})){
  if(completedLog?.status!=='done'||result.some(x=>x.id===loggedId))continue;
  const savedSession=completedLog.plannedSnapshot||completedLog.snapshot;
  if(savedSession?.title&&savedSession?.type)result.push({...clone(savedSession),id:loggedId});
 }
 // In v10 wird der gesamte Rude-Mikrozyklus automatisch für jeden Tag erzeugt.
 // Eigene, bestehende oder abgeschlossene Termine haben Vorrang. Nichts wird in
 // den Trainingslogs überschrieben oder durch ein bloßes Update entfernt.
 if(state.settings.planMode==='rude'&&state.settings.rudeAutoCalendar!==false){
  const generated=PeakRude.automaticSession(state,date);
  // Ein zusätzliches freies Training darf eine unverrichtete RUDE-Schlüsseleinheit nicht unsichtbar machen.
  // Nur explizit geänderte / verschobene / bereits protokollierte Originaltermine unterdrücken sie.
  const keyGenerated=['rude_a','rude_b'].includes(generated?.templateId);
  const overrides=result.some(x=>x.id===generated?.id||x.sourceSessionId===generated?.id||(
    keyGenerated&&x.templateId===generated.templateId));
  const existing=overrides||(!keyGenerated&&result.some(x=>x.type!=='rest'));
  if(generated&&!existing){
   const saved=state.logs[date]?.[generated.id];
   if(saved?.status==='moved'){
    // Verschobener Originaltermin darf nicht am alten Datum wieder auftauchen.
    if(generated.type==='rest')result.push({...generated,id:'rude-recovery-'+date});
   }else result.push(saved?.status==='done'?(saved.plannedSnapshot||saved.snapshot||generated):generated);
  }
 }
 return result.sort((a,b)=>String(a.time).localeCompare(String(b.time)));
}

function getLog(date,sessionId){return state.logs[date]?.[sessionId]||null;}
function activeSessions(date){return getSessions(date).filter(s=>s.type!=='rest'&& !['skipped','moved','done'].includes(getLog(date,s.id)?.status));}
function completed(date){return getSessions(date).filter(s=>getLog(date,s.id)?.status==='done');}
function countDone(days){let n=0;for(let i=0;i<days;i++)n+=completed(plusDays(dateKey(new Date()),-i)).length;return n;}
function allLogs(){return Object.entries(state.logs).flatMap(([date,byId])=>Object.entries(byId).filter(([,log])=>log.status==='done').map(([sid,log])=>({date,sid,log}))).sort((a,b)=>b.date.localeCompare(a.date));}
function getById(date,sid){return getSessions(date).find(s=>s.id===sid);}
function stepList(steps){return (steps||[]).map((s,i)=>`<div class="step"><div class="step-index">${i+1}</div><div><div class="step-name">${esc(s[0])}</div><div class="step-detail">${esc(s[1])}</div></div></div>`).join('');}
function updateState(){writeState().catch(()=>toast('Speichern fehlgeschlagen – bitte Backup exportieren.'));render();}

function openDb(){return new Promise((resolve,reject)=>{const request=indexedDB.open('peakplan-db',1);request.onupgradeneeded=()=>request.result.createObjectStore('data');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
async function readState(){
  try {const db=await openDb();return await new Promise((resolve,reject)=>{const tx=db.transaction('data','readonly');const req=tx.objectStore('data').get('state');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
  catch(e){try{return JSON.parse(localStorage.getItem('peakplan-state')||'null');}catch{return null;}}
}
let stateWriteQueue=Promise.resolve();
function writeState(){
 const snapshot=clone(state);
 const write=async()=>{
  try {const db=await openDb();await new Promise((resolve,reject)=>{
    const tx=db.transaction('data','readwrite');tx.objectStore('data').put(snapshot,'state');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
  });db.close();}
  catch(e){localStorage.setItem('peakplan-state',JSON.stringify(snapshot));}
 };
 // Einzelsätze werden seriell gespeichert; eine ältere Transaktion kann keinen neueren Stand überschreiben.
 stateWriteQueue=stateWriteQueue.then(write,write);
 return stateWriteQueue;
}
function safeState(data){
  if(!data||typeof data!=='object'||data.version!==1||!Array.isArray(data.week)||data.week.length!==7)throw new Error('Ungültige oder inkompatible Sicherungsdatei.');
  return {version:1,week:data.week.map((w,i)=>({template:TEMPLATES[w?.template]?w.template:DEFAULT_WEEK[i].template,time:/^\d\d:\d\d$/.test(w?.time)?w.time:DEFAULT_WEEK[i].time})),exceptions:data.exceptions&&typeof data.exceptions==='object'?data.exceptions:{},logs:data.logs&&typeof data.logs==='object'?data.logs:{},settings:{blockStart:/^\d{4}-\d\d-\d\d$/.test(data.settings?.blockStart||'')?data.settings.blockStart:dateKey(new Date()),rollingStart:/^\d{4}-\d\d-\d\d$/.test(data.settings?.rollingStart||'')?data.settings.rollingStart:dateKey(new Date()),scheduleMode:'rolling',planMode:data.settings?.planMode==='rolling'?'rolling':'rude',rudeStart:/^\d{4}-\d\d-\d\d$/.test(data.settings?.rudeStart||'')?data.settings.rudeStart:'2026-12-01',rudeTarget:/^\d{4}-\d\d-\d\d$/.test(data.settings?.rudeTarget||'')?data.settings.rudeTarget:'2027-04-05',rudeCalendarAnchor:/^\d{4}-\d\d-\d\d$/.test(data.settings?.rudeCalendarAnchor||'')?data.settings.rudeCalendarAnchor:PeakRude.findAnchor({settings:{rudeStart:data.settings?.rudeStart||'2026-12-01'},logs:data.logs||{}}),rudeAutoCalendar:data.settings?.rudeAutoCalendar!==false,recoveryDays:[2,3,4].includes(Number(data.settings?.recoveryDays))?Number(data.settings.recoveryDays):2,trainingTime:/^\d\d:\d\d$/.test(data.settings?.trainingTime||'')?data.settings.trainingTime:'18:00',boardChoice:['moon','kilter','outdoor','home'].includes(data.settings?.boardChoice)?data.settings.boardChoice:'home',weakness:['finger','pull','power','tension','footwork','feet','coordination','tactics'].includes(data.settings?.weakness)?data.settings.weakness:'tension',coachMode:data.settings?.coachMode==='manual'?'manual':'auto',fingerMethod:['nohang','hang'].includes(data.settings?.fingerMethod)?data.settings.fingerMethod:'nohang',edgeDepth:[6,8,10,12,15,20].includes(Number(data.settings?.edgeDepth))?Number(data.settings.edgeDepth):12,alertMinutes:data.settings?.reminderRelease===2&&[0,15,30,60,120].includes(Number(data.settings?.alertMinutes))?Number(data.settings?.alertMinutes):60,exportDays:[30,90,180].includes(Number(data.settings?.exportDays))?Number(data.settings?.exportDays):90,reminderRelease:2,adaptiveEnabled:data.settings?.adaptiveEnabled!==false,lastIcsSignature:String(data.settings?.lastIcsSignature||""),lastIcsAt:String(data.settings?.lastIcsAt||""),lastIcsCount:Number(data.settings?.lastIcsCount||0)},checkins:data.checkins&&typeof data.checkins==='object'&&!Array.isArray(data.checkins)?data.checkins:{},liveSessions:data.liveSessions&&typeof data.liveSessions==='object'&&!Array.isArray(data.liveSessions)?data.liveSessions:{},customExercises:Array.isArray(data.customExercises)?data.customExercises.filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string'&&x.id.startsWith('own-')).slice(0,250):[],createdAt:data.createdAt||new Date().toISOString()};
}
function sessionStart(date,s){
  const start=parseDate(date);
  const [hh,mm]=String(s.time||'18:00').split(':').map(Number);
  start.setHours(hh,mm,0,0);return start;
}
function reminderTime(date,s){return new Date(sessionStart(date,s).getTime()-state.settings.alertMinutes*60000);}
function dateTimeLabel(d){return new Intl.DateTimeFormat('de-DE',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(d);}
function upcomingEvents(days=90,onlyFuture=true){
  const now=new Date(),today=dateKey(now),events=[];
  for(let i=0;i<days;i++){
    const date=plusDays(today,i);
    for(const s of getSessions(date)){
      const status=getLog(date,s.id)?.status;
      if(s.type==='rest'||['skipped','moved','done'].includes(status))continue;
      if(onlyFuture&&sessionStart(date,s).getTime()<=now.getTime())continue;
      events.push({date,s});
    }
  }
  return events.sort((a,b)=>sessionStart(a.date,a.s)-sessionStart(b.date,b.s));
}
function calendarSignature(events){
  const source=JSON.stringify(events.map(({date,s})=>[date,s.id,s.title,s.time,s.duration,s.description,s.steps]));
  let h=2166136261;for(let i=0;i<source.length;i++){h^=source.charCodeAt(i);h=Math.imul(h,16777619);}
  return (h>>>0).toString(16)+'-'+events.length+'-'+state.settings.alertMinutes;
}
function calendarExportStatus(){
  if(!state.settings.lastIcsAt)return 'noch-nicht-exportiert';
  return state.settings.lastIcsSignature===calendarSignature(upcomingEvents(state.settings.exportDays))?'datei-erzeugt':'plan-geaendert';
}
function reminderSummary(){
  const next=upcomingEvents(14)[0];
  if(!next)return '<span class="hint">In den nächsten 14 Tagen ist kein weiteres Training geplant.</span>';
  const alarm=reminderTime(next.date,next.s);
  return `<div class="reminder-preview"><span class="reminder-bell" aria-hidden="true">◷</span><div><div class="reminder-preview-label">NÄCHSTE GEPLANTE ERINNERUNG</div><strong>${esc(dateTimeLabel(alarm))} Uhr</strong><div class="hint" style="margin-top:4px">${esc(next.s.title)} · Beginn ${esc(next.s.time)} Uhr</div></div></div>`;
}
function toast(message){const old=document.querySelector('.toast');if(old)old.remove();const t=document.createElement('div');t.className='toast';t.textContent=message;document.body.appendChild(t);clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>t.remove(),3800);}

function render(){
  const root=document.getElementById('app');
  root.innerHTML=`<div class="app-shell"><header class="topbar"><div class="logo-wrap"><div class="brand-mark">P.</div><div><div class="brand-name">PeakPlan</div><div class="eyebrow">BOULDER · STRENGTH · RUN</div></div></div><div class="top-date">${esc(niceDate(dateKey(new Date()),true))}<br/><span>Dein Trainingscockpit · v12</span></div></header>
  ${view==='today'?renderToday():view==='calendar'?renderCalendar():view==='library'?renderLibrary():view==='progress'?renderProgress():renderSettings()}
  </div><nav class="nav"><div class="nav-inner">${navButton('today','⌂','Heute')}${navButton('calendar','▦','Kalender')}${navButton('library','▤','Übungen')}${navButton('progress','↗','Fortschritt')}${navButton('settings','⚙','Plan & Backup')}</div></nav>
  ${modal?`<div class="modal-backdrop" data-action="close-modal"><section class="modal" role="dialog" aria-modal="true" aria-label="Trainingsdetails">${modal}</section></div>`:''}`;
}
function navButton(k,icon,label){return `<button class="nav-button ${view===k?'active':''}" data-action="nav" data-view="${k}"><span class="nav-icon">${icon}</span>${label}</button>`;}
function rollingSuggestion(date){
 if(state.settings.planMode==='rude'&&state.settings.rudeAutoCalendar!==false){
  const slot=PeakRude.calendarSlot(state,date),sessions=getSessions(date),next=sessions.find(x=>x.type!=='rest')||sessions[0];
  if(!slot)return '<section class="panel"><strong>Außerhalb des Rude-Trainingszeitraums</strong><p class="hint">Start- und Zieltermin unter Plan & Backup bearbeiten.</p></section>';
  const status=slot.phase==='taper'?`Taper · ${slot.taper?.name||'Regeneration'}`:`Mikrozyklus · Tag ${slot.microDay||'–'}/6`;
  const lastHeavy=PeakRude.completed(state,plusDays(date,-1)).at(-1);
  const minDate=lastHeavy?plusDays(lastHeavy.date,Math.max(2,Number(state.settings.recoveryDays)||2)+1):null;
  const conflict=lastHeavy&&date<minDate&&sessions.some(x=>['rude_a','rude_b'].includes(x.templateId)&&!['done','skipped','moved'].includes(getLog(date,x.id)?.status));
  return `<section class="panel rolling-coach"><div class="between"><div><div class="eyebrow">BEREITS VORGEPLANNT · RUDE 8B+</div><h2 style="margin:6px 0 0">${esc(next?.title||'Heute frei')}</h2></div><span class="pill ${slot.key==='rest'?'blue':'lime'}">${esc(status)}</span></div>
  <p class="hint" style="margin:9px 0">${esc(date)} · Phase: ${esc(slot.name)} · Woche ${slot.macroWeek}/18. Der Termin wurde aus dem Original-Mikrozyklus erzeugt. Du kannst ihn öffnen, verschieben oder eine Abweichung dokumentieren.</p>
  ${conflict?`<p class="warning">Erholungskonflikt: Letzte schwere Einheit ${esc(lastHeavy.date)}. Nächster Schlüsselreiz frühestens ${esc(minDate)}. Bitte die manuell gesetzte Einheit verschieben; der automatische Mikrozyklus wird bereits angepasst.</p>`:''}
  ${next?`<button class="button primary" data-action="open-session" data-date="${date}" data-id="${attr(next.id)}">Tagesprogramm ansehen →</button>`:''}
  <button class="button quiet" data-action="free-log" data-date="${date}">Anderes Training erfassen</button></section>`;
 }
 const c=PeakCoach.nextSession(state,date), p=state.settings.planMode==='rude'?{short:PeakRude.stage(date,state.settings).name}:PeakCoach.phase(date,state.settings,state);
 const pending=getSessions(date).some(x=>['max_limit','finger_volume','max_transfer','rude_a','rude_b'].includes(x.templateId)&&!['done','skipped','moved'].includes(getLog(date,x.id)?.status));
 const warning=!c.ready?`<p class="warning">${esc(c.reasons.slice(-1)[0])}</p>`:'';
 return `<section class="panel rolling-coach"><div class="between"><div><div class="eyebrow">DEIN NÄCHSTER SCHLÜSSELREIZ</div><h2 style="margin:6px 0 0">${esc(c.title)}</h2></div><span class="pill ${c.ready?'lime':'orange'}">${c.ready?'Möglich':'Erholung'}</span></div>
 <p class="hint" style="margin:9px 0">${esc(c.reasons.join(' '))} ${c.ready?'Bei fehlendem Tagescheck zunächst das Aufwärmen als Belastungstest nutzen.':''}</p>${warning}
 <p class="hint">Trainingsphase: ${esc(p.short)} · Ziel: ${state.settings.planMode==='rude'?'Rude 8B+ bis April 2027':'Outdoor 8A / langfristig 8B'}. Freie Terminwahl.</p>
 <div class="button-group" style="margin-top:13px">${pending?'<span class="pill lime">Schlüsseleinheit bereits vorgemerkt</span>':c.ready?`<button class="button primary" data-action="schedule-coach" data-date="${date}">Einheit für diesen Tag planen →</button>`:`<button class="button quiet" data-action="open-checkin" data-date="${date}">Tagesform prüfen</button>`}<button class="button quiet" data-action="free-log" data-date="${date}">Anders trainiert? Erfassen</button></div></section>`;
}
function optionalSuggestions(date){
 if(state.settings.planMode==='rude')return `<div class="panel optional-training"><strong>Vollständiger Originalplan automatisch im Kalender</strong><p class="hint" style="margin:8px 0 0">Antagonisten, Ruhe und optionaler lockerer Lauf sind bereits an den jeweiligen Tagen eingeplant. Du kannst Einheiten verschieben, ausfallen lassen oder freie Trainings protokollieren.</p></div>`;
 return `<div class="panel optional-training"><strong>Optional – ohne festen Wochentag</strong><p class="hint" style="margin:8px 0 12px">Leichte Ausgleichsarbeit oder Laufen nur, wenn sie deine Schlüsselreize nicht beeinträchtigen. Zusätzliche Trainingseinheiten werden nie automatisch in den Kalender eingetragen.</p><div class="button-group"><button class="button small quiet" data-action="schedule-optional" data-template="prehab" data-date="${date}">+ Schulter / Antagonisten</button><button class="button small quiet" data-action="schedule-optional" data-template="easy_run" data-date="${date}">+ Locker laufen</button><button class="button small quiet" data-action="schedule-optional" data-template="intervals" data-date="${date}">+ Laufintervalle</button><button class="button small quiet" data-action="schedule-optional" data-template="board_volume" data-date="${date}">+ Outdoor-Projekttag</button></div></div>`;
}
function addScheduledTemplate(date,templateId){
 const t=TEMPLATES[templateId];if(!t||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)){toast('Ungültige Einheit oder Datum.');return;}
 if(['max_limit','finger_volume','max_transfer','board_volume','rude_a','rude_b'].includes(templateId)){
  const separation=Number(state.settings.recoveryDays)||2;
  const booked=Object.entries(state.exceptions||{}).flatMap(([day,ex])=>(ex.added||[]).map(x=>({day,x}))).filter(({day,x})=>
   ['max_limit','finger_volume','max_transfer','board_volume','rude_a','rude_b'].includes(x.templateId)&&
   !['done','skipped','moved'].includes(state.logs?.[day]?.[x.id]?.status)&&
   Math.abs(Math.round((parseDate(date)-parseDate(day))/86400000))<=separation);
  if(booked.length){toast('Zu nah an einer bereits vorgemerkten Schlüsseleinheit. Termin verschieben oder bestehende Einheit bearbeiten.');return;}
  const info=PeakCoach.nextSession(state,date);
  if(!info.ready||(templateId!=='board_volume'&&info.templateId!==templateId)){toast('Aktuell keine Freigabe für diesen schweren Trainingstag. Prüfe Tagesform oder wähle einen späteren Tag.');return;}
 }
 const raw={id:id(),templateId,title:t.name,type:t.type,time:state.settings.trainingTime||'18:00',duration:t.duration,description:t.description,steps:clone(t.steps),origin:'coach'};
 exception(date).added.push(raw);selectedDate=date;calendarAnchor=date;view='calendar';modal='';updateState();toast('Einheit vorgemerkt. Für diesen Tag kannst du die Uhrzeit ändern.');
}
function renderToday(){
 const today=dateKey(new Date()), sessions=getSessions(today), active=activeSessions(today), nextDays=[];
 for(let i=1;i<=30;i++){const d=plusDays(today,i);const plans=activeSessions(d);if(plans.length){nextDays.push({date:d,sessions:plans});if(nextDays.length>=3)break;}}
 const proposed=PeakCoach.nextSession(state,today);
 const headline=active.length?active.map(s=>s.title).join(' + '):(completed(today).length?'Training dokumentiert':state.settings.planMode==='rude'?'Rude-Trainingskalender':'Dein Plan bleibt flexibel');
 const desc=active.length?active.map(s=>`${s.time} Uhr · ${s.duration} Min.`).join(' · '):(completed(today).length?'Der Coach bezieht deine tatsächlich absolvierte Einheit beim nächsten Vorschlag ein.':proposed.ready?'Dein vollständiger Rude-Plan ist automatisch im Kalender vorbelegt.':'Heute ist ein Erholungstag sinnvoll; deine Trainingsphase läuft deshalb nicht davon.');
 const upcoming=nextDays.map(e=>`<div class="timeline-item"><div class="timeline-date">${esc(niceDate(e.date,true))} · ${esc(e.sessions[0].time)}</div><div class="timeline-title">${esc(e.sessions.map(s=>s.title).join(' + '))}</div></div>`).join('');
 const drafts=Object.values(state.liveSessions||{}).filter(x=>x&&x.startedAt&&x.date&&x.sid);
 const liveNotice=drafts.length?`<div class="panel live-resume-banner"><div><strong>● Training läuft · automatisch gespeichert</strong><p class="hint">${esc(drafts[0].snapshot?.title||'Live-Einheit')} · ${esc(niceDate(drafts[0].date,true))}</p></div><button class="button primary" data-action="resume-live" data-date="${attr(drafts[0].date)}" data-id="${attr(drafts[0].sid)}">▶ Fortsetzen</button></div>`:'';
 return `${liveNotice}<section class="hero"><div class="eyebrow">HEUTE · ${esc(niceDate(today))} · OUTDOOR 8A / 8B</div><h1>${esc(headline)}</h1><p>${esc(desc)}</p><div class="button-group"><button class="button primary" data-action="nav" data-view="calendar">Kalender öffnen ↗</button><button class="button" data-action="free-log" data-date="${today}">+ Freies Training</button>${active.length?`<button class="button" data-action="${state.liveSessions?.[liveKey(today,active[0].id)]?'resume-live':'open-session'}" data-date="${today}" data-id="${attr(active[0].id)}">${state.liveSessions?.[liveKey(today,active[0].id)]?'▶ Live fortsetzen':'Einheit ansehen'}</button>`:''}</div></section>
 ${rollingSuggestion(today)}
 ${checkinPanel(today)}
 ${phaseCard(today)}
 ${coachInsight(today)}
 <div class="section-head"><h2>Deine letzten Einheiten</h2><button class="button small quiet" data-action="nav" data-view="progress">Fortschritt →</button></div>
 <div class="cards"><div class="stat-card"><div class="stat-label">Letzte 7 Tage</div><div class="stat-val">${countDone(7)}</div></div><div class="stat-card"><div class="stat-label">Letzte 30 Tage</div><div class="stat-val">${countDone(30)}</div></div></div>
 <div class="section-head"><h2>Heute im Detail</h2><span class="mini">${sessions.length} Eintrag/Einträge</span></div>
 ${sessions.map(s=>sessionCard(today,s)).join('')||'<div class="empty">Keine feste Trainingseinheit geplant. Nutze die Coach-Empfehlung oben oder protokolliere ein freies Training.</div>'}
 <div class="section-head"><h2>Vorgemerkte Termine</h2><span class="mini">Rude: alle Tage vorbelegt</span></div><div class="panel"><div class="timeline">${upcoming||'Keine weiteren festen Termine im Zeitraum.'}</div></div>
 <div class="section-head"><h2>Kalender-Erinnerungen</h2><span class="pill blue">${state.settings.alertMinutes} Min. vorher</span></div>
 <div class="panel">${reminderSummary()}<p class="hint" style="margin:11px 0">Automatisch vorausgeplante Trainings erscheinen im Apple-Kalender-Export. Kein automatischer Hintergrund-Push aus PeakPlan.</p><button class="button quiet" data-action="nav" data-view="settings">Kalender-Erinnerungen einrichten →</button></div>
 <p class="hint" style="margin-top:15px">Evidenzinformierte Trainingsheuristiken, keine medizinische oder validierte individuelle Leistungsprognose.</p>`;
}

function sessionCard(date,s){
  const log=getLog(date,s.id), status=log?.status, hasLive=!!state.liveSessions?.[liveKey(date,s.id)];
  const statusLabel=status==='done'?(log.actualType&&log.actualType!==s.type?'<span class="pill orange">↪ Anders trainiert</span>':'<span class="pill lime">✓ Erledigt</span>'):status==='skipped'?'<span class="pill red">Ausgefallen</span>':status==='moved'?`<span class="pill orange">Verschoben ${log.to?`→ ${esc(niceDate(log.to,true))}`:''}</span>`:'';
  return `<article class="session-card" style="${status==='skipped'||status==='moved'?'opacity:.68;':''}"><div class="session-head"><div><div class="session-meta">${s.type==='rest'?'<span>Ruhetag</span>':`<span>${esc(s.time)} Uhr · ${esc(s.duration)} min</span>`}${s.type!=='rest'?`<span class="meta-reminder">◷ ${esc(dateTimeLabel(reminderTime(date,s)))} Uhr</span>`:''}</div><div class="session-title">${esc(s.title)}</div></div>${badge(s.type)}</div><div class="session-desc">${esc(s.description||'Individuelle Einheit')}</div>${s.adaptive?`<div class="pills" style="margin-bottom:10px">${adaptiveTag(s)}</div>`:''}<div class="between"><div>${statusLabel||(hasLive?'<span class="pill lime">● Läuft · gespeichert</span>':`<span class="mini">${esc((s.steps||[]).length)} Trainingsblöcke</span>`)}</div><button class="button small ${status==='done'?'quiet':'primary'}" data-action="${hasLive?'resume-live':'open-session'}" data-date="${date}" data-id="${attr(s.id)}">${status==='done'?'Details':hasLive?'Weiter tracken':'Programm ansehen'} →</button></div></article>`;
}
function renderCalendar(){
  const today=dateKey(new Date()), first=parseDate(calendarAnchor);
  const start=calendarMode==='month'?monday(dateKey(new Date(first.getFullYear(),first.getMonth(),1))):monday(calendarAnchor);
  const weeks=calendarMode==='month'?Math.ceil(((weekday(dateKey(new Date(first.getFullYear(),first.getMonth(),1))))+new Date(first.getFullYear(),first.getMonth()+1,0).getDate())/7):1;
  const days=Array.from({length:weeks*7},(_,i)=>plusDays(start,i));
  const header=calendarMode==='month'?monthLabel(calendarAnchor):`${niceDate(start,true)} – ${niceDate(plusDays(start,6),true)}`;
  const cells=days.map(d=>{
    const sessions=getSessions(d), nonRest=sessions.filter(s=>s.type!=='rest');
    const states=sessions.map(s=>getLog(d,s.id)?.status==='done'?'done':s.type==='run'?'run':s.type==='rest'?'rest':'training');
    const outside=calendarMode==='month'&&parseDate(d).getMonth()!==first.getMonth();
    return `<button class="day ${outside?'other':''} ${d===selectedDate?'selected':''} ${d===today?'today':''}" data-action="choose-date" data-date="${d}" aria-label="${esc(niceDate(d))}"><span class="daynumber">${parseDate(d).getDate()}</span><span class="dots">${states.slice(0,3).map(t=>`<span class="dot ${t==='training'?'':t}"></span>`).join('')}</span></button>`;
  }).join('');
  const chosen=getSessions(selectedDate);
  return `<div class="between"><div><div class="eyebrow">DEIN PERSÖNLICHER PLAN</div><h1 style="font-size:28px;margin:7px 0 0">Trainingskalender</h1></div><button class="button small quiet" data-action="jump-today">Heute</button></div>
  <div class="calendar-toolbar"><button class="icon-button" data-action="calendar-shift" data-delta="-1" aria-label="Zurück">‹</button><div class="calendar-title">${esc(header)}</div><button class="icon-button" data-action="calendar-shift" data-delta="1" aria-label="Weiter">›</button></div>
  <div class="between" style="margin-bottom:13px"><div class="segmented"><button class="segment ${calendarMode==='week'?'active':''}" data-action="calendar-mode" data-mode="week">Woche</button><button class="segment ${calendarMode==='month'?'active':''}" data-action="calendar-mode" data-mode="month">Monat</button></div><div class="mini"><span class="dot" style="display:inline-block"></span> Boulder/Kraft &nbsp; <span class="dot run" style="display:inline-block"></span> Laufen</div></div>
  <div class="calendar"><div class="calendar-weekdays">${WEEKDAYS.map(d=>`<div class="weekday">${d}</div>`).join('')}</div><div class="calendar-grid">${cells}</div></div>
  ${rollingSuggestion(selectedDate)}
  ${phaseCard(selectedDate)}
  ${coachInsight(selectedDate)}
  ${checkinPanel(selectedDate)}
  <div class="section-head"><h2>${esc(niceDate(selectedDate))}</h2><button class="button small primary" data-action="free-log" data-date="${selectedDate}">+ Training erfassen</button></div>
  ${chosen.map(s=>sessionCard(selectedDate,s)).join('')||'<div class="empty">Dieser Tag ist noch frei. Plane eine Coach-Einheit, wenn es für dich passt.</div>'}
  ${optionalSuggestions(selectedDate)}
  <div class="panel" style="margin-top:12px"><div class="between"><strong style="font-size:13px">Erinnerung 1 Stunde vorher</strong><button class="button small quiet" data-action="nav" data-view="settings">Einrichten →</button></div>${reminderSummary()}<p class="hint" style="margin:8px 0 0">Apple Kalender übernimmt nach dem Import die Erinnerung auch bei geschlossener PeakPlan-App. Bei Änderungen erneut abgleichen.</p></div>`;
}
function renderProgress(){
 const m=PeakMetrics.gather(state.logs),entries=m.sessions;
 const finger=PeakMetrics.fingerGroups(m.finger),pull=PeakMetrics.pullGroups(m.pull),other=PeakMetrics.otherGroups(m.other);
 const runsDist=PeakMetrics.daySeries(m.runs.filter(x=>x.dist!==null).map(x=>({...x,value:x.dist})));
 const runsTime=PeakMetrics.daySeries(m.runs.filter(x=>x.minutes!==null).map(x=>({...x,value:x.minutes})));
 const boulderAttempts=PeakMetrics.daySeries(m.board.map(x=>({...x,value:x.attempts})));
 const boulderSends=PeakMetrics.daySeries(m.board.map(x=>({...x,value:x.successes})));
 const sessionsDaily=PeakMetrics.daySeries(entries.map(x=>({...x,value:1})));
 const completedTypes=Object.entries(LOG_TYPES).map(([k,label])=>({label,count:entries.filter(x=>x.type===k).length})).filter(x=>x.count);
 const chart=(key,points,unit,detail='')=>`<div class="section-head"><h3>${esc(key)}</h3><span class="mini">${points.length} Trainingstage</span></div><div class="panel">${svgChart(points,unit)}${detail?`<p class="hint" style="margin:8px 0 0">${esc(detail)}</p>`:''}</div>`;
 const groupChart=(g,unit)=>`<details class="panel"><summary><strong>${esc(g.key)}</strong><span class="mini"> · ${g.totalSets} Sätze, ${g.points.length} Einheiten</span></summary>${svgChart(g.points,unit)}<p class="hint">Höchster erfasster Ist-Wert der jeweiligen Übung je Einheit; Rohsätze bleiben im Trainingsprotokoll. Kein errechneter Maximalwert.</p></details>`;
 const rawSets=m.finger.length+m.pull.length+m.other.length;
 const times=entries.filter(x=>x.rpe!==null).map(x=>({date:x.date,value:x.rpe})).sort((a,b)=>a.date.localeCompare(b.date));
 return `<div class="eyebrow">TRAININGSHISTORIE · V12</div><h1 style="font-size:29px;margin:7px 0 0">Fortschritt</h1>
  <p class="hint" style="margin:7px 0 16px">Grundlage sind <strong>abgeschlossene, tatsächlich dokumentierte Einheiten</strong> – einschließlich verschobener oder frei gewählter Trainings. Geplante und ausgelassene Einheiten werden nicht als Leistung gezählt. Unterschiedliche Messprotokolle werden getrennt.</p>
  <div class="cards"><div class="stat-card"><div class="stat-label">Abgeschlossene Einheiten</div><div class="stat-val">${entries.length}</div></div><div class="stat-card"><div class="stat-label">Erfasste Einzelsätze / Werte</div><div class="stat-val">${rawSets}</div></div></div>
  <div class="panel"><strong>Abdeckung nach Trainingsart</strong><p class="hint">${completedTypes.map(x=>`${esc(x.label)}: ${x.count}`).join(' · ')||'Noch keine abgeschlossene Einheit'}</p><p class="hint">${m.issues.length} nicht vollständig vergleichbare Messwerte (siehe Datenprüfung). Diese Einheiten sind trotzdem in der Historie enthalten.</p></div>
  <div class="section-head"><h2>Trainingshäufigkeit</h2></div><div class="panel">${sessionsDaily.length?svgChart(sessionsDaily,'Einheiten'):'<div class="empty">Noch keine Einheiten abgeschlossen.</div>'}</div>
  <div class="section-head"><h2>Fingerkraft · getrennte Protokolle</h2><span class="mini">${finger.length} Messreihen</span></div>
  <p class="hint">15 mm / 5 Sekunden und 15 mm / 7 Sekunden erscheinen in getrennten Messreihen, ebenso 10 mm und andere Leisten. Links/rechts und Hänge- versus Pickup-Last werden nicht vermischt.</p>
  ${finger.length?finger.map(g=>groupChart(g,'kg')).join(''):'<div class="panel empty">Keine vollständig protokollierten Fingerkraft-Sätze. Unvollständige Einträge siehe Datenprüfung.</div>'}
  <div class="section-head"><h2>Weighted Pull-ups · Zusatzlast</h2><span class="mini">${pull.length} Messreihen</span></div>
  ${pull.length?pull.map(g=>groupChart(g,'kg')).join(''):'<div class="panel empty">Noch keine vergleichbaren Pull-up-Sätze.</div>'}
  <div class="section-head"><h2>Boulder / Projekte</h2><span class="mini">${m.board.length} Übungsblöcke</span></div>
  ${boulderAttempts.length?chart('Dokumentierte Versuche',boulderAttempts,'Versuche'):'<div class="panel empty">Noch keine Boulderversuche dokumentiert.</div>'}
  ${boulderSends.length?chart('Gelungene Versuche',boulderSends,'gelungen','Keine automatische Umrechnung von Bouldergraden; ein gelungener Versuch ist keine zusätzliche Route.'):''}
  ${m.board.length?`<details class="panel"><summary><strong>Projektergebnisse · ${m.board.length} Übungsblöcke</strong></summary>${m.board.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<div class="log-card"><strong>${esc(x.date)} · ${esc(x.project)}</strong><p class="hint">${esc(x.board||'Board nicht erfasst')} · ${esc(x.grade||'Grad offen')} · ${x.attempts} Versuche · ${x.successes} gelungene</p></div>`).join('')}</details>`:''}
  <div class="section-head"><h2>Laufen</h2><span class="mini">${m.runs.length} Laufprotokolle</span></div>
  ${runsDist.length?chart('Tatsächliche Laufdistanz',runsDist,'km'):'<div class="panel empty">Noch keine Laufdistanz gespeichert.</div>'}
  ${runsTime.length?chart('Tatsächliche Laufdauer',runsTime,'min'):''}
  <div class="section-head"><h2>Weitere Übungen · Zugkraft, Rumpf, Beine, Ausgleich</h2><span class="mini">${other.length} Messreihen</span></div>
  ${other.length?other.map(g=>groupChart(g,g.key.split(' · ').at(-1))).join(''):'<div class="panel empty">Noch keine vergleichbaren Einzelwerte weiterer Übungen.</div>'}
  <div class="section-head"><h2>Belastungsempfinden</h2></div>${times.length?`<div class="panel">${svgChart(times,'RPE')}<p class="hint">RPE ist subjektiv und wird als gemeldeter Wert angezeigt, nicht als objektiver Erholungswert.</p></div>`:'<div class="panel empty">Noch keine Gesamt-RPE gespeichert.</div>'}
  <details class="panel" ${m.issues.length?'open':''}><summary><strong>Datenprüfung · ${m.issues.length} unvollständige Messwerte</strong></summary><p class="hint">Die Werte fehlen nicht aus dem Trainingstagebuch, sind aber für einen vergleichbaren Verlauf nicht ausreichend standardisiert. Keine erfundenen Lasten oder Griffarten.</p>${m.issues.length?m.issues.map(i=>`<div class="log-card"><strong>${esc(i.date)} · ${esc(i.name)}</strong><div class="hint">${esc(i.reason)}</div></div>`).join(''):'<p class="hint">Keine Datenlücken erkannt.</p>'}</details>
  <div class="section-head"><h2>Board-Transfer</h2></div><div class="panel"><strong>${esc(PeakCoach.boardTrend(state,dateKey(new Date())).message)}</strong><p class="hint" style="margin:8px 0 0">Nur tatsächliche Durchstiege/Versuche; keine automatische Umrechnung von Graden.</p></div>
  <div class="section-head"><h2>Dokumentierte Übungen</h2></div><div class="panel">${exerciseSummary(allLogs())}</div>
  <div class="section-head"><h2>Vollständiges Trainingstagebuch</h2><button class="button small primary" data-action="free-log">+ Freies Training</button></div><details class="panel" open><summary><strong>Alle ${entries.length} abgeschlossenen Einheiten</strong></summary>${entries.length?entries.map(e=>`<div class="log-card"><div class="between"><strong>${esc(e.title)}</strong><span class="mini">${esc(niceDate(e.date,true))}</span></div><div class="hint">${esc(LOG_TYPES[e.type]||e.type)} · RPE ${esc(e.rpe??'–')} · ${e.count} dokumentierte Übungen</div>${e.log.notes?`<p class="hint">${esc(e.log.notes)}</p>`:''}</div>`).join(''):'<div class="empty">Noch keine Trainingsprotokolle gespeichert.</div>'}</details>`;
}
function svgChart(points,unit){
  const values=points.map(p=>p.value),min=Math.min(...values),max=Math.max(...values),span=Math.max(max-min,1);
  const pts=points.map((p,i)=>[18+(i/(Math.max(points.length-1,1)))*304,139-((p.value-min)/span)*105]);
  const line=pts.map(p=>p.join(',')).join(' ');
  const dots=pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#c2f66c"/>`).join('');
  return `<svg class="progress-chart" viewBox="0 0 340 170" role="img" aria-label="Messreihe von ${min} bis ${max} ${unit}"><line x1="18" x2="322" y1="139" y2="139" stroke="#304357"/><line x1="18" x2="322" y1="34" y2="34" stroke="#304357" stroke-dasharray="3 4"/><text x="18" y="20" fill="#9aafc0" font-size="12">${esc(max)} ${esc(unit)}</text><text x="18" y="160" fill="#9aafc0" font-size="11">${esc(points[0].date.slice(5))}</text><text x="322" y="160" text-anchor="end" fill="#9aafc0" font-size="11">${esc(points[points.length-1].date.slice(5))}</text><polyline points="${line}" fill="none" stroke="#c2f66c" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${dots}</svg>`;
}

function exercises(){return PeakExercises.all(state.customExercises||[]);}
function exerciseCard(ex){
 const t={high:'hoch',medium:'mittel',low:'niedrig'}[ex.stress]||'individuell';
 return `<article class="ex-card" data-ex-name="${attr(ex.name.toLowerCase())}" data-ex-cat="${attr(ex.category)}"><div class="between"><span class="pill ${ex.stress==='high'?'orange':''}">${esc(PeakExercises.CATEGORIES[ex.category]||'Eigene Übung')}</span><span class="mini">Last: ${esc(t)}</span></div><h3>${esc(ex.name)}</h3><div class="hint">${esc(ex.focus||'Individuell')} · ${esc(ex.equipment||'nach Verfügbarkeit')}</div><p>${esc(ex.description||'Eigene Übung ohne vorgegebenes Protokoll.')}</p><div class="button-group"><button class="button small" data-action="exercise-info" data-id="${attr(ex.id)}">Details</button><button class="button small primary" data-action="exercise-quicklog" data-id="${attr(ex.id)}">+ Protokollieren</button></div></article>`;
}
function renderLibrary(){
 const all=exercises();const categories=PeakExercises.CATEGORIES;
 return `<div class="eyebrow">TRAININGSWISSEN · OFFLINE</div><h1 style="font-size:29px;margin:7px 0 0">Übungsbibliothek</h1>
 <p class="hint" style="margin:7px 0 18px">${PeakExercises.COUNT} kuratierte Übungen plus ${state.customExercises.length} eigene Übungen. Durchsuchbar und auch ohne Internet abrufbar. Keine automatische Behauptung, jede Übung sei für dich geeignet.</p>
 <div class="panel ex-controls"><div class="field"><label for="ex-search">Übung suchen</label><input id="ex-search" type="search" placeholder="z. B. No-Hang, Campusboard, Tritttechnik …" autocomplete="off" /></div>
 <div class="field"><label for="ex-filter">Bereich</label><select id="ex-filter"><option value="">Alle Bereiche</option>${Object.entries(categories).map(([k,v])=>`<option value="${attr(k)}">${esc(v)}</option>`).join('')}<option value="custom">Eigene Übungen</option></select></div>
 <div class="between"><span class="hint" id="ex-count">${all.length} Übungen</span><button class="button small primary" data-action="create-exercise">+ Eigene Übung</button></div></div>
 <div id="ex-results" class="ex-list">${all.map(exerciseCard).join('')}</div>
 <div class="panel"><strong>Warum diese Bibliothek?</strong><p class="hint">Du kannst im Trainingstagebuch unabhängig vom ursprünglichen Plan Übungen, Sätze, Wiederholungen, Haltezeit, Zusatzlast, Griff und RPE erfassen. Die App speichert die tatsächliche Belastung, nicht nur den Trainingsvorschlag. Große Lasten, Campusboard und Fingerbelastung nur mit angemessener Vorbereitung und ohne Schmerz.</p><p class="hint">Evidenzgrundlage für Trainingsprinzipien: <a href="https://pubmed.ncbi.nlm.nih.gov/36820707/" target="_blank" rel="noopener noreferrer">Langer et al. · Review 2023</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/39560837/" target="_blank" rel="noopener noreferrer">Fingerbelastungsstudie 2024</a>. Nicht jede einzelne gelistete Übung ist durch eine eigene kontrollierte Studie abgesichert.</p></div>`;
}
function filterExercisePicker(){
 const select=document.getElementById('exercise-log-select'),query=(document.getElementById('exercise-picker-search')?.value||'').trim().toLocaleLowerCase('de');
 if(!select)return;
 select.innerHTML='<option value="">Bitte wählen …</option>'+exercises().filter(x=>!query||[x.name,x.focus,x.equipment].join(' ').toLocaleLowerCase('de').includes(query)).map(x=>`<option value="${attr(x.id)}">${esc(x.name)} · ${esc(PeakExercises.CATEGORIES[x.category])}</option>`).join('');
}
function filterLibrary(){
 const q=(document.getElementById('ex-search')?.value||'').trim().toLocaleLowerCase('de');
 const cat=document.getElementById('ex-filter')?.value||'';
 const matches=exercises().filter(x=>(!cat||(cat==='custom'?x.origin==='custom':x.category===cat))&&(!q||[x.name,x.focus,x.description,x.equipment].join(' ').toLocaleLowerCase('de').includes(q)));
 const target=document.getElementById('ex-results');if(target)target.innerHTML=matches.length?matches.map(exerciseCard).join(''):'<div class="empty">Keine Übung gefunden. Du kannst selbst eine hinzufügen.</div>';
 const count=document.getElementById('ex-count');if(count)count.textContent=matches.length+' Übungen';
}
function createExercise(){
 modal=`<h2>Eigene Übung anlegen</h2><p class="modal-sub">Einmal anlegen und in beliebigen Einheiten wiederverwenden. Die Übung erscheint im lokalen Backup.</p>
 <form id="create-exercise-form" class="form-col"><div class="field"><label>Name</label><input name="name" maxlength="90" required placeholder="z. B. Einarmiger No-Hang, 20 mm" /></div>
 <div class="field"><label>Trainingsbereich</label><select name="category">${Object.entries(PeakExercises.CATEGORIES).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('')}</select></div>
 <div class="field"><label>Trainingsziel</label><input name="focus" maxlength="70" placeholder="z. B. Maximalkraft" /></div>
 <div class="field"><label>Gerät / Ausrüstung</label><input name="equipment" maxlength="80" /></div>
 <div class="field"><label>Beschreibung / Protokoll</label><textarea name="description" maxlength="550" rows="3" placeholder="Wie führst du sie aus, was ist wichtig?"></textarea></div>
 <div class="form-grid"><div class="field"><label>Messwert</label><select name="metric"><option value="kg">kg</option><option value="reps">Wiederholungen</option><option value="s">Sekunden</option><option value="attempts">Versuche</option><option value="problems">Boulder</option><option value="minutes">Minuten</option></select></div>
 <div class="field"><label>Belastungstyp</label><select name="stress"><option value="medium">Mittel</option><option value="low">Niedrig</option><option value="high">Hoch</option></select></div></div>
 <div class="modal-footer"><button class="button primary" type="submit">Übung speichern</button><button class="button quiet" type="button" data-action="close-modal">Abbrechen</button></div></form>`;render();
}
function showExercise(id){
 const ex=PeakExercises.find(id,state.customExercises);if(!ex)return;
 modal=`<h2>${esc(ex.name)}</h2><p class="modal-sub">${esc(PeakExercises.CATEGORIES[ex.category]||'Eigene Übung')} · ${esc(ex.focus)}</p>
 <div class="panel"><strong>Durchführung</strong><p class="hint">${esc(ex.description)}</p><p class="hint">Ausrüstung: ${esc(ex.equipment||'individuell')} · standardmäßig erfasster Messwert: ${esc(ex.metric||'reps')} · Belastung: ${esc(ex.stress||'individuell')}</p></div>
 <p class="hint" style="margin-top:12px">Die Übungsbeschreibung ist ein Trainingshinweis und keine individuell getestete Belastungsempfehlung. Ohne standardisiertes Protokoll keine belastbare Lastvergleichbarkeit.</p>
 <div class="modal-footer"><button class="button primary" data-action="exercise-quicklog" data-id="${attr(ex.id)}">+ Protokollieren</button><button class="button" data-action="close-modal">Schließen</button></div>`;render();
}
function cleanupQuickSession(){
 if(!pendingQuickSessionId)return;
 for(const [day,ex] of Object.entries(state.exceptions))if(ex?.added)ex.added=ex.added.filter(x=>x.id!==pendingQuickSessionId || state.logs[day]?.[x.id]?.status==='done'||state.liveSessions?.[liveKey(day,x.id)]);
 pendingQuickSessionId=null;
}
function quickLogExercise(exid=null, chosenDate=null){
 const ex=exid?PeakExercises.find(exid,state.customExercises):null;
 if(exid&&!ex)return;
 const date=chosenDate||dateKey(new Date()),customId=id();
 const catToType={finger:'kraft',pull:'kraft',core:'kraft',power:'boulder',boulder:'boulder',technique:'boulder',prehab:'prehab',run:'run',legs:'kraft',mobility:'prehab'};
 const newSession={id:customId,title:ex?'Freies Training · '+ex.name:'Freies Training',type:ex?(catToType[ex.category]||'other'):'other',time:pad(new Date().getHours())+':'+pad(new Date().getMinutes()),duration:45,description:'Tatsächlich absolviertes Training, unabhängig von einer Coach-Empfehlung.',steps:[],origin:'custom',quickExerciseId:exid||null};
 cleanupQuickSession();
 exception(date).added.push(newSession);pendingQuickSessionId=customId;
 openComplete(date,customId,exid);
}
function fieldInput(label,name,entry={},opts={}){
 const value=entry[name]??'';
 const type=opts.type||'number';
 const attributes=type==='number'?`inputmode="decimal" min="${opts.min??0}" max="${opts.max??10000}" step="${opts.step??1}"`: `maxlength="${opts.maxlength??140}"`;
 return `<div class="field"><label>${esc(label)}</label><input type="${type}" name="${name}" ${attributes} placeholder="${esc(opts.placeholder||'')}" value="${attr(value)}" /></div>`;
}
function entrySelect(name,label,options,entry={}){
 return `<div class="field"><label>${esc(label)}</label><select name="${name}"><option value="">Nicht erfasst</option>${options.map(([val,text])=>`<option value="${attr(val)}" ${String(entry[name]??'')===String(val)?'selected':''}>${esc(text)}</option>`).join('')}</select></div>`;
}
const LOG_TYPES = {kraft:'Kraft',boulder:'Bouldern',run:'Laufen / Ausdauer',prehab:'Ausgleich / Mobilität',other:'Sonstiges'};
const LIMIT_OPTIONS=[['finger','Finger / Griff'],['pull','Zugkraft'],['tension','Körperspannung / Fußdruck'],['feet','Tritttechnik'],['power','Explosivität'],['coordination','Koordination'],['tactics','Beta / Taktik']];
function exerciseRow(ex,entry={}){
 const isFinger=ex.category==='finger',isBoulder=ex.category==='boulder',isRun=ex.category==='run';
 const isPull=ex.category==='pull',isPower=ex.category==='power';
 const timed=['s','minutes'].includes(ex.metric),counter=['reps','rounds','problems','attempts'].includes(ex.metric);
 const field=(...args)=>fieldInput(...args);
 let contents='';
 if(isFinger){
   contents=`${field('Sätze','sets',entry,{placeholder:'4',max:50})}${field('Sekunden je Satz','holdSeconds',entry,{placeholder:'5',max:300})}${field('Last · kg','loadKg',entry,{step:.5,min:-200,max:400,placeholder:'55'})}${field('Leiste · mm','edgeMm',entry,{max:60,placeholder:'15'})}`+
   `${entrySelect('fingerMode','Methode',[['nohang','No-Hang / Pickup'],['hang','Hangboard-Hang']],entry)}${entrySelect('fingerGrip','Griff',[['half','Half-Crimp'],['open','Open Hand'],['full','Full Crimp'],['drag','3-Finger Drag']],entry)}`+
   `${entrySelect('loadBasis','Bedeutung der Last',[['total','Gehobene Gesamtlast (No-Hang)'],['added','Zusatzgewicht (Hangboard)'],['assisted','Entlastung (Hangboard)']],entry)}`;
 }else if(isBoulder){
   contents=`${field('Boulder / Projektname','project',entry,{type:'text',placeholder:'z. B. Flat Moon Society'})}${field('Grad','grade',entry,{type:'text',maxlength:32,placeholder:'7B+'})}`+
   `${entrySelect('board','Board / Gelände',[['Moonboard','Moonboard'],['Kilterboard','Kilterboard'],['Wand','Hallenwand'],['Outdoor','Fels']],entry)}`+
   `${field('Neigung · °','angle',entry,{max:70,placeholder:'40'})}${field('Versuche','attempts',entry,{max:999,placeholder:'5'})}`+
   `${entrySelect('send','Durchstieg',[['yes','Ja'],['no','Nein']],entry)}${entrySelect('limiter','Limitierender Faktor (optional)',LIMIT_OPTIONS,entry)}`;
 }else if(isRun){
   contents=`${field('Distanz · km','distanceKm',entry,{step:.01,max:500,placeholder:'8,2'})}${field('Dauer · min','durationMinutes',entry,{step:.1,max:1440,placeholder:'43'})}`+
   `${field('Ø Puls (optional)','heartRate',entry,{max:240,placeholder:'145'})}${field('Intervalle / Pace (optional)','variant',entry,{type:'text',placeholder:'5 × 3 min · 4:10/km'})}`;
 }else{
   contents=`${field('Sätze','sets',entry,{max:100,placeholder:'3'})}`+
    `${counter||isPull||isPower||ex.metric==='kg'?field('Wiederholungen je Satz','reps',entry,{max:300,placeholder:'3'}):''}`+
    `${timed?field(ex.metric==='s'?'Sekunden je Satz':'Dauer · min','holdSeconds',entry,{max:1440,placeholder:'30'}):''}`+
    `${ex.metric==='kg'?field('Last · kg'+(ex.name==='Weighted Pull-ups'?' (Zusatzgewicht)':''),'loadKg',entry,{step:.5,min:-200,max:500,placeholder:'52'}):''}`+
    `${ex.metric==='attempts'?field('Versuche','attempts',entry,{max:999,placeholder:'5'}):''}`;
 }
 const hasVariant=!isRun;
 return `<section class="ex-log-row" data-exercise-id="${attr(ex.id)}"><div class="between"><div><strong>${esc(ex.name)}</strong><div class="hint">${esc(PeakExercises.CATEGORIES[ex.category]||'Eigene Übung')}</div></div><button class="button small quiet" type="button" data-action="remove-ex-row">Entfernen</button></div>
 <div class="ex-log-grid">${contents}</div><details class="ex-optional" ${entry.notes||entry.rpe?'open':''}><summary>Details · RPE / Notiz (optional)</summary><div class="ex-log-grid">${field('RPE der Übung (1–10)','rpe',entry,{min:1,max:10,placeholder:'8'})}${hasVariant?field('Variante / Griffdetails','variant',entry,{type:'text',placeholder:'optional'}):''}</div>${field('Notiz','notes',entry,{type:'text',maxlength:300,placeholder:'z. B. letzter Satz schwer'})}</details></section>`;
}
function collectExerciseRows(form){
 return [...form.querySelectorAll('.ex-log-row')].slice(0,100).map(row=>{
  const id=row.dataset.exerciseId,ex=PeakExercises.find(id,state.customExercises);if(!ex)return null;
  const raw=(key)=>row.querySelector(`[name="${key}"]`)?.value.trim()??'';
  const num=(key)=>{const v=raw(key).replace(',','.');return v===''?null:Number(v);};
  const entry={exerciseId:id,name:ex.name,category:ex.category,stress:ex.stress,metric:ex.metric};
  for(const key of ['sets','reps','holdSeconds','loadKg','edgeMm','rpe','angle','attempts','distanceKm','durationMinutes','heartRate']){
    const v=num(key);if(v!==null){const min=key==='loadKg'?-200:key==='rpe'?1:0, max={rpe:10,sets:100,reps:1000,edgeMm:60,holdSeconds:1440,distanceKm:500,durationMinutes:1440,heartRate:240,angle:90,attempts:999}[key]??10000;
      if(!Number.isFinite(v)||v<min||v>max)throw new Error('Bitte Eingabe „'+key+'“ bei '+ex.name+' prüfen.');}
    entry[key]=v;
  }
  for(const key of ['fingerMode','fingerGrip','loadBasis','board','send','limiter','variant','project','grade','notes'])entry[key]=raw(key).slice(0,key==='notes'?300:140);
  return entry;
 }).filter(Boolean);
}
function deriveLegacyMetrics(log){
 // One source of truth: derive the old charts / coach fields exclusively from actual entries.
 for(const k of ['finger','fingerMode','fingerGrip','fingerEdge','fingerHold','pullup','pullupReps','distance','minutes','board','grade','attempts','send','limiter'])delete log[k];
 const rows=log.exerciseEntries||[];
 for(const e of rows){
  if(e.category==='finger'&&/No-Hang Pickup|Max Hang|Assisted One-Arm Hang/.test(e.name)&&e.loadKg!==null&&e.edgeMm!==null&&e.holdSeconds!==null&&e.fingerGrip&&e.fingerMode&&e.loadBasis){
   const compatible=(/No-Hang Pickup/.test(e.name)&&e.fingerMode==='nohang'&&e.loadBasis==='total')||(/Max Hang|Assisted One-Arm Hang/.test(e.name)&&e.fingerMode==='hang'&&e.loadBasis==='added');
   if(compatible&&log.finger===undefined){log.finger=e.loadKg;log.fingerMode=e.fingerMode;log.fingerGrip=e.fingerGrip;log.fingerEdge=e.edgeMm;log.fingerHold=e.holdSeconds;}
  }
  if(e.name==='Weighted Pull-ups'&&e.loadKg!==null&&e.reps!==null&&e.sets!==null&&log.pullup===undefined){log.pullup=e.loadKg;log.pullupReps=e.reps;}
  if(e.category==='run'){log.distance=(log.distance||0)+(e.distanceKm||0);log.minutes=(log.minutes||0)+(e.durationMinutes||0);}
  if(e.category==='boulder'&&e.send&&log.send===undefined){log.board=e.board;log.grade=e.grade;log.attempts=e.attempts;log.send=e.send;log.limiter=e.limiter;}
 }
 if(!rows.some(e=>e.category==='run')){delete log.distance;delete log.minutes;}
}
function entryBrief(x){
 if(x.category==='boulder')return [x.board,x.project,x.grade,x.attempts!==null&&x.attempts!==undefined?x.attempts+' Versuche':'',x.send==='yes'?'✓ Top':x.send==='no'?'Projekt offen':''].filter(Boolean).join(' · ');
 if(x.category==='run')return [x.distanceKm!=null?x.distanceKm+' km':'',x.durationMinutes!=null?x.durationMinutes+' min':'',x.variant].filter(Boolean).join(' · ');
 return [x.sets!=null?x.sets+' Sätze':'',x.reps!=null?x.reps+' Wdh.':'',x.holdSeconds!=null?x.holdSeconds+' s':'',x.loadKg!=null?x.loadKg+' kg':'',x.edgeMm!=null?x.edgeMm+' mm':'',x.rpe!=null?'RPE '+x.rpe:''].filter(Boolean).join(' · ')||'Übung dokumentiert';
}
function exerciseSummary(entries){
 const records=entries.flatMap(e=>(e.log.exerciseEntries||[]).map(x=>({...x,date:e.date})));if(!records.length)return '<div class="empty">Noch keine einzelnen Übungen erfasst. In einer Einheit auf „Training abschließen“ tippen oder die Übungsbibliothek verwenden.</div>';
 const grouped=new Map();for(const x of records){const k=x.exerciseId||x.name;const old=grouped.get(k)||{name:x.name,count:0,last:x.date,totalSets:0,unit:x.metric,latest:x};old.count++;old.totalSets+=Number(x.sets)||0;if(x.date>=old.last){old.last=x.date;old.latest=x;}grouped.set(k,old);}
 return `<p class="hint">${records.length} Übungseinträge aus ${entries.filter(e=>e.log.exerciseEntries?.length).length} Trainings. Aufgezeichnete Sätze und Lasten bleiben im JSON-Backup enthalten.</p>${[...grouped.values()].sort((a,b)=>b.last.localeCompare(a.last)).slice(0,15).map(x=>`<div class="log-card"><div class="between"><strong>${esc(x.name)}</strong><span class="mini">${esc(x.last)}</span></div><div class="hint">${x.count}× protokolliert · ${x.totalSets} Sätze${x.latest.loadKg!==null&&x.latest.loadKg!==undefined?' · zuletzt '+esc(x.latest.loadKg)+' kg':''}${x.latest.rpe!==null&&x.latest.rpe!==undefined?' · RPE '+esc(x.latest.rpe):''}</div></div>`).join('')}`;
}
function renderSettings(){
  return `<div class="eyebrow">OUTDOOR 8A → 8B · FLEXIBLER TRAININGSCOACH</div><h1 style="font-size:29px;margin:7px 0 0">Plan & Einstellungen</h1><p class="hint">RUDE: Alle Tage des 18-Wochen-Plans sind voreingetragen (6-Tage-Mikrozyklus und Taper). Termine lassen sich verschieben. Alternativer Outdoor-Coach bleibt flexibel.</p>
  <div class="section-head"><h2>Trainingsplan · RUDE 2027</h2><button class="button small quiet" data-action="open-coach" data-date="${dateKey(new Date())}">Studien ↗</button></div>
  ${phaseCard(dateKey(new Date()))}
  ${coachInsight(dateKey(new Date()))}
  <div class="panel"><div class="between"><div><strong>Trainingssteuerung aktiv</strong><div class="hint">Leistungsdaten, Tagesform und Zeitbudget; der Coach darf den Plan ausdrücklich beibehalten.</div></div><input style="width:auto;min-width:21px;height:23px" type="checkbox" aria-label="Adaptive Planung aktivieren" data-setting="adaptiveEnabled" ${state.settings.adaptiveEnabled?'checked':''}/></div>
  <div class="panel"><div class="form-grid"><div class="field"><label>Aktiver Trainingsplan</label><select data-setting="planMode"><option value="rude" ${state.settings.planMode!=='rolling'?'selected':''}>RUDE 8B+ · Originalplan 18 Wochen</option><option value="rolling" ${state.settings.planMode==='rolling'?'selected':''}>Flexibler Outdoor-8B-Trainingscoach (v8)</option></select></div><div class="field"><label>RUDE-Start</label><input type="date" data-setting="rudeStart" value="${attr(state.settings.rudeStart||'2026-12-01')}" /></div><div class="field"><label>RUDE-Zieltermin (Annahme)</label><input type="date" data-setting="rudeTarget" value="${attr(state.settings.rudeTarget||'2027-04-05')}" /></div></div><p class="hint" style="margin:10px 0 0">Im RUDE-Modus werden die vereinbarten Übungen A/B inklusive Pausen, Griffgröße, Sätze und Intensität übernommen. Der Coach darf die Übungen nicht stillschweigend austauschen. RPE- und Sicherheitsanpassungen werden gesondert kenntlich gemacht. Der Original-Mikrozyklus wird ab seinem Startdatum automatisch vollständig im Kalender abgebildet.</p></div>
  <div class="panel"><div class="between"><div><strong>RUDE · Kalender automatisch belegen</strong><p class="hint">Sechs-Tage-Rhythmus mit A, Antagonisten, Ruhe, B, optionalem Lauf, Ruhe; Taper-Termine haben Vorrang. Ausnahmen bleiben dokumentiert.</p></div><input style="width:auto;min-width:21px;height:23px" type="checkbox" data-setting="rudeAutoCalendar" ${state.settings.rudeAutoCalendar!==false?'checked':''} aria-label="RUDE-Tagesplan automatisch anzeigen"/></div>
  <div class="form-grid"><div class="field"><label>Erster Mikrozyklus-Tag A (Kalenderanker)</label><input type="date" data-setting="rudeCalendarAnchor" value="${attr(state.settings.rudeCalendarAnchor||state.settings.rudeStart)}" /></div><div class="field"><label>Reihenfolge</label><p class="hint">A → Antagonisten → Ruhe → B → optionaler Lauf → Ruhe, wiederholen</p></div></div><p class="hint">Bei bestehendem v9-Log wird der erste dokumentierte RUDE-A-Tag als Kalenderanker übernommen. Du kannst den Tag einmalig ändern; absolvierte Trainings werden nicht gelöscht.</p></div>
  <div class="form-grid" style="margin:15px 0"><div class="field"><label>Start flexibler Trainingsblock</label><input type="date" data-setting="rollingStart" value="${attr(state.settings.rollingStart)}" /></div><div class="field"><label>Board-Ausstattung</label><select data-setting="boardChoice"><option value="home" ${state.settings.boardChoice==='home'?'selected':''}>Eigene 50°-Wand (3 × 2 m)</option><option value="outdoor" ${state.settings.boardChoice==='outdoor'?'selected':''}>Outdoor / Fels</option><option value="moon" ${state.settings.boardChoice==='moon'?'selected':''}>Moonboard</option><option value="kilter" ${state.settings.boardChoice==='kilter'?'selected':''}>Kilterboard</option></select></div><div class="field"><label>Schwerpunkt bestimmen</label><select data-setting="coachMode"><option value="auto" ${state.settings.coachMode!=='manual'?'selected':''}>Automatisch · bei genügend Daten</option><option value="manual" ${state.settings.coachMode==='manual'?'selected':''}>Manuell festlegen</option></select></div><div class="field" ${state.settings.coachMode==='manual'?'':'style="display:none"'}><label>Manueller Technikfokus</label><select data-setting="weakness"><option value="tension" ${state.settings.weakness==='tension'?'selected':''}>Körperspannung</option><option value="finger" ${state.settings.weakness==='finger'?'selected':''}>Kleine Griffe</option><option value="power" ${state.settings.weakness==='power'?'selected':''}>Dynamik / Power</option><option value="feet" ${['footwork','feet'].includes(state.settings.weakness)?'selected':''}>Trittpräzision</option><option value="coordination" ${state.settings.weakness==='coordination'?'selected':''}>Koordination</option><option value="pull" ${state.settings.weakness==='pull'?'selected':''}>Zugkraft</option><option value="tactics" ${state.settings.weakness==='tactics'?'selected':''}>Taktik / Pausen</option></select></div><div class="field"><label>Fingerkraft-Methode</label><select data-setting="fingerMethod"><option value="nohang" ${state.settings.fingerMethod==='nohang'?'selected':''}>No-Hang / Pickup</option><option value="hang" ${state.settings.fingerMethod==='hang'?'selected':''}>Hangboard-Hangs</option></select></div><div class="field"><label>Leistentiefe</label><select data-setting="edgeDepth">${[6,8,10,12,15].map(n=>`<option value="${n}" ${Number(state.settings.edgeDepth)===n?'selected':''}>${n} mm</option>`).join('')}<option value="20" ${Number(state.settings.edgeDepth)===20?'selected':''}>20 mm</option></select></div></div>
  <div class="form-grid" style="margin:15px 0"><div class="field"><label>Volle Erholungstage zwischen Schlüsseleinheiten</label><select data-setting="recoveryDays">${[2,3,4].map(x=>`<option value="${x}" ${Number(state.settings.recoveryDays)===x?'selected':''}>${x} volle Tage</option>`).join('')}</select></div><div class="field"><label>Standard-Uhrzeit bei eigener Terminplanung</label><input type="time" data-setting="trainingTime" value="${attr(state.settings.trainingTime)}" /></div></div>
  <p class="hint">Im RUDE-Modus steuern 18 Wochen, fünf Phasen und die kompletten Tagesfolgen das Training; die untenstehenden allgemeinen v8-Parameter sind nur für den alternativ auswählbaren flexiblen Coach relevant. Ziel: Outdoor 8A, langfristig 8B, mit starkem Fokus auf absolute Finger- und Zugkraft. Priorität: eigene 50°-Wand, Beastmaker 2000 (12/10/8/6 mm) und No-Hang-Pickups. Im RUDE-Modus sind die Tagesprogramme vorbelegt und bleiben verschiebbar. Zwei volle Erholungstage sind die anfängliche Mindestvorgabe, keine exakt belegte individuelle Regenerationsdauer. Schmerzhafte Finger-/Schulterbelastungen sind ausgeschlossen. Fortschritte werden nur bei identischem Messprotokoll verglichen; keine automatische Defizit-Erfindung.</p></div>
  <div class="section-head"><h2>Trainingskalender und Ausnahmen</h2></div>
  ${rollingSuggestion(dateKey(new Date()))}
  ${optionalSuggestions(dateKey(new Date()))}
  <div class="section-head"><h2>Trainings-Erinnerungen</h2><span class="pill lime">${state.settings.alertMinutes} Minuten vorher</span></div>
  <div class="panel"><div class="pill blue" style="margin-bottom:12px">Apple Kalender · kostenlos · kein zusätzlicher Server</div>
  <p style="font-size:13px">Jede geplante Einheit erhält einen Kalendertermin mit einem <strong>Alarm ${state.settings.alertMinutes} Minuten vor Trainingsbeginn</strong>. Im Termin stehen die vollständigen Trainingsinhalte. Apple Kalender kann dich auch bei geschlossener PeakPlan-App benachrichtigen.</p>
  ${reminderSummary()}
  <div class="form-grid" style="margin:14px 0"><div class="field"><label for="alert-mins">Erinnerung vorher</label><select id="alert-mins" data-setting="alertMinutes"><option value="0" ${state.settings.alertMinutes===0?'selected':''}>Bei Beginn</option><option value="15" ${state.settings.alertMinutes===15?'selected':''}>15 Minuten</option><option value="30" ${state.settings.alertMinutes===30?'selected':''}>30 Minuten</option><option value="60" ${state.settings.alertMinutes===60?'selected':''}>1 Stunde</option><option value="120" ${state.settings.alertMinutes===120?'selected':''}>2 Stunden</option></select></div><div class="field"><label for="export-days">Zeitraum</label><select id="export-days" data-setting="exportDays">${[30,90,180].map(n=>`<option value="${n}" ${state.settings.exportDays===n?'selected':''}>${n} Tage</option>`).join('')}</select></div></div>
  <button class="button primary full" data-action="export-ics">${upcomingEvents(state.settings.exportDays).length} Trainingstermine teilen / speichern ↗</button>
  ${calendarExportStatus()==='plan-geaendert'?'<p class="warning" style="margin-top:13px">Dein Kalenderplan weicht von der letzten exportierten Datei ab oder das Exportzeitfenster ist inzwischen weitergelaufen. Bereits importierte Termine ändern sich nicht automatisch.</p>':calendarExportStatus()==='datei-erzeugt'?`<p class="hint" style="margin-top:12px">Zuletzt erzeugte Kalenderdatei: ${esc(dateTimeLabel(new Date(state.settings.lastIcsAt)))} Uhr. Bitte stelle sicher, dass du die Datei tatsächlich in Apple Kalender importiert hast.</p>`:'<p class="hint" style="margin-top:12px">Du hast noch keine Kalenderdatei aus dieser Version erstellt.</p>'}
  <div class="subhead">SO GEHT ES AUF DEM IPHONE</div>
  <div class="step"><div class="step-index">1</div><div><div class="step-name">Datei erzeugen</div><div class="step-detail">Oben auf „Trainingstermine … erstellen“ tippen.</div></div></div>
  <div class="step"><div class="step-index">2</div><div><div class="step-name">In Apple Kalender übernehmen</div><div class="step-detail">Die .ics-Datei bei Bedarf über Apple Mail als Anhang an dich selbst senden, öffnen und in einen eigenen Kalender „PeakPlan“ importieren.</div></div></div>
  <div class="step"><div class="step-index">3</div><div><div class="step-name">Mitteilungen testen</div><div class="step-detail">In iOS unter Einstellungen → Mitteilungen → Kalender Alarme erlauben und einen importierten Termin kontrollieren.</div></div></div>
  <div class="button-group" style="margin-top:14px"><button class="button quiet" data-action="test-ics">Test-Erinnerung erstellen</button></div>
  <p class="hint" style="margin:12px 0 0">Wichtig: Ein .ics-Import synchronisiert sich nicht automatisch. Werden Einheiten in PeakPlan verschoben, abgesagt oder beendet, bleiben bereits importierte Kalendertermine bestehen, bis du sie im Kalender aktualisierst. Vor einem erneuten Import alte PeakPlan-Termine entfernen, um Duplikate zu vermeiden. Der Testtermin beginnt ca. 70 Minuten nach dem Export und hat damit einen Alarm in ca. 10 Minuten.</p>
  <hr/><div class="between"><strong style="font-size:13px">Direkte Web-Push-Nachrichten</strong><span class="pill orange">Backend erforderlich</span></div><p class="hint" style="margin:8px 0 0">Für automatische Pushs direkt von PeakPlan ist ein zusätzlicher Push- und Zeitplanungsdienst nötig. Diese Version nutzt stattdessen Apple-Kalenderalarme, ohne Anmeldedaten oder Trainingshistorie an einen Server zu senden.</p></div>
  <div class="section-head"><h2>Deine Daten sichern</h2></div><div class="panel"><p style="font-size:13px">Deine Daten bleiben auf diesem Gerät im App-Speicher. Exportiere regelmäßig ein JSON-Backup, denn das Löschen von Website-Daten oder der App kann lokale Einträge entfernen.</p><div class="button-group"><button class="button primary" data-action="export-json">Backup exportieren ↓</button><button class="button" data-action="import-json">Backup importieren ↑</button></div><input class="hidden" id="import-file" type="file" accept="application/json,.json"/><p class="hint" style="margin-top:12px">Keine Anmeldung, keine Trackingdienste, keine Cloud-Datenbank. Die Dateien kannst du bei Bedarf selbst in iCloud Drive sichern.</p></div>
  <div class="section-head"><h2>Installation</h2></div><div class="panel"><p class="hint" style="margin-bottom:0">Nach der Veröffentlichung auf HTTPS: In Safari öffnen → Teilen → „Zum Home-Bildschirm“. Danach kann die Anwendung offline starten, sobald die Dateien einmal geladen wurden. Erst unter einer HTTPS-Adresse funktioniert der Offline-Service-Worker.</p></div>
  <p class="warning" style="margin-top:18px">Trainingsvorlagen sind individuelle Ausgangsentwürfe und ersetzen keine medizinische Belastungsfreigabe. Insbesondere bei bestehenden Schulterbeschwerden nur schmerzfreie Belastungen wählen.</p>`;
}

/* PeakPlan v11 – Live-Modus. Kein Cloudzugriff: Entwürfe werden lokal pro Satz gespeichert. */
let liveWriteTimer=null;
function liveKey(date,sid){return `${date}|${sid}`;}
function liveDraft(date,sid){return state.liveSessions?.[liveKey(date,sid)]||null;}
function livePersist(){
 clearTimeout(liveWriteTimer);
 liveWriteTimer=setTimeout(()=>writeState().catch(()=>toast('Entwurf konnte nicht gespeichert werden – bitte Speicher prüfen.')),280);
}
function liveTypeFor(name,ex=null){
 if(ex)return ex.category==='finger'?'finger':ex.category==='boulder'||(ex.category==='power'&&ex.metric==='attempts')?'boulder':ex.category==='run'?'run':'strength';
 if(/pickup|no.hang|hangboard/i.test(name))return 'finger';
 if(/hard links|limitbouldern|crux|projek(t|tzüge|tversuche)|hook.*moves|contact strength|durchstieg|boulder|redpoint|einzelzüge/i.test(name))return 'boulder';
 if(/laufen|lauf|run|intervalle/i.test(name))return 'run';
 if(/aufwärm|warm.up|stoppregel|entlastung|ruhe|mobility|mobilisieren|cool.down/i.test(name))return 'block';
 return 'strength';
}
function liveLibraryId(name){
 const alias={
  'Pickup 15 mm':'No-Hang Pickup, 1 Arm','Pickup 10 mm':'No-Hang Pickup, 1 Arm',
  'Front Lever':'Front Lever Progressions','Hanging Leg Raises':'Hanging Leg Raises',
  'Schulteraußenrotation':'Band External Rotation', 'Push-up Plus':'Serratus Push-ups',
  'Wrist Extensions':'Wrist Extension Curls','Lock-Offs':'Lock-Off 90°'
 };
 const target=alias[name]||name;
 return exercises().find(x=>x.name===target)?.id||null;
}
function liveStep(name,detail='',raw=null,extra=null){
 const kind=liveTypeFor(name,extra),rawSets=Number(raw?.sets)||0;
 let target=kind==='finger'||kind==='strength'?rawSets:kind==='boulder'?Number(raw?.attempts?.max||0):1;
 if(extra){target=extra.metric==='attempts'?5:kind==='strength'||kind==='finger'?3:1;}
 if(!raw&&kind==='strength'&&!extra)target=1;
 const mode=(kind==='finger'||kind==='strength')?'sets':kind==='boulder'?'attempts':kind==='run'?'run':'block';
 if(!Number.isFinite(target)||target<1)target=1;
 target=Math.min(target,40);
 if(kind==='block'&&/stoppregel|entlastung/i.test(name))return {name,detail,mode:'info',target:0,records:[],status:'planned',draft:{},original:raw};
 const perSide=!!(raw?.per_hand||raw?.per_side);
 const units=perSide?target*2:target;
 const edge=Number((name.match(/(\d{1,2})\s*mm/)||[])[1])||null;
 const exId=extra?.id||liveLibraryId(name);
 const category=extra?.category|| (kind==='finger'?'finger':kind==='boulder'?'boulder':kind==='run'?'run':/Front Lever|Hanging Leg|Body Tension/i.test(name)?'core':/Nordic|Hamstring/i.test(name)?'legs':/Rotation|Press|Wrist|Dorsalflexion|Bankdrücken|Kurzhanteldrücken|Push.up/i.test(name)?'prehab':'pull');
 return {name,detail,mode,target:units,perSide,originalTarget:target,records:[],status:'planned',draft:{},
   exerciseId:exId,category,
   stress:extra?.stress|| (['block','run'].includes(kind)||category==='prehab'?'low':category==='legs'?'medium':'high'),
   metric:extra?.metric|| (kind==='finger'?'kg':kind==='boulder'?'attempts':kind==='run'?'minutes':raw?.hold_seconds||raw?.hold_seconds_range?'s':raw?.duration_minutes?'minutes':'reps'),
   holdSeconds:raw?.hold_seconds??(Array.isArray(raw?.hold_seconds_range)?raw.hold_seconds_range[0]:null),
   reps:typeof raw?.reps==='number'?raw.reps:(Array.isArray(raw?.reps)?raw.reps[0]:null),
   durationMinutes:raw?.duration_minutes??null,restSeconds:raw?.rest_seconds??0,
   edgeMm:edge,fingerGrip:'half',fingerMode:/Hang(?!.*No.Hang)/i.test(name)?'hang':'nohang',loadBasis:/Hang(?!.*No.Hang)/i.test(name)?'added':'total',
   board:'Wand',angle:50,project:name,grade:'',original:raw||null};
}
function liveBuildSteps(s,date){
 let raw=null;
 if(s.templateId==='rude_a'||s.templateId==='rude_b')raw=PeakRude.sample(s.sourceDate||date,s.templateId==='rude_a'?'A':'B',state.settings).raw_exercises;
 else if(s.templateId==='rude_accessory')raw=PeakRude.spec.accessory.exercises;
 else if(s.templateId==='rude_taper')raw=PeakRude.sample(s.sourceDate||date,'A',state.settings).raw_exercises;
 if(raw&&raw.length){
  const steps=raw.map((ex,i)=>{
   const fromDisplay=s.steps?.[i];
   const name=fromDisplay?.[0]||ex.exercise, detail=fromDisplay?.[1]||PeakRude.format(ex);
   return liveStep(ex.exercise,detail,ex);
  });
  // Direkt den detaillierten Warm-up-Text aus dem Rude-Kalender anzeigen.
  for(let i=0;i<steps.length;i++)if(/aufwärm/i.test(steps[i].name)&&s.steps?.[i]){steps[i].name=s.steps[i][0];steps[i].detail=s.steps[i][1];}
  for(const a of s.steps?.slice(raw.length)||[])steps.push(liveStep(a[0],a[1]));
  return steps;
 }
 const steps=(s.steps||[]).map(([name,detail])=>liveStep(name,detail));
 if(!steps.length&&s.quickExerciseId){const ex=PeakExercises.find(s.quickExerciseId,state.customExercises);if(ex)steps.push(liveStep(ex.name,ex.description||'Eigenes Training',null,ex));}
 return steps.length?steps:[liveStep(s.title,s.description||'Training dokumentieren')];
}
function startLive(date,sid){
 const s=getById(date,sid);if(!s||s.type==='rest'){toast('Diese Einheit kann nicht live gestartet werden.');return;}
 if(getLog(date,sid)?.status==='done'){openComplete(date,sid);return;}
 state.liveSessions ||= {};
 const key=liveKey(date,sid);
 if(!state.liveSessions[key]){
  const steps=liveBuildSteps(s,date);
  state.liveSessions[key]={date,sid,startedAt:new Date().toISOString(),updatedAt:new Date().toISOString(),snapshot:clone(s),steps,
   actualType:s.type,actualTitle:s.title,restUntil:0,restSeconds:0};
  writeState().catch(()=>toast('Entwurf nicht gespeichert!'));
 }
 openLive(date,sid);
}
function liveCounts(draft){
 const steps=draft.steps.filter(x=>x.mode!=='info');
 const count=steps.reduce((n,x)=>n+(x.mode==='sets'||x.mode==='attempts'?x.records.length:x.status==='done'?1:0),0);
 const total=steps.reduce((n,x)=>n+(x.mode==='sets'||x.mode==='attempts'?x.target:1),0);
 return {count,total,percent:Math.min(100,total?Math.round(count/total*100):0)};
}
function liveInput(step,i,name,label,value,type='number',placeholder=''){
 return `<div class="field"><label>${esc(label)}</label><input data-live-field data-step="${i}" data-field="${attr(name)}" type="${type}" ${type==='number'?'inputmode="decimal" step="any"':''} placeholder="${attr(placeholder)}" value="${attr(value??'')}" /></div>`;
}
function liveSelect(step,i,name,label,opts,value){
 return `<div class="field"><label>${esc(label)}</label><select data-live-field data-step="${i}" data-field="${attr(name)}">${opts.map(([v,t])=>`<option value="${attr(v)}" ${String(value)===v?'selected':''}>${esc(t)}</option>`).join('')}</select></div>`;
}
function liveRowSummary(x){
 return [x.side==='left'?'L':x.side==='right'?'R':'',x.loadKg!=null?x.loadKg+' kg':'',x.reps!=null?x.reps+' Wdh.':'',x.holdSeconds!=null?x.holdSeconds+' s':'',x.success==='yes'?'✓ geschafft':x.success==='no'?'versucht':'',x.rpe!=null?'RPE '+x.rpe:''].filter(Boolean).join(' · ')||'Erledigt';
}
function liveRenderStep(step,i,active){
 const finished=step.records.length>=step.target||step.status==='done',skipped=step.status==='skipped';
 const doneCount=step.mode==='sets'||step.mode==='attempts'?step.records.length:(step.status==='done'?1:0);
 const target=step.mode==='info'?0:step.target;
 const perSideText=step.perSide?` · ${step.originalTarget} je Seite`:'';
 const progress=step.mode==='info'?'Hinweis':`${doneCount}/${target}${perSideText}`;
 let inputs='';
 if(step.mode==='sets'){
  const hasWeight=step.category==='finger'||step.metric==='kg'||step.name==='Weighted Pull-ups'||step.draft.loadKg!=null;
  const defaultSide=step.records.length%2===0?'left':'right';
  const loadLabel=step.name==='Weighted Pull-ups'?'Zusatzgewicht · kg':step.category==='finger'?'Gehobene Last · kg':'Last · kg';
  const options=step.perSide?liveSelect(step,i,'side','Seite',[['left','Links'],['right','Rechts']],step.draft.side||defaultSide):'';
  const defaultHold=step.holdSeconds??'';
  inputs=`<div class="live-entry-grid">${options}${hasWeight?liveInput(step,i,'loadKg',loadLabel,step.draft.loadKg??'','number','tatsächlich verwendet'):''}
   ${step.metric==='reps'||step.reps!=null||step.name==='Weighted Pull-ups'?liveInput(step,i,'reps','Wiederholungen',step.draft.reps??step.reps??''):''}
   ${step.metric==='s'||step.holdSeconds!=null?liveInput(step,i,'holdSeconds','Haltezeit · s',step.draft.holdSeconds??defaultHold):''}
   ${step.category==='finger'?liveInput(step,i,'edgeMm','Leiste · mm',step.draft.edgeMm??step.edgeMm??''):''}
   ${liveInput(step,i,'rpe','Satz-RPE (optional)',step.draft.rpe??'')}</div>`;
 }else if(step.mode==='attempts'){
  inputs=`<div class="live-entry-grid">${liveInput(step,i,'project','Projekt / Sequenz',step.draft.project??step.project??step.name,'text')}${liveInput(step,i,'grade','Grad (optional)',step.draft.grade??step.grade??'','text')}
  ${liveSelect(step,i,'board','Board / Fels',[['Wand','Heimwand'],['Moonboard','Moonboard'],['Kilterboard','Kilterboard'],['Outdoor','Outdoor'],['Halle','Halle']],step.draft.board||step.board)}
  ${liveSelect(step,i,'success','Versuch',[['no','Nicht geschafft'],['yes','Gelungen']],step.draft.success||'no')}${liveInput(step,i,'rpe','RPE (optional)',step.draft.rpe??'')}</div>`;
 }else if(step.mode==='run'){
  inputs=`<div class="live-entry-grid">${liveInput(step,i,'distanceKm','Distanz · km',step.draft.distanceKm??'')}${liveInput(step,i,'durationMinutes','Dauer · min',step.draft.durationMinutes??'')}</div>`;
 }
 const addButton=step.mode==='sets'?'✓ Satz speichern':step.mode==='attempts'?'✓ Versuch speichern':step.mode==='run'?'✓ Lauf speichern':'✓ Block erledigt';
 const isFull=step.mode==='sets'||step.mode==='attempts'?step.records.length>=step.target:step.status==='done';
 const status=skipped?'Übersprungen':finished?'Erledigt':active?'Jetzt dran':'Offen';
 const records=step.records.length?`<div class="live-records">${step.records.map((r,j)=>`<div class="live-record">${j+1}. ${esc(liveRowSummary(r))}</div>`).join('')}</div>`:'';
 return `<details data-step-index="${i}" class="live-exercise ${finished?'live-complete':''} ${skipped?'live-skipped':''}" ${active?'open':''}><summary><span class="live-step-number">${i+1}</span><span class="live-step-title">${esc(step.name)}<small>${esc(progress)}</small></span><span class="pill ${finished?'lime':skipped?'orange':''}">${status}</span></summary>
 <div class="live-step-body"><p class="hint live-prescription">${esc(step.detail||'Individuelles Training')}</p>${records}
 ${step.mode==='info'?'<p class="mini">Trainingshinweis – kein Satz zu protokollieren.</p>':`
 ${!skipped&&!isFull?`<div class="live-inputs">${inputs}<button class="button primary live-record-button" data-action="${step.mode==='run'||step.mode==='block'?'live-step-done':'live-record'}" data-date="${attr(window.__liveDate)}" data-id="${attr(window.__liveSid)}" data-step="${i}">${addButton}</button></div>`:''}
 ${step.records.length?`<button class="button small quiet" data-action="live-undo" data-date="${attr(window.__liveDate)}" data-id="${attr(window.__liveSid)}" data-step="${i}">↶ Letzten Eintrag zurücknehmen</button>`:''}
 ${step.status==='done'?`<button class="button small quiet" data-action="live-step-reset" data-date="${attr(window.__liveDate)}" data-id="${attr(window.__liveSid)}" data-step="${i}">Block zurücksetzen</button>`:''}
 ${skipped?`<button class="button small quiet" data-action="live-step-reset" data-date="${attr(window.__liveDate)}" data-id="${attr(window.__liveSid)}" data-step="${i}">Wieder aktivieren</button>`:
 step.mode!=='info'&&step.status!=='done'?`<button class="button small quiet" data-action="live-step-skip" data-date="${attr(window.__liveDate)}" data-id="${attr(window.__liveSid)}" data-step="${i}">Übung überspringen</button>`:''}
 </div>`}</details>`;
}
function openLive(date,sid){
 const draft=liveDraft(date,sid);if(!draft){startLive(date,sid);return;}
 const previousModal=document.querySelector('.modal'),previousPos=previousModal?.scrollTop??0,previousActive=previousModal?.querySelector('.live-exercise[open]')?.dataset.stepIndex;
 const {count,total,percent}=liveCounts(draft);
 const next=draft.steps.findIndex(x=>x.mode!=='info'&&x.status!=='skipped'&&x.status!=='done'&&x.records.length<x.target);
 // UI-Entkopplung: Funktionen unten rufen die gerenderten Attribute, nicht einen neuen Endpunkt, auf.
 window.__liveDate=date;window.__liveSid=sid;
 modal=`<div class="live-top"><div><div class="eyebrow">LIVE-TRAINING · LOKAL GESPEICHERT</div><h2>${esc(draft.snapshot?.title||'Training')}</h2><p class="modal-sub">${esc(niceDate(date))} · Start ${esc(new Date(draft.startedAt).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}))}</p></div><span class="pill lime">● Aktiv</span></div>
 <div class="live-meter"><div class="between"><strong>${count} von ${total} Sätzen/Blöcken</strong><span>${percent}%</span></div><div class="live-meter-bar"><span style="width:${percent}%"></span></div></div>
 <div class="live-rest"><span>⏱ Satzpause</span><strong id="live-timer">${draft.restUntil?'–:––':'Noch kein Timer'}</strong><button class="button small quiet" data-action="live-rest-clear" data-date="${date}" data-id="${attr(sid)}">Zurücksetzen</button></div>
 <p class="hint">Jeder Satz und jeder Versuch wird nach dem Speichern sofort lokal gesichert. Schließt du die App, kannst du hier weitermachen. Zielwerte sind Vorgaben, keine als tatsächlich absolviert eingetragenen Werte.</p>
 <div class="live-exercises">${draft.steps.map((x,i)=>liveRenderStep(x,i,i===next)).join('')}</div>
 <div class="panel live-add"><strong>Andere Übung gemacht?</strong><p class="hint">Zusatzübungen aus deiner Bibliothek ergänzen. Der Originalplan bleibt zum Vergleich erhalten.</p><select id="live-extra-ex"><option value="">Übung auswählen …</option>${exercises().map(x=>`<option value="${attr(x.id)}">${esc(x.name)}</option>`).join('')}</select><button class="button small" data-action="live-add-ex" data-date="${date}" data-id="${attr(sid)}">+ Übung hinzufügen</button></div>
 <div class="live-bottom"><button class="button primary" data-action="live-finish" data-date="${date}" data-id="${attr(sid)}">Training abschließen →</button><button class="button" data-action="close-modal">Pause / später fortsetzen</button><button class="button small quiet" data-action="live-confirm-discard" data-date="${date}" data-id="${attr(sid)}">Entwurf verwerfen …</button></div>`;
 render();updateLiveRestTimer();
 const current=document.querySelector('.modal'),currentActive=current?.querySelector('.live-exercise[open]');
 if(current){if(previousActive===currentActive?.dataset.stepIndex)current.scrollTop=previousPos;else if(currentActive)current.scrollTop=Math.max(0,currentActive.offsetTop-current.offsetTop-95);}
}
function updateLiveRestTimer(){
 const el=document.getElementById('live-timer');if(!el)return;
 const draft=liveDraft(window.__liveDate,window.__liveSid);if(!draft)return;
 const sec=Math.max(0,Math.ceil(((Number(draft.restUntil)||0)-Date.now())/1000));
 el.textContent=draft.restUntil?(sec>0?`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`:'Pause vorbei'):'Kein Timer';
}
function liveSetField(el){
 const date=window.__liveDate,sid=window.__liveSid;
 const draft=liveDraft(date,sid),idx=Number(el.dataset.step),name=el.dataset.field;
 if(!draft||!Number.isInteger(idx)||!draft.steps[idx]||!name)return;
 draft.steps[idx].draft[name]=el.value;
 draft.updatedAt=new Date().toISOString();livePersist();
}
function liveNumber(x,min,max){
 if(x===undefined||x===null||String(x).trim()==='')return null;
 const n=Number(String(x).replace(',','.'));if(!Number.isFinite(n)||n<min||n>max)throw new Error('Zahlenwert außerhalb des gültigen Bereichs.');return n;
}
function liveRecord(date,sid,index){
 const draft=liveDraft(date,sid),step=draft?.steps?.[index];if(!step||step.status==='skipped'||!['sets','attempts'].includes(step.mode))return;
 if(step.records.length>=step.target){toast('Vorgesehene Anzahl erreicht. Weitere Arbeit bitte als Zusatzübung dokumentieren.');return;}
 try{
  const d=step.draft||{};let record={at:new Date().toISOString()};
  if(step.mode==='sets'){
   record.loadKg=liveNumber(d.loadKg,-200,500);
   record.reps=liveNumber(d.reps??step.reps,0,500);
   record.holdSeconds=liveNumber(d.holdSeconds??step.holdSeconds,0,1440);
   record.rpe=liveNumber(d.rpe,1,10);
   if(step.category==='finger'){
    const edge=liveNumber(d.edgeMm??step.edgeMm,1,60);if(edge===null){toast('Bitte die tatsächlich verwendete Leistentiefe eingeben.');return;}record.edgeMm=edge;
   }
   if(step.perSide)record.side=['left','right'].includes(d.side)?d.side:(step.records.length%2===0?'left':'right');
   if(record.loadKg===null&&record.reps===null&&record.holdSeconds===null){toast('Bitte mindestens Last, Wiederholungen oder Haltezeit angeben.');return;}
  } else {
   record.project=(d.project||step.project||step.name).trim().slice(0,120);
   record.grade=(d.grade||'').trim().slice(0,32);
   record.board=(d.board||step.board||'Wand').slice(0,40);
   record.success=d.success==='yes'?'yes':'no';
   record.rpe=liveNumber(d.rpe,1,10);
  }
  step.records.push(record);step.status='planned';
  // Bei geänderter Last nur Last/RPE behalten, keine erreichte Wiederholung behaupten.
  if(step.mode==='sets'){step.draft={loadKg:d.loadKg??'',edgeMm:d.edgeMm??step.edgeMm??'',side:step.perSide?(record.side==='left'?'right':'left'):undefined};}
  else step.draft={...d,success:'no',rpe:''};
  if(step.restSeconds&&step.records.length<step.target){draft.restUntil=Date.now()+step.restSeconds*1000;draft.restSeconds=step.restSeconds;}
  draft.updatedAt=new Date().toISOString();updateState();openLive(date,sid);
 }catch(err){toast(err.message);}
}
function liveUndo(date,sid,index){
 const draft=liveDraft(date,sid),step=draft?.steps?.[index];if(!step||!step.records.length)return;
 const r=step.records.pop();step.draft={...step.draft,...r,side:r.side,success:r.success};draft.restUntil=0;updateState();openLive(date,sid);
}
function liveMark(date,sid,index,status){
 const draft=liveDraft(date,sid),step=draft?.steps?.[index];if(!step||!['done','planned','skipped'].includes(status))return;
 if(step.mode==='run'&&status==='done'){
  const d=step.draft||{};
  try {const distanceKm=liveNumber(d.distanceKm,0,500),durationMinutes=liveNumber(d.durationMinutes,0,1440);if(distanceKm===null&&durationMinutes===null){toast('Beim Laufen bitte mindestens Distanz oder Dauer eintragen.');return;}step.records=[{at:new Date().toISOString(),distanceKm,durationMinutes}];}
  catch(err){toast(err.message);return;}
 }
 if(step.mode==='block'&&status==='done')step.records=[{at:new Date().toISOString(),note:'Block abgeschlossen'}];
 if(status==='planned'){step.records=[];step.draft={};}
 step.status=status;draft.updatedAt=new Date().toISOString();updateState();openLive(date,sid);
}
function liveRestClear(date,sid){const d=liveDraft(date,sid);if(!d)return;d.restUntil=0;updateState();openLive(date,sid);}
function liveAddExercise(date,sid){
 const draft=liveDraft(date,sid),select=document.getElementById('live-extra-ex'),ex=PeakExercises.find(select?.value,state.customExercises);
 if(!draft||!ex){toast('Bitte zuerst eine Übung auswählen.');return;}
 if(draft.steps.length>=50){toast('Zu viele Übungen in einer Einheit.');return;}
 draft.steps.push(liveStep(ex.name,ex.description||'Zusätzlich durchgeführt',null,ex));updateState();openLive(date,sid);
}
function livePerformed(step){return (step.records||[]).length>0||step.status==='done';}
function openLiveFinish(date,sid){
 const d=liveDraft(date,sid);if(!d)return;
 if(!d.steps.some(livePerformed)){toast('Noch kein Satz oder Block protokolliert. Speichere zuerst deine tatsächliche Leistung.');return;}
 const {count,total}=liveCounts(d);
 modal=`<h2>Training abschließen</h2><p class="modal-sub">${esc(d.snapshot.title)} · ${count}/${total} Satz-/Blockeinträge · ohne Einträge bleiben Übungen unvollständig.</p>
 <form id="live-finish-form" class="form-col" data-date="${date}" data-id="${attr(sid)}">
  <div class="field"><label>Tatsächlicher Trainingstyp</label><select name="actualType">${Object.entries(LOG_TYPES).map(([k,v])=>`<option value="${k}" ${k===d.actualType?'selected':''}>${esc(v)}</option>`).join('')}</select></div>
  <div class="form-grid"><div class="field"><label>Gesamt-RPE</label><select name="rpe"><option value="">Nicht erfasst</option>${Array.from({length:10},(_,i)=>`<option value="${i+1}">${i+1}/10</option>`).join('')}</select></div>
  <div class="field"><label>Trainingsziel erreicht?</label><select name="quality"><option value="">Nicht bewertet</option><option value="ziel">Ja</option><option value="teilweise">Teilweise</option><option value="nicht">Nein</option></select></div></div>
  <div class="form-grid"><div class="field"><label>Schulterschmerz 0–10 (optional)</label><input type="number" name="shoulder" min="0" max="10" inputmode="numeric"/></div><div class="field"><label>Fingerschmerz 0–10 (optional)</label><input type="number" name="fingerPain" min="0" max="10" inputmode="numeric"/></div></div>
  <div class="field"><label>Notizen / Änderungen</label><textarea name="notes" rows="3" placeholder="Besonderheiten, Abweichungen, Gründe …"></textarea></div>
  <p class="hint">Nur wirklich gespeicherte Sätze und Versuche werden in die Trainingshistorie übernommen. Der geplante Rude-Ablauf bleibt als Original gespeichert.</p>
  <div class="modal-footer"><button type="submit" class="button primary">✓ Einheit endgültig speichern</button><button type="button" class="button quiet" data-action="resume-live" data-date="${date}" data-id="${attr(sid)}">Zurück zum Training</button></div>
 </form>`;render();
}
function liveUnique(records,key){
 const vals=records.map(x=>x[key]).filter(x=>x!==null&&x!==undefined&&x!=='');
 return vals.length===records.length&&vals.every(x=>x===vals[0])?vals[0]:null;
}
function liveEntries(draft){
 const rows=[];
 for(const st of draft.steps){
  const records=st.records||[];if(!records.length||st.mode==='info')continue;
  const base={exerciseId:st.exerciseId,name:st.exerciseId?(PeakExercises.find(st.exerciseId,state.customExercises)?.name||st.name):st.name,
   category:st.category,stress:st.stress,metric:st.metric,notes:st.name!==PeakExercises.find(st.exerciseId,state.customExercises)?.name?`Rude-Plan: ${st.name}`:'',setDetails:clone(records)};
  if(st.mode==='sets')rows.push({...base,sets:records.length,reps:liveUnique(records,'reps'),holdSeconds:liveUnique(records,'holdSeconds'),loadKg:liveUnique(records,'loadKg'),edgeMm:liveUnique(records,'edgeMm')??st.edgeMm,
   rpe:liveUnique(records,'rpe'),fingerGrip:st.category==='finger'?'half':'',fingerMode:st.category==='finger'?'nohang':'',loadBasis:st.category==='finger'?'total':''});
  else if(st.mode==='attempts')rows.push({...base,sets:null,reps:null,attempts:records.length,project:liveUnique(records,'project')||st.project,grade:liveUnique(records,'grade')||'',board:liveUnique(records,'board')||st.board,
   angle:st.angle??null,send:records.some(r=>r.success==='yes')?'yes':'no',rpe:liveUnique(records,'rpe')});
  else if(st.mode==='run')rows.push({...base,distanceKm:records[0].distanceKm,durationMinutes:records[0].durationMinutes});
  else if(st.mode==='block')rows.push({...base,sets:null,reps:null,notes:'Trainingsblock durchgeführt: '+st.name});
 }
 return rows;
}
function finishLive(date,sid,fd){
 const draft=liveDraft(date,sid);if(!draft)return;
 if(getLog(date,sid)?.status==='done'){toast('Diese Einheit ist bereits abgeschlossen.');return;}
 let shoulder,fingerPain,rpe;
 try{shoulder=liveNumber(fd.get('shoulder'),0,10);fingerPain=liveNumber(fd.get('fingerPain'),0,10);rpe=liveNumber(fd.get('rpe'),1,10);}catch(err){toast(err.message);return;}
 const entries=liveEntries(draft),old=getLog(date,sid)||{};
 const actualType=LOG_TYPES[String(fd.get('actualType'))]?String(fd.get('actualType')):draft.actualType;
 const log={...old,status:'done',title:draft.snapshot.title,actualTitle:draft.snapshot.title,actualType,plannedSnapshot:clone(draft.snapshot),
  snapshot:{...clone(draft.snapshot),type:actualType},completedAt:new Date().toISOString(),startedAt:draft.startedAt,
  rpe,shoulder,fingerPain,quality:['ziel','teilweise','nicht'].includes(fd.get('quality'))?String(fd.get('quality')):'',
  notes:String(fd.get('notes')||'').slice(0,2000),exerciseEntries:entries,logSchema:11,liveSummary:liveCounts(draft)};
 if(entries.length)deriveLegacyMetrics(log);
 state.logs[date] ||= {};state.logs[date][sid]=log;
 delete state.liveSessions[liveKey(date,sid)];pendingQuickSessionId=null;modal='';
 updateState();toast('Training gespeichert · alle protokollierten Sätze übernommen.');
}
function openLiveSummaryEdit(date,sid){
 const log=getLog(date,sid);if(!log||log.status!=='done')return;
 const options=(value,values)=>`<option value="">Nicht erfasst</option>${values.map(v=>`<option value="${v}" ${Number(value)===v?'selected':''}>${v}</option>`).join('')}`;
 modal=`<h2>Live-Training · Abschluss bearbeiten</h2><p class="modal-sub">Einzelsätze und Versuche bleiben unverändert. Nur Abschlusswerte und Notizen ändern sich.</p>
 <form id="live-edit-summary-form" data-date="${date}" data-id="${attr(sid)}" class="form-col">
 <div class="form-grid"><div class="field"><label>Gesamt-RPE</label><select name="rpe">${options(log.rpe,Array.from({length:10},(_,i)=>i+1))}</select></div>
 <div class="field"><label>Ziel erreicht?</label><select name="quality"><option value="">Nicht bewertet</option>${[['ziel','Ja'],['teilweise','Teilweise'],['nicht','Nein']].map(([v,t])=>`<option value="${v}" ${log.quality===v?'selected':''}>${t}</option>`).join('')}</select></div>
 <div class="field"><label>Schulterschmerz 0–10</label><select name="shoulder">${options(log.shoulder,Array.from({length:11},(_,i)=>i))}</select></div>
 <div class="field"><label>Fingerschmerz 0–10</label><select name="fingerPain">${options(log.fingerPain,Array.from({length:11},(_,i)=>i))}</select></div></div>
 <div class="field"><label>Notizen</label><textarea name="notes" rows="3">${esc(log.notes||'')}</textarea></div>
 <div class="panel"><strong>Gespeicherte Einzelsätze und Versuche</strong>${log.exerciseEntries.map(x=>`<div class="log-card"><strong>${esc(x.name)}</strong><div class="hint">${esc(entryBrief(x))}</div>${(x.setDetails||[]).map((r,i)=>`<div class="mini">${i+1}. ${esc(liveRowSummary(r))}</div>`).join('')}</div>`).join('')}</div>
 <div class="modal-footer"><button class="button primary" type="submit">✓ Änderungen speichern</button><button type="button" class="button" data-action="open-session" data-date="${date}" data-id="${attr(sid)}">Zurück</button></div></form>`;render();
}
function saveLiveSummary(date,sid,fd){
 const log=getLog(date,sid);if(!log||log.status!=='done')return;
 try {log.rpe=liveNumber(fd.get('rpe'),1,10);log.shoulder=liveNumber(fd.get('shoulder'),0,10);log.fingerPain=liveNumber(fd.get('fingerPain'),0,10);}catch(err){toast(err.message);return;}
 log.quality=['ziel','teilweise','nicht'].includes(fd.get('quality'))?String(fd.get('quality')):'';
 log.notes=String(fd.get('notes')||'').slice(0,2000);modal='';updateState();toast('Abschlusswerte geändert. Einzelsätze bleiben erhalten.');
}
function liveConfirmDiscard(date,sid){
 const draft=liveDraft(date,sid);if(!draft)return;
 modal=`<h2>Live-Entwurf verwerfen?</h2><p class="modal-sub">Das entfernt ausschließlich die noch nicht abgeschlossene Live-Aufzeichnung, nicht den ursprünglichen Trainingsplan oder frühere Trainingseinträge.</p>
 <div class="modal-footer"><button class="button" data-action="resume-live" data-date="${date}" data-id="${attr(sid)}">Weiter trainieren</button><button class="button quiet" data-action="live-discard" data-date="${date}" data-id="${attr(sid)}">Entwurf löschen</button></div>`;render();
}
function liveDiscard(date,sid){
 if(!liveDraft(date,sid))return;
 delete state.liveSessions[liveKey(date,sid)];modal='';cleanupQuickSession();updateState();toast('Nur der Live-Entwurf wurde verworfen.');
}

function openSession(date,sid){
  const s=getById(date,sid);if(!s){toast('Einheit nicht gefunden.');return;}
  const log=getLog(date,s.id),old=log?.status==='done';
  modal=`<div class="between"><div><div class="eyebrow">${esc(niceDate(date))} · ${esc(s.time)} UHR</div><h2 style="margin:7px 0">${esc(s.title)}</h2></div>${badge(s.type)}</div><p class="modal-sub">${esc(s.duration)} Minuten · ${esc(s.description)}</p>${old?`<div class="pill lime">✓ Absolviert · RPE ${esc(log.rpe||'–')}</div>`:''}
  ${s.adaptive?`<div class="panel adaptive-explain"><div class="pills">${adaptiveTag(s)}</div><p class="hint" style="margin:10px 0 0">${esc(s.adaptive.reasons.length?s.adaptive.reasons.join(' · '):'Plan nach Blockphase, Tagescheck und dokumentierten Einheiten.')}</p>${!s.adaptive.hasCheckin?`<button class="button small" style="margin-top:10px" data-action="open-checkin" data-date="${date}">Tagesform eintragen</button>`:''}</div>`:''}<div class="subhead">GEPLANTER ABLAUF</div>${stepList(s.steps)}${old&&log.actualType&&log.actualType!==s.type?`<p class="hint" style="margin:10px 0">Tatsächlich: ${esc(LOG_TYPES[log.actualType]||log.actualType)}. Der ursprünglich geplante Ablauf wurde nicht als absolviert gewertet.</p>`:''}
  ${log?.exerciseEntries?.length?`<div class="panel" style="margin-top:12px"><div class="subhead" style="margin-top:0">TATSÄCHLICHE ÜBUNGEN</div>${log.exerciseEntries.map(x=>`<div class="log-card"><strong>${esc(x.name||'Übung')}</strong><div class="hint">${esc(entryBrief(x))}</div></div>`).join('')}</div>`:''}
  ${log?.notes?`<div class="panel" style="margin-top:12px"><div class="subhead" style="margin-top:0">DEINE NOTIZEN</div><p style="margin:0;font-size:13px">${esc(log.notes)}</p></div>`:''}
  <div class="modal-footer">${s.type!=='rest'&&!old?`<button class="button primary" data-action="start-live" data-date="${date}" data-id="${attr(s.id)}">${state.liveSessions?.[liveKey(date,s.id)]?'▶ Training fortsetzen':'▶ Training starten · Live'}</button>`:''}${s.type!=='rest'?`<button class="button" data-action="complete-session" data-date="${date}" data-id="${attr(s.id)}">${old?'Log bearbeiten':'Nachträglich protokollieren'}</button>`:''}<button class="button" data-action="edit-session" data-date="${date}" data-id="${attr(s.id)}">Bearbeiten</button></div>
  ${s.type!=='rest'?`<div class="button-group" style="margin-top:12px"><button class="button small" data-action="single-ics" data-date="${date}" data-id="${attr(s.id)}">◷ In Apple Kalender übernehmen · ${state.settings.alertMinutes} Min. vorher</button></div>`:''}
  <div class="button-group" style="margin-top:10px"><button class="button small quiet" data-action="move-session" data-date="${date}" data-id="${attr(s.id)}">↗ Verschieben</button><button class="button small quiet" data-action="skip-session" data-date="${date}" data-id="${attr(s.id)}">${log?.status==='skipped'?'Wieder aktivieren':'Ausfallen lassen'}</button><button class="button small quiet" data-action="close-modal">Schließen</button></div>`;
  render();
}
function planSuggestions(s){
 const namesByTemplate={max_limit:['No-Hang Pickup, 1 Arm','Weighted Pull-ups','Moonboard Limit-Bouldern'],max_transfer:['No-Hang Pickup, 1 Arm','Moonboard Limit-Bouldern'],intervals:['Threshold Intervals'],easy_run:['Easy Run'],board_volume:['Moonboard Limit-Bouldern','Kilterboard Limit-Bouldern'],prehab:['Face Pulls','Hollow Body Hold']};
 if(['rude_a','rude_b'].includes(s.templateId)){
   const names=PeakRude.sample(s.date||selectedDate,s.templateId==='rude_a'?'A':'B',state.settings).raw_exercises.flatMap(x=>{
     if(x.exercise.startsWith('Pickup'))return ['No-Hang Pickup, 1 Arm'];
     if(x.exercise==='Weighted Pull-ups')return ['Weighted Pull-ups'];
     if(x.exercise==='Front Lever')return ['Front Lever Progressions'];
     if(x.exercise.includes('Hook'))return ['Heel-Hook Drills','Toe-Hook Drills'];
     if(/Crux|Hard Links|Schwerste Projektzüge|Projektversuche|Limitbouldern/i.test(x.exercise))return ['Spraywall Limit-Sequenzen'];
     return [];
   });
   return [...new Set(names)].map(name=>exercises().find(x=>x.name===name)).filter(Boolean).map(x=>`<button type="button" class="button small quiet" data-action="suggest-exercise" data-id="${attr(x.id)}">+ ${esc(x.name)}</button>`).join('');
 }
 const names=namesByTemplate[s.templateId]||[];
 return names.map(name=>exercises().find(x=>x.name===name)).filter(Boolean).map(x=>`<button type="button" class="button small quiet" data-action="suggest-exercise" data-id="${attr(x.id)}">+ ${esc(x.name)}</button>`).join('');
}
function openComplete(date,sid,preselectedExerciseId=null){
 const s=getById(date,sid),log=getLog(date,sid)||{};if(!s)return;
 if(log.logSchema===11&&log.exerciseEntries?.some(x=>Array.isArray(x.setDetails))){openLiveSummaryEdit(date,sid);return;}
 const isFree=s.origin==='custom'&&!!pendingQuickSessionId&&pendingQuickSessionId===sid;
 const prev=log.actualType||log.snapshot?.type||s.type;
 const chosen=LOG_TYPES[prev]?prev:'other';
 const savedRows=Array.isArray(log.exerciseEntries)?log.exerciseEntries:[];
 const proposedRows=[...savedRows,...(preselectedExerciseId?[{exerciseId:preselectedExerciseId}]:[])];
 modal=`<h2>${log.status==='done'?'Training bearbeiten':'Training protokollieren'}</h2><p class="modal-sub">${esc(niceDate(date))} · ${esc(s.title)}</p>
 <form id="complete-form" data-date="${date}" data-id="${attr(sid)}" class="form-col v7-log-form">
 <div class="log-step"><div class="log-step-head"><span>1</span><div><strong>Was hast du tatsächlich trainiert?</strong><div class="hint">Nicht der Plan, sondern die Realität zählt.</div></div></div>
 <div class="field"><label>Art der Einheit</label><select name="actualType" id="actual-training-type">${Object.entries(LOG_TYPES).map(([k,v])=>`<option value="${k}" ${k===chosen?'selected':''}>${v}</option>`).join('')}</select></div>
 <div class="field"><label>Name (optional)</label><input name="actualTitle" maxlength="110" value="${attr(log.actualTitle|| (isFree?'':s.title))}" placeholder="z. B. Kilterboard + No-Hangs" /></div>
 ${s.origin!=='custom'?'<p class="hint">Weichst du vom Plan ab, wähle einfach die tatsächlich ausgeführte Trainingsart. Der geplante Ablauf bleibt zum Vergleich gespeichert.</p>':''}</div>
 <div class="log-step"><div class="log-step-head"><span>2</span><div><strong>Übungen und Boulder hinzufügen</strong><div class="hint">Nur passende Felder pro Übung. Mehrere Projekte oder verschiedene Lasten sind möglich.</div></div></div>
 ${s.templateId?`<div class="hint">Passend zum Plan (optional)</div><div class="button-group">${planSuggestions(s)}</div>`:''}
 <div id="exercise-log-rows">${proposedRows.map(x=>{const ex=PeakExercises.find(x.exerciseId,state.customExercises);return ex?exerciseRow(ex,x):'';}).join('')}</div>
 <div class="ex-picker"><label for="exercise-picker-search">Übung suchen</label><input id="exercise-picker-search" type="search" placeholder="z. B. No-Hang, Weighted Pull-ups, Moonboard …" autocomplete="off" /><select id="exercise-log-select"><option value="">Bitte wählen …</option>${exercises().map(x=>`<option value="${attr(x.id)}">${esc(x.name)} · ${esc(PeakExercises.CATEGORIES[x.category])}</option>`).join('')}</select><button class="button small primary" type="button" data-action="add-exercise-row">+ Übung hinzufügen</button></div>
 ${savedRows.length===0&&log.status==='done'&&(log.finger!==undefined||log.pullup!==undefined||log.board)?`<div class="panel legacy-summary"><strong>Früheres Protokoll (v6)</strong><p class="hint">${log.finger!==undefined?'Finger '+esc(log.finger)+' kg · ':''}${log.pullup!==undefined?'Pull-ups +'+esc(log.pullup)+' kg · ':''}${log.grade?'Boulder '+esc(log.grade):''}<br>Diese älteren Werte bleiben erhalten, sofern du keine neuen Einzelübungen einträgst.</p></div>`:''}
 </div>
 <div class="log-step"><div class="log-step-head"><span>3</span><div><strong>Kurzer Abschluss</strong><div class="hint">Nur wenige Angaben; Beschwerden und Ergebnis bei Bedarf ergänzen.</div></div></div>
 <div class="form-grid"><div class="field"><label>Gesamtbelastung · RPE</label><select name="rpe"><option value="">Nicht erfasst</option>${Array.from({length:10},(_,i)=>i+1).map(n=>`<option value="${n}" ${Number(log.rpe)===n?'selected':''}>${n} / 10</option>`).join('')}</select></div>
 <div class="field"><label>Ziel erreicht?</label><select name="quality"><option value="">Nicht bewertet</option><option value="ziel" ${log.quality==='ziel'?'selected':''}>Ja</option><option value="teilweise" ${log.quality==='teilweise'?'selected':''}>Teilweise</option><option value="nicht" ${log.quality==='nicht'?'selected':''}>Nein</option></select></div></div>
 <details ${log.shoulder!==null&&log.shoulder!==undefined||log.fingerPain!==null&&log.fingerPain!==undefined?'open':''}><summary>Beschwerden / Ergänzungen (optional)</summary><div class="form-grid">${entrySelect('shoulder','Schulterschmerz nach Training',Array.from({length:11},(_,i)=>[String(i),i+' / 10']),log)}${entrySelect('fingerPain','Fingerschmerz nach Training',Array.from({length:11},(_,i)=>[String(i),i+' / 10']),log)}</div></details>
 <div class="field"><label>Kurze Notiz (optional)</label><textarea name="notes" rows="2" maxlength="2000" placeholder="Besonderheiten, neue Bestwerte, Planänderungen …">${esc(log.notes||'')}</textarea></div></div>
 <div class="modal-footer"><button type="submit" class="button primary">✓ Training speichern</button>${log.status!=='done'?`<button type="button" class="button" data-action="start-live" data-date="${date}" data-id="${attr(sid)}">▶ Jetzt live tracken</button>`:''}<button type="button" class="button quiet" data-action="${isFree?'close-modal':'open-session'}" ${isFree?'':`data-date="${date}" data-id="${attr(sid)}"`}>Abbrechen</button></div></form>`;
 render();
}
function openEdit(date,sid){
  const original=sid?getById(date,sid):null;
  const s=original||{title:'Individuelle Einheit',type:'boulder',time:'18:00',duration:75,description:'',steps:[['Aufwärmen','15–20 min'],['Hauptteil','Übungen und Sätze eintragen']]};
  modal=`<h2>${original?'Einheit bearbeiten':'Einheit hinzufügen'}</h2><p class="modal-sub">Datum, Uhrzeit und Trainingsprogramm frei anpassen.</p><form id="edit-form" data-date="${date}" data-id="${attr(sid||'')}" class="form-col">
  <div class="field"><label>Titel</label><input name="title" required maxlength="110" value="${attr(s.title)}"/></div>
  <div class="form-grid"><div class="field"><label>Datum</label><input name="date" type="date" required value="${date}"/></div><div class="field"><label>Uhrzeit</label><input name="time" type="time" required value="${attr(s.time)}"/></div>
  <div class="field"><label>Trainingstyp</label><select name="type">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${s.type===k?'selected':''}>${esc(v)}</option>`).join('')}</select></div><div class="field"><label>Dauer (Minuten)</label><input name="duration" type="number" min="0" max="480" required value="${attr(s.duration)}"/></div></div>
  <div class="field"><label>Beschreibung</label><input name="description" maxlength="250" value="${attr(s.description||'')}"/></div>
  <div class="field"><label>Programm (eine Zeile pro Block: Titel | Umfang / Hinweise)</label><textarea name="steps" rows="8">${esc((s.steps||[]).map(s=>s.join(' | ')).join('\n'))}</textarea></div>
  <div class="modal-footer"><button type="submit" class="button primary">Speichern</button><button type="button" class="button quiet" data-action="close-modal">Abbrechen</button></div></form>`;
  render();
}
function openMove(date,sid){
  const s=getById(date,sid);if(!s)return;
  modal=`<h2>Einheit verschieben</h2><p class="modal-sub">${esc(s.title)} · ${esc(niceDate(date))}</p><form id="move-form" data-date="${date}" data-id="${attr(sid)}" class="form-col"><div class="field"><label>Neues Datum</label><input type="date" name="target" required value="${plusDays(date,1)}"/></div><p class="hint">Im RUDE-Modus wird nach einer verschobenen A-/B-Einheit die folgende Mikrozyklusfolge am neuen Termin ausgerichtet. Andere manuell erfasste Einheiten bleiben erhalten; bitte Terminüberschneidungen prüfen.</p><div class="modal-footer"><button class="button primary" type="submit">Verschieben</button><button class="button quiet" type="button" data-action="close-modal">Abbrechen</button></div></form>`;
  render();
}
function exception(date){return state.exceptions[date]||(state.exceptions[date]={added:[],hidden:[]});}
function editSave(originalDate,sid,data){
  if(sid&&getLog(originalDate,sid)?.status==='done'){toast('Abgeschlossene Trainingsdaten bleiben geschützt. Für eine Datumsänderung bitte „Verschieben“ verwenden.');return;}
  const original=sid?getById(originalDate,sid):null;
  if(sid){const e=exception(originalDate);if(sid.startsWith('weekly-')){if(!e.hidden.includes(sid))e.hidden.push(sid);}else{e.added=e.added.filter(x=>x.id!==sid);} }
  const target=exception(data.date);target.added.push({id:id(),templateId:original?.templateId||null,sourceDate:original?.sourceDate||originalDate,sourceSessionId:original?.sourceSessionId||sid||null,origin:'custom',title:data.title,type:data.type,time:data.time,duration:data.duration,description:data.description,steps:data.steps});
  selectedDate=data.date;calendarAnchor=data.date;view='calendar';modal='';updateState();toast('Einheit gespeichert.');
}
function moveSave(date,sid,target){
  const s=getById(date,sid);if(!s||target===date){toast('Bitte ein anderes Datum auswählen.');return;}
  if(!/^\d{4}-\d{2}-\d{2}$/.test(target)){toast('Ungültiges Datum.');return;}
  const existingLog=getLog(date,sid);
  if(existingLog?.status==='done'){
   // Bereits protokolliertes Training MUSS bei Datumsänderungen vollständig mitwandern.
   // V11 überschreibt hier ggf. den Log mit „moved“ – ausdrücklich verhindern.
   const newId=id(),session={...clone(s),id:newId,date:target,sourceDate:s.sourceDate||date,sourceSessionId:sid,origin:'custom'};
   const moved=clone(existingLog);
   moved.actualDate=target;moved.movedFrom=date;
   moved.snapshot={...clone(moved.snapshot||s),id:newId,date:target};
   (state.logs[target]||={})[newId]=moved;
   exception(target).added.push(session);
   state.logs[date][sid]={status:'moved',to:target,title:s.title,snapshot:clone(s),movedLogId:newId};
   selectedDate=target;calendarAnchor=target;view='calendar';modal='';updateState();
   toast('Abgeschlossenes Training mit allen Sätzen und Messwerten verschoben.');return;
  }
  const isKey=['rude_a','rude_b','max_limit','finger_volume','max_transfer','board_volume'].includes(s.templateId);
  if(isKey){
   const gap=Math.max(2,Number(state.settings.recoveryDays)||2);
   const collision=PeakRude.completed(state,plusDays(target,gap)).filter(x=>Math.abs(Math.round((parseDate(target)-parseDate(x.date))/86400000))<=gap);
   if(collision.length){
    const prior=collision.filter(x=>x.date<target).at(-1);
    toast(prior?`Zu wenig Erholung. Nächste Schlüsseleinheit frühestens ${plusDays(prior.date,gap+1)}.`:'Die gewählte Einheit liegt zu nah an einer bereits absolvierten schweren Einheit.');return;
   }
  }
  const data=clone(s);data.id=id();data.origin=s.origin==='coach'?'coach':'custom';data.sourceDate=s.sourceDate||date;data.sourceSessionId=sid;
  exception(target).added.push(data);
  (state.logs[date]||(state.logs[date]={}))[sid]={status:'moved',to:target,title:s.title,snapshot:clone(s)};
  selectedDate=target;calendarAnchor=target;view='calendar';modal='';updateState();toast('Einheit verschoben; der folgende Mikrozyklus wird angepasst.');
}
function setSkip(date,sid){
  const s=getById(date,sid);if(!s)return;
  if(getLog(date,sid)?.status==='done'){toast('Abgeschlossene Trainingswerte können nicht nachträglich als ausgefallen markiert werden.');return;}
  const old=getLog(date,sid);(state.logs[date]||(state.logs[date]={}))[sid]=old?.status==='skipped'?{status:'planned',title:s.title}:{status:'skipped',title:s.title};modal='';updateState();toast(old?.status==='skipped'?'Einheit wieder aktiviert.':'Einheit als ausgefallen markiert.');
}
function download(name,content,mime){
  const blob=new Blob([content],{type:mime});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),8000);
}
async function deliverIcs(name,content){
  // iOS kann die erzeugte Kalenderdatei über das System-Teilen-Menü direkt an Mail/Dateien übergeben.
  if(typeof File!=='undefined' && typeof navigator.canShare==='function' && typeof navigator.share==='function'){
    const file=new File([content],name,{type:'text/calendar'});
    if(navigator.canShare({files:[file]})){
      try {await navigator.share({files:[file],title:'PeakPlan Trainingskalender'});return true;}
      catch(err){if(err?.name==='AbortError')return false;}
    }
  }
  download(name,content,'text/calendar;charset=utf-8');return true;
}
function icsEsc(v){return String(v??'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');}
function foldLine(line){let out='',n=0;for(const cp of line){const length=new TextEncoder().encode(cp).length;if(n+length>73){out+='\r\n ';n=1;}out+=cp;n+=length;}return out;}
function icsDateTime(d){return `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;}
function icsStamp(d){return d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');}
function eventToIcs(date,s,uidOverride){
  const start=sessionStart(date,s),end=new Date(start.getTime()+Math.max(Number(s.duration)||0,10)*60000);
  const full=[s.description,...(s.steps||[]).map(([a,b],j)=>`${j+1}. ${a}: ${b}`)].filter(Boolean).join('\n');
  const preview=(s.steps||[]).slice(0,2).map(([a])=>a).filter(Boolean).join(', ');
  const lead=s.title+(preview?' · '+preview:'');
  return ['BEGIN:VEVENT',`UID:${uidOverride||date+'-'+s.id.replace(/[^a-zA-Z0-9-]/g,'')+'@peakplan.local'}`,
    `DTSTAMP:${icsStamp(new Date())}`,`DTSTART:${icsDateTime(start)}`,`DTEND:${icsDateTime(end)}`,
    `SUMMARY:${icsEsc('Training: '+lead)}`,`DESCRIPTION:${icsEsc(full)}`,
    'BEGIN:VALARM','ACTION:DISPLAY',`TRIGGER:-PT${state.settings.alertMinutes}M`,
    `DESCRIPTION:${icsEsc('Training: '+lead)}`,'END:VALARM','END:VEVENT'];
}
function toIcs(events=upcomingEvents(state.settings.exportDays)){
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PeakPlan//Training Calendar v4//DE','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:PeakPlan Training'];
  for(const {date,s} of events)lines.push(...eventToIcs(date,s));
  lines.push('END:VCALENDAR');return {content:lines.map(foldLine).join('\r\n')+'\r\n',count:events.length};
}
function toTestIcs(){
  const start=new Date(Date.now()+70*60000);start.setSeconds(0,0);
  const date=dateKey(start),s={id:'reminder-test',title:'PeakPlan-Test-Erinnerung',time:`${pad(start.getHours())}:${pad(start.getMinutes())}`,duration:10,
    description:'Test für deinen Apple-Kalenderalarm. Wenn du diese Datei rechtzeitig importierst, sollte dein iPhone etwa 10 Minuten nach dem Erstellen erinnern.',
    steps:[['Test','Kalender-Mitteilungen aktivieren und Termin prüfen']]};
  return {date,content:toIcs([{date,s}]).content};
}

function registerActions(){
  document.addEventListener('click',async e=>{
    const el=e.target.closest('[data-action]');if(!el)return;
    const action=el.dataset.action;
    if(action==='close-modal'&&e.target.closest('.modal')&&e.target!==el)return;
    const d=el.dataset.date,sid=el.dataset.id;
    switch(action){
      case 'nav':cleanupQuickSession();view=el.dataset.view;modal='';render();break;
      case 'create-exercise':createExercise();break;
      case 'exercise-info':showExercise(sid);break;
      case 'exercise-quicklog':quickLogExercise(sid);break;
      case 'free-log':quickLogExercise(null,d||dateKey(new Date()));break;
      case 'schedule-coach':{const x=PeakCoach.nextSession(state,d||dateKey(new Date()));if(x.ready)addScheduledTemplate(d||dateKey(new Date()),x.templateId);else toast('Zunächst Erholung und Tagesform prüfen.');break;}
      case 'schedule-optional':addScheduledTemplate(d||dateKey(new Date()),el.dataset.template);break;
      case 'suggest-exercise':{
        const ex=PeakExercises.find(sid,state.customExercises),area=document.getElementById('exercise-log-rows');
        if(ex&&area){area.insertAdjacentHTML('beforeend',exerciseRow(ex));toast(ex.name+' hinzugefügt. Werte eintragen.');}break;
      }
      case 'add-exercise-row':{
        const sel=document.getElementById('exercise-log-select');const ex=PeakExercises.find(sel?.value,state.customExercises);
        if(!ex){toast('Bitte zuerst eine Übung auswählen.');break;}
        const area=document.getElementById('exercise-log-rows');if(area){area.insertAdjacentHTML('beforeend',exerciseRow(ex));sel.value='';area.lastElementChild?.scrollIntoView({behavior:'smooth',block:'nearest'});}break;
      }
      case 'remove-ex-row':el.closest('.ex-log-row')?.remove();break;
      case 'jump-today':selectedDate=dateKey(new Date());calendarAnchor=selectedDate;render();break;
      case 'calendar-mode':calendarMode=el.dataset.mode;calendarAnchor=selectedDate;render();break;
      case 'calendar-shift':{
        const dir=Number(el.dataset.delta);
        if(calendarMode==='month'){const x=parseDate(calendarAnchor);x.setDate(1);x.setMonth(x.getMonth()+dir);calendarAnchor=dateKey(x);}
        else calendarAnchor=plusDays(calendarAnchor,dir*7);
        render();break;
      }
      case 'choose-date':selectedDate=d;if(calendarMode==='month'&&parseDate(d).getMonth()!==parseDate(calendarAnchor).getMonth())calendarAnchor=d;render();break;
      case 'open-session':openSession(d,sid);break;
      case 'start-live':startLive(d,sid);break;
      case 'resume-live':openLive(d,sid);break;
      case 'live-record':liveRecord(d,sid,Number(el.dataset.step));break;
      case 'live-undo':liveUndo(d,sid,Number(el.dataset.step));break;
      case 'live-step-done':liveMark(d,sid,Number(el.dataset.step),'done');break;
      case 'live-step-skip':liveMark(d,sid,Number(el.dataset.step),'skipped');break;
      case 'live-step-reset':liveMark(d,sid,Number(el.dataset.step),'planned');break;
      case 'live-rest-clear':liveRestClear(d,sid);break;
      case 'live-add-ex':liveAddExercise(d,sid);break;
      case 'live-finish':openLiveFinish(d,sid);break;
      case 'live-confirm-discard':liveConfirmDiscard(d,sid);break;
      case 'live-discard':liveDiscard(d,sid);break;
      case 'complete-session':openComplete(d,sid);break;
      case 'open-checkin':openCheckin(d);break;
      case 'open-coach':openCoach(d||dateKey(new Date()));break;
      case 'edit-session':openEdit(d,sid);break;
      case 'add-session':openEdit(d,null);break;
      case 'move-session':openMove(d,sid);break;
      case 'skip-session':setSkip(d,sid);break;
      case 'close-modal':cleanupQuickSession();modal='';render();break;
      case 'export-json':download(`PeakPlan-Backup-${dateKey(new Date())}.json`,JSON.stringify(state,null,2),'application/json');toast('Backup erstellt. Bitte sicher in Dateien/iCloud ablegen.');break;
      case 'import-json':document.getElementById('import-file')?.click();break;
      case 'export-ics':{
        const events=upcomingEvents(state.settings.exportDays),{content,count}=toIcs(events);
        if(!count){toast('Keine geplanten Einheiten im Exportzeitraum.');return;}
        const delivered=await deliverIcs(`PeakPlan-Kalender-${dateKey(new Date())}.ics`,content);
        if(!delivered)return;
        state.settings.lastIcsSignature=calendarSignature(events);state.settings.lastIcsAt=new Date().toISOString();state.settings.lastIcsCount=count;
        updateState();toast(`${count} Termine mit 1-Stunden-Alarm vorbereitet. Bitte in Apple Kalender importieren.`);break;
      }
      case 'single-ics':{
        const sess=getById(d,sid);if(!sess){toast('Einheit nicht gefunden.');return;}
        if(['skipped','moved'].includes(getLog(d,sid)?.status)){toast('Diese Einheit wurde abgesagt oder verschoben.');return;}
        const {content}=toIcs([{date:d,s:sess}]);
        const delivered=await deliverIcs(`PeakPlan-${d}-${sid.replace(/[^a-zA-Z0-9-]/g,'')}.ics`,content);
        if(delivered)toast('Kalenderdatei erstellt. Jetzt in Apple Kalender importieren.');break;
      }
      case 'test-ics':{
        const {content}=toTestIcs();const delivered=await deliverIcs('PeakPlan-Test-Erinnerung.ics',content);
        if(delivered)toast('Testtermin erstellt – bitte sofort importieren (Alarm nach ca. 10 Min.).');break;
      }
    }
  });
  document.addEventListener('input',e=>{if(e.target.id==='ex-search')filterLibrary();if(e.target.id==='exercise-picker-search')filterExercisePicker();if(e.target.matches('[data-live-field]'))liveSetField(e.target);});
  document.addEventListener('change',async e=>{
    if(e.target.id==='ex-filter'){filterLibrary();return;}
    const el=e.target;
    if(el.matches('[data-live-field]')){liveSetField(el);return;}
    if(el.id==='import-file'&&el.files?.[0]){
      try{const file=el.files[0];if(file.size>5_000_000)throw new Error('Backup-Datei zu groß.');const data=JSON.parse(await file.text());const parsed=safeState(data);if(!confirm('Bestehende PeakPlan-Daten vollständig durch dieses Backup ersetzen?'))return;state=parsed;selectedDate=dateKey(new Date());calendarAnchor=selectedDate;view='today';updateState();toast('Backup eingelesen.');}
      catch(err){toast('Import fehlgeschlagen: '+err.message);}finally{el.value='';}return;
    }
    if(el.dataset.setting==='planMode'&&['rude','rolling'].includes(el.value)){state.settings.planMode=el.value;updateState();toast('Aktiver Plan gewechselt; alte Protokolle bleiben erhalten.');return;}
    if(el.dataset.setting==='rudeAutoCalendar'){state.settings.rudeAutoCalendar=el.checked;updateState();toast('Automatischer RUDE-Kalender '+(el.checked?'eingeschaltet.':'ausgeschaltet.'));return;}
    if(el.dataset.setting==='rudeCalendarAnchor'&&/^\d{4}-\d{2}-\d{2}$/.test(el.value)){state.settings.rudeCalendarAnchor=el.value;updateState();toast('Mikrozyklus-Kalender neu ausgerichtet. Alte Logs bleiben erhalten.');return;}
    if(['rudeStart','rudeTarget'].includes(el.dataset.setting)&&/^\d{4}-\d{2}-\d{2}$/.test(el.value)){state.settings[el.dataset.setting]=el.value;updateState();toast('RUDE-Datum aktualisiert. Zeitfenster und Taper prüfen.');return;}
    if(el.dataset.setting==='rollingStart'&&/^\d{4}-\d{2}-\d{2}$/.test(el.value)){state.settings.rollingStart=el.value;updateState();toast('Start des flexiblen Trainingsblocks gespeichert.');return;}
    if(['boardChoice','weakness','coachMode','fingerMethod','edgeDepth','recoveryDays','trainingTime'].includes(el.dataset.setting)){state.settings[el.dataset.setting]=['edgeDepth','recoveryDays'].includes(el.dataset.setting)?Number(el.value):el.value;updateState();toast('Trainingsprofil aktualisiert.');return;}
    if(el.dataset.setting==='adaptiveEnabled'){state.settings.adaptiveEnabled=el.checked;updateState();toast('Adaptive Planung '+(el.checked?'aktiviert.':'deaktiviert.'));return;}
    if(el.dataset.setting==='template'||el.dataset.setting==='time'){
      const day=Number(el.dataset.day);if(Number.isInteger(day)&&day>=0&&day<7){state.week[day][el.dataset.setting]=el.value;updateState();toast('Wochenplan aktualisiert.');}return;
    }
    if(el.dataset.setting==='alertMinutes'||el.dataset.setting==='exportDays'){
      state.settings[el.dataset.setting]=Number(el.value);updateState();return;
    }
  });
  document.addEventListener('submit',e=>{
    if(!['edit-form','complete-form','move-form','checkin-form','create-exercise-form','live-finish-form','live-edit-summary-form'].includes(e.target.id))return;
    e.preventDefault();const form=e.target,fd=new FormData(form),date=form.dataset.date,sid=form.dataset.id;
    if(form.id==='create-exercise-form'){
      const name=String(fd.get('name')||'').trim().slice(0,90),category=String(fd.get('category')||'');
      if(!name||!PeakExercises.CATEGORIES[category]){toast('Name oder Bereich ungültig.');return;}
      if(state.customExercises.length>=250){toast('Maximal 250 eigene Übungen.');return;}
      state.customExercises.push({id:'own-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),name,category,focus:String(fd.get('focus')||'').trim().slice(0,70),equipment:String(fd.get('equipment')||'').trim().slice(0,80),description:String(fd.get('description')||'').trim().slice(0,550),metric:String(fd.get('metric')||'reps'),stress:String(fd.get('stress')||'medium'),origin:'custom'});
      view='library';modal='';updateState();toast('Eigene Übung gespeichert.');return;
    }
    if(form.id==='checkin-form'){const c={};for(const key of ['sleep','energy','soreness','shoulder','fingerPain']){const n=numOrNull(fd.get(key));if(n!==null&&n>=0&&n<=10)c[key]=n;}if(!state.checkins)state.checkins={};const minutes=numOrNull(fd.get('minutesAvailable'));if([30,45,60,90,120,150].includes(minutes))c.minutesAvailable=minutes;const wish=String(fd.get('sessionWish')||'normal');if(['off','light','return'].includes(wish))c.sessionWish=wish;if(Object.keys(c).length)state.checkins[date]=c;else delete state.checkins[date];modal='';updateState();toast('Tagesform gespeichert · Trainingsplan neu berechnet.');return;}
    if(form.id==='edit-form'){
      const target=String(fd.get('date'));
      if(!/^\d{4}-\d{2}-\d{2}$/.test(target)){toast('Ungültiges Datum.');return;}
      const steps=String(fd.get('steps')||'').split(/\r?\n/).filter(x=>x.trim()).slice(0,30).map(line=>{const p=line.split('|');return [p.shift().trim().slice(0,120),p.join('|').trim().slice(0,400)];});
      editSave(date,sid,{date:target,title:String(fd.get('title')).trim().slice(0,110),time:String(fd.get('time')),type:TYPES[String(fd.get('type'))]?String(fd.get('type')):'other',duration:Number(fd.get('duration'))||0,description:String(fd.get('description')||'').trim().slice(0,250),steps});
    }
    if(form.id==='move-form'){moveSave(date,sid,String(fd.get('target')));}
    if(form.id==='live-finish-form'){finishLive(date,sid,fd);return;}
    if(form.id==='live-edit-summary-form'){saveLiveSummary(date,sid,fd);return;}
    if(form.id==='complete-form'){
      const s=getById(date,sid);if(!s)return;
      const old=getLog(date,sid)||{};
      let entries;try{entries=collectExerciseRows(form);}catch(err){toast(err.message);return;}
      const actualType=String(fd.get('actualType')||'other');if(!LOG_TYPES[actualType]){toast('Bitte Trainingsart auswählen.');return;}
      if(entries.length===0&&!old.status&&String(fd.get('notes')||'').trim()===''){
        toast('Bitte eine Übung hinzufügen oder eine kurze Beschreibung eintragen.');return;
      }
      const title=String(fd.get('actualTitle')||'').trim().slice(0,110)|| (s.origin==='custom'?'Freies Training':s.title);
      const actualSnapshot={...clone(s),title,type:actualType};
      const log={...old,status:'done',title,actualTitle:title,actualType,plannedSnapshot:clone(s),snapshot:actualSnapshot,completedAt:new Date().toISOString(),rpe:numOrNull(fd.get('rpe')),
       notes:String(fd.get('notes')||'').slice(0,2000),quality:['ziel','teilweise','nicht'].includes(String(fd.get('quality')))?String(fd.get('quality')):'',
       shoulder:numOrNull(fd.get('shoulder')),fingerPain:numOrNull(fd.get('fingerPain')),exerciseEntries:entries,logSchema:7};
      if(entries.length){deriveLegacyMetrics(log);} // Keep legacy metrics only if editing an old log without new rows.
      (state.logs[date]||(state.logs[date]={}))[sid]=log;pendingQuickSessionId=null;modal='';updateState();toast('Tatsächliches Training gespeichert.');return;
    }

  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal){cleanupQuickSession();modal='';render();}});
}
async function init(){
  const saved=await readState();if(saved){try{state=safeState(saved);}catch{state=initialState();}}
  registerActions();
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')writeState().catch(()=>{});});
  window.addEventListener('pagehide',()=>{writeState().catch(()=>{});});
  render();
  setInterval(updateLiveRestTimer,1000);
  if('serviceWorker' in navigator && location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
init();
