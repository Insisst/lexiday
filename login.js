;(()=>{
const el=id=>document.getElementById(id)
const message=s=>el('message').textContent=s
if(window.top!==window.self){document.body.textContent='请在独立标签页打开词屿。';return}
const cfg=window.CIYU_CONFIG
const client=cfg&&window.supabase.createClient(cfg.url,cfg.key,{global:{fetch:(url,options={})=>{
 const writing=String(url).endsWith('/rpc/ciyu_sync')&&typeof options.body==='string'&&options.body.includes('"body":"')
 const keepalive=writing&&new Blob([options.body]).size<56000
 return fetch(url,{...options,cache:'no-store',keepalive})
}},auth:{storageKey:'ciyu.auth.'+new URL(cfg.url).hostname,detectSessionInUrl:false,flowType:'pkce'}})
const hash=window.CIYU_PACK
let account,opened=false
const vault=client?.storage.from('ciyu-study')
const file=()=>account.id+'/'+hash+'.bin'
async function check(blob){
 if(!blob||blob.size>40000000)throw Error('请选择正确的词屿学习资料包。')
 const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
 if([...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('')!==hash)throw Error('资料包版本不匹配或文件损坏，请重新选择。')
}
async function logout(){
 const {error}=await client.auth.signOut({scope:'local'})
 if(error)return alert('退出失败，请检查网络。')
 if(account&&window.caches)await caches.delete('ciyu-'+account.id).catch(()=>{})
 location.reload()
}
async function request(path,data){
 const known=data?data.base:Number(new URL(path,location.href).searchParams.get('since')??-1)
 const {data:result,error}=await client.rpc('ciyu_sync',{account:account.id,known,body:data?.raw??null}).abortSignal(AbortSignal.timeout(18000))
 if(error||!result)throw Error('无法读取账号记录，请检查连接。')
 if(result.conflict)throw Object.assign(Error('进度已更新'),{status:409})
 if(result.scope!==account.id)throw Error('账号发生变化。')
 return result
}
async function previous(version_no){
 const {data,error}=await client.rpc('ciyu_previous',{account:account.id,version_no}).abortSignal(AbortSignal.timeout(12000))
 if(error)throw Error('无法读取历史版本')
 return data
}
async function unpack(blob,parts,store){
 try{
  const worker=new Worker('unpack.js?v=fast2')
  const bank=[]
  let finish
  const catalog=new Promise(resolve=>finish=resolve)
  return await new Promise((resolve,reject)=>{
   let delivered=false
   function stop(model){
    worker.terminate()
    finish(model)
    if(!delivered)reject(Error('后台加载失败'))
   }
   worker.onerror=worker.onmessageerror=()=>stop(null)
   worker.onmessage=({data})=>{
    if(data.cache){store(data.cache);return}
    if(data.invalid){resolve(null);stop(null);return}
    if(data.page){delivered=true;resolve({...data.page,catalog});return}
    if(data.batch){bank.push(...data.batch);return}
    stop(data.model?{...data.model,bank}:null)
   }
   worker.postMessage({blob,parts})
  })
 }catch{
  if(parts)return null
  await check(blob)
  const [html,style,sg,scripts]=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).json()
  return {html,style,sg,scripts}
 }
}
async function open(blob,cache,key,cached=false,parts=null){
 message('正在准备词库和学习进度…')
 const initial=request('/api/sync').then(data=>({data}),error=>({error}))
 const store=files=>{
  if(!cache)return
  Promise.all(files.map((file,i)=>cache.put(key+'.'+i,new Response(file))))
   .then(()=>cache.delete(key)).catch(()=>{})
 }
 const page=await unpack(blob,parts,store)
 if(!page){
  if(cached){
   await Promise.all((parts?[key+'.0',key+'.1']:[key]).map(k=>cache.delete(k)))
   return location.reload()
  }
  return failed('资料包版本不匹配或文件损坏，请重新选择。')
 }

 if(!cached&&!page.catalog)cache?.put(key,new Response(blob)).catch(()=>{})
 const {html,sg,scripts,catalog}=page
 const css=page.style.replace(/__png(\d+)__/g,(_,i)=>URL.createObjectURL(page.images[i]))
 window.studyDB={request,previous,email:account.email,logout,scripts,initial,catalog}
 const style=document.createElement('style');style.textContent=css
 const sheet=document.createElement('style');sheet.id='sgSheet';sheet.media='not all';sheet.textContent=sg
 document.head.append(style,sheet)
 el('welcome').remove()
 document.body.innerHTML=html
 const boot=document.createElement('script');boot.src='sync.js?v=learn1';document.body.append(boot);opened=true
}
function failed(msg){
 message(msg);el('again').hidden=false
}
async function start(){
 const {data:{session}}=await client.auth.getSession()
 if(!session||location.hash==='#password'){el('login').hidden=false;message('');return}
 const {data:{user},error}=await client.auth.getUser()
 if(error||!user){el('leave').hidden=false;return failed('登录已过期或网络异常，请重试或退出后重新登录。')}
 account=user
 el('leave').hidden=false

 const cache=window.caches&&await caches.open('ciyu-'+account.id).catch(()=>null)
 const cacheKey=new URL('private/'+file(),location.href).href
 if(cache&&window.Worker&&window.CIYU_PARTS){
  const parts=await Promise.all([0,1].map(async i=>(await cache.match(cacheKey+'.'+i))?.blob())).catch(()=>null)
  if(parts?.every(Boolean))return open(null,cache,cacheKey,true,parts)
 }
 const cached=await cache?.match(cacheKey)
 if(cached)return open(await cached.blob(),cache,cacheKey,true)
 const {data:list,error:err}=await vault.list(user.id,{search:hash})
 if(err)return failed('无法连接私有资料库，请检查存储设置。')
 if(!list.some(item=>item.name===hash+'.bin')){
  el('upload').hidden=false;message('')
  if(window.caches){
   const cached=await caches.open('ciyu.preview.'+hash).then(c=>c.match(new URL('preview/'+hash,location.href).href)).catch(()=>null)
   if(cached){
    const existing=await cached.blob()
    await check(existing)
    const files=new DataTransfer()
    files.items.add(new File([existing],'词屿学习资料.ciyu'))
    el('archive').files=files.files
    message('已找到这台设备上的学习资料，请确认后上传。')
   }
  }
  return
 }
 message('正在下载个人学习资料…')
 const {data:blob,error:downloadError}=await vault.download(file())
 if(downloadError)return failed('资料下载失败，请重试。')
 await open(blob,cache,cacheKey)
}
el('again').onclick=()=>location.reload()
el('leave').onclick=logout
function setChange(on){
 const form=el('login')
 el('changeFields').hidden=!on
 for(const field of el('changeFields').querySelectorAll('input')){field.disabled=!on;field.value=''}
 form.querySelector('h1').textContent=on?'修改密码':'从上次停下的地方继续'
 form.querySelector('p').textContent=on?'请先确认其他设备已同步。修改后需要重新登录。':'个人学习空间 · 使用账号和密码登录，自动同步学习进度。'
 form.elements.password.placeholder=on?'输入当前密码':'至少 8 位'
 el('toggleChange').textContent=on?'返回登录':'修改密码'
 el('submitLogin').textContent=on?'保存新密码':'登录'
 message('')
}
if(location.hash==='#password')setChange(true)
el('toggleChange').onclick=()=>{
 if(!el('changeFields').hidden&&location.hash==='#password'){location.replace(location.pathname);return}
 setChange(el('changeFields').hidden)
}
el('login').onsubmit=async e=>{
 e.preventDefault()
 const form=e.currentTarget
 const {email,password,newpass,confirm}=Object.fromEntries(new FormData(form))
 const credentials={email,password}
 if(newpass!==undefined){
  if(newpass!==confirm)return message('两次输入的新密码不一致。')
  if(newpass===password||newpass.trim().length<12||new TextEncoder().encode(newpass).length>72)return message('请使用不同于当前密码的新密码，至少 12 位，最多 72 字节。')
 }
 form.querySelectorAll('button').forEach(b=>b.disabled=true)
 try{
  if(newpass!==undefined){
   message('正在验证当前密码…')
   const auth=window.supabase.createClient(cfg.url,cfg.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'ciyu-password-change'}}).auth
   const verified=await auth.signInWithPassword(credentials)
   if(verified.error)return message(verified.error.status===429?'尝试过于频繁，请稍后再试。':'请检查账号和当前密码。')
   try{
    const changed=await auth.updateUser({password:newpass})
    if(changed.error)return message('未能修改密码，请检查网络或更换新密码重试。')
    form.reset()
    const ended=await auth.signOut({scope:'global'})
    await client.auth.signOut({scope:'local'})
    history.replaceState(null,'',location.pathname)
    setChange(false)
    message(ended.error?'已修改密码，请检查其他设备的登录状态。':'已修改密码，请用新密码登录。')
   }finally{await auth.signOut({scope:'local'}).catch(()=>{})}
   return
  }
  message('正在登录…')
  const {data,error}=await client.auth.signInWithPassword(credentials)
  if(error?.status===429)return message('登录请求过于频繁，请稍后再试。')
  if(error||!data.session)return message('登录失败，请检查账号和密码。')
  location.reload()
 }catch{message('请检查网络后重试。')}
 finally{form.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
el('send').onclick=async()=>{
 const blob=el('archive').files[0]
 el('send').disabled=true
 try{
  await check(blob)
  message('正在上传到私有资料库，请保留此页面…')
  const {error}=await vault.upload(file(),new Blob([blob],{type:'application/octet-stream'}),{contentType:'application/octet-stream',upsert:false})
  if(error)return failed('上传失败，请重新连接并检查私有存储权限。')
  const cache=window.caches&&await caches.open('ciyu-'+account.id).catch(()=>null)
  await open(blob,cache,new URL('private/'+file(),location.href).href)
 }catch(e){message(e.message)}
 finally{if(el('send'))el('send').disabled=false}
}
client.auth.onAuthStateChange((event,session)=>{
 if(opened&&(!session||session.user.id!==account.id))location.reload()
})
start().catch(()=>failed('数据库连接失败，请检查网络和数据库配置。'))
})()
