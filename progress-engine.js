/* PeakPlan v12 – vollständige Auswertung tatsächlicher Trainingsdaten.
   Quellen: nur abgeschlossene Logs; niemals geplante, ausgelassene oder verschobene Einheiten. */
(function(root){
'use strict';
const number=x=>x===null||x===undefined||x===''?null:Number.isFinite(Number(x))?Number(x):null;
const validDay=x=>/^\d{4}-\d{2}-\d{2}$/.test(String(x||''));
const side=x=>x==='left'?'Links':x==='right'?'Rechts':'Seite nicht erfasst';
const nameOf=row=>String(row?.name||'Übung ohne Namen').trim();
function category(row){
 const explicit=String(row?.category||'');if(explicit)return explicit;
 const name=nameOf(row);
 if(/pick.?up|no.?hang|fingerboard|hangboard|edge hang/i.test(name))return 'finger';
 if(/weighted pull.?up|lock.?off|pull.?up/i.test(name))return 'pull';
 if(/boulder|crux|project|projekt|hard link|hook|deadpoint|redpoint|contact strength/i.test(name))return 'boulder';
 if(/run|lauf|interval|jogg|radfahren/i.test(name))return 'run';
 return 'other';
}
function records(row){return Array.isArray(row?.setDetails)&&row.setDetails.length?row.setDetails:[row];}
function isFinger(row){return category(row)==='finger';}
function isPull(row){return /weighted\s*pull.?ups?/i.test(nameOf(row));}
function isBoard(row){return ['boulder','power','technique'].includes(category(row))&&(number(row?.attempts)!==null||records(row).some(x=>x.success==='yes'||x.success==='no')||!!row?.project);}
function group(records,keyfn,valueKey){
 const groups=new Map();
 for(const row of records){
  const key=keyfn(row),record=groups.get(key)||{key,points:[],sessions:new Map(),totalSets:0,last:''};
  const id=row.date+'|'+row.sid;const prior=record.sessions.get(id);
  if(!prior||row[valueKey]>prior.value)record.sessions.set(id,{date:row.date,value:row[valueKey]});
  record.totalSets++;if(row.date>record.last)record.last=row.date;
  groups.set(key,record);
 }
 return [...groups.values()].map(g=>({key:g.key,last:g.last,totalSets:g.totalSets,points:[...g.sessions.values()].sort((a,b)=>a.date.localeCompare(b.date))})).sort((a,b)=>b.last.localeCompare(a.last)||b.totalSets-a.totalSets||a.key.localeCompare(b.key));
}
function gather(logs){
 const sessions=[],finger=[],pull=[],runs=[],board=[],other=[],issues=[];
 for(const [savedDay,byId] of Object.entries(logs||{})){
  if(!validDay(savedDay))continue;
  for(const [sid,log] of Object.entries(byId||{})){
   if(log?.status!=='done')continue;
   const date=validDay(log.actualDate)?log.actualDate:savedDay;
   const rows=Array.isArray(log.exerciseEntries)?log.exerciseEntries:[];
   const type=log.actualType||log.snapshot?.type||'other';
   sessions.push({date,sid,savedDay,type,title:String(log.actualTitle||log.title||'Training'),rpe:number(log.rpe),count:rows.length,log});
   let hasFinger=false,hasPull=false,hasRun=false;
   for(const row of rows){
    const c=category(row),name=nameOf(row),ss=records(row);
    if(isFinger(row)){
     hasFinger=true;
     for(const [i,set] of ss.entries()){
      const load=number(set.loadKg??row.loadKg),edge=number(set.edgeMm??row.edgeMm),hold=number(set.holdSeconds??row.holdSeconds);
      const grip=String(set.fingerGrip||row.fingerGrip||'').trim();
      const mode=String(set.fingerMode||row.fingerMode||'').trim();
      const basis=String(set.loadBasis||row.loadBasis||'').trim();
      if(load===null||edge===null||hold===null||!grip||!mode||!basis){
       issues.push({date,sid,name,reason:'Fingerkraft-Protokoll unvollständig (Last, Leiste, Haltezeit, Griff, Methode oder Lastdefinition)'});continue;
      }
      finger.push({date,sid,name,load,edge,hold,grip,mode,basis,side:side(set.side||row.side),set:i+1,source:'set'});
     }
    }else if(isPull(row)){
     hasPull=true;
     for(const [i,set] of ss.entries()){
      const load=number(set.loadKg??row.loadKg),reps=number(set.reps??row.reps);
      if(load===null||reps===null){issues.push({date,sid,name,reason:'Weighted Pull-ups ohne dokumentierte Zusatzlast oder Wiederholungszahl'});continue;}
      pull.push({date,sid,name,load,reps,set:i+1,source:'set'});
     }
    }else if(c==='run'){
     hasRun=true;const dist=number(row.distanceKm??row.distance),minutes=number(row.durationMinutes??row.minutes);
     if(dist!==null||minutes!==null)runs.push({date,sid,name,dist,minutes});
     else issues.push({date,sid,name,reason:'Lauf ohne erfasste Distanz oder Dauer'});
    }else if(isBoard(row)){
     const attempts=Array.isArray(row.setDetails)&&row.setDetails.length?row.setDetails.length:number(row.attempts)??1;
     const successes=Array.isArray(row.setDetails)&&row.setDetails.length?row.setDetails.filter(x=>x.success==='yes').length:row.send==='yes'?1:0;
     board.push({date,sid,name,attempts,successes,project:String(row.project||row.name||''),grade:String(row.grade||''),board:String(row.board||''),angle:number(row.angle)});
    }else{
     // Auch Antagonisten, Front Lever, Rumpf, Beine und individuelle Übungen auswerten.
     for(const [i,set] of ss.entries()){
      const load=number(set.loadKg??row.loadKg),hold=number(set.holdSeconds??row.holdSeconds),reps=number(set.reps??row.reps),duration=number(set.durationMinutes??row.durationMinutes);
      // Nur gemessene Ist-Werte, nicht die Zielwerte eines Trainingsplans.
      const measure=load!==null?{value:load,unit:'kg',protocol:reps!==null?`${reps} Wdh.`:hold!==null?`${hold} s`:''}:
       hold!==null?{value:hold,unit:'s',protocol:''}:reps!==null?{value:reps,unit:'Wdh.',protocol:''}:duration!==null?{value:duration,unit:'min',protocol:''}:null;
      if(measure)other.push({date,sid,name,category:c,...measure,set:i+1});
      else if(c!=='mobility'&&c!=='prehab')issues.push({date,sid,name,reason:'Übung gespeichert, aber kein vergleichbarer Messwert dokumentiert'});
     }
    }
   }
   // Ältere v1–v6-Protokolle bleiben sichtbar, auch ohne einzelne Sätze.
   if(!hasFinger&&number(log.finger)!==null){
    const edge=number(log.fingerEdge),hold=number(log.fingerHold),grip=String(log.fingerGrip||''),mode=String(log.fingerMode||'');
    if(edge!==null&&hold!==null&&grip&&mode)finger.push({date,sid,name:'Altes Fingerkraftprotokoll',load:number(log.finger),edge,hold,grip,mode,basis:mode==='nohang'?'total':'added',side:'Seite nicht erfasst',source:'legacy'});
    else issues.push({date,sid,name:'Älterer Fingerkraftwert',reason:'Last vorhanden, aber Griffart/Leiste/Haltezeit nicht vollständig'});
   }
   if(!hasPull&&number(log.pullup)!==null){
    const reps=number(log.pullupReps);
    if(reps!==null)pull.push({date,sid,name:'Weighted Pull-ups (Altdaten)',load:number(log.pullup),reps,source:'legacy'});
    else issues.push({date,sid,name:'Weighted Pull-ups (Altdaten)',reason:'Zusatzlast vorhanden, Wiederholungen nicht erfasst'});
   }
   if(!hasRun&&(number(log.distance)!==null||number(log.minutes)!==null))runs.push({date,sid,name:'Lauf (Altdaten)',dist:number(log.distance),minutes:number(log.minutes)});
  }
 }
 sessions.sort((a,b)=>b.date.localeCompare(a.date)||a.sid.localeCompare(b.sid));
 return {sessions,finger,pull,runs,board,other,issues};
}
function fingerGroups(rows){return group(rows,x=>`${x.edge} mm · ${x.hold} s · ${x.mode==='nohang'?'Pickup':x.mode==='hang'?'Hangboard':x.mode} · ${x.grip} · ${x.side} · ${x.basis==='total'?'bewegte Last':'Zusatzlast'}`,'load').sort((a,b)=>{const rank=k=>k.startsWith('15 mm')?-2:k.startsWith('10 mm')?-1:0;return rank(a.key)-rank(b.key)||b.last.localeCompare(a.last);});}
function pullGroups(rows){return group(rows,x=>`${x.reps} Wiederholungen · Zusatzlast`,'load');}
function otherGroups(rows){return group(rows,x=>`${x.name} · ${x.protocol?x.protocol+' · ':''}${x.unit}`,'value');}
function daySeries(rows,field='value'){const m=new Map();for(const x of rows){if(number(x[field])===null)continue;m.set(x.date,(m.get(x.date)||0)+x[field]);}return [...m].map(([date,value])=>({date,value})).sort((a,b)=>a.date.localeCompare(b.date));}
root.PeakMetrics={gather,fingerGroups,pullGroups,otherGroups,daySeries,category};
if(typeof module!=='undefined'&&module.exports)module.exports=root.PeakMetrics;
})(typeof window!=='undefined'?window:globalThis);
