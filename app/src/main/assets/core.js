(function(root){
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const num=v=>v===''||v==null?null:Number.isFinite(Number(String(v).replace(',','.')))?Number(String(v).replace(',','.')):null;
const validNumber=v=>v===null||typeof v==='number'&&Number.isFinite(v)&&v>=0;
const fresh=()=>({version:1,theme:'dark',routines:[],folders:[],custom:[],workouts:[],active:null,rest:90});
function parseCSV(input){
 const text=String(input).replace(/^\uFEFF/,''); const first=text.split(/\r?\n/)[0]; const delimiter=first.split(';').length>first.split(',').length?';':',';
 let rows=[],row=[],cell='',quote=false;
 for(let i=0;i<text.length;i++){let c=text[i];if(c==='"'){if(quote&&text[i+1]==='"'){cell+='"';i++;}else quote=!quote;}else if(!quote&&c===delimiter){row.push(cell);cell='';}else if(!quote&&(c==='\n'||c==='\r')){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x!==''))rows.push(row);row=[];cell='';}else cell+=c;}
 if(quote)throw Error('CSV incompleto: comillas sin cerrar');row.push(cell);if(row.some(x=>x!==''))rows.push(row);
 const headers=(rows.shift()||[]).map(h=>norm(h).replace(/\s+/g,'_'));return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]??''])));
}
const aliases={'bench press (barbell)':'Press banca plano','incline bench press (dumbbell)':'Press inclinado con mancuernas','bench press (dumbbell)':'Press plano con mancuernas','lat pulldown (cable)':'Jalón al pecho en polea','leg press (machine)':'Prensa 45 grados','squat (barbell)':'Sentadilla trasera','deadlift (barbell)':'Peso muerto convencional','romanian deadlift (barbell)':'Peso muerto rumano','bicep curl (dumbbell)':'Curl alterno','lateral raise (dumbbell)':'Elevaciones laterales','leg extension (machine)':'Extensión de cuádriceps'};
function dateValue(s){if(!s)return null;let d=new Date(s);if(!isNaN(d))return d.toISOString();let m=s.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4}),?\s+(\d{1,2}):(\d{2})/);if(m){let month=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m[2].slice(0,3).toLowerCase());if(month>=0)return new Date(+m[3],month,+m[1],+m[4],+m[5]).toISOString();}return null;}
function importHevy(text,existing,catalog){
 const rows=parseCSV(text);if(!rows.length)throw Error('El CSV no contiene entrenamientos.');
 if(!('exercise_title' in rows[0])||!('start_time' in rows[0]))throw Error('No parece una exportación de Hevy: faltan exercise_title o start_time.');
 const custom=[], all=[...catalog], sessions=new Map(), seen=new Set(existing.map(w=>w.importKey||w.name+'|'+w.start));
 let skipped=0,invalid=0;
 for(const r of rows){
  const start=dateValue(r.start_time), name=r.title||'Entrenamiento importado', title=(r.exercise_title||'').trim();
  if(!start||!title){invalid++;continue;}
  const key=name+'|'+start;if(seen.has(key)){skipped++;continue;}
  let w=sessions.get(key);if(!w){w={id:uid(),name,start,end:dateValue(r.end_time)||start,notes:r.description||'',exercises:[],importKey:key};sessions.set(key,w);}
  let match=all.find(e=>norm(e.name)===norm(aliases[norm(title)]||title));if(!match){match={id:uid(),name:title,muscle:'Sin clasificar',equipment:'Otros'};custom.push(match);all.push(match);}
  let e=w.exercises[w.exercises.length-1];if(!e||e.exerciseId!==match.id||r.set_index==='0'){e={exerciseId:match.id,name:match.name,muscle:match.muscle,notes:r.exercise_notes||'',sets:[]};w.exercises.push(e);}
  const nonnegative=v=>{const n=num(v);return n!==null&&n>=0?n:null};const weight=nonnegative(r.weight_kg), reps=nonnegative(r.reps), rpe=nonnegative(r.rpe), duration=nonnegative(r.duration_seconds), distance=nonnegative(r.distance_km);
  e.sets.push({id:uid(),kg:weight,reps,rpe,duration,distance,type:({warmup:'Calentamiento',dropset:'Descendente',failure:'Fallo'})[r.set_type]||'Normal',done:true});
 }
 return {workouts:[...sessions.values()],custom,skipped,invalid};
}
const sets=w=>w.exercises.flatMap(e=>e.sets.filter(s=>s.done));
const volume=w=>sets(w).reduce((a,s)=>a+(s.kg||0)*(s.reps||0),0);
function validateBackup(s){if(!s||s.version!==1||!['routines','folders','custom','workouts'].every(k=>Array.isArray(s[k])))throw Error('Copia de Repp no válida.');for(const w of [...s.workouts,...(s.active?[s.active]:[])]){if(typeof w.name!=='string'||!Number.isFinite(Date.parse(w.start))||!Array.isArray(w.exercises)||w.exercises.some(e=>typeof e.name!=='string'||!Array.isArray(e.sets)||e.sets.some(t=>!validNumber(t.kg)||!validNumber(t.reps))))throw Error('Entrenamiento inválido en la copia.');}for(const r of s.routines){if(typeof r.id!=='string'||typeof r.name!=='string'||!Array.isArray(r.exercises)||r.exercises.some(e=>typeof e.exerciseId!=='string'||!Number.isInteger(e.count)||e.count<1||e.count>1000))throw Error('Rutina inválida en la copia.');}return {...fresh(),...s,theme:s.theme==='light'?'light':'dark'};}
const api={uid,norm,num,fresh,parseCSV,importHevy,sets,volume,validateBackup};if(typeof module!=='undefined')module.exports=api;else root.Core=api;
})(typeof window!=='undefined'?window:globalThis);
