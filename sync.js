;(()=>{
 const {request,email,logout,previous}=window.studyDB
 let key,meta,base=0,pending=false,busy=false,delay,retry,other=null,revision=0,started=false
 let status='连接中',last=0,error='',baseline=null,force=false,rerun=false
 const localFields=['auto','theme','voice','translate','timer']
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x)
 const union=(a,b)=>[...new Set([...a,...b])]
 // Merge only edits relative to the shared revision. Incompatible changes require review.
 function merge(old,a,b,path=''){
  if(equal(old,a))return b
  if(equal(old,b)||equal(a,b))return a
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
  if(path==='grid.session'){
   // The current exercise pointer can follow this device when the other drill is finished.
   if(a&&b&&b.kind!=='mock'&&b.locked?.length&&b.locked.every(Boolean))return a
   if(a&&b&&a.kind!=='mock'&&a.locked?.length&&a.locked.every(Boolean))return b
   throw Error('session')
  }
  if(/^cards\.[^.]+$|^grid\.stats\.[^.]+$/.test(path))throw Error('same item')
  if(/^days\.[^.]+\.[^.]+$/.test(path)&&Number.isInteger(a)&&Number.isInteger(b)&&a>=(old||0)&&b>=(old||0))return a+b-(old||0)
  if(object(a)&&object(b)&&(old==null||object(old))){
   const out={}
   for(const k of union(Object.keys(a),Object.keys(b))){
    if(['__proto__','constructor','prototype'].includes(k))throw Error('invalid key')
    const part=merge(old?.[k],a[k],b[k],path?path+'.'+k:k)
    if(part!==undefined)out[k]=part
   }
   return out
  }
  throw Error('conflicting edits')
 }
 function synced(raw){
  const obj=JSON.parse(raw)
  for(const k of localFields)delete obj[k]
  return JSON.stringify(obj)
 }
 function combine(raw){
  const obj=JSON.parse(raw),here=JSON.parse(localStorage.getItem(key)||'{}')
  for(const k of localFields)if(Object.hasOwn(here,k))obj[k]=here[k]
  return JSON.stringify(obj)
 }
 const label=()=>online.local?'本机服务':status
 const remember=()=>localStorage.setItem(meta,JSON.stringify({base,pending,last,force}))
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
 function dirty(){
  pending=true;revision++;remember()
  display(other?'版本待核对':'等待同步')
  clearTimeout(delay)
  delay=setTimeout(sync,100)
 }
 function showData(){
  if(!started)return
  const loaded=JSON.parse(localStorage.getItem(key))
  if(!loaded)return
  const changed=!equal(db.cards,loaded.cards)
  db={...defaults,...loaded}
  if(changed&&!mode&&!focusSet)resetCard()
  if(page==='grid'&&gridMode==='run'&&!db.grid?.session)gridMode='desk'
  render()
 }
 function install(remote,raw=remote.raw){
  if(raw)localStorage.setItem(key,combine(raw))
  baseline=remote.raw??null
  base=remote.rev;last=remote.updated;pending=raw!==remote.raw;force=false;other=null;remember()
  if(raw)showData()
  display(pending?'等待同步':base?'已同步':'已连接')
 }
 function conflict(remote){
  other=remote
  display(pending?'版本待核对':'有新进度')
 }
 async function reconcile(remote){
  if(remote.scope!==online.scope||remote.rev<base)throw Error('account or version changed')
  if(remote.rev===base){
   if(remote.raw)baseline=remote.raw
   if(pending&&baseline===synced(localStorage.getItem(key)))pending=false
   other=null;remember();display(pending?'等待同步':base?'已同步':'已连接');return
  }
  if(!pending){
   if(started&&(modal.open||document.activeElement?.matches('textarea,input,[contenteditable=true]')||
     (page==='grid'&&gridMode==='run'&&db.grid?.session?.kind==='mock'&&!equal(db.grid.session,JSON.parse(remote.raw).grid?.session)))){
    conflict(remote);return
   }
   install(remote);return
  }
  if(!baseline&&base&&!force)baseline=await previous(base)
  const raw=synced(localStorage.getItem(key))
  if(raw===remote.raw||raw===baseline){install(remote);return}
  if(force||(!baseline&&base)){conflict(remote);return}
  let joined
  try{joined=JSON.stringify(merge(JSON.parse(baseline||'{}'),JSON.parse(raw),JSON.parse(remote.raw)))}
  catch{conflict(remote);return}
  install(remote,joined)
 }
 async function sync(){
  if(!started)return
  if(busy){rerun=true;return}
  clearTimeout(delay);clearTimeout(retry)
  busy=true
  try{
   if(pending&&!other){
    const raw=synced(localStorage.getItem(key)),change=revision
    if(raw===baseline){pending=false;remember();display('已同步');return}
    display('同步中')
    let saved
    try{saved=await request('/api/sync',{raw,base})}
    catch(e){
     if(e.status!==409)throw e
     await reconcile(await request('/api/sync'))
     return
    }
    baseline=raw;base=saved.rev;last=saved.updated
    pending=change!==revision||raw!==synced(localStorage.getItem(key))
    force=false;remember();display(pending?'等待同步':'已同步')
   }else{
    await reconcile(await request('/api/sync?since='+base))
   }
  }catch(e){
   display('同步暂停','暂时无法同步，进度保留在本机')
   retry=setTimeout(sync,6500)
  }finally{
   busy=false
   if(!error&&(rerun||pending&&!other))delay=setTimeout(sync,100)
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
   other=null;base=remote.rev;baseline=remote.raw;force=true;dirty();sync()
  }
 }
 const online=window.CiyuOnline={
  request,email,logout,sync,dirty,resolve,label,
  get storage(){return key},
  get state(){return {base,pending,busy,other,status,error,last}},
  async replace(raw){
   if(busy||other){notify('请先完成当前同步并核对版本。');return}
   localStorage.setItem(key,raw);force=true;dirty();location.reload()
  }
 }
 async function start(){
  const root=document.getElementById('app')
  root.textContent='正在读取学习进度…'
  try{
   const data=await request('/api/sync')
   online.scope=data.scope;online.local=data.local
   key='ciyu.cet6.2.user.'+encodeURIComponent(data.scope);meta=key+'.sync'
   const saved=JSON.parse(localStorage.getItem(meta)||'{}')
   base=saved.base||0;pending=!!saved.pending;last=saved.last||0
   force=!!saved.force
   if(base>data.rev)throw Error('revision rollback')
   if(!pending||!localStorage.getItem(key))install(data)
   else await reconcile(data)
   const scripts=window.studyDB.scripts
   await Promise.all(scripts.map(s=>new Promise((ok,no)=>{
    const script=document.createElement('script');script.async=false
    script.onload=ok;script.onerror=no;script.src=URL.createObjectURL(new Blob([s],{type:'text/javascript'}));document.body.append(script)
   })))
   window.studyDB.scripts=null;started=true;display(other?'版本待核对':pending?'等待同步':base?'已同步':'已连接')
   if(!pending&&!base&&!other&&localStorage.getItem('ciyu.cet6.2')&&!localStorage.getItem(key+'.migrated')){
    const ok=confirm('本浏览器里有旧版学习记录，当前云端账号尚无进度。将旧记录导入这个账号并同步吗？')
    if(ok){await online.replace(localStorage.getItem('ciyu.cet6.2'));return}
    localStorage.setItem(key+'.migrated','skip')
   }
   if(pending&&!other)sync()
   
   window.addEventListener('online',sync)
   document.addEventListener('visibilitychange',()=>{if(!document.hidden||pending)sync()})
   window.addEventListener('pagehide',()=>{if(pending&&!other)sync()})
   window.addEventListener('focus',sync)
   window.addEventListener('pageshow',e=>{if(e.persisted)sync()})
   setInterval(()=>{if(!document.hidden&&!other)sync()},10000)
  }catch(e){
   root.textContent='无法打开在线学习记录。请检查网络、登录状态和浏览器存储。 '
   const leave=document.createElement('button');leave.textContent='退出账号';leave.onclick=logout;root.append(leave);const b=document.createElement('button');b.textContent='重新连接';b.onclick=()=>location.reload();root.append(b)
  }
 }
 start()
})()
