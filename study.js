;(()=>{
const css=document.createElement('style')
css.textContent=`
.overview>.ocean{position:relative}
.ocean .cyu-meter{position:absolute;right:8%;top:50%;transform:translateY(-50%);flex-direction:column;gap:10px;color:#193c71;background:transparent;padding:0}
.cyu-meter span{display:flex;position:relative;width:144px;aspect-ratio:1;align-items:center;justify-content:center;flex-direction:column;border-radius:100%;background:#ffffff61;box-shadow:0 9px 28px #27569813}
.cyu-meter svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke-width:8}
.cyu-meter b{font-size:30px;line-height:1.2}
.cyu-meter small{font-size:13px;color:#436087}
.cyu-meter strong{font-size:14px;font-weight:600}
.cyu-meter:hover strong{text-decoration:underline}
@media(max-width:920px){.ocean .cyu-meter{right:4%}.cyu-meter span{width:113px}.cyu-meter b{font-size:24px}}
@media(max-width:690px){.ocean .cyu-meter{top:19px;right:17px;transform:none;background:#ffffffa1;border-radius:16px;padding:5px 10px}.cyu-meter span{display:none}.cyu-meter strong{font-size:12px}}
@media(max-width:355px){.ocean .cyu-meter{position:static}}
.cyu-tools{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:#e8edf5;border:1px solid #e8edf5;border-radius:18px;overflow:hidden;margin-top:16px}
.cyu-tools button{padding:16px 20px;display:flex;align-items:center;justify-content:flex-start;text-align:left;gap:13px;background:white;min-width:0}
.cyu-tools button:hover,.cyu-item:hover{background:#f6f9ff}
.cyu-tools i{display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:#ecf2ff;color:#3862d2;flex:none}
.cyu-tools button:nth-child(2) i{color:#a76115;background:#fff2e0}
.cyu-tools button:last-child i{color:#117966;background:#def7ef}
.cyu-tools b,.cyu-tools small{display:block}
.cyu-tools b{font-size:16px;font-weight:650}
.cyu-tools small{font-size:13px;margin-top:4px;color:#637189}
.cyu-box{font-size:15px;line-height:1.55;overflow-wrap:anywhere}
.cyu-box button{font-size:14px;line-height:1.5;min-height:40px}
.cyu-box .cyu-bar,.cyu-box .cyu-total{display:flex;gap:7px;margin:14px 0;flex-wrap:wrap}
.cyu-box .cyu-bar button{flex:1;padding:8px 10px;white-space:nowrap;border-radius:11px;background:#f1f4fa;color:#475877}
.cyu-box .cyu-bar button[data-cyu^="metric:"]{padding-inline:3px}
.cyu-box .cyu-bar button[aria-pressed=true],.cyu-box .cyu-bar .go{background:#345ece;color:#fff}
.cyu-box button:disabled{opacity:.5;cursor:default}
.cyu-total{padding:15px 6px;background:#eff5ff;border-radius:15px;text-align:center}
.cyu-total span{flex:1;min-width:52px;color:#566a88;font-size:12px}
.cyu-total strong{display:block;color:#1d3964;font-size:21px}
.cyu-box .cyu-item{display:flex;justify-content:space-between;align-items:center;text-align:left;gap:10px;width:100%;padding:13px 0;border-bottom:1px solid #ebeff5}
.cyu-box .cyu-item span:first-child{flex:1;min-width:0}
.cyu-item small{display:block;font-size:13px;margin-top:3px}
.cyu-box .cyu-item b{flex:none;color:#305ecc}
.cyu-box .cyu-charts{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.cyu-box .cyu-charts button{display:flex;flex-direction:column;justify-content:flex-end;gap:6px;font-size:12px;border-radius:9px;padding:8px 0;align-items:center;color:#556686;height:132px}
.cyu-box .cyu-charts button[aria-pressed=true]{background:#edf3ff;color:#254da9;font-weight:600}
.cyu-charts i{display:block;width:46%;border-radius:5px;background:#7da3f4}
.cyu-charts [aria-pressed=true] i{background:#355ed1}
.cyu-box h3{font-size:17px;margin:16px 0 6px}
.cyu-box p{font-size:14px;margin:10px 0}
.cyu-prompt{font-size:26px;text-align:center;font-weight:650;margin:16px 0}
.cyu-box .cyu-opt{justify-content:flex-start;display:flex;gap:10px;padding:12px 14px;margin:9px 0;border-radius:12px;border:1px solid #dae3f0;text-align:left;width:100%;font-size:15px}
.cyu-opt b{color:#7084a8}
.cyu-box .cyu-opt:disabled{opacity:1}
.cyu-box .cyu-opt.good{color:#08664e;background:#e0f7ef;border-color:#70c9ae}
.cyu-box .cyu-opt.bad{color:#a02b33;background:#fff0ee;border-color:#eba296}
.cyu-box .cyu-opt:not(:disabled):hover{background:#f2f6ff;border-color:#90acf8}
.cyu-box .cyu-count{font-size:13px;color:#60708c;display:flex;justify-content:space-between}
.cyu-box progress{width:100%;height:7px;accent-color:#345ece}
.cyu-track,.cyu-continue,.cyu-cloud,.cyu-start,.cyu-start>span{display:flex;align-items:center}
.cyu-track{gap:12px;margin-top:16px;min-width:0}
.cyu-continue,.cyu-cloud{min-height:58px;border:1px solid #dfe7f5;background:#fff;border-radius:15px;overflow:hidden;min-width:0;flex:1}
.cyu-continue{background:linear-gradient(105deg,#edf3ff,#fff);border-color:#d7e4fe}
.cyu-start{gap:12px;text-align:left;flex:1;min-width:0;padding:8px 17px;justify-content:flex-start;color:#24488e;line-height:1.45}
.cyu-start i{width:34px;height:34px;display:grid;place-items:center;background:#375fe1;border-radius:50%;color:#fff;flex:none}
.cyu-start i svg{fill:currentColor}
.cyu-start>span{gap:12px;min-width:0}
.cyu-start b{font-size:15px;font-weight:650}
.cyu-start small{font-size:13px;color:#56709b;white-space:nowrap;font-variant-numeric:tabular-nums}
.cyu-start progress{width:min(6vw,86px);height:6px;accent-color:#375fe1;margin-left:auto}
.cyu-track .cyu-switch,.cyu-track .cyu-now{flex:none;background:transparent;border-left:1px solid #e0e8f6;border-radius:0;min-height:36px;color:#34589e;font-size:14px;gap:6px;padding:6px 15px}
.cyu-track button:hover{background-color:#eef4ff}
.cyu-track button:focus-visible{outline:2px solid #476ae2;outline-offset:-3px}
.cyu-track .onlineStrip{flex:1;min-width:0;background:transparent;border:0;border-radius:0;margin-top:0;min-height:56px;padding:8px 16px}
.cyu-track .onlineStrip span{white-space:nowrap}
.cyu-track .onlineStrip small{font-size:13px;color:#64799b}
.cyu-cloud[data-state=ready] .onlineStrip span{color:#087665;background:#e5f7f0}
.cyu-cloud[data-state=warn] .onlineStrip span{color:#8a4a12;background:#fff3df}
.cyu-track .cyu-now:disabled{opacity:.6}
.cyu-track .cyu-now{min-width:40px}
.cyu-continue+.cyu-cloud{flex:0 1 auto}
.cyu-continue+.cyu-cloud small,.cyu-continue+.cyu-cloud .cyu-now b{display:none}
.cyu-now b{font-weight:550}
.cyu-box .cyu-tip{text-align:center;color:#61728c;font-size:13px}
#modal .cyu-box [data-quiz]{width:76%;max-width:275px;padding:10px 31px 10px 10px;font-size:16px}
#modal .cyu-box [data-quiz-info]{font-size:14px;color:#5a6f89;line-height:1.65}
#modal .cyu-box [data-quiz-info].empty-source{color:#945019}
.cyu-tip .cyu-touch{display:none}
@media(pointer:coarse){.cyu-tip .cyu-touch{display:inline}.cyu-tip .cyu-keys{display:none}}
@media(prefers-reduced-motion:no-preference){.cyu-now:disabled svg{animation:cyu-refresh 1.2s linear infinite}@keyframes cyu-refresh{to{transform:rotate(360deg)}}}
@media(max-width:1100px){
 .cyu-start>span{align-items:start;flex-direction:column;gap:1px}
 .cyu-start{gap:9px;padding:7px 12px}
 .cyu-start progress{display:none}
 .cyu-track .cyu-switch{padding:6px 10px}
}
@media(max-width:820px){
 .cyu-track{gap:8px}
 .cyu-continue+.cyu-cloud .onlineStrip svg,.cyu-track .onlineStrip small{display:none}
 .cyu-continue+.cyu-cloud .onlineStrip{padding:5px 10px;flex-direction:column;justify-content:center;gap:2px}
 .cyu-continue+.cyu-cloud .onlineStrip b{font-size:12px}
 .cyu-track .cyu-continue+.cyu-cloud .onlineStrip span{padding:0;margin:0;background:transparent;font-size:12px}
 .cyu-track .cyu-now{padding:7px 10px}
}
@media(max-width:530px){
 .cyu-track .cyu-now b{display:none}
 .cyu-start i{height:28px;width:28px}
 .cyu-start b{font-size:14px}
 .cyu-start small,.cyu-track .cyu-switch,.cyu-continue+.cyu-cloud span{font-size:12px}
 .cyu-track .cyu-switch svg{display:none}
 .cyu-track .cyu-switch{padding-inline:8px}
 .cyu-start{gap:7px;padding-inline:10px}
 .cyu-continue+.cyu-cloud .onlineStrip{padding-inline:7px}
}
@media(max-width:359px){.cyu-start i{display:none}.cyu-track .cyu-switch{font-size:11px}}
@media(max-width:960px){.cyu-tools button{padding:14px 4px;flex-direction:column;text-align:center;gap:6px}.cyu-tools b{font-size:14px}.cyu-tools small{font-size:12px}.cyu-tools i{width:34px;height:34px;border-radius:11px}}
`
document.head.append(css)
const button=(code,text,cls='',attr='')=>`<button type="button" class="${cls}" data-cyu="${code}" ${attr}>${text}</button>`
const panel=(title,html)=>show(title,`<div class="cyu-box">${html}</div>`)
const row=content=>`<div class="cyu-bar">${content}</div>`
const total=items=>`<div class="cyu-total">${items.map(([t,n])=>`<span><strong>${n}</strong>${t}</span>`).join('')}</div>`
const tabs=(key,items,selected)=>row(items.map((t,i)=>button(key+':'+i,t,'',`aria-pressed="${i===selected}"`)).join(''))
const percent=(n,d)=>d?Math.round(n/d*100)+'%':'—'
const unique=a=>Array.from(new Set(a))
const vocab=i=>WORDS[i]?.d[0]?.[1]||WORDS[i]?.w
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0
function daily(offset){
 const key=date(offset),d=db.days[key]||{},m=db.math?.daily?.[key]||{}
 const data={key,learn:d.learn?.length||0,review:d.review?.length||0,grid:d.grid||0,graded:d.sgGraded||0,right:d.sgCorrect||0,math:m.total||0,ok:m.right||0,analysis:d.analysis||0,minutes:(d.rounds||0)*25,typed:d.typed||0,quiz:d.flashTotal||0,hit:d.flashHit||0,cloze:d.clozeTotal||0,clozeHit:d.clozeHit||0,clozeHint:d.clozeHint||0,spell:d.tries||0,spelled:d.correct||0}
 for(const k in data)if(k!=="key")data[k]=count(data[k])
 return data
}
const weekDays=()=>Array.from({length:7},(_,i)=>daily(i-6))
const active=x=>x.learn+x.review+x.grid+x.math+x.minutes+x.typed+x.analysis+x.quiz+x.cloze+x.spell>0||db.days[x.key]?.passages||db.days[x.key]?.pk
function chapters(){
 if(window.CiyuDrills?.chapters)return window.CiyuDrills.chapters()
 const groups=new Map()
 for(const [id,s] of Object.entries(db.grid?.stats||{})){
  const q=gridIndex.get(+id),n=s.n-(s.ungraded||0)
  if(!q||!n)continue
  const key=q.group+'|'+q.topic
  if(!groups.has(key))groups.set(key,{key,subject:sgSections[q.group],topic:q.topic,n:0,hit:0,wrong:[],used:0})
  const g=groups.get(key)
  g.n+=n;g.hit+=s.ok;g.used++
  if(s.wrong)g.wrong.push(q)
 }
 return [...groups.values()].sort((a,b)=>b.wrong.length-a.wrong.length||a.hit/a.n-b.hit/b.n||b.n-a.n)
}

// Both editions load the same dashboard. Share the due list with its header
// and task meter for one render only. A subsequent grade always sees new data.
const countsByPanel=new WeakMap()
let optimized=false
function shareReviewList(){
 if(optimized||!window.studioHeader)return
 optimized=true
 const draw=render,oldList=list,drawHeader=studioHeader
 let state=null,lastHeader
 list=f=>{
  if(f==='today'&&state)return state.today??=oldList(f)
  if(f!=='due')return oldList(f)
  if(state?.due)return state.due
  const today=date(),cards=db.cards,buckets=new Map()
  for(const id of ids){
   const due=cards[id]?.due
   if(due==null||due>today)continue
   if(!buckets.has(due))buckets.set(due,[])
   buckets.get(due).push(id)
  }
  const due=[]
  for(const key of [...buckets.keys()].sort())due.push(...buckets.get(key))
  if(state)state.due=due
  return due
 }
 studioHeader=()=>{
  const key=[date(),page,db.theme,list('due').length].join('|')
  if(lastHeader===key)return
  drawHeader()
  lastHeader=key
 }
 render=()=>{
  if(page==='grid'&&sgActive)return sgMount()
  const before=state
  state={}
  try{
   const result=draw()
   if(page==='overview'&&state.due){
    const hero=document.querySelector('.overview>.ocean')
    if(hero)countsByPanel.set(hero,state.due.length)
   }
   return result
  }finally{state=before}
 }
 if(gridBridge.redraw===draw)gridBridge.redraw=render
}
function tasks(due=list('due').length){
 const d=day()
 return [
  ['新学单词',d.learn.length,goal(),'learnNow'],
  ['到期复习',d.review.length,d.review.length+due,'session:due'],
  ['速算练习',count(db.math?.daily?.[date()]?.total),db.mathGoal||10,'fastCalc'],
  ['国网刷题',count(d.grid),gridState().goal||10,'sgContinue']
 ].filter(t=>t[2]>0)
}
function taskMeter(root){
 const items=tasks(countsByPanel.get(root.querySelector('.ocean'))),done=items.filter(t=>t[1]>=t[2]).length
 const pct=Math.floor(items.reduce((s,t)=>s+Math.min(1,t[1]/t[2]),0)*100/items.length)
 const meter=document.createElement('button')
 meter.className='cyu-meter';meter.dataset.cyu='plan'
 meter.setAttribute('aria-label','查看今日任务，已完成 '+done+' 项，共 '+items.length+' 项')
 meter.innerHTML=`<span><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" stroke="#ffffffba"/><circle cx="60" cy="60" r="52" pathLength="100" stroke="#3166db" stroke-linecap="round" stroke-dasharray="${pct} 100" transform="rotate(-90 60 60)" opacity="${pct?1:0}"/></svg><b>${pct}%</b><small>今日进度</small></span><strong>完成 ${done} / ${items.length} 项 ›</strong>`
 root.querySelector('.ocean')?.append(meter)
}
function taskList(){
 panel('今日任务',tasks().map(([title,n,goal],i)=>button('task:'+i,`<span>${title}<small>${n} / ${goal} · ${n>=goal?'目标达成':'还差 '+(goal-n)+(title==='新学单词'||title==='到期复习'?' 词':' 题')}</small><progress value="${Math.min(n,goal)}" max="${goal}"></progress></span><b>${n>=goal?'已完成 ✓':'去练习 ›'}</b>`,'cyu-item',n>=goal?'disabled':'')).join('')+'<p>每个有任务的项目权重相同，超额完成不抵扣其他项目。背词时优先安排到期复习。</p>'+row(button('targets','调整目标')+button('report','查看周报','go')))
}

function activeGroups(){
 const result=window.CiyuDrills?.pending()||[],quiz=savedQuiz(),s=db.grid?.session,p=db.papers?.active
 if(window.CiyuFlow)result.push(...window.CiyuFlow.pending())
 if(remaining(quiz))result.push({id:'quiz',title:'词义快测',done:quiz.answers.length,total:quiz.items.length,updated:count(quiz.updated)})
 if(s?.ids?.length){
  const mock=s.kind==='mock',recite=s.kind==='recite'
  const done=recite?s.at:mock?s.answers.filter(a=>a.length).length:s.locked.filter(Boolean).length
  const title=mock?'国网模考':recite?'国网背诵':s.kind==='review'?'错题复测':'国网刷题'
  if(mock||done<s.ids.length)result.push({id:'grid',title,done,total:s.ids.length,mock,updated:Math.max(count(s.start),count(db.grid.activity?.at(-1)?.[1]))})
 }
 if(p&&!p.done&&p.answers?.length)result.push({id:'materials',title:'资料分析',done:p.answers.filter(x=>x!=null).length,total:p.answers.length,updated:0})
 return result.sort((a,b)=>Number(!!b.mock)-Number(!!a.mock)||b.updated-a.updated)
}
function trackBar(root){
 const entries=activeGroups(),lead=entries[0],account=root.querySelector('.overview>.onlineStrip')
 if(!lead&&!account)return
 const bar=document.createElement('div')
 bar.className='cyu-track'
 if(lead){
  const title=lead.mock?'返回国网模考':'继续'+lead.title
  const label=lead.done===lead.total?'待完成':lead.mock?'已作答':'已完成'
  const next=button('carry:'+lead.id,`<i>${icon('play',16)}</i><span><b>${title}</b><small>${label} ${lead.done} / ${lead.total}</small></span><progress value="${lead.done}" max="${lead.total}"></progress>`,'cyu-start')
  const all=entries.length>1?button('queue','共 '+entries.length+' 组'+icon('down',15),'cyu-switch','aria-label="查看所有进行中的练习"'):''
  bar.innerHTML='<div class="cyu-continue">'+next+all+'</div>'
 }
 if(account){
  const cloud=document.createElement('div')
  cloud.className='cyu-cloud'
  account.setAttribute('aria-label',account.querySelector('b')?.textContent||'账号与同步')
  account.querySelector('b')?.insertAdjacentHTML('afterend','<small data-cyu-saved></small>')
  cloud.append(account)
  if(!window.CiyuOnline.local)cloud.insertAdjacentHTML('beforeend',button('sync',icon('swap',16)+'<b>立即同步</b>','cyu-now','aria-label="立即同步" title="立即同步"'))
  bar.append(cloud)
 }
 root.querySelector('.overview>.ocean')?.after(bar)
 syncLabel()
}
function syncLabel(){
 const cloud=document.querySelector('.cyu-cloud'),api=window.CiyuOnline
 if(!cloud||!api||api.local)return
 const {last,busy,pending,error,other}=api.state
 cloud.dataset.state=error||other?'warn':pending||api.state.deferred?'busy':'ready'
 const saved=cloud.querySelector('[data-cyu-saved]'),trigger=cloud.querySelector('.cyu-now')
 if(trigger)trigger.disabled=busy
 const dt=last?new Date(last):null
 const time=dt?.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
 const prefix=dt&&dt.toDateString()!==new Date().toDateString()?dt.toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'})+' ':''
 if(saved)saved.textContent=error?'进度暂存本机':other?'有进度需要核对':pending?'正在保存本机更改':dt?'云端更新于 '+prefix+time:''
}
async function syncNow(){
 const api=window.CiyuOnline
 if(!api||api.state.busy)return
 if(api.state.other)return action('sgLink:online')
 const trigger=document.querySelector('.cyu-now')
 if(trigger)trigger.disabled=true
 await api.sync()
 const {pending,other,error,deferred}=api.state
 notify(error?'暂时无法同步，进度仍在本机':other?'请核对两端进度':deferred?'输入完成后将更新进度':pending?'更改正在同步':'已获取最新进度')
 syncLabel()
}
function queuePanel(){
 const rows=activeGroups().map(({title,id,done,total,mock})=>button('carry:'+id,
  `<span>${title}<small>${mock?'模考计时中 · ':''}${done} / ${total}</small><progress value="${done}" max="${total}"></progress></span><b>继续 ›</b>`,'cyu-item')).join('')
 panel('进行中的练习',rows||'<p>没有未完成的练习。</p>')
}
function carry(id){
 if(!activeGroups().some(g=>g.id===id))return queuePanel()
 if(id==='quiz')return resumeQuiz()
 if(id==='word1'||id==='word2')return window.CiyuFlow.resume(Number(id.at(-1)))
 if(id==='grid'||id==='materials')return action(id==='grid'?'sgContinue':'materials')
 window.CiyuDrills?.resume(id)
}
window.addEventListener('ciyu-status',syncLabel)

function mount(){
 const root=document.getElementById('app')
 if(!root)return false
 function update(){
  shareReviewList()
  window.CiyuDrills?.paint(root)
  window.CiyuFlow?.paint(root)
  const entry=root.querySelector('.overview>.sgEntry')
  if(!entry||root.querySelector('.cyu-tools'))return
  const waiting=window.CiyuOnline?.loadingBank
  if(waiting){
   const info=entry.querySelector('small')
   if(info)info.textContent='正在加载题库，点击后自动进入'
   root.querySelectorAll('[data-do="sgLink:miss"]').forEach(b=>b.disabled=true)
  }
  const links=[['quiz','book','词义快测',quizCaption()],['gaps','bolt','薄弱章节',waiting?'题库加载中':'国网专项'],['report','trend','学习周报','近 7 天学了 '+weekDays().filter(active).length+' 天']]
  const nav=document.createElement('section')
  nav.className='cyu-tools'
  nav.setAttribute('aria-label','学习与复盘')
  nav.innerHTML=links.map(([code,ic,title,desc])=>button(code,`<i>${icon(ic,21)}</i><span><b>${title}</b><small>${h(desc)}</small></span>`)).join('')
  if(waiting)nav.querySelector('[data-cyu=gaps]').disabled=true
  window.CiyuDrills?.tools(nav,waiting)
  entry.after(nav);taskMeter(root);trackBar(root)
 }
 new MutationObserver(update).observe(root,{childList:true})
 const dialog=document.getElementById('modal')
 dialog?.addEventListener('close',()=>{
  if(quizDirty&&!dialog.open&&page==='overview')render()
  quizDirty=false
 })
 update();return true
}
let metric=0,selected=6
function report(){
 const rows=weekDays(),d=rows[selected]
 const sum=k=>rows.reduce((n,x)=>n+x[k],0)
 const values=rows.map(r=>[r.learn+r.review,r.grid,r.math+r.analysis,r.minutes,r.cloze][metric])
 const max=Math.max(1,...values)
 const bars=rows.map((x,i)=>button('day:'+i,`${values[i]}<i style="height:${values[i]?Math.max(4,64*values[i]/max):2}px"></i>${i===6?'今天':x.key.slice(5).replace('-','/')}`,'',`aria-pressed="${selected===i}"`)).join('')
 panel('学习周报',`<div class="cyu-count">${rows[0].key} 至 ${rows[6].key}<b>学习 ${rows.filter(active).length} 天</b></div>
 ${total([['新学词',sum('learn')],['复习词次',sum('review')],['国网题',sum('grid')],['考公题',sum('math')+sum('analysis')]])}
 ${tabs('metric',['六级','国网','考公','专注','填词'],metric)}
 <div class="cyu-charts">${bars}</div>
 <h3>${d.key} · ${['新学与复习','国网答题','速算与资料分析','专注分钟','语境填词'][metric]}</h3>
 ${metric===4?total([['本周填词',sum('cloze')],['独立答对率',percent(sum('clozeHit'),sum('cloze'))],['使用提示',sum('clozeHint')]]):''}
 <p>新学 ${d.learn} 词 · 复习 ${d.review} 词 · 跟打 ${d.typed} 词<br>拼写与听写 ${d.spelled}/${d.spell} 词正确 · 词义快测 ${d.hit}/${d.quiz} 题正确 · 填词独立答对 ${d.clozeHit}/${d.cloze} 题 · 专注 ${d.minutes} 分钟<br>国网 ${d.grid} 题 · 已判分正确率 ${percent(d.right,d.graded)}<br>速算 ${d.math} 题 · 正确率 ${percent(d.ok,d.math)} · 资料分析 ${d.analysis} 题</p>
 ${row(button('csv','导出周报 CSV')+button('gaps','查看薄弱章节','go'))}`)
}
function csv(){
 const rows=weekDays().map(d=>Object.values(d).join(','))
 const url=URL.createObjectURL(new Blob(['\uFEFF日期,新学,复习,国网作答,国网判分,国网正确,速算作答,速算正确,资料分析,专注分钟,跟打,词义快测,快测正确,语境填词,独立填对,使用提示,拼写与听写,拼听正确\r\n'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download='词屿周报-'+date()+'.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),5000)
}
let groups=[],gapFilter=0
function gaps(){
 groups=chapters().filter(g=>!gapFilter||g.wrong.length)
 const entries=groups.map((g,i)=>button('chapter:'+i,`<span>${h(g.topic||g.subject)}<small>${h(g.subject)} · 已练 ${g.used} 题 · 正确率 ${percent(g.hit,g.n)}</small></span><b>${g.wrong.length?'错 '+g.wrong.length+' 题':'加练'} ›</b>`,'cyu-item')).join('')
 panel('国网 · 薄弱章节',tabs('filter',['已练章节','只看有错题'],gapFilter)+'<p>按未订正错题数排序，同分时优先显示正确率较低的章节。正确率按已判分的作答次数计算。</p>'+(entries||'<p>暂无对应章节。先完成几道国网题并确认答案，再来查看。</p>'+row(button('bank','进入国网练习','go'))))
}
let group
function chapter(i){
 group=groups[i]
 const g=group
 const rows=sgBank.filter(q=>q.group+'|'+q.topic===g.key&&!q.ungraded&&!q.fullCredit)
 const fresh=rows.filter(q=>!gridState().stats[q.id])
 group.fresh=fresh;group.all=rows
 panel('章节巩固',`<p>${h(g.subject)}</p><h3>${h(g.topic)}</h3>${total([['已判分',g.n],['正确率',percent(g.hit,g.n)],['待订正',g.wrong.length],['未练',fresh.length]])}
 <p>每组最多 10 题。混合练习先抽未订正错题，再补入同章新题。</p>
 ${row(button('train:wrong','只练错题','',g.wrong.length?'':'disabled')+button('train:fresh','只练新题','',fresh.length?'':'disabled'))}
 ${row(button('gaps','返回章节')+button('train:mix','混合练习','go',rows.length?'':'disabled'))}`)
}
function train(kind){
 const g=group
 const questions=(kind==='mix'?unique([...shuffle(g.wrong),...shuffle(g.fresh),...shuffle(g.all)]):shuffle(g[kind])).slice(0,10)
 if(!questions.length)return
 if(gridState().session?.kind==='mock'){notify('请先完成正在进行的模拟考试');return}
 const old=gridState().session
 sgStart('batch',0,questions)
 if(old!==gridState().session)jump('grid')
}


let pool=0,kind=0,size=10,round=null,quizDirty=false,poolCounts=[]
const sources=['今日所学','易错词','收藏词','全部已学','六级词库','快测错词']
const pools=()=>[list('today'),list('weak'),db.stars,list('learned'),ids,ids.filter(i=>db.flashMistakes?.[i]===true)]
const quizTypes=['看英文选词义','看中文选单词','听发音选单词']
// Keep option order stable after a reload. Store only integer word IDs.
function savedQuiz(){
 const r=db.flashRound
 const valid=i=>Number.isInteger(i)&&i>=0&&i<WORDS.length
 if(!r||![0,1,2].includes(r.kind)||!Array.isArray(r.items)||!r.items.length||r.items.length>20||
  !r.items.every(valid)||unique(r.items).length!==r.items.length||!Array.isArray(r.questions)||
  r.questions.length!==r.items.length||!Array.isArray(r.answers)||r.answers.length>r.items.length)return null
 for(let j=0;j<r.items.length;j++){
  const options=r.questions[j]
  if(!Array.isArray(options)||options.length!==4||!options.every(valid)||unique(options).length!==4||
   !options.includes(r.items[j])||(j<r.answers.length&&!options.includes(r.answers[j])))return null
 }
 return r
}
const remaining=r=>r&&r.answers.length<r.items.length
function quizCaption(){
 const r=savedQuiz()
 return remaining(r)?'继续 · '+r.answers.length+'/'+r.items.length:count(day().flashTotal)?'今日 '+count(day().flashTotal)+' 题':'听音 · 辨义'
}
function resumeQuiz(){
 const r=savedQuiz()
 if(!r)return setup()
 if(remaining(r)&&r.kind===2&&!window.speechSynthesis)return notify('此设备不支持语音，请在支持朗读的设备继续')
 round={...r,at:r.answers.length,miss:r.items.filter((id,i)=>i<r.answers.length&&r.answers[i]!==id)}
 questionView(true)
}
function setup(){
 const all=pools(),current=savedQuiz(),pending=remaining(current)
 poolCounts=all.map(a=>a.length)
 if(!all[pool].length)pool=all[3].length?3:4
 const resume=pending?row(button('resume',icon('play',16)+' 继续上次 · 已答 '+current.answers.length+' / '+current.items.length,'go'))+
  '<p>'+quizTypes[current.kind]+' · 以下设置仅在另开一组时生效</p>':''
 const settings=[['词源','source',all.map((v,i)=>sources[i]+' · '+v.length+' 词'),pool],['题型','kind',quizTypes,kind],['题量','size',['5 题','10 题','20 题'],[5,10,20].indexOf(size)]]
 panel('六级 · 词义快测',resume+settings.map(([name,key,items,chosen])=>`<label>${name}<select data-quiz="${key}">${items.map((s,i)=>`<option value="${i}" ${chosen===i?'selected':''}>${s}</option>`).join('')}</select></label>`).join('')+
 `<p data-quiz-info role="status"></p>${total([['今日作答',count(day().flashTotal)],['答对',count(day().flashHit)],['正确率',percent(day().flashHit,day().flashTotal)]])}
 ${row((all[5].length?button('mistakes','错词 '+all[5].length):'')+(current&&!pending?button('resume','上次结果'):'')+button('begin',pending?'另开一组':'开始快测',pending?'':'go'))}`)
 updateSetup()
}
function updateSetup(){
 const begin=modal.querySelector('[data-cyu=begin]'),help=modal.querySelector('[data-quiz-info]')
 if(!begin||!help)return
 const n=Math.min(size,poolCounts[pool])
 const silent=kind===2&&!window.speechSynthesis
 begin.disabled=!n||silent
 begin.textContent=!n?'暂无单词':silent?'不支持朗读':(remaining(savedQuiz())?'另开一组':'开始快测')+' · '+n+' 题'
 help.classList.toggle('empty-source',begin.disabled)
 help.textContent=!n?'「'+sources[pool]+'」里还没有单词，可以换成六级词库。':silent?'这个浏览器无法朗读，请换成看英文或看中文选答案。':'每次作答自动保存，答完可重练错词。快测不改变背词复习日期。'
}
function quizOptions(i){
 const seen=new Set([vocab(i)]),options=[i]
 const consider=j=>{
  if(seen.has(vocab(j))||WORDS[j].w===WORDS[i].w)return
  seen.add(vocab(j));options.push(j)
 }
 // Drawing three distractors normally takes three calls, not a full book shuffle.
 for(let n=0;n<24&&options.length<4;n++)consider(Math.floor(Math.random()*ids.length))
 for(let j=0;j<ids.length&&options.length<4;j++)consider(j)
 return shuffle(options)
}
function begin(poolIds,amount=size){
 const items=shuffle(unique(poolIds)).slice(0,amount)
 if(!items.length){notify('这个词源暂时为空，请换一个');return}
 if(kind===2&&!window.speechSynthesis){notify('当前设备无法朗读，请选择其他题型');return}
 if(remaining(savedQuiz())&&!confirm('另开一组会替换未完成的快测，已答成绩和错词都会保留。继续吗？'))return
 db.flashRound={items,kind,answers:[],questions:items.map(quizOptions),updated:Date.now()}
 quizDirty=true
 save()
 resumeQuiz()
}
function questionView(read=false){
 const r=round,i=r.items[r.at],k=r.kind
 if(i==null)return summary()
 const choice=r.answers[r.at],answered=choice!=null
 const options=r.questions[r.at].map((id,n)=>{
  const cls=!answered?'':id===i?' good':choice===id?' bad':''
  return button('choice:'+id,`<b>${'ABCD'[n]}</b> ${h(k?WORDS[id].w:vocab(id))} ${cls===' good'?'✓':cls===' bad'?'✕':''}`,'cyu-opt'+cls,answered?'disabled':'')
 }).join('')
 panel('词义快测',`<div class="cyu-count"><span>第 ${r.at+1} / ${r.items.length} 题</span><span>已答对 ${r.answers.length-r.miss.length} 题</span></div>
 <progress value="${r.answers.length}" max="${r.items.length}"></progress>
 <div class="cyu-prompt">${k===2?button('listen',icon('speaker',20)+' 再听一次','link'):h(k?vocab(i):WORDS[i].w)}</div>
 ${options}
 ${answered?`<div aria-live="polite"><b>${choice===i?'答对了':'再记一下'} · ${h(WORDS[i].w)}</b> ${speakBtn(i)}<p>${h(vocab(i))}</p></div>
 ${row(button('next',r.at+1===r.items.length?'查看结果':'下一题','go'))}`:'<p class="cyu-tip"><span class="cyu-keys">1–4 或 A–D 选答案，回车继续</span><span class="cyu-touch">点选答案，关闭后可继续练习</span></p>'}`)
 if(answered)modal.querySelector('[data-cyu=next]').focus({preventScroll:true})
 if(read&&(k===2||(!k&&db.auto)))say(i)
}
function choose(id){
 const r=round,i=r.items[r.at]
 if(i==null||r.answers[r.at]!=null||!r.questions[r.at].includes(id))return
 const current=savedQuiz()
 if(!current||current.answers.length!==r.at||current.kind!==r.kind||
  (current.items!==r.items&&JSON.stringify([current.items,current.questions,current.answers])!==JSON.stringify([r.items,r.questions,r.answers]))){
  notify('快测进度已更新，请继续最新题组')
  return setup()
 }
 r.answers=current.answers
 r.answers.push(id);current.updated=Date.now();quizDirty=true
 if(!db.flashMistakes||typeof db.flashMistakes!=='object'||Array.isArray(db.flashMistakes))db.flashMistakes={}
 if(id!==i){r.miss.push(i);db.flashMistakes[i]=true}else delete db.flashMistakes[i]
 const d=activeDay()
 d.flashTotal=count(d.flashTotal)+1
 d.flashHit=count(d.flashHit)+(id===i?1:0)
 save()
 const hint=document.querySelector('[data-cyu=quiz] small')
 if(hint)hint.textContent=quizCaption()
 const days=document.querySelector('[data-cyu=report] small')
 if(days)days.textContent='近 7 天学了 '+weekDays().filter(active).length+' 天'
 questionView()
 if(r.kind===1&&db.auto)say(i)
}
function summary(){
 const {items,miss}=round,n=items.length-miss.length
 panel('快测结果',total([['答对',n],['答错',miss.length],['正确率',percent(n,items.length)]])+
 (miss.length?'<h3>错词回顾</h3>'+miss.map(i=>`<div class="cyu-item"><span><b>${h(WORDS[i].w)}</b><small>${h(vocab(i))}</small></span>${speakBtn(i)}${star(i)}</div>`).join(''):'<p>全部答对！可以换个题型继续挑战。</p>')+
 row(button('quiz','重新选题')+(miss.length?button('retry','重练错词','go'):button('report','查看周报','go'))))
}
document.addEventListener('change',e=>{
 const field=e.target.dataset?.quiz
 if(field==='source')pool=+e.target.value
 if(field==='kind')kind=+e.target.value
 if(field==='size')size=[5,10,20][+e.target.value]
 if(field)updateSetup()
})
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-cyu]')
 if(!target)return
 const [op,arg]=target.dataset.cyu.split(':')
 switch(op){
 case 'carry':carry(arg);break
 case 'queue':queuePanel();break
 case 'sync':syncNow();break
 case 'plan':taskList();break
 case 'task':{const item=tasks()[+arg];if(item){modal.close();action(item[3])}break}
 case 'targets':action('targets');break
 case 'report':selected=6;metric=0;report();break
 case 'metric':metric=+arg;report();break
 case 'day':selected=+arg;report();break
 case 'csv':csv();break
 case 'gaps':gaps();break
 case 'chapter':chapter(+arg);break
 case 'filter':gapFilter=+arg;gaps();break
 case 'bank':action('sgContinue');break
 case 'train':train(arg);break
 case 'quiz':setup();break
 case 'begin':begin(pools()[pool]);break
 case 'mistakes':begin(pools()[5]);break
 case 'resume':resumeQuiz();break
 case 'retry':kind=round.kind;begin(round.miss,round.miss.length);break
 case 'listen':say(round.items[round.at]);break
 case 'choice':choose(+arg);break
 case 'next':if(round.answers.length>round.at){round.at++;questionView(true)}break
 }
})
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey||!document.querySelector('#modal[open] .cyu-opt'))return
 const key=e.key.toUpperCase()
 if(/^[1-4A-D]$/.test(key)){
  e.preventDefault()
  if(!e.repeat)modal.querySelectorAll('.cyu-opt')['1234ABCD'.indexOf(key)%4]?.click()
 }else if(key==='ENTER'&&modal.querySelector('[data-cyu=next]')&&!e.target.closest('[data-do]')){
  e.preventDefault()
  if(!e.repeat)modal.querySelector('[data-cyu=next]').click()
 }
})
if(!mount()){
 const observer=new MutationObserver(()=>{if(mount())observer.disconnect()})
 observer.observe(document.body,{childList:true})
}
})()
