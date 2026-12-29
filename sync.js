// Loaded by the online edition before the original scripts. Offline builds never contact a server.
;(()=>{
 const observer=()=>window.dispatchEvent(new Event('ciyu-status'))
 const {request,email,logout}=window.studyDB
 let key,meta,base=0,pending=false,busy=false,delay,retry,other=null,revision=0,started=false
 let status='连接中',last=0,error='',relay=false,processing=false,timer,relayMsg='',answer=null
 const localFields=['auto','theme','voice','translate','timer']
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
 function display(note,err=''){
  status=note;error=err
  document.querySelectorAll('[data-sync-label]').forEach(el=>el.textContent=label())
  observer()
 }
 const remember=()=>localStorage.setItem(meta,JSON.stringify({base,pending,last}))
 function dirty(){
  pending=true;revision++;remember()
  display(other?'版本待核对':'等待同步')
  clearTimeout(delay)
  delay=setTimeout(sync,550)
 }
 function install(remote){
  if(remote.raw)localStorage.setItem(key,combine(remote.raw))
  base=remote.rev;last=remote.updated;pending=false;other=null;remember()
  display(base?'已同步':'已连接')
 }
 async function sync(){
  if(!started||busy||other)return
  clearTimeout(delay);clearTimeout(retry)
  busy=true
  try{
   if(pending){
    const raw=localStorage.getItem(key),change=revision
    if(!raw)throw Error('未找到本机进度。')
    display('同步中')
    const saved=await request('/api/sync',{raw:synced(raw),base},'PUT')
    base=saved.rev;last=saved.updated
    pending=change!==revision||raw!==localStorage.getItem(key)
    remember()
    display(pending?'等待同步':'已同步')
   }else{
    const remote=await request('/api/sync?since='+base)
    if(remote.scope!==online.scope)throw Error('账号已变化，请重新打开网页。')
    if(remote.rev!==base){
     if(!pending&&!modal.open&&page==='overview'&&!document.hidden){
      install(remote);location.reload();return
     }
     conflict(remote)
    }else display(base?'已同步':'已连接')
   }
   if(pending&&!other)delay=setTimeout(sync,250)
  }catch(e){
   if(e.status===409){
    try{
     const remote=await request('/api/sync')
     if(remote.scope!==online.scope)throw Error()
     if(remote.raw===synced(localStorage.getItem(key)))install(remote)
     else conflict(remote)
    }catch{display('等待重连','暂时无法读取另一台设备的进度。')}
   }else{
    display('同步暂停',e.status?e.message:'网络暂时不可用，进度已留在本机。')
    retry=setTimeout(sync,10000)
   }
  }finally{busy=false}
 }
 function conflict(remote){
  other=remote
  display(pending?'版本待核对':'有新进度')
  notify('其他设备有新进度，请在「账号与同步」中查看。')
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
   other=null;base=remote.rev;dirty();sync()
  }
 }
 const online=window.CiyuOnline={
  request,email,logout,sync,dirty,resolve,label,
  get storage(){return key},
  get state(){return {base,pending,busy,other,status,error,last}},
  async replace(raw){
   if(busy||other){notify('请先完成当前同步并核对版本。');return}
   localStorage.setItem(key,raw);dirty();location.reload()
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
   if(base>data.rev)throw Error('revision rollback');if(!pending||!localStorage.getItem(key))install(data)
   else if(base!==data.rev){
    if(data.raw===synced(localStorage.getItem(key)))install(data)
    else{other=data;display('版本待核对')}
   }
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
   if(pending)sync()
   
   window.addEventListener('online',sync)
   document.addEventListener('visibilitychange',()=>{if(!document.hidden||pending)sync()})
   window.addEventListener('pagehide',()=>{if(pending)sync()})
   setInterval(()=>{if(!document.hidden)sync()},25000)
  }catch(e){
   root.textContent='无法打开在线学习记录。请检查网络、登录状态和浏览器存储。 '
   const leave=document.createElement('button');leave.textContent='退出账号';leave.onclick=logout;root.append(leave);const b=document.createElement('button');b.textContent='重新连接';b.onclick=()=>location.reload();root.append(b)
  }
 }
 start()
})()
