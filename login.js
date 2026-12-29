;(()=>{
const el=id=>document.getElementById(id)
const message=s=>el('message').textContent=s
const cfg=window.CIYU_CONFIG
const client=cfg&&window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:'ciyu.auth.'+new URL(cfg.url).hostname,detectSessionInUrl:false,flowType:'pkce'}})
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
async function open(blob){
 message('正在检查资料和学习进度…')
 await check(blob)
 const [html,css,sg,scripts]=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).json()
 window.studyDB={request,email:account.email,logout,scripts}
 const style=document.createElement('style');style.textContent=css
 const sheet=document.createElement('style');sheet.id='sgSheet';sheet.media='not all';sheet.textContent=sg
 document.head.append(style,sheet)
 el('welcome').remove()
 document.body.innerHTML=html
 const boot=document.createElement('script');boot.src='sync.js';document.body.append(boot);opened=true
}
function failed(msg){
 message(msg);el('again').hidden=false
}
async function start(){
 const {data:{session}}=await client.auth.getSession()
 if(!session){el('login').hidden=false;message('');return}
 const {data:{user},error}=await client.auth.getUser()
 if(error||!user){el('leave').hidden=false;return failed('登录已过期或网络异常，请重试或退出后重新登录。')}
 account=user
 el('leave').hidden=false
 await request('/api/sync?since=0')
 const cache=window.caches&&await caches.open('ciyu-'+account.id).catch(()=>null)
 const cacheKey=new URL('private/'+file(),location.href).href
 const cached=await cache?.match(cacheKey)
 if(cached){
  const blob=await cached.blob()
  try{await check(blob)}catch{await cache.delete(cacheKey);return location.reload()}
  return open(blob)
 }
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
 await check(blob)
 await cache?.put(cacheKey,new Response(blob)).catch(()=>{})
 await open(blob)
}
el('again').onclick=()=>location.reload()
el('leave').onclick=logout
el('login').onsubmit=async e=>{
 e.preventDefault()
 const form=e.currentTarget,credentials=Object.fromEntries(new FormData(form))
 const register=e.submitter?.value==='register'
 form.querySelectorAll('button').forEach(b=>b.disabled=true)
 try{
  message('正在验证邮箱…')
  const {data,error}=register?await client.auth.signUp({...credentials,options:{emailRedirectTo:location.origin+location.pathname}}):await client.auth.signInWithPassword(credentials)
  if(error?.status===429)return message('请求太频繁，请稍后再试。已注册的邮箱请直接登录。')
  if(error?.code==='email_not_confirmed')return message('请先打开验证邮件中的链接，再回到这里登录。')
  if(error)return message(register?'注册失败，请检查邮箱、密码或稍后再试。':'登录失败，请检查邮箱、密码及邮箱验证状态。')
  if(!data.session)return message('请点击验证邮件中的链接，再回到这个页面登录。如果验证后跳转的页面打不开，也可以直接回来登录。')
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
  await open(blob)
 }catch(e){message(e.message)}
 finally{if(el('send'))el('send').disabled=false}
}
if(!cfg){
 const key='ciyu.preview.'+hash
 const fileKey=new URL('preview/'+hash,location.href).href
 el('upload').hidden=false
 el('upload').querySelector('h1').textContent='在此设备开始学习'
 el('upload').querySelector('p').textContent='云数据库等待授权。选择「词屿学习资料.ciyu」即可在本浏览器使用，当前进度仅保存在这台设备。'
 el('send').textContent='打开学习资料'
 message('资料包不会上传。云同步启用后，可通过备份管理导入这里的记录。')
 async function localOpen(blob){
  await check(blob)
  const [html,css,sg,scripts]=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).json()
  const style=document.createElement('style');style.textContent=css
  const sheet=document.createElement('style');sheet.id='sgSheet';sheet.media='not all';sheet.textContent=sg
  document.head.append(style,sheet)
  el('welcome').remove();document.body.innerHTML=html
  for(const source of scripts){
   const tag=document.createElement('script')
   tag.textContent=source;document.body.append(tag);tag.remove()
  }
  const bar=document.createElement('button')
  bar.className='onlineStrip';bar.dataset.do='snapshots';bar.textContent='仅本浏览器保存 · 备份管理'
  document.querySelector('#app')?.prepend(bar)
 }
 el('send').onclick=async()=>{
  try{
   const blob=el('archive').files[0]
   await check(blob)
   if(window.caches)await caches.open(key).then(c=>c.put(fileKey,new Response(blob))).catch(()=>{})
   await localOpen(blob)
  }catch(e){if(el('message'))message(e.message)}
 }
 if(window.caches)caches.open(key).then(c=>c.match(fileKey)).then(async r=>{if(r)await localOpen(await r.blob())}).catch(()=>{})
 return
}
client.auth.onAuthStateChange((event,session)=>{
 if(opened&&(!session||session.user.id!==account.id))location.reload()
})
start().catch(()=>failed('数据库连接失败，请检查网络和数据库配置。'))
})()
