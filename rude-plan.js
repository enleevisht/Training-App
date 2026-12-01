/* PeakPlan v9 · Projekt RUDE 2027 · kodierte Fassung des Plans PeakPlan_RUDE_2027.json.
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
const spec={schema:'peakplan.rude2027.builtin',id:'rude-2027',name:'Projekt RUDE 8B+',start_date:'2026-12-01',target_date:'2027-04-05',target_date_assumed:true,location:'Val Daone',min_full_recovery_days:2,phases,taper,accessory,rules:{deload_volume_factor:.55,reduced_week_16:.75,progression_kg:[1,1.25],increase_requires_all_sets_clean_and_RPE_at_most:8,hold_if_RPE:9,reduce_after_multiple_failed:[.05,.10],key_session_attempt_cap:16,no_footless_campus:true,stop_on_local_finger_or_shoulder_pain:true}};
const toUTC=(str)=>new Date(str+'T12:00:00Z').getTime();
const delta=(a,b)=>Math.round((toUTC(a)-toUTC(b))/86400000);
const plus=(date,n)=>new Date(toUTC(date)+n*86400000).toISOString().slice(0,10);
function week(date,settings={}){const start=settings.rudeStart||spec.start_date;return Math.max(1,Math.min(18,Math.floor(delta(date,start)/7)+1));}
function stage(date,settings={}){const wk=week(date,settings),p=phases.find(x=>wk>=x.weeks[0]&&wk<=x.weeks[1])||phases.at(-1),factor=p.deloadWeeks?.includes(wk)?spec.rules.deload_volume_factor:(p.reducedWeeks?.[wk]||1);return {...p,week:wk,deload:factor<1,factor,target:settings.rudeTarget||spec.target_date};}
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
 if(p.id==='taper'){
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
 if(factor<1)steps.push(['Entlastung / Umfang',`Sätze und Versuchszahlen gemäß vereinbartem Faktor auf ca. ${Math.round(factor*100)} % reduziert (auf volle Sätze/Versuche gerundet). Keine zusätzlichen Versuche.`]);
 steps.push(['Stoppregel','Lokale Finger- oder Schulterschmerzen: keine schweren Finger- oder Zugreize. Kein fußloses Campusboard. Keine M5-Last ohne standardisierten aktuellen Test.']);
 return {id:selected.id||role,role,title:label,name:p.name,week:p.week,phase:p.id,deload:p.deload,volume_factor:factor,source:'PeakPlan_RUDE_2027.json',steps,raw_exercises:list,description:`RUDE 8B+ · Woche ${p.week}/18 · ${p.name}. Originalübungen und Pausen aus dem Rude-Plan; Sicherheits-/Erholungsregeln separat.`,duration:list.length?105:25};
}
function completed(state,date){
 const history=[];
 for(const [d,byId] of Object.entries(state?.logs||{})){
  if(d>date)continue;
  for(const log of Object.values(byId||{})){
   if(log?.status!=='done')continue;
   const id=log?.plannedSnapshot?.templateId||log?.snapshot?.templateId||'';
   const role=id==='rude_a'?'A':id==='rude_b'?'B':null;
   const actual=log.actualType||log.snapshot?.type;
   const relevant=Array.isArray(log.exerciseEntries)&&log.exerciseEntries.some(x=>['finger','pull','boulder','power'].includes(x.category)&&x.stress!=='low');
   if(role||(['boulder','kraft'].includes(actual)&&relevant))history.push({date:d,role:role||null,isRude:!!role});
  }
 }
 return history.sort((a,b)=>a.date.localeCompare(b.date));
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
root.PeakRude={VERSION:'9',spec,phases,stage,week,sample,next,completed,format,plus,delta};
if(typeof module!=='undefined'&&module.exports)module.exports=root.PeakRude;
})(typeof window!=='undefined'?window:globalThis);
