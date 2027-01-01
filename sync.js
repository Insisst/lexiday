;(()=>{
 const {request,email,logout,previous}=window.studyDB
 let key,meta,base=0,pending=false,busy=false,delay,retry,other=null,revision=0,started=false
 let status='连接中',last=0,error='',baseline=null,force=false,rerun=false,deferred=false,release
 let draft=null,prepared=null,tabKey,protectedDraft=false,siblingTimer
 let waitingSince=null,backoff=0
 const localFields=['auto','theme','voice','translate','timer']
 const equal=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b)
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x)
 const union=(a,b)=>[...new Set([...a,...b])]
 // Equal daily counters can come from two different sets of questions.
 // Only add the deltas when their underlying attempts are disjoint.
 function independent(old,a,b){
  if(!a||!b||a===b)return false
  const changed=side=>Object.keys(side).filter(k=>side[k]?.n>(old?.[k]?.n||0))
  const left=new Set(changed(a)),right=changed(b)
  if(!left.size||!right.length)return false
  const common=right.filter(k=>left.has(k)).length
  if(common&&(common!==left.size||common!==right.length))throw Error('overlapping practice')
  return !common
 }
 // Merge only edits relative to the shared revision. Incompatible changes require review.
 function merge(old,a,b,path='',joint){
  if(equal(old,a))return b
  if(equal(old,b))return a
  if(!path){
   if(equal(a,b))return a
   const written=side=>[1,2].filter(m=>!equal(side?.wordRounds?.[m],old?.wordRounds?.[m])&&side?.wordRounds?.[m]?.results?.length)
   const left=written(a),right=written(b)
   joint={grid:independent(old?.grid?.stats,a?.grid?.stats,b?.grid?.stats),
    spell:left.length&&right.length&&!left.some(m=>right.includes(m)),
    math:independent(old?.math?.skills,a?.math?.skills,b?.math?.skills)}
  }
  const countGrid=joint.grid&&/^days(?:\.[^.]+(?:\.(?:grid|sgGraded|sgCorrect|sgFirst))?)?$/.test(path)
  const countMath=joint.math&&/^math\.daily(?:\.[^.]+(?:\.(?:right|total))?)?$/.test(path)
  const countWords=joint.spell&&/^days(?:\.[^.]+(?:\.(?:tries|correct))?)?$/.test(path)
  if(path&&!countGrid&&!countMath&&!countWords&&equal(a,b))return a
  if(['stars','grid.favorites','grid.read'].includes(path)||/^days\.[^.]+\.(learn|review)$/.test(path)){
   if(Array.isArray(a)&&Array.isArray(b))return union(a,b).filter(k=>!old?.includes(k)||(a.includes(k)&&b.includes(k)))
  }
  if(path==='grid.activity'||path==='grid.recent'){
   const log=Array.from(new Map([...a,...b].map(x=>[JSON.stringify(x),x])).values())
   return path==='grid.activity'?log.sort((x,y)=>x[1]-y[1]).slice(-3000):log.sort((x,y)=>y.time-x.time).slice(0,24)
  }
  if(path==='grid.history'){
   const rows=new Map()
   for(const item of [...a,...b]){
    if(rows.has(item.start)&&!equal(rows.get(item.start),item))throw Error('history')
    rows.set(item.start,item)
   }
   let mocks=0,drills=0
   return [...rows.values()].sort((x,y)=>y.end-x.end).filter(x=>x.kind==='mock'?++mocks<=32:++drills<=12)
  }
  if(path==='cloze.round')throw Error('simultaneous cloze attempts')
  if(path==='flashRound')throw Error('simultaneous quiz attempts')
  if(/^wordRounds\.[12]$/.test(path))throw Error('simultaneous spelling attempts')
  if(path==='mixRound')throw Error('simultaneous arithmetic attempts')
  if(path==='grid.session'){
   // The current exercise pointer can follow this device when the other drill is finished.
   if(a&&b&&b.kind!=='mock'&&b.locked?.length&&b.locked.every(Boolean))return a
   if(a&&b&&a.kind!=='mock'&&a.locked?.length&&a.locked.every(Boolean))return b
   throw Error('session')
  }
  if(/^cards\.[^.]+$|^grid\.stats\.[^.]+$/.test(path))throw Error('same item')
  if((/^days\.[^.]+\.[^.]+$/.test(path)||countMath)&&Number.isInteger(a)&&Number.isInteger(b)&&a>=(old||0)&&b>=(old||0))return a+b-(old||0)
  if(object(a)&&object(b)&&(old==null||object(old))){
   const out={}
   for(const k of union(Object.keys(a),Object.keys(b))){
    if(['__proto__','constructor','prototype'].includes(k))throw Error('invalid key')
    const part=merge(old?.[k],a[k],b[k],path?path+'.'+k:k,joint)
    if(part!==undefined)out[k]=part
   }
   return out
  }
  throw Error('conflicting edits')
 }
 function synced(raw){
  if(raw===draft&&prepared!==null)return prepared
  const obj=JSON.parse(raw)
  for(const k of localFields)delete obj[k]
  return JSON.stringify(obj)
 }
 // Preserve the same JSON shape on disk and over RPC. Build both documents
 // in one pass and reuse only the portion known to be unchanged during a
 // word rating or a move between ungraded options in the question bank.
 function installSaves(){
  let cache=null,unchanged=false
  function safe(fn,check){
   return function(...args){
    const before=unchanged
    unchanged=!check||check(args[0])
    try{return fn.apply(this,args)}finally{unchanged=before}
   }
  }
  rate=safe(rate)
  submit=safe(submit)
  const mark=sgMark
  sgMark=function(...args){
   cache=null
   return mark.apply(this,args)
  }
  const grid=()=>{gridAction=safe(gridAction,key=>['sgPick','sgMove','sgFlag'].includes(key))}
  if(online.loadingBank)gridBridge.ready.then(grid,()=>{})
  else grid()
  function gridJSON(g){
   const parts=[]
   for(const k of Object.keys(g)){
    const value=g[k]
    let text
    if(k==='stats'&&object(value)){
     if(!unchanged||cache?.stats!==value)cache={stats:value,text:JSON.stringify(value)}
     text=cache.text
    }else text=JSON.stringify(value)
    if(text!==undefined)parts.push(JSON.stringify(k)+':'+text)
   }
   return '{'+parts.join(',')+'}'
  }
  save=()=>{
   const fields=[],device=[]
   for(const k of Object.keys(db)){
    const value=db[k]
    const text=k==='grid'&&object(value)?gridJSON(value):JSON.stringify(value)
    if(text!==undefined)(localFields.includes(k)?device:fields).push(JSON.stringify(k)+':'+text)
   }
   const body=fields.join(','),cloud='{'+body+'}'
   const raw='{'+body+(fields.length&&device.length?',':'')+device.join(',')+'}'
   try{localStorage.setItem(key,raw)}
   catch{alert('进度未保存，请立即在设置中导出进度文件。');return false}
   dirty(raw,cloud)
   snapshot(date(),raw)
   return true
  }
  gridBridge.save=save
 }
 function combine(raw){
  const obj=JSON.parse(raw),here=JSON.parse(localStorage.getItem(key)||'{}')
  for(const k of localFields)if(Object.hasOwn(here,k))obj[k]=here[k]
  return JSON.stringify(obj)
 }
 const label=()=>online.local?'本机服务':status
 // localStorage is shared between tabs. Keep each tab's submitted string
 // until its own write is acknowledged, even if another tab saves first.
 const localValue=()=>draft??localStorage.getItem(key)
 function protectDraft(){
  if(!pending||!draft)return
  try{
   sessionStorage.setItem(tabKey,JSON.stringify({base,last,force,raw:draft}))
   protectedDraft=true
  }catch{
   if(started)notify('此标签页的进度尚未同步，请暂时不要关闭')
  }
 }
 function clearDraft(){
  draft=prepared=null
  waitingSince=null
  if(protectedDraft){
   try{sessionStorage.removeItem(tabKey)}catch{}
   protectedDraft=false
  }
 }
 function remember(expected=draft){
  // Never mark a different tab's newer draft as already saved.
  if(expected!==null&&expected!==localStorage.getItem(key)){
   protectDraft()
   return
  }
  localStorage.setItem(meta,JSON.stringify({base,pending,last,force}))
  if(pending&&protectedDraft)protectDraft()
 }
 function siblingSaved(event){
  if(event.storageArea!==localStorage)return
  if(event.key===key&&pending&&event.newValue!==draft)protectDraft()
  if(event.key!==meta||!event.newValue||other||force)return
  let state
  try{state=JSON.parse(event.newValue)}catch{return}
  if(state?.pending||!Number.isSafeInteger(state?.base)||state.base<=base)return
  clearTimeout(siblingTimer)
  siblingTimer=setTimeout(()=>{if(!other&&!force&&state.base>base)sync()},75)
 }
 function display(note,err=''){
  status=note;error=err
  document.querySelectorAll('[data-sync-label]').forEach(el=>el.textContent=label())
  let alert=document.getElementById('cloud-alert')
  if(!other&&!err)alert?.remove()
  else if(started){
   if(!alert){
    alert=document.createElement('button');alert.id='cloud-alert'
    alert.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);background:#7b3b10;color:white;padding:9px 14px;border-radius:12px;z-index:9999;max-width:94vw;font-size:14px'
    alert.onclick=()=>action('sgLink:online')
    document.body.append(alert)
   }
   alert.textContent=(err||'两端进度需要核对')+' · 查看同步'
  }
  window.dispatchEvent(new Event('ciyu-status'))
 }
 function scheduleWrite(){
  clearTimeout(delay)
  if(other||backoff||busy)return
  // Each button press is already durable locally. Batch short bursts while
  // guaranteeing a write attempt during continuous study on a healthy link.
  const now=performance.now()
  waitingSince??=now
  const idle=draft?.length>180000?880:450
  delay=setTimeout(sync,Math.max(0,Math.min(idle,waitingSince+2400-now)))
 }
 function dirty(raw=localStorage.getItem(key),cloud=null){
  draft=raw;prepared=cloud
  pending=true;revision++;remember()
  if(!backoff)display(other?'版本待核对':'等待同步')
  scheduleWrite()
 }
 function showData(raw){
  if(!started)return
  const loaded=JSON.parse(raw)
  if(!loaded)return
  const previous=db,changed=!equal(db.cards,loaded.cards)
  db={...defaults,...loaded}
  window.CiyuFlow?.incoming(previous)
  if(changed&&!mode&&!focusSet)resetCard()
  if(page==='grid'&&gridMode==='run'&&!db.grid?.session)gridMode='desk'
  render()
 }
 function install(remote,raw=remote.raw){
  const stored=raw?combine(raw):null
  if(stored)localStorage.setItem(key,stored)
  baseline=remote.raw??null
  base=remote.rev;last=remote.updated;pending=raw!==remote.raw;force=false;other=null;deferred=false
  if(pending){draft=stored;prepared=null}
  else clearDraft()
  remember(stored)
  if(stored)showData(stored)
  display(pending?'等待同步':base?'已同步':'已连接')
 }
 function conflict(remote){
  deferred=false;other=remote
  display(pending?'版本待核对':'有新进度')
 }
 function editing(){
  return started&&(modal.open||document.activeElement?.matches('textarea,input,[contenteditable=true]'))
 }
 function resumeRead(){
  if(!deferred||other||pending)return
  clearTimeout(release)
  // Wait for the new focus target before deciding whether typing has ended.
  release=setTimeout(()=>{if(deferred&&!other&&!pending&&!editing())sync()},0)
 }
 async function reconcile(remote){
  if(remote.scope!==online.scope||remote.rev<base)throw Error('account or version changed')
  if(remote.rev===base){
   if(!remote.raw&&!pending&&!other&&!error)return
   if(remote.raw)baseline=remote.raw
   const local=localValue()
   if(pending&&baseline===synced(local)){pending=false;clearDraft()}
   other=null;deferred=false;remember(local);display(pending?'等待同步':base?'已同步':'已连接');return
  }
  if(!pending){
   if(started&&page==='grid'&&gridMode==='run'&&db.grid?.session?.kind==='mock'&&!equal(db.grid.session,JSON.parse(remote.raw).grid?.session)){
    conflict(remote);return
   }
   if(editing()){deferred=true;display('有新进度');return}
   install(remote);return
  }
  if(!baseline&&base&&!force)baseline=await previous(base)
  const raw=synced(localValue())
  if(raw===remote.raw||raw===baseline){install(remote);return}
  if(force||(!baseline&&base)){conflict(remote);return}
  let joined
  try{joined=JSON.stringify(merge(JSON.parse(baseline||'{}'),JSON.parse(raw),JSON.parse(remote.raw)))}
  catch{conflict(remote);return}
  install(remote,joined)
 }
 async function sync(){
  if(!started)return
  if(deferred&&!pending&&editing())return
  if(busy){rerun=true;return}
  clearTimeout(delay);clearTimeout(retry)
  busy=true;waitingSince=null
  try{
   if(pending&&!other){
    const local=localValue(),raw=synced(local),change=revision
    if(raw===baseline){pending=false;clearDraft();remember(local);display(deferred?'有新进度':'已同步');if(deferred)resumeRead();return}
    display('同步中')
    let saved
    try{saved=await request('/api/sync',{raw,base})}
    catch(e){
     if(e.status!==409)throw e
     await reconcile(await request('/api/sync'))
     return
    }
    baseline=raw;base=saved.rev;last=saved.updated;deferred=false
    pending=change!==revision
    if(!pending)clearDraft()
    force=false;remember(pending?draft:local);display(pending?'等待同步':'已同步')
   }else{
    await reconcile(await request('/api/sync?since='+base))
   }
  }catch(e){
   display('同步暂停','暂时无法同步，进度保留在本机')
   backoff=Math.min(60000,backoff?backoff*2:3500)
   retry=setTimeout(sync,backoff)
  }finally{
   busy=false
   if(!error){
    backoff=0
    if(rerun)delay=setTimeout(sync,80)
    else if(pending&&!other)scheduleWrite()
   }
   rerun=false
   window.dispatchEvent(new Event('ciyu-status'))
  }
 }
 async function resolve(choice){
  if(!other||busy)return
  const remote=other
  if(choice==='remote'){
   if(pending&&!confirm('使用云端进度？当前本机进度会保留在恢复前快照。'))return
   if(!await snapshot('恢复前',JSON.stringify(db))&&!confirm('快照失败，仍然切换到云端版本吗？'))return
   install(remote);location.reload()
  }else{
   if(!confirm('用本机进度替换云端版本？当前云端版本将先存到本机快照。'))return
   if(!await snapshot('恢复前',combine(remote.raw)))return notify('无法备份云端版本，未覆盖。')
   const local=draft??JSON.stringify(db)
   localStorage.setItem(key,local)
   other=null;base=remote.rev;baseline=remote.raw;force=true;dirty(local);sync()
  }
 }
 const online=window.CiyuOnline={
  request,email,logout,sync,dirty,resolve,label,
  get storage(){return key},
  get state(){return {base,pending,busy,other,status,error,last,deferred}},
  async replace(raw){
   if(busy||other){notify('请先完成当前同步并核对版本。');return}
   localStorage.setItem(key,raw);force=true;dirty(raw);location.reload()
  }
 }
 function installLibraryTools(host){
  let totals
  host.subjectStats=answered=>{
   if(!totals){
    totals=host.sections.map(()=>0)
    for(const q of host.bank)totals[q.group]++
   }
   const rows=host.sections.map((name,i)=>({name,id:name,total:totals[i],attempted:0}))
   for(const id of answered)rows[host.index.get(+id).group].attempted++
   return rows
  }
  // Only immutable catalog metadata is cached. Answers and notes stay live.
  const pools=new WeakMap()
  host.libraryFields=(pool,subject)=>{
   if(!pools.has(pool)){
    const bySubject=new Map([['',new Set()]]),dates=new Set(),types=new Set()
    for(const q of pool){
     const name=host.sections[q.group]
     if(!bySubject.has(name))bySubject.set(name,new Set())
     bySubject.get(name).add(q.topic)
     bySubject.get('').add(q.topic)
     types.add(host.type(q))
     for(const year of q.years||[])dates.add(year.replace(/[一二]批$/,''))
    }
    const subjects=host.sections.filter(name=>bySubject.has(name))
    const years=[...dates].sort((a,b)=>(parseInt(b)||0)-(parseInt(a)||0)||a.localeCompare(b,'zh-CN'))
    pools.set(pool,{subjects,types,years,bySubject})
   }
   const fields=pools.get(pool)
   return {...fields,topics:fields.bySubject.get(subject)||[]}
  }
  host.groupSelectors=(jsx,total,size,offset)=>{
   const span=size*50,first=Math.floor(offset/span)*span
   function select(name,label,start,step,end,value){
    const children=[]
    for(let n=start;n<end;n+=step){
     children.push(jsx('option',{value:n,children:`第 ${n+1} – ${Math.min(n+step,total)} 题`},n))
    }
    return jsx('select',{'data-sg-filter':name,'aria-label':label,children,value,
     onChange:e=>host.filterBy({offset:+e.target.value})},name)
   }
   const group=select('offset','跳转题组',first,size,Math.min(first+span,total),offset)
   return total<=span?group:[select('range','题号范围',0,span,total,first),group]
  }
 }
 // Search the verified catalog without rebuilding the same text for every keystroke.
 function optimizeSearch(){
  const searchText=new WeakMap()
  let lastQuery='',lastRows,lastPool
  const filterBank=sgMatches
  gridBridge.matches=sgMatches=()=>{
   const f=sgFilter
   if(f.grading||f.topic||f.subject||f.year||f.batch||f.type||f.state)return filterBank()
   const pool=gridBridge.sets.find(v=>v.id===f.setId)?.rows||gridBridge.editions.get(f.edition)?.rows||
    (f.source==='all'?sgBank:sgSources[f.source]?.rows)
   if(!pool)return filterBank()
   const query=f.query.trim().toLowerCase()
   if(!query)return pool.slice()
   if(/^(q-|#)?\d+$/.test(query)){
    const q=gridBridge.byNumber.get(Number(query.replace(/^(q-|#)/,'')))
    return q&&(pool===sgBank||pool.includes(q))?[q]:[]
   }
   if(pool===lastPool&&query===lastQuery)return lastRows.slice()
   const candidates=pool===lastPool&&query.startsWith(lastQuery)?lastRows:pool
   lastPool=pool
   lastRows=candidates.filter(q=>{
    if(!searchText.has(q))searchText.set(q,[q.topic,q.prompt,...q.options].join(' ').toLowerCase())
    return searchText.get(q).includes(query)
   })
   lastQuery=query
   return lastRows.slice()
  }
 }
 async function start(){
  const root=document.getElementById('app')
  root.textContent='正在读取学习进度…'
  try{
   const first=await window.studyDB.initial
   window.studyDB.initial=null
   if(first?.error)throw first.error
   const data=first?.data||await request('/api/sync')
   online.scope=data.scope;online.local=data.local
   key='ciyu.cet6.2.user.'+encodeURIComponent(data.scope);meta=key+'.sync'
   tabKey=key+'.pending-tab'
   let saved=JSON.parse(localStorage.getItem(meta)||'{}')
   try{
    const retained=JSON.parse(sessionStorage.getItem(tabKey))
    if(retained&&Number.isSafeInteger(retained.base)&&retained.base>=0&&typeof retained.raw==='string'&&object(JSON.parse(retained.raw))){
     saved={...retained,pending:true}
     draft=retained.raw;protectedDraft=true
    }
   }catch{/* No readable tab-specific checkpoint; use the shared copy. */}
   base=saved.base||0;pending=!!saved.pending;last=saved.last||0
   force=!!saved.force
   if(base>data.rev)throw Error('revision rollback')
   if(draft)localStorage.setItem(key,draft)
   if(pending)draft=localStorage.getItem(key)
   if(!pending||!draft)install(data)
   else await reconcile(data)
   const scripts=window.studyDB.scripts
   function load(s){
    return new Promise((ok,no)=>{
     const script=document.createElement('script');script.async=false
     const url=URL.createObjectURL(s instanceof Blob?s:new Blob([s],{type:'text/javascript'}))
     script.onload=()=>{URL.revokeObjectURL(url);ok()}
     script.onerror=()=>{URL.revokeObjectURL(url);no(Error('script'))}
     script.src=url;document.body.append(script)
    })
   }
   if(window.studyDB.catalog&&scripts.length===9){
    await Promise.all([...scripts.slice(0,6),scripts[7]].map(load))
    installLibraryTools(gridBridge)
    const original=window.CiyuSGCC.bootBank
    const ready=window.studyDB.catalog.then(async model=>{
     if(!model){
      await load(scripts[6])
      return original(gridBridge)
     }
     const {bank,sections,sources,...meta}=model
     Object.assign(gridBridge,meta)
     sgSections.push(...sections)
     gridBridge.byNumber=new Map()
     for(const q of bank){
      sgBank.push(q);gridIndex.set(q.id,q);gridBridge.byNumber.set(q.no,q)
     }
     const rows=list=>list.rows.map(id=>gridIndex.get(id))
     for(const [key,list] of Object.entries(sources))sgSources[key].rows=rows(list)
     for(const list of [...gridBridge.editions.values(),...gridBridge.sets])list.rows=rows(list)
    })
    window.studyDB.catalog=null
    window.CiyuSGCC.bootBank=()=>ready
    // Migration, timed tests and links need a complete index on first render.
    if((db.grid&&db.grid.catalog!=='sgcc')||db.grid?.session?.kind==='mock'||location.hash){
     await ready
     await load(scripts[8])
    }else{
     const mount=sgMount,dispatch=gridAction
     let resume=false
     gridBridge.byNumber=new Map()
     online.loadingBank=true
     sgMount=()=>{app.textContent='正在整理国网题库，完成后会自动打开…'}
     gridAction=(act,arg,n)=>{
      if(!act.startsWith('sg'))return false
      resume=act==='sgContinue'
      if(resume||act==='sgLink')return dispatch(act,arg,n)
      notify('题库正在加载，请稍候')
      return true
     }
     await load(scripts[8])
     ready.then(()=>{
      sgMount=mount;gridAction=dispatch;online.loadingBank=false
      if(page==='grid'&&resume)dispatch('sgContinue')
      else if(page==='grid'||page==='overview')render()
      if(location.hash)sgOpenLinked()
     }).catch(()=>{notify('题库加载失败，请刷新重试')})
    }
    window.CiyuSGCC.bootBank=original
   }else await Promise.all(scripts.map(load))
   optimizeSearch()
   installSaves()
   window.studyDB.scripts=null;started=true;display(other?'版本待核对':pending?'等待同步':base?'已同步':'已连接')
   if(!pending&&!base&&!other&&localStorage.getItem('ciyu.cet6.2')&&!localStorage.getItem(key+'.migrated')){
    const ok=confirm('本浏览器里有旧版学习记录，当前云端账号尚无进度。将旧记录导入这个账号并同步吗？')
    if(ok){await online.replace(localStorage.getItem('ciyu.cet6.2'));return}
    localStorage.setItem(key+'.migrated','skip')
   }
   if(pending&&!other)sync()
   
   window.addEventListener('online',sync)
   window.addEventListener('storage',siblingSaved)
   modal.addEventListener('close',resumeRead)
   document.addEventListener('focusout',resumeRead)
   document.addEventListener('click',resumeRead)
   document.addEventListener('visibilitychange',()=>{if(!document.hidden||pending)sync()})
   window.addEventListener('pagehide',()=>{if(pending){protectDraft();if(!other)sync()}})
   window.addEventListener('focus',sync)
   window.addEventListener('pageshow',e=>{if(e.persisted)sync()})
   setInterval(()=>{if(!document.hidden&&!other&&!busy&&!backoff&&!pending)sync()},10000)
  }catch(e){
   root.textContent='无法打开在线学习记录。请检查网络、登录状态和浏览器存储。 '
   const leave=document.createElement('button');leave.textContent='退出账号';leave.onclick=logout;root.append(leave);const b=document.createElement('button');b.textContent='重新连接';b.onclick=()=>location.reload();root.append(b)
  }
 }
 start()
})()
