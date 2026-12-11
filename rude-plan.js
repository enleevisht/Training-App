/* PeakPlan v12 · Projekt RUDE 2027 · kodierte Fassung des Plans PeakPlan_RUDE_2027.json.
   Quelle: separater Rude-Chat. Originalwerte werden nicht ohne Kennzeichnung angepasst. */
(function(root){
'use strict';
const E=(exercise,details={})=>({exercise,...details});
const warm=(minutes)=>E('Progressives Aufwärmen',{duration_minutes:minutes});
const pickup=(mm,sets,hold,min,max,rest=180)=>E('Pickup '+mm+' mm',{sets,hold_seconds:hold,intensity:{type:'fraction_of_M5',min,max},rest_seconds:rest,per_hand:true,grip:'Half Crimp',edge_mm:mm});
const pickupRpe=(mm,sets,hold,min,max,rest=180)=>E('Pickup '+mm+' mm',{sets,hold_seconds:hold,intensity:{type:'RPE',min,max},rest_seconds:rest,per_hand:true,grip:'Half Crimp',edge_mm:mm});
const rpe=(min,max)=>({type:'RPE',min,max});
const reps=(exercise,sets,repetitions,intensity,rest)=>E(exercise,{sets,reps:repetitions,intensity,rest_seconds:rest});
const hold=(exercise,sets,seconds,intensity,rest,other={})=>E(exercise,{sets,hold_seconds_range:seconds,intensity,rest_seconds:rest,...other});
const tries=(exercise,min,max,rest,other={})=>E(exercise,{attempts:{min,max},rest_seconds:rest,...other});
const session=(id,name,exercises)=>({id,name,exercises});
const phases=[
 {id:'foundation',name:'Kraftfundament',weeks:[1,4],deloadWeeks:[4],sessions:[
   session('A','Absolute Maximalkraft',[
     warm(20),pickup(15,5,7,.80,.85),pickupRpe(10,3,5,7,8),
     reps('Weighted Pull-ups',4,3,rpe(8,9),240),
     hold('Front Lever',4,[5,10],rpe(8,8),180),
     reps('Nordic Hamstring Curls',3,[4,6],rpe(7,8),120),
     reps('Hanging Leg Raises',3,[8,12],rpe(7,8),120)]),
   session('B','Spezifisches Kraftbouldern',[
     warm(25),tries('Small Crimp Limitbouldern',6,10,240),
     tries('Heelhook- und Toehook-Limit-Moves',4,6,180,{counts_toward_total:true}),
     hold('Straight-Arm Body Tension',3,[10,15],rpe(8,8),180),
     pickup(15,2,7,.75,.80)])]},
 {id:'max_force',name:'Maximalkraft und Explosivität',weeks:[5,8],deloadWeeks:[8],sessions:[
   session('A','Maximum Force',[
     warm(25),pickup(15,5,5,.90,.95,240),pickup(10,3,5,.85,.90),
     reps('Weighted Pull-ups',4,2,rpe(8,9),240),
     hold('Front Lever',4,[6,10],rpe(8,9),180),
     reps('Nordic Hamstring Curls',3,[4,6],rpe(8,8),120)]),
   session('B','Maximum Power',[
     warm(25),tries('Contact Strength mit Fußkontakt',4,6,180),
     tries('Small Crimp Limitbouldern',6,10,300),
     hold('Hook Lock-offs',3,[5,8],rpe(8,8),120,{per_side:true}),
     pickup(15,2,5,.80,.85)])]},
 {id:'transfer',name:'Projektspezifischer Transfer',weeks:[9,12],deloadWeeks:[12],sessions:[
   session('A','Crux und Fingerkraft',[
     warm(25),tries('Rude-Simulation Crux 1',4,5,300),
     tries('Rude-Simulation Crux 2',4,5,300),
     pickup(15,3,5,.90,.95,240),pickup(10,2,5,.85,.90),
     reps('Weighted Pull-ups',3,2,rpe(8,9),240),
     hold('Front Lever',3,[8,12],rpe(8,8),180)]),
   session('B','Projektspezifische Sequenzen',[
     warm(25),tries('Crux-Einzelzüge',3,4,240),
     tries('Hard Links 2–4 Züge',5,8,300),
     tries('Hook-Limit-Moves',2,3,180),
     pickup(15,2,5,.80,.85)])]},
 {id:'performance',name:'Hard Links und Performance',weeks:[13,16],reducedWeeks:{16:.75},sessions:[
   session('A','Kraft und schwere Einzelzüge',[
     warm(25),tries('Schwerste Projektzüge',6,10,300),
     pickup(15,3,5,.90,.95,240),pickup(10,2,5,.85,.90),
     reps('Weighted Pull-ups',2,2,rpe(8,9),240),
     hold('Front Lever',2,[8,12],rpe(8,8),180)]),
   session('B','Redpoint Performance',[
     warm(25),tries('Crux-Aktivierung',2,3,180),
     tries('Hard Links',2,3,420),
     tries('Durchstiegsversuche',3,5,600),
     tries('Erleichterte Projektsequenz',0,2,360,{optional:true})])]},
 {id:'taper',name:'Tapering',weeks:[17,18],sessions:[]}
];
const taper=[
 {day:-14,name:'Letzte Hard-Link-Einheit',volume_factor:.65,reference:'performance_B'},
 {day:-11,name:'Pickups und Einzelzüge',exercises:[warm(20),pickup(15,3,5,.90,.90),tries('Projektzüge',2,3,300)]},
 {day:-8,name:'Projektversuche',exercises:[warm(25),tries('Projektversuche',4,6,480)]},
 {day:-5,name:'Kurze Aktivierung',exercises:[warm(20),pickup(15,2,5,.80,.85),tries('Leichte bis moderate Projektzüge',2,3,240)]},
 {day:-3,name:'Optional sehr leicht bouldern',duration_minutes:20,optional:true},
 {day:-2,name:'Ruhe'}, {day:-1,name:'Ruhe'}, {day:0,name:'Rude – Projekttag'}
];
const accessory=session('accessory','Antagonisten',[
 reps('Bankdrücken oder Kurzhanteldrücken',3,[6,8],rpe(7,7),120),
 reps('Schulteraußenrotation',3,[12,15],rpe(6,7),60),
 reps('Push-up Plus',3,[12,15],rpe(6,7),60),
 reps('Wrist Extensions',3,[15,20],rpe(6,7),60),
 reps('Dorsalflexion gegen Widerstand',3,[15,20],rpe(6,7),60)
]);
const microcycle=[{day:1,key:'A',label:'Einheit A',type:'key'},{day:2,key:'accessory',label:'Antagonisten',type:'accessory'},{day:3,key:'rest',label:'Ruhe',type:'rest'},{day:4,key:'B',label:'Einheit B',type:'key'},{day:5,key:'easy_run',label:'Lockerer Lauf',type:'optional'},{day:6,key:'rest',label:'Ruhe',type:'rest'}];
const spec={schema:'peakplan.rude2027.builtin',id:'rude-2027',name:'Projekt RUDE 8B+',start_date:'2026-12-01',target_date:'2027-04-05',target_date_assumed:true,location:'Val Daone',min_full_recovery_days:2,phases,microcycle,taper,accessory,rules:{deload_volume_factor:.55,reduced_week_16:.75,progression_kg:[1,1.25],increase_requires_all_sets_clean_and_RPE_at_most:8,hold_if_RPE:9,reduce_after_multiple_failed:[.05,.10],key_session_attempt_cap:16,no_footless_campus:true,stop_on_local_finger_or_shoulder_pain:true}};
const toUTC=(str)=>new Date(str+'T12:00:00Z').getTime();
const delta=(a,b)=>Math.round((toUTC(a)-toUTC(b))/86400000);
const plus=(date,n)=>new Date(toUTC(date)+n*86400000).toISOString().slice(0,10);
function week(date,settings={}){const start=settings.rudeStart||spec.start_date;return Math.max(1,Math.min(18,Math.floor(delta(date,start)/7)+1));}
function stage(date,settings={}){const wk=week(date,settings),target=settings.rudeTarget||spec.target_date,days=delta(date,target),base=phases.find(x=>wk>=x.weeks[0]&&wk<=x.weeks[1])||phases.at(-1),p=days>=-14&&days<=0?phases.at(-1):base,factor=p.deloadWeeks?.includes(wk)?spec.rules.deload_volume_factor:(p.reducedWeeks?.[wk]||1);return {...p,week:wk,deload:factor<1,factor,target};}
function format(ex){
 const d=[];
 if(ex.duration_minutes)d.push(ex.duration_minutes+' min');
 if(ex.sets)d.push(ex.sets+' Sätze');
 if(ex.reps!==undefined)d.push((Array.isArray(ex.reps)?ex.reps.join('–'):ex.reps)+' Wdh.');
 if(ex.hold_seconds)d.push(ex.hold_seconds+' s halten');
 if(ex.hold_seconds_range)d.push(ex.hold_seconds_range.join('–')+' s halten');
 if(ex.attempts)d.push(ex.attempts.min+'–'+ex.attempts.max+' Versuche');
 if(ex.intensity){const a=ex.intensity;d.push(a.type==='fraction_of_M5'?`${Math.round(a.min*100)}–${Math.round(a.max*100)} % M5`:a.min===a.max?'RPE '+a.min:`RPE ${a.min}–${a.max}`);}
 if(ex.rest_seconds)d.push((ex.rest_seconds/60).toLocaleString('de-DE',{maximumFractionDigits:1})+' min Pause');
 if(ex.grip)d.push(ex.grip);
 if(ex.per_hand)d.push('je Hand');if(ex.per_side)d.push('je Seite');
 if(ex.optional)d.push('optional');
 if(ex.counts_toward_total)d.push('innerhalb des Gesamtversuchslimits');
 return d.join(' · ');
}
function normalize(ex){return [ex.exercise,format(ex)];}
function sample(date,role,settings={}){
 const p=stage(date,settings),target=settings.rudeTarget||spec.target_date,days=delta(date,target);
 let selected, label, factor=p.factor;
 if(delta(date,target)>=-14&&delta(date,target)<=0){
  const sorted=taper.slice().sort((a,b)=>a.day-b.day);
  selected=sorted.filter(x=>x.day<=days).at(-1)||sorted[0];
  // Bei Taper-Enddatum statt A/B den konkreten Zeitanker verwenden.
  const future=taper.find(x=>x.day===days);
  if(future)selected=future;
  if(!selected.exercises&&selected.reference==='performance_B')selected={...selected,exercises:phases[3].sessions[1].exercises};
  label=selected.name;factor=selected.volume_factor||1;
 } else {selected=p.sessions.find(x=>x.id===role)||p.sessions[0];label=`${role} · ${selected.name}`;}
 const list=selected.exercises||[];
 const reduced=list.map(x=>{
  if(factor>=1||x.duration_minutes)return x;
  const y={...x};
  if(x.sets)y.sets=Math.max(1,Math.ceil(x.sets*factor));
  if(x.attempts)y.attempts={min:Math.max(1,Math.ceil(x.attempts.min*factor)),max:Math.max(1,Math.ceil(x.attempts.max*factor))};
  return y;
 });
 const steps=reduced.map((x,i)=>[x.exercise,format(x)+(factor<1&&JSON.stringify(x)!==JSON.stringify(list[i])?` · Original ${format(list[i])}`:'')]);
 if(role==='A'&&p.id!=='taper'&&steps[0]?.[0]==='Progressives Aufwärmen'){
  const baseDuration=list[0].duration_minutes;
  steps[0]=['Aufwärmen A · 25–30 min (später detailliert vereinbart)',
   `5 min allgemein: 60 s Hampelmänner, 60 s Laufen, je 20 Armkreise, 20 Oberkörperrotationen, 20 Kniebeugen, je 20 Handgelenkskreise. 5 min Schulter: Theraband-Außenrotation 2×12/Seite, Scapular Push-ups 1×12, Band Pull-aparts 1×15, Scapular Pull-ups 1×6–8 (RPE 4–5). 5 min Finger: unterstützte Beastmaker-Henkel 2×10 s, große Leiste 2×7 s, 20 mm 2×7 s, 15 mm 1×5 s (20–30 s Pausen; Open Hand/Half Crimp). 10–15 min progressive Pickups je Hand; nur stufenweise belasten, keine Maxversuche. Bei 10 mm zuerst 50 % und 70 % des spezifischen M5, je 5 s; M5 nur nach aktuellem Vergleichstest. Dies konkretisiert die spätere Warm-up-Absprache (ursprüngliche tabellarische Kurzdauer ${baseDuration} min).`];
 }

 if(factor<1)steps.push(['Entlastung / Umfang',`Sätze und Versuchszahlen gemäß vereinbartem Faktor auf ca. ${Math.round(factor*100)} % reduziert (auf volle Sätze/Versuche gerundet). Keine zusätzlichen Versuche.`]);
 steps.push(['Stoppregel','Lokale Finger- oder Schulterschmerzen: keine schweren Finger- oder Zugreize. Kein fußloses Campusboard. Keine M5-Last ohne standardisierten aktuellen Test.']);
 return {id:selected.id||role,role,title:label,name:p.name,week:p.week,phase:p.id,deload:p.deload,volume_factor:factor,source:'PeakPlan_RUDE_2027.json',steps,raw_exercises:reduced,original_raw_exercises:list,description:`RUDE 8B+ · Woche ${p.week}/18 · ${p.name}. Originalübungen und Pausen aus dem Rude-Plan; Sicherheits-/Erholungsregeln separat.`,duration:list.length?105:25};
}
function actualStress(log){
 // Plan und Ist strikt auseinanderhalten. Nur tatsächlich ausgeführte Finger-/Zug-/Boulderarbeit zählt.
 const rows=Array.isArray(log?.exerciseEntries)?log.exerciseEntries:[];
 const kind=log?.actualType||log?.snapshot?.type||'';
 const high=rows.filter(x=>['finger','pull','power','boulder'].includes(x?.category)&&x?.stress!=='low'&&(
   (Array.isArray(x?.setDetails)&&x.setDetails.length>0)||Number(x?.sets)>0||Number(x?.attempts)>0||Number(x?.loadKg)>0||x?.send==='yes'||x?.send==='no'));
 const planned=log?.plannedSnapshot?.templateId||log?.snapshot?.templateId||'';
 // Historische Logs ohne Übungen: konservativ als schwere Einheit behandeln, falls
 // eine abgeschlossene Kraft-/Bouldereinheit angegeben ist. Keine Daten erfinden.
 const fallback=!rows.length&&['kraft','boulder'].includes(kind)&&(
   ['rude_a','rude_b','max_limit','max_transfer','board_volume'].includes(planned)||Number(log?.rpe)>=7);
 return {heavy:high.length>0||fallback,rows,kind,high};
}
function completed(state,date){
 const history=[];
 for(const [d,byId] of Object.entries(state?.logs||{})){
  for(const [sid,log] of Object.entries(byId||{})){
   if(log?.status!=='done')continue;
   const day=/^\d{4}-\d{2}-\d{2}$/.test(log.actualDate||'')?log.actualDate:d;
   if(day>date)continue;
   const original=log?.plannedSnapshot?.templateId||log?.snapshot?.templateId||'';
   const expectedRole=original==='rude_a'?'A':original==='rude_b'?'B':null;
   const activity=actualStress(log);
   if(!activity.heavy)continue;
   const containsFinger=activity.high.some(x=>x.category==='finger'||x.category==='pull');
   const containsBoulder=activity.high.some(x=>x.category==='boulder'||x.category==='power');
   const legacy=!activity.rows.length;
   const matched=expectedRole==='A'&&activity.kind==='kraft'&&(containsFinger||legacy)||
      expectedRole==='B'&&activity.kind==='boulder'&&(containsBoulder||legacy);
   history.push({date:day,sid,role:matched?expectedRole:null,isRude:matched,expectedRole,actualType:activity.kind});
  }
 }
 return history.sort((a,b)=>a.date.localeCompare(b.date)||a.sid.localeCompare(b.sid));
}
function replacedKeys(state){
 const events=[];
 for(const [date,byId] of Object.entries(state?.logs||{})){
  for(const [sid,log] of Object.entries(byId||{})){
   if(log?.status!=='done')continue;
   const t=log?.plannedSnapshot?.templateId||log?.snapshot?.templateId||'';
   const key=t==='rude_a'?'A':t==='rude_b'?'B':null;
   if(!key)continue;
   const eventDate=/^\d{4}-\d{2}-\d{2}$/.test(log.actualDate||'')?log.actualDate:date;
   const activity=actualStress(log),finger=activity.high.some(x=>['finger','pull'].includes(x.category)),boulder=activity.high.some(x=>['boulder','power'].includes(x.category));
   const matched=key==='A'&&activity.kind==='kraft'&&(finger||!activity.rows.length&&activity.heavy)||
     key==='B'&&activity.kind==='boulder'&&(boulder||!activity.rows.length&&activity.heavy);
   if(!matched)events.push({date:eventDate,sid,key,heavy:activity.heavy});
  }
 }
 return events;
}
function next(state,date,readiness){
 const h=completed(state,date),last=h.at(-1)||null,prior=[...h].reverse().find(x=>x.isRude),role=prior?.role==='A'?'B':'A';
 const separation=Math.max(2,Number(state?.settings?.recoveryDays)||2);
 const earliest=last?plus(last.date,separation+1):date;
 const p=stage(date,state?.settings||{}),shoulder=Number(state?.checkins?.[date]?.shoulder),finger=Number(state?.checkins?.[date]?.fingerPain),wish=state?.checkins?.[date]?.sessionWish;
 const pain=(shoulder>=3||finger>=3),fatigue=['protect','recovery'].includes(readiness?.level);
 const ready=date>=earliest&&!pain&&!fatigue&&wish!=='off';
 const slot=sample(date,role,state?.settings||{});
 const reasons=[`RUDE-Originalplan · Woche ${p.week}/18 · ${p.name}.`,last?`Letzte schwere Einheit: ${last.date}.`:'Noch keine vergleichbare schwere Einheit dokumentiert.',`Mindestens ${separation} volle Erholungstage.`, ...(date<earliest?[`Frühestens ${earliest}.`]:[]),...(pain?['Finger-/Schulterschmerz: keine schwere Belastung.']:[]),...(fatigue?['Aktuelle Tagesform erfordert Belastungsprüfung.']:[])];
 return {templateId:role==='A'?'rude_a':'rude_b',title:slot.title,ready,earliest,reasons,daysBetween:separation,last,role,phase:p,level:readiness?.level||'normal',slot};
}
/* Kalenderlogik: 18-Wochen-Makrozyklus, 5 Phasen, 6-Tage-Mikrozyklus.
   Die 6-Tage-Folge enthält die exakten Ergänzungstage aus der Planspezifikation.
   Bei Verschiebung einer Schlüsseleinheit wird ab ihrem neuen Tag neu verankert. */
function findAnchor(state){
 const explicit=state?.settings?.rudeCalendarAnchor;
 if(/^\d{4}-\d\d-\d\d$/.test(explicit||''))return explicit;
 const start=state?.settings?.rudeStart||spec.start_date;
 const existing=[];
 for(const [d,logs] of Object.entries(state?.logs||{})){
  if(d<start)continue;
  for(const entry of Object.values(logs||{})){
   if(entry?.status!=='done')continue;
   const t=entry.plannedSnapshot?.templateId||entry.snapshot?.templateId;
   if(t==='rude_a')existing.push(d);
  }
 }
 existing.sort();if(existing.length)return existing[0];
 const planned=[];
 for(const [d,ex] of Object.entries(state?.exceptions||{})){
  if(d<start)continue;
  for(const item of ex?.added||[]){
   if(item?.templateId==='rude_a')planned.push(d);
   if(item?.templateId==='rude_b')planned.push(plus(d,-3));
  }
 }
 planned.sort();return planned[0]||start;
}
function movedKeys(state){
 const list=[];
 for(const [date,logs] of Object.entries(state?.logs||{})){
  for(const [id,log] of Object.entries(logs||{})){
   if(log?.status!=='moved'||!/^\d{4}-\d\d-\d\d$/.test(log.to||''))continue;
   const t=log.snapshot?.templateId||log.plannedSnapshot?.templateId;
   const key=t==='rude_a'?'A':t==='rude_b'?'B':null;
   if(key)list.push({date,target:log.to,key,fromId:id});
  }
 }
 return list.sort((a,b)=>a.target.localeCompare(b.target));
}
function calendarSlot(state,date){
 const settings=state?.settings||{},start=settings.rudeStart||spec.start_date,target=settings.rudeTarget||spec.target_date;
 if(date<start||date>target)return null;
 const daysTo=delta(date,target),p=stage(date,settings);
 // Der festgelegte Taper bleibt am Outdoor-Zieltermin orientiert, nicht an Kalenderverschiebungen.
 if(daysTo>=-14){
  const match=taper.find(x=>x.day===daysTo);
  return {key:match?(match.day===0?'project':match.day===-2||match.day===-1?'rest':'taper'):'rest',
   taper:match||null,macroWeek:week(date,settings),phase:'taper',name:'Tapering',microDay:null,referenceDate:date,optional:!!match?.optional};
 }
 const original=findAnchor(state),moves=movedKeys(state);
 // Verschobene Ausgangstermine sind bis zum tatsächlichen Zieltag ausgesetzt.
 for(const move of moves){
  if(move.date<=date&&date<move.target){
   return {key:'rest',macroWeek:p.week,phase:p.id,name:p.name,microDay:null,referenceDate:move.target,pending:true,recoveryAdjusted:true};
  }
 }
 // Eine veränderte Einheit ersetzt nicht automatisch einen absolvierten Original-Schlüsselreiz.
 // Wird A/B z.B. durch einen Lauf ersetzt, wird der fehlende Schlüsselreiz neu vorgeschlagen.
 const done=completed(state,date).filter(x=>x.date>=start&&x.role);
 const replaced=replacedKeys(state).filter(x=>x.date>=start&&x.date<date);
 const events=[...moves.filter(x=>x.target<=date).map(x=>({date:x.target,key:x.key,kind:'move'})),
  ...done.map(x=>({date:x.date,key:x.role,kind:'done'})),
  ...replaced.map(x=>({...x,kind:'replaced'}))]
   .sort((a,b)=>a.date.localeCompare(b.date)||({move:0,replaced:1,done:2}[a.kind]-{move:0,replaced:1,done:2}[b.kind]));
 let anchor=original;
 const separation=Math.max(2,Number(settings.recoveryDays)||2);
 for(const event of events){
  if(event.date<start)continue;
  if(event.kind==='replaced'){
   // Beim Ersatz durch eine andere SCHWERE Einheit zuerst die vereinbarte Erholung einhalten.
   const restart=plus(event.date,event.heavy?separation+1:1);
   anchor=plus(restart,event.key==='B'?-3:0);
  }else anchor=plus(event.date,event.key==='B'?-3:0);
 }
 if(date<anchor)return {key:'rest',macroWeek:p.week,phase:p.id,name:p.name,microDay:null,referenceDate:anchor,pending:true};
 // Freie, abweichende schwere Einheiten verschieben ebenfalls den NÄCHSTEN Schlüsselreiz.
 // Für diese Fälle lässt sich keine A-/B-Rolle aus dem Workout ableiten: Reihenfolge bewahren.
 const allHeavy=completed(state,plus(date,-1)).filter(x=>x.date>=start);
 const last=allHeavy.at(-1);
 const earliest=last?plus(last.date,separation+1):null;
 let adjusted=false;
 if(last&&!last.role){
  let firstKey=null;
  for(let offset=1;offset<=7;offset++){
   const candidate=plus(last.date,offset),index=((delta(candidate,anchor)%6)+6)%6;
   if(index===0||index===3){firstKey=candidate;break;}
  }
  if(firstKey&&firstKey<earliest){anchor=plus(anchor,delta(earliest,firstKey));adjusted=true;}
 }
 if(adjusted&&date<earliest)return {key:'rest',macroWeek:p.week,phase:p.id,name:p.name,microDay:null,referenceDate:earliest,pending:true,recoveryAdjusted:true};
 if(date<anchor)return {key:'rest',macroWeek:p.week,phase:p.id,name:p.name,microDay:null,referenceDate:anchor,pending:true,recoveryAdjusted:adjusted};
 const index=((delta(date,anchor)%6)+6)%6,cycle=microcycle[index];
 if(last&&date<earliest&&(cycle.key==='A'||cycle.key==='B')){
  return {key:'rest',macroWeek:p.week,phase:p.id,name:p.name,microDay:null,referenceDate:earliest,pending:true,recoveryAdjusted:true};
 }
 return {key:cycle.key,macroWeek:p.week,phase:p.id,name:p.name,microDay:cycle.day,referenceDate:anchor,optional:cycle.type==='optional',recoveryAdjusted:adjusted};
}
function automaticSession(state,date){
 const slot=calendarSlot(state,date);if(!slot)return null;
 const settings=state?.settings||{},time=settings.trainingTime||'18:00',p=stage(date,settings);
 const make=(key,title,type,duration,description,steps,optional=false)=>({
  id:'rudeauto-'+date,templateId:'rude_'+key,title,type,time: key==='easy_run'?'10:00':key==='rest'?'00:00':time,
  duration,description,steps,origin:'rude-calendar',isOriginalRude:true,optional,
  rudePhase:slot.phase,rudeWeek:slot.macroWeek,rudeMicroDay:slot.microDay,date
 });
 if(slot.key==='A'||slot.key==='B'){
  const x=sample(date,slot.key,settings);
  return make(slot.key.toLowerCase(),`RUDE · ${x.title}`,slot.key==='A'?'kraft':'boulder',x.duration,
   `Woche ${p.week}/18 · ${p.name} · Einheit ${slot.key}. ${x.description}`,x.steps);
 }
 if(slot.key==='accessory'){
  const steps=accessory.exercises.map(x=>normalize(x));
  return make('accessory','RUDE · Antagonisten','prehab',50,
   `Original-Ergänzungstraining · Mikrozyklustag ${slot.microDay}. Keine schwere Fingerbelastung.`,steps);
 }
 if(slot.key==='easy_run')return make('easy_run','RUDE · Lockerer Lauf (optional)','run',40,
  'Original-Mikrozyklus: 30–45 Minuten locker im Sprechtempo; bei unzureichender Erholung auslassen.',
  [['Locker laufen','30–45 min · locker, RPE 3–4 · optional']],true);
 if(slot.key==='taper'||slot.key==='project'){
  const sampleSession=sample(date,'A',settings),t=slot.taper;
  return make('taper',`RUDE · ${t.name}`,slot.key==='project'?'boulder':t.optional?'prehab':'boulder',
   t.duration_minutes||sampleSession.duration,
   `Taper-Termin ${t.day} Tage vor dem Projekt · Originalplan · ${t.optional?'optional':''}`,
   sampleSession.steps,t.optional);
 }
 return make('rest',slot.pending?'RUDE · Abfolge verschoben / Regeneration':'RUDE · Ruhetag','rest',0,
  slot.pending?'Schlüsseleinheit verschoben: Folge neu ausrichten und zwei volle Erholungstage einhalten.':'Geplanter freier Tag im Rude-Mikrozyklus. Kein verpflichtendes Krafttraining.',
  [['Erholung','Keine verpflichtende Einheit · optional leichter Spaziergang/Mobilität']]);
}
root.PeakRude={VERSION:'12',spec,phases,stage,week,sample,next,completed,replacedKeys,actualStress,format,plus,delta,microcycle,findAnchor,movedKeys,calendarSlot,automaticSession};
if(typeof module!=='undefined'&&module.exports)module.exports=root.PeakRude;
})(typeof window!=='undefined'?window:globalThis);
