// Shared by the standalone page and the account edition. No storage or DOM access.
;(()=>{
 const clean=s=>s.trim().normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‑‐]/g,'-').replace(/\s+/g,' ')
 const part=/[\p{L}\p{N}_-]/u
 // Only remove whole headwords, including repeated occurrences. Never guess inflections.
 function blank(word,english,translation,kind){
  if(!word||!english||!translation||english.length>240||!/[\u3400-\u9fff]/.test(translation))return null
  const source=english.toLowerCase(),target=word.toLowerCase()
  if(translation.toLowerCase().includes(target))return null
  const pieces=[]
  let start=0,at=0
  while((at=source.indexOf(target,at))!==-1){
   const end=at+target.length
   if(!part.test(source[at-1]||'')&&!part.test(source[end]||'')){
    pieces.push(english.slice(start,at));start=end
   }
   at=end
  }
  if(!pieces.length)return null
  pieces.push(english.slice(start))
  const others=pieces.join(' ').match(/[a-z]+/gi)||[]
  if(others.length<(kind==='s'?2:1))return null
  return pieces
 }
 function prompt(words,code){
  if(typeof code!=='string'||!/^\d{1,6}[sp]\d{1,3}$/.test(code))return null
  const [,id,kind,slot]=/^(\d+)([sp])(\d+)$/.exec(code)
  const word=words[+id],pair=word?.[kind]?.[+slot]
  if(!pair||code!==+id+kind+(+slot))return null
  const [english,translation]=pair
  const pieces=blank(word.w,english,translation,kind)
  return pieces?{id:+id,kind,slot:+slot,word:word.w,english,translation,pieces}:null
 }
 function options(word,id){
  const choices={s:[],p:[]}
  for(const kind of ['s','p']){
   word[kind].forEach(([en,cn],slot)=>{
    if(blank(word.w,en,cn,kind))choices[kind].push(id+kind+slot)
   })
  }
  return choices
 }
 // Calendar days use the learner's local date, including across DST boundaries.
 const ms=86400000
 function dayNumber(stamp=Date.now()){
  const d=new Date(stamp)
  return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/ms
 }
 const gaps=[1,3,7]
 function advance(previous,ok,wasWrong,day){
  if(!ok)return {step:-1,due:day}
  if(wasWrong||previous?.step===-1)return {step:0,due:day+gaps[0]}
  if(!previous||previous.step>=gaps.length||day<previous.due)return previous
  const step=previous.step+1
  return {step,due:step===gaps.length?null:day+gaps[step]}
 }
 function savedPlan(s){
  const p=s?.retest
  if(!p||!Number.isInteger(p.step)||p.step< -1||p.step>gaps.length)return null
  if(p.step===gaps.length?p.due!==null:(!Number.isInteger(p.due)||p.due<0||p.due>1000000))return null
  return p
 }
 const lost=s=>s&&s.n-(s.ungraded||0)>s.ok
 function resolve(s,trace,today){
  if(!s||!lost(s))return null
  const plan=savedPlan(s)||trace
  if(s.wrong)return {step:-1,due:s.lastAt?dayNumber(s.lastAt):today}
  if(plan&&plan.step>=0)return plan
  // Old backups sometimes contain totals only. Assume no successful delayed test yet.
  return {step:0,due:s.lastAt?dayNumber(s.lastAt)+1:today}
 }
 function history(grid,onlyId){
  const states=new Map()
  for(const [id,stamp,ok,correction] of grid.activity||[]){
   if(onlyId!=null&&id!==onlyId)continue
   const s=grid.stats[id]
   if(!lost(s)||savedPlan(s))continue
   const state=advance(states.get(id),ok,correction,dayNumber(stamp))
   if(state)states.set(id,state)
  }
  return states
 }
 function beforeMark(grid,id,day){
  const s=grid.stats[id]
  if(!lost(s)||s.wrong||savedPlan(s))return resolve(s,null,day)
  return resolve(s,history(grid,id).get(id),day)
 }
 function reviewRows(grid,index,today=dayNumber()){
  const rows=[]
  if(!grid)return rows
  const states=history(grid)
  for(const key in grid.stats){
   const s=grid.stats[key]
   if(!lost(s))continue
   const q=index.get(+key)
   if(!q||q.ungraded||q.fullCredit)continue
   const {step,due}=resolve(s,states.get(+key),today)
   const status=step===-1?'wrong':step===gaps.length?'done':due<=today?'due':'later'
   rows.push({q,step,due,status,errors:s.n-(s.ungraded||0)-s.ok})
  }
  return rows
 }
 function reviewQueue(rows,kind){
  const sorted=status=>rows.filter(x=>x.status===status).sort((a,b)=>a.due-b.due||b.errors-a.errors||a.q.no-b.q.no)
  if(kind!=='mix')return sorted(kind)
  const due=sorted('due'),wrong=sorted('wrong'),mix=[]
  for(let i=0;i<Math.max(due.length,wrong.length);i++){
   if(due[i])mix.push(due[i])
   if(wrong[i])mix.push(wrong[i])
  }
  return mix
 }
 // Balance observed error rate, unresolved mistakes and coverage of unseen categories.
 function skills(math,day=dayNumber()){
  const pending=Array(13).fill(0)
  for(const q of math?.wrong||[])if(q.k>=1&&q.k<=12)pending[q.k]++
  const rows=Array.from({length:12},(_,i)=>{
   const k=i+1,skill=math?.skills?.[k],n=skill?.n||0,right=skill?.right||0
   const priority=(n-right+1)/(n+2)+Math.min(3,pending[k])*.15
   return {k,n,right,pending:pending[k],priority,order:(i+day*5)%12}
  })
  const practiced=rows.filter(x=>x.n||x.pending).sort((a,b)=>b.priority-a.priority||a.order-b.order)
  const fresh=rows.filter(x=>!x.n&&!x.pending).sort((a,b)=>a.order-b.order)
  const weak=practiced.slice(0,3)
  const selected=[...weak,...fresh,...practiced.slice(3)].slice(0,5)
  if(!practiced.length){
   // A first session should cover both mental arithmetic and data analysis.
   const basic=fresh.filter(x=>x.k<=5),data=fresh.filter(x=>x.k>5)
   return [basic[0],data[0],basic[1],data[1],data[2]]
  }
  return selected
 }
 function mixTypes(rows,size){
  const used=new Map(rows.map(r=>[r.k,0])),seq=[]
  // One of each first. Subsequent items go to the most underrepresented category.
  for(let i=0;i<size;i++){
   const choices=rows.filter(r=>r.k!==seq.at(-1)||rows.length===1)
   const weight=r=>(.25+r.priority)/(1+used.get(r.k))
   const row=i<rows.length?rows[i]:choices.reduce((a,b)=>weight(a)>=weight(b)?a:b)
   seq.push(row.k)
   used.set(row.k,used.get(row.k)+1)
  }
  return seq
 }
 globalThis.CiyuDrillCore={clean,blank,prompt,options,dayNumber,gaps,advance,beforeMark,reviewRows,reviewQueue,skills,mixTypes}
})()
