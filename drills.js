// Optional study tools, shared by the account, local server and single-file editions.
;(()=>{
const core=window.CiyuDrillCore
if(!core)return
const number=n=>Number.isSafeInteger(n)&&n>=0?n:0
const pct=(n,d)=>d?Math.round(n*100/d)+'%':'—'
const button=(code,label,cls='',attrs='')=>`<button type="button" data-drill="${code}" class="${cls}" ${attrs}>${label}</button>`
const field=(key,label,values,current)=>`<label class="dr-field"><span>${label}</span><select data-dr-field="${key}">${values.map(([id,text])=>`<option value="${h(id)}" ${String(id)===String(current)?'selected':''}>${h(text)}</option>`).join('')}</select></label>`
const tabs=(key,values,current)=>`<div class="dr-tabs">${values.map(([id,label])=>button(key+':'+id,label,'',`aria-pressed="${id===current}"`)).join('')}</div>`
const counts=(name,size)=>tabs(name,[5,10,20].map(n=>[n,n+' 题']),size)
const stats=items=>`<div class="dr-stats">${items.map(([n,label])=>`<span><b>${n}</b>${label}</span>`).join('')}</div>`
const note=text=>`<p class="dr-note">${text}</p>`
const actions=contents=>`<div class="dr-actions">${contents}</div>`
const heading=(name,caption='')=>`<div class="dr-heading"><b>${name}</b><small>${caption}</small></div>`
function panel(title,content,section){
 show(title,`<div class="dr-panel dr-${section}">${content}</div>`)
}
function saveProgress(){
 if(!save()){
  const box=modal.querySelector('.dr-panel')
  if(box)box.insertAdjacentHTML('afterbegin','<p role="alert">本机空间不足，记录尚未保存。请导出备份。</p>')
  return false
 }
 return true
}

// Context practice stores only compact references to the existing private word book.
let index=null,building=null
function buildIndex(){
 if(building)return building
 building=new Promise(resolve=>{
  const result=[]
  function batch(){
   const start=performance.now()
   do{
    const i=result.length
    result.push(core.options(WORDS[i],i))
   }while(result.length<WORDS.length&&performance.now()-start<5)
   if(result.length<WORDS.length)setTimeout(batch,0)
   else{index=result;resolve()}
  }
  batch()
 })
 return building
}
const wordSources=[['all','六级词库'],['today','今日所学'],['due','到期词'],['weak','易错词'],['star','生词本'],['learned','全部已学'],['miss','填词待巩固']]
const wordKinds=[['both','混合'],['s','例句'],['p','搭配']]
let pool='all',kind='both',size=10,currentPrompt=null
const readCode=code=>core.prompt(WORDS,code)
function round(){
 const r=db.cloze?.round
 if(!r||!Array.isArray(r.items)||!r.items.length||r.items.length>20||!r.items.every(readCode))return null
 if(!Array.isArray(r.answers)||r.answers.length>r.items.length||r.answers.some(n=>![0,1,2].includes(n)))return null
 return r
}
const unfinished=r=>r&&r.answers.length<r.items.length
const missedCodes=()=>Object.keys(db.cloze?.wrong||{}).filter(code=>db.cloze.wrong[code]===true&&readCode(code))
function candidates(){
 if(pool==='miss')return missedCodes().filter(code=>kind==='both'||code.includes(kind))
 const listIds=pool==='all'?ids:pool==='weak'?[...new Set([...list('weak'),...ids.filter(i=>db.flashMistakes?.[i])])]:list(pool)
 return listIds.filter(i=>index[i]&&(kind==='both'?index[i].s.length||index[i].p.length:index[i][kind].length))
}
function wordCaption(){
 const r=round()
 return unfinished(r)?'继续 · '+r.answers.length+'/'+r.items.length:day().clozeTotal?'今日已练 '+number(day().clozeTotal)+' 题':'六级 · 例句与搭配'
}
function updateCaption(){
 const label=document.querySelector('.cyu-tools [data-drill=cloze] small')
 if(label)label.textContent=wordCaption()
}
function clozeOpen(from){
 if(from&&wordSources.some(([k])=>k===from))pool=from
 withIndex(wordSetup)
}
function withIndex(ready){
 if(index)return ready()
 panel('语境填词','<div class="dr-empty" data-dr-wait role="status">正在从本机词库中挑选可用例句与搭配…</div>','word')
 const wait=modal.querySelector('[data-dr-wait]')
 buildIndex().then(()=>{if(wait.isConnected&&modal.open)ready()})
}
function wordSetup(){
 if(!index)return withIndex(wordSetup)
 const r=round(),remain=missedCodes().length,avail=candidates().length
 const amount=Math.min(size,avail)
 const resume=unfinished(r)?button('continue',`${icon('play',16)}继续上次 · 已答 ${r.answers.length} / ${r.items.length}`,'dr-main dr-resume'):''
 const example='<div class="dr-sample dr-demo"><span lang="en">Practice makes <mark>_____</mark>.</span><small>熟能生巧。根据中文和语境补全原词。</small></div>'
 const previous=r&&!unfinished(r)?button('summary','上次结果','dr-text'):''
 const top=resume?resume+heading('新题组设置','仅在另开一组时生效'):example
 panel('语境填词',top+
  field('pool','选词范围',wordSources,pool)+
  heading('练习内容',`可练 ${avail.toLocaleString()} ${pool==='miss'?'题':'词'}`)+tabs('kind',wordKinds,kind)+
  heading('每组题量')+counts('size',size)+
  note('按原文核对，忽略大小写。答错或用过提示的题会进入待巩固，不改变背词复习日期。')+
  (!avail?note(pool==='miss'?'当前范围没有待巩固题。可以换种内容或选词范围。':'这个范围暂时没有合适的题目。请选择六级词库试试。'):'')+
  actions(button('mistakes','待巩固 '+remain,'dr-soft',remain?'':'disabled')+
   button('begin',amount?(resume?'另开一组':'开始填词')+' · '+amount+' 题':'暂无题目',resume?'dr-soft':'dr-main',amount?'':'disabled'))+
  `<div class="dr-foot"><span>今日独立答对 ${number(day().clozeHit)} / ${number(day().clozeTotal)}</span>${previous}</div>`,'word')
}
function startWords(items){
 if(!items&&!index)return withIndex(()=>startWords())
 const r=round()
 if(unfinished(r)&&!confirm('另开一组会替换上次未完成的填词练习。已经提交的成绩和待巩固题都会保留，继续吗？'))return
 if(!items){
  const selection=shuffle(candidates()).slice(0,size)
  items=pool==='miss'?selection:selection.map(i=>{
   const choices=index[i]
   const type=kind==='both'?(!choices.s.length?'p':!choices.p.length?'s':Math.random()<.5?'s':'p'):kind
   return choices[type][Math.floor(Math.random()*choices[type].length)]
  })
 }
 if(!items.length)return wordSetup()
 if(!db.cloze||typeof db.cloze!=='object'||Array.isArray(db.cloze))db.cloze={}
 db.cloze.round={items,answers:[],pool,kind,size,updated:Date.now()}
 refreshOnClose=true
 wordQuestion()
 saveProgress();updateCaption()
}
function wordQuestion(){
 const r=round()
 if(!r)return wordSetup()
 if(!unfinished(r))return wordResult()
 const pos=r.answers.length,q=readCode(r.items[pos])
 currentPrompt={r,pos,q,hint:r.hinted===pos}
 const text=q.pieces.map(h).join('<mark aria-label="填空">_____</mark>')
 panel('语境填词',heading((q.kind==='s'?'例句':'搭配')+' · '+(pos+1)+' / '+r.items.length,'独立答对 '+r.answers.filter(x=>x===1).length)+
  `<progress value="${pos}" max="${r.items.length}"></progress>
   <div class="dr-sample"><span lang="en">${text}</span><small>${h(q.translation)}</small></div>
   <input id="dr-word" type="text" maxlength="80" lang="en" spellcheck="false" autocomplete="off" autocapitalize="none" autocorrect="off" aria-label="补全英文原词" placeholder="输入原词，按回车提交">
   <div class="dr-foot"><span role="status" id="dr-hint">${q.pieces.length>2?'同一题的空格填同一个词':'按原文核对，忽略大小写'}</span>${button('hint','给个提示','dr-text')}</div>`+
   actions(button('pass','我不会','dr-soft')+button('submit','核对答案','dr-main'))+
   note('关闭后可以继续，进度保存到上一次提交。'),'word')
 if(currentPrompt.hint)revealHint()
 modal.querySelector('#dr-word').focus()
}
function revealHint(){
 if(!currentPrompt||!modal.querySelector('#dr-word'))return
 if(!currentPrompt.hint){
  currentPrompt.hint=true
  const active=round()
  if(!active||active.answers.length!==currentPrompt.pos||active.items[currentPrompt.pos]!==currentPrompt.r.items[currentPrompt.pos])return wordSetup()
  active.hinted=currentPrompt.pos
  active.updated=Date.now()
  refreshOnClose=true
  saveProgress()
 }
 const word=currentPrompt.q.word
 modal.querySelector('#dr-hint').textContent=word[0]+' · '+word.length+' 个字符　'+(WORDS[currentPrompt.q.id].d[0]?.[1]||'').slice(0,32)
 modal.querySelector('[data-drill=hint]').disabled=true
 modal.querySelector('#dr-word').focus()
}
function answerWord(skip){
 const input=modal.querySelector('#dr-word')
 if(!currentPrompt||!input)return
 const {q,pos,hint}=currentPrompt
 const r=round()
 if(!r||pos!==r.answers.length||currentPrompt.r.items[pos]!==r.items[pos])return wordSetup()
 const raw=input.value.trim()
 if(!skip&&!raw){
  modal.querySelector('#dr-hint').textContent='请先输入单词，或选择「我不会」'
  input.focus();return
 }
 const correct=!skip&&core.clean(raw)===core.clean(q.word)
 const helped=hint||r.hinted===pos
 const score=correct?(helped?2:1):0
 r.answers.push(score)
 r.updated=Date.now()
 delete r.hinted
 if(!db.cloze.wrong||typeof db.cloze.wrong!=='object'||Array.isArray(db.cloze.wrong))db.cloze.wrong={}
 const d=activeDay(),wrong=db.cloze.wrong
 d.clozeTotal=number(d.clozeTotal)+1
 d.clozeHit=number(d.clozeHit)+(score===1?1:0)
 if(helped)d.clozeHint=number(d.clozeHint)+1
 if(score===1)delete wrong[r.items[pos]]
 else wrong[r.items[pos]]=true
 const title=['已加入待巩固','独立答对','提示后答对 · 已加入待巩固'][score]
 let cursor=0
 const text=q.pieces.map((piece,i)=>{
  cursor+=piece.length
  if(i===q.pieces.length-1)return h(piece)
  const original=q.english.slice(cursor,cursor+q.word.length)
  cursor+=q.word.length
  return h(piece)+'<mark>'+h(original)+'</mark>'
 }).join('')
 panel('语境填词',heading(title,(pos+1)+' / '+r.items.length)+
  `<progress value="${pos+1}" max="${r.items.length}"></progress>
   <div class="dr-sample dr-answered"><span lang="en">${text}</span><small>${h(q.translation)}</small></div>
   <div class="dr-answer"><strong>${h(q.word)}</strong>${speakBtn(q.id)}${star(q.id)}</div>`+
  (!correct&&!skip?`<p class="dr-miss">你填了 ${h(raw)}，与原文不一致。</p>`:'')+
  `<div class="dr-meaning">${definition(q.id)}</div>`+
  actions(button('audio',icon('speaker',17)+(q.kind==='s'?'听例句':'听搭配'),'dr-soft')+
   button('next',pos+1<r.items.length?'下一题':'查看结果','dr-main')),'word')
 saveProgress();updateCaption()
 refreshOnClose=true
 modal.querySelector('[data-drill=next]').focus({preventScroll:true})
 if(db.auto)say(q.id)
}
function audio(){
 const q=currentPrompt?.q
 if(!q)return
 if(q.kind==='s')return say(q.id,q.slot)
 if(!window.speechSynthesis)return notify('浏览器不支持朗读，请使用带英文语音的浏览器')
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(q.english)
 u.lang=db.voice==='u'?'en-US':'en-GB'
 u.rate=.9
 speechSynthesis.speak(u)
}
function wordResult(){
 const r=round()
 if(!r||unfinished(r))return wordSetup()
 const hit=r.answers.filter(x=>x===1).length,helped=r.answers.filter(x=>x===2).length
 const retry=r.items.filter((c,i)=>r.answers[i]!==1)
 const rows=retry.map(code=>{
  const q=readCode(code)
  return `<div class="dr-row"><span><b lang="en">${h(q.word)}</b><small>${h(q.translation)}</small></span>${speakBtn(q.id)}${star(q.id)}</div>`
 }).join('')
 panel('填词结果',stats([[hit+' / '+r.items.length,'独立答对'],[helped,'提示后答对'],[retry.length-helped,'未答对']])+
  (retry.length?heading('待巩固','无提示答对后移出')+rows:note('全部独立答对了！下次可以换成搭配或例句再试试。'))+
  actions(button('cloze','重新选题','dr-soft')+button(retry.length?'retry':'begin',retry.length?'重练 '+retry.length+' 题':'再来一组','dr-main')),'word')
}

// Grid review. A correction starts a fresh sequence. Only a graded answer on
// or after the due date advances it. The plan travels inside that item's stats.
let reviewCache=null,subject=-1,scope='mix',batchSize=10,shownRows=6
function trackAnswers(){
 const mark=sgMark
 sgMark=function(s,j){
  if(s.locked[j])return mark(s,j)
  const id=s.ids[j],q=sgQuestion(s,j)
  if(q.fullCredit||q.ungraded)return mark(s,j)
  const g=gridState(),wasWrong=!!g.stats[id]?.wrong
  const plan=core.beforeMark(g,id,core.dayNumber())
  mark(s,j)
  const stat=g.stats[id]
  if(!stat||!s.locked[j])return
  const next=core.advance(plan,!stat.wrong,wasWrong,core.dayNumber(stat.lastAt))
  if(next)stat.retest=next
  reviewCache=null
 }
}
function getReviews(complete=true){
 const today=core.dayNumber(),g=db.grid,latest=g?.activity?.at(-1)
 if(reviewCache?.stats!==g?.stats||reviewCache?.today!==today||reviewCache?.latest!==latest||reviewCache?.bankSize!==gridIndex.size){
  reviewCache=core.reviewIndex(g,gridIndex,today)
  Object.assign(reviewCache,{stats:g?.stats,latest,bankSize:gridIndex.size,previews:new Map()})
 }
 if(complete)reviewCache.advance()
 return reviewCache
}
function preview(data=getReviews()){
 if(!data.previews.has(subject))data.previews.set(subject,core.reviewPreview(data,subject))
 return data.previews.get(subject)
}
function chapters(){
 const data=getReviews()
 if(!data.ordered)data.ordered=[...data.chapters.values()]
  .map(g=>({...g,subject:sgSections[g.group]}))
  .sort((a,b)=>b.wrong.length-a.wrong.length||a.hit/a.n-b.hit/b.n||b.n-a.n)
 return data.ordered
}
function captionReviews(nav){
 const data=getReviews(false)
 function update(){
  if(!nav.isConnected||data!==reviewCache)return
  const start=performance.now()
  while(!data.advance(200)){
   if(performance.now()-start>=4){schedule();return}
  }
  const weak=nav.querySelector('[data-cyu=gaps] small'),retest=nav.querySelector('[data-drill=review] small')
  if(weak&&data.weakCount)weak.textContent=data.weakCount+' 章待巩固'
  if(retest&&data.due)retest.textContent='国网 · 到期 '+data.due+' 题'
 }
 function schedule(){
  if(window.requestIdleCallback)window.requestIdleCallback(update,{timeout:180})
  else setTimeout(update,12)
 }
 if(data.complete)queueMicrotask(update)
 else schedule()
}
function reviewPanel(reset=false){
 if(window.CiyuOnline?.loadingBank||!sgBank.length)return notify('题库加载完成后即可复测')
 if(reset){subject=-1;scope='mix';shownRows=6}
 const data=getReviews(),{rows:all,today}=data
 if(!data.subjects.has(subject))subject=-1
 const {count,future,later:upcoming,queues}=preview(data)
 const subjects=sgSections.map((s,i)=>[i,s]).filter(([i])=>data.subjects.has(i))
 const select=field('subject','筛选科目',[[-1,'全部科目'],...subjects],subject)
 const queue=queues[scope]
 const readyCount=Math.min(batchSize,queue.length)
 const mock=gridState().session?.kind==='mock'
 const pending=gridState().session
 const max=Math.max(1,...future)
 const forecast=future.map((n,i)=>`<span>${n}<i style="height:${n?Math.max(5,n*41/max):2}px"></i>${i?date(i+1).slice(5).replace('-','/'):'明天'}</span>`).join('')
 const line=x=>{
  const {q,step,due,status,errors}=x
  const label=status==='wrong'?'待订正':status==='later'?(due-today)+' 天后':due===today?'今天复测':'逾期 '+(today-due)+' 天'
  return `<div class="dr-row"><span><b>${h(sgSections[q.group])} · #${q.no}</b><small>${h(q.topic)} · 累计错 ${errors} 次</small></span><em>${label}${step>=0?'<small>第 '+(step+1)+' 轮</small>':''}</em></div>`
 }
 const list=queue.slice(0,Math.min(batchSize,shownRows)).map(line).join('')
 const more=readyCount>shownRows?button('more','展开本组剩余 '+(readyCount-shownRows)+' 题','dr-text'):''
 const nextDue=upcoming.length?'下次复测 · '+date(upcoming[0].due-today).slice(5).replace('-','/'):''
 const detail=queue.length?heading('本组预览','优先安排逾期和反复出错的题目')+list+more:
  `<div class="dr-empty">${!all.length?'没有需要回顾的可判分错题。先去国网做几道题吧。':scope==='wrong'?'这个科目暂时没有待订正题。':scope==='due'?'这个科目今天没有到期题。':'今天的复测和订正都完成了。'}</div>`
 const go=pending?button('resumeGrid',mock?'返回模考':'继续原题组','dr-soft'):button('gotoGrid','浏览题库','dr-soft')
 panel('国网错题复测',stats([[count.wrong,'待订正'],[count.due,'到期复测'],[count.later,'已排期'],[count.done,'三轮通过']])+
  (all.length?select:'')+
  tabs('scope',[['mix','混合练习'],['due','只练到期'],['wrong','只练错题']],scope)+
  (queue.length?counts('batch',batchSize):'')+
  (mock?note('模考尚未结束，请先完成模考。不会替换当前试卷。'):'')+
  actions(go+button('reviewStart',readyCount?'开始练习 · '+readyCount+' 题':'暂无可练题','dr-main',mock||!readyCount?'disabled':''))+
  (upcoming.length?heading('未来 7 天',nextDue)+`<div class="dr-forecast">${forecast}</div>`:'')+
  detail+
  (upcoming.length?`<details class="dr-next"><summary>查看近期排期</summary>${upcoming.slice(0,10).map(line).join('')}</details>`:'')+
  note('答错后进入待订正。订正成功后依次间隔 1、3、7 天复测，提前答对不跳级，再次答错重新开始。只收录可判分题目。')+
  note('旧记录按最近 3,000 次判分回溯。缺少完整记录时，从上次答对的次日安排第一轮。'),'grid')
}
function launchReview(){
 const g=gridState(),previous=g.session
 if(previous?.kind==='mock')return reviewPanel()
 const items=preview().queues[scope].slice(0,batchSize).map(x=>x.q)
 if(!items.length)return reviewPanel()
 sgStart('review',0,items)
 if(g.session!==previous)jump('grid')
}

// Use the built-in generator and grader so attempts, corrections and daily
// goals mean the same thing here as they do in an ordinary arithmetic session.
let mixSize=10,mixLevel=1,selected=[],suggested=[]
function mixRound(){
 const r=db.mixRound
 if(!r||!Array.isArray(r.items)||![5,10,20].includes(r.items.length)||
  !Array.isArray(r.results)||r.results.length>r.items.length||number(r.elapsed)!==r.elapsed)return null
 if(!r.items.every(q=>q&&Number.isInteger(q.k)&&q.k>=1&&q.k<=12&&Number.isFinite(q.answer)&&
  typeof q.text==='string'&&typeof q.tip==='string'&&['','%','件'].includes(q.unit)))return null
 if(!r.results.every((q,i)=>q&&typeof q.ok==='boolean'&&typeof q.given==='string'&&
  ['k','answer','text','tip','unit'].every(k=>q[k]===r.items[i][k])))return null
 return r
}
function mixCaption(){
 const r=mixRound()
 return r?'继续 · '+r.results.length+'/'+r.items.length:db.math?.skills?'速算 · 按弱项组题':'速算 · 混合摸底'
}
function mathSetup(reset=false){
 if(reset){
  mixLevel=cfg.level
  suggested=core.skills(db.math)
  selected=suggested.slice()
 }
 const skills=db.math?.skills||{}
 const plan=core.mixTypes(selected,mixSize)
 const rows=selected.map(({k,n,right,pending})=>{
  const caption=n?'已练 '+n+' 题 · 正确率 '+pct(right,n):'尚未练习'
  return `<div class="dr-row"><span><b>${h(categories[k])}</b><small>${caption}${pending?' · 待订正 '+pending+' 题':''}</small></span><em>${plan.filter(v=>v===k).length} 题</em></div>`
 }).join('')
 const hasHistory=suggested.some(r=>r.n||r.pending)
 const all=categories.slice(1).map((name,i)=>{
  const k=i+1,value=skills[k],on=selected.some(r=>r.k===k)
  return button('pick:'+k,`<b>${h(name)}</b><small>${value?.n?pct(value.right,value.n):'未练'}</small>`,'',`aria-pressed="${on}"`)
 }).join('')
 const r=mixRound()
 const resume=r?button('resumeMix',icon('play',16)+'继续上次 · 已答 '+r.results.length+' / '+r.items.length,'dr-main dr-resume'):''
 panel('速算弱项混练',resume+(r?heading('新题组设置','仅在另开一组时生效'):'')+note(hasHistory?
  '根据各题型的答错比例和未订正题数分配新题，兼顾还没练过的题型。':
  '先用基础运算和资料分析做一组摸底。积累答题记录后，会加练容易出错的题型。')+
  heading('本组分配',button('custom','调整题型','dr-text'))+rows+
  `<div id="dr-categories" hidden>${heading('选择 2 至 5 种题型',button('suggest','恢复推荐','dr-text'))}<div class="dr-categories">${all}</div><span role="status" class="dr-status"></span></div>`+
  heading('难度')+tabs('level',[[0,'基础'],[1,'进阶'],[2,'挑战']],mixLevel)+
  heading('每组题量')+counts('quantity',mixSize)+
  actions(button('mixStart',(r?'另开一组':'开始混练')+' · '+mixSize+' 题',r?'dr-soft':'dr-main')),'math')
}
function toggleCategory(k){
 const on=selected.some(r=>r.k===k)
 if(on&&selected.length===2||!on&&selected.length===5){
  modal.querySelector('.dr-status').textContent=on?'至少保留两种题型':'先取消一种，再选择新题型'
  return
 }
 if(on)selected=selected.filter(r=>r.k!==k)
 else{
  const prior=db.math?.skills?.[k],n=prior?.n||0,right=prior?.right||0
  const pending=db.math?.wrong?.filter(q=>q.k===k).length||0
  selected.push({k,n,right,pending,priority:(n-right+1)/(n+2)+Math.min(3,pending)*.15})
 }
 const top=modal.scrollTop
 mathSetup()
 modal.querySelector('#dr-categories').hidden=false
 modal.querySelector('[data-drill=custom]').textContent='收起选择'
 modal.scrollTop=top
 modal.querySelector('[data-drill="pick:'+k+'"]').focus({preventScroll:true})
}
function startMix(){
 if(mixRound()&&!confirm('另开一组会替换未完成的混练。已答题目的成绩和错题会保留，继续吗？'))return
 const seen=new Set()
 const items=core.mixTypes(selected,mixSize).map(k=>{
  let q
  for(let i=0;i<100;i++){
   q=makeCalc(k,mixLevel)
   if(!seen.has(k+' '+q.text))break
  }
  seen.add(k+' '+q.text)
  return q
 })
 db.mixRound={items,results:[],elapsed:0,ack:0,updated:Date.now()}
 saveProgress()
 resumeMix()
}
function resumeMix(){
 const r=mixRound()
 if(!r)return mathSetup(true)
 const n=r.results.length
 const feedback=n>0&&!r.results[n-1].ok&&r.ack!==n
 // Share the result array so the original grader persists the checkpoint
 // and the score together, in its existing single save.
 run={mixed:true,start:Date.now()-r.elapsed,duration:0,count:r.items.length,
  results:r.results,retry:r.items,feedback,q:r.items[n-(feedback?1:0)]}
 modal.close()
 page='math'
 if(n===run.count&&!feedback)return finishCalc()
 render();window.scrollTo(0,0)
}
function currentMix(){
 const r=mixRound()
 // Reloaded data can replace all object references after another device syncs.
 const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b)
 if(!r||!same(run.retry,r.items)||!same(run.results,r.results)){
  run=null;render();notify('另一台设备已更新本组进度，请从弱项混练继续')
  return null
 }
 run.retry=r.items
 run.results=r.results
 r.elapsed=Math.max(0,Date.now()-run.start)
 r.updated=Date.now()
 return r
}
function pauseMix(){
 if(!run?.mixed||run.done||!currentMix())return
 if(!saveProgress())return
 run=null;render();notify('混练已暂停，可以从弱项混练继续')
}
function trackMix(){
 const finish=finishCalc,grade=answerCalc
 answerCalc=skip=>{
  if(!run?.mixed||run.done)return grade(skip)
  const r=currentMix()
  if(!r)return
  const feedback=run.feedback
  if(feedback)r.ack=r.results.length
  grade(skip)
  if(feedback&&!run.done)saveProgress()
 }
 finishCalc=()=>{
  if(!run?.mixed)return finish()
  if(run.done)return
  const r=currentMix()
  if(!r)return
  run.elapsed=r.elapsed/1000
  run.done=true
  delete db.mixRound
  const total=run.results.length
  if(total){
   const logs=recordMath().logs
   logs.unshift({date:date(),name:'弱项混练',total,right:run.results.filter(r=>r.ok).length,seconds:Math.round(run.elapsed)})
   logs.length=Math.min(logs.length,30)
  }
  saveProgress()
  render()
 }
}
function mathResult(panel){
 if(!run?.mixed||panel.querySelector('.dr-breakdown,[data-drill=pauseMix]'))return
 if(!run.done){
  panel.classList.add('dr-mixed')
  panel.querySelector('[data-do=finishCalc]')?.insertAdjacentHTML('beforebegin',button('pauseMix','暂停','link'))
  return
 }
 const next=panel.querySelector('[data-do="repeatCalc"]')
 if(!next)return
 next.removeAttribute('data-do')
 next.dataset.drill='mix'
 next.textContent='调整下一组'
 const tally=new Map()
 for(const q of run.results){
  if(!tally.has(q.k))tally.set(q.k,{total:0,right:0})
  const row=tally.get(q.k)
  row.total++
  if(q.ok)row.right++
 }
 if(!tally.size)return
 const lines=[...tally].sort(([,a],[,b])=>a.right/a.total-b.right/b.total).map(([k,v])=>
  `<div class="dr-row"><span><b>${h(categories[k])}</b><small>答对 ${v.right} / ${v.total} 题</small></span><em>${pct(v.right,v.total)}</em>${btn('train:'+k,'专项练习','link')}</div>`).join('')
 panel.querySelector('.tabs').insertAdjacentHTML('afterend','<div class="dr-breakdown">'+heading('各题型表现','按正确率从低到高')+lines+'</div>')
}

let installed=false,gridView=null,refreshOnClose=false
function retestFeedback(){
 const feedback=gridView.querySelector('.sgTest .answer-feedback')
 if(!feedback)return
 const session=db.grid?.session
 const id=session?.ids[session.at]
 const plan=db.grid?.stats[id]?.retest
 const existing=feedback.querySelector('.dr-retake')
 if(!plan||!session||session.kind==='recite'||session.kind==='mock'||!session.locked[session.at]){
  existing?.remove()
  return
 }
 const days=plan.due-core.dayNumber()
 const when=days<=0?'今天':days===1?'明天':date(days).slice(5).replace('-','/')
 const message=plan.step===-1?'已进入待订正，答对后开始间隔复测':
  plan.step===core.gaps.length?'已通过三轮复测':(plan.step?'已通过 '+plan.step+' 轮':'已订正')+' · '+when+' 进行第 '+(plan.step+1)+' 轮复测'
 if(existing?.textContent===message)return
 const info=existing||document.createElement('div')
 info.className='dr-retake'
 info.textContent=message
 if(!existing)feedback.prepend(info)
}
function gridShortcuts(){
 if(!gridView)return
 if(gridMode==='run')return retestFeedback()
 const row=gridView.querySelector('.shortcut-row')||gridView.querySelector('[aria-label="错题分类"]')?.closest('.bank-actions')
 if(!row||row.querySelector('[data-drill=review]'))return
 row.insertAdjacentHTML('beforeend',button('review',icon('calendar',16)+'错题复测','dr-entry'))
}
const gridObserver=new MutationObserver(changes=>{
 if(changes.some(change=>[...change.addedNodes].some(node=>node.nodeType===1)))gridShortcuts()
})
function paint(root){
 if(!window.studioHeader||!root.firstElementChild)return
 if(!installed){
  installed=true
  addStyle()
  trackAnswers()
  trackMix()
  modal.addEventListener('close',()=>{
   if(refreshOnClose&&page==='overview'&&!modal.open)render()
   refreshOnClose=false
  })
 }
 const shell=root.querySelector('.app-shell')
 if(shell!==gridView){
  gridObserver.disconnect()
  gridView=shell
  if(shell){
   gridObserver.observe(shell,{childList:true,subtree:true})
   gridShortcuts()
  }
 }
 if(shell)return
 const calc=root.querySelector('.mathdesk .calc>.between')
 if(calc&&!calc.querySelector('[data-drill=mix]')){
  const r=mixRound()
  const caption=r?'继续上次 '+r.results.length+'/'+r.items.length:'按答题记录组题'
  calc.insertAdjacentHTML('afterend',button('mix',icon('target',17)+'弱项混练 · '+caption,'dr-entry dr-wide'))
 }
 const finished=root.querySelector('.card .finish')
 if(finished&&page==='home'&&list('today').length&&!finished.querySelector('[data-drill]')){
  finished.insertAdjacentHTML('beforeend',button('cloze:today','用今天的词填空','dr-entry dr-wide'))
 }
 const results=root.querySelector(':scope>.calc')
 if(results)mathResult(results)
 if(['review','saved','library'].includes(page)){
  const title=root.querySelector('.panel h1')
  if(title&&!root.querySelector('[data-drill^=cloze]')){
   const source=page==='review'?(list('due').length?'due':'learned'):
    wordSources.some(([k])=>k===filter)?filter:'all'
   const where=title.closest('.between')||title
   where.insertAdjacentHTML('afterend',button('cloze:'+source,icon('pen',17)+'语境填词 · 例句与搭配','dr-entry dr-wide'))
  }
 }
}
function tools(nav,waiting){
 const links=[
  ['cloze','pen','语境填词',wordCaption()],
  ['review','calendar','错题复测',waiting?'题库加载中':'国网 · 间隔复测'],
  ['mix','target','弱项混练',mixCaption()]
 ]
 nav.insertAdjacentHTML('beforeend',links.map(([code,ic,title,desc])=>button(code,`<i>${icon(ic,21)}</i><span><b>${title}</b><small>${h(desc)}</small></span>`,'',waiting&&code==='review'?'disabled':'')).join(''))
 if(!waiting)captionReviews(nav)
}
function pending(){
 const entries=[],c=round(),m=mixRound()
 if(unfinished(c))entries.push({id:'cloze',title:'语境填词',done:c.answers.length,total:c.items.length,updated:number(c.updated)})
 if(m)entries.push({id:'mix',title:'弱项混练',done:m.results.length,total:m.items.length,updated:number(m.updated)})
 return entries
}
function resume(id){
 if(id==='mix')return resumeMix()
 const c=round()
 if(!unfinished(c))return clozeOpen()
 if(wordSources.some(([name])=>name===c.pool))pool=c.pool
 if(wordKinds.some(([name])=>name===c.kind))kind=c.kind
 if([5,10,20].includes(c.size))size=c.size
 // A saved prompt is already addressable by ID. No full-book indexing here.
 wordQuestion()
}
window.CiyuDrills={paint,tools,pending,resume,chapters}
document.addEventListener('change',e=>{
 const name=e.target.dataset?.drField
 if(name==='pool'){pool=e.target.value;wordSetup()}
 if(name==='subject'){subject=Number(e.target.value);shownRows=6;reviewPanel()}
})
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-drill]')
 if(!target||target.disabled||!target.isConnected)return
 const [op,arg]=target.dataset.drill.split(':')
 switch(op){
 case 'cloze':clozeOpen(arg);break
 case 'kind':kind=arg;wordSetup();break
 case 'size':size=Number(arg);wordSetup();break
 case 'begin':startWords();break
 case 'continue':resume('cloze');break
 case 'next':wordQuestion();break
 case 'hint':revealHint();break
 case 'submit':answerWord(false);break
 case 'pass':answerWord(true);break
 case 'summary':wordResult();break
 case 'audio':audio();break
 case 'retry':{
  const r=round()
  if(r)startWords(r.items.filter((c,i)=>r.answers[i]!==1))
  break
 }
 case 'mistakes':pool='miss';kind='both';wordSetup();break
 case 'review':reviewPanel(true);break
 case 'scope':scope=arg;shownRows=6;reviewPanel();break
 case 'batch':batchSize=Number(arg);reviewPanel();break
 case 'more':{const top=modal.scrollTop;shownRows=20;reviewPanel();modal.scrollTop=top;break}
 case 'reviewStart':launchReview();break
 case 'gotoGrid':modal.close();gridBridge.go('bank');if(page!=='grid')jump('grid');break
 case 'resumeGrid':modal.close();action('sgContinue');break
 case 'mix':mathSetup(true);break
 case 'pauseMix':pauseMix();break
 case 'resumeMix':resumeMix();break
 case 'level':mixLevel=Number(arg);mathSetup();break
 case 'quantity':mixSize=Number(arg);mathSetup();break
 case 'custom':{
  const picker=modal.querySelector('#dr-categories')
  picker.hidden=!picker.hidden
  target.textContent=picker.hidden?'调整题型':'收起选择'
  if(!picker.hidden)picker.scrollIntoView({block:'nearest'})
  break
 }
 case 'suggest':selected=suggested.slice();mathSetup();break
 case 'pick':toggleCategory(Number(arg));break
 case 'mixStart':startMix();break
 }
})
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.key!=='Enter'||!modal.open||!modal.querySelector('.dr-word'))return
 if(e.target.id==='dr-word'){
  e.preventDefault()
  if(!e.repeat)answerWord(false)
 }else if(e.repeat)e.preventDefault()
})
function addStyle(){
 const style=document.createElement('style')
 style.textContent=`
.cyu-tools button:nth-child(3) i{color:#117966;background:#def7ef}
.cyu-tools [data-drill=cloze] i{color:#7353c1;background:#f1edff}
.cyu-tools [data-drill=review] i{color:#087971;background:#def6f5}
.cyu-tools button[data-drill=mix] i{color:#bd5231;background:#fff0ea}
.cyu-tools button:disabled{opacity:.62;cursor:wait}
.cyu-tools button{padding-block:13px}
.cyu-tools button span{min-width:0}
.dr-retake{font-size:13px;font-weight:550;line-height:1.6;margin-bottom:10px}
@media(min-width:691px){.ocean .cyu-meter strong{padding:5px 12px;color:#193c71;background:#ffffffe6;border-radius:14px}}
.dr-entry{display:inline-flex;justify-content:center;align-items:center;gap:7px;font-size:14px;font-weight:550;color:#2f55ba;background:#edf3ff;padding:7px 12px;min-height:38px;border-radius:10px}
.dr-entry:hover{background:#dfeaff;color:#204aa9}
.dr-wide{width:100%;margin:10px 0 16px}
.app-shell .dr-entry{font-size:13px;min-height:32px;border:1px solid var(--line);border-radius:var(--radius-md);padding:5px 10px;background:var(--surface);color:var(--ink)}
.app-shell .dr-entry:hover{background:var(--surface-muted)}
.mathdesk .calc:has(.dr-entry)>.between{margin-bottom:5px}
.mathdesk .calc:has(.dr-entry)>.choices:nth-child(3){grid-template-columns:repeat(4,minmax(0,1fr))}
#modal:has(.dr-panel){width:min(94vw,550px);max-height:89dvh;overflow:auto;color:#20304a;background:white;padding:24px 26px;border-radius:22px;border:1px solid #e4eaf5;line-height:1.5}
#modal:has(.dr-panel)>.between{margin-bottom:14px}
#modal:has(.dr-panel)>.between h2{margin:0;font-weight:700;font-size:21px}
#modal:has(.dr-panel)>.between button{width:36px;height:36px;display:grid;place-items:center;background:#f2f5fa;border-radius:50%}
.dr-panel,.dr-breakdown{font-size:15px;color:#243653;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.dr-panel{--accent:#385dd7;--wash:#eef3ff}
.dr-grid{--accent:#08776b;--wash:#e6f7f3}
.dr-math{--accent:#315fd7;--wash:#eef3ff}
.dr-panel button{display:inline-flex;align-items:center;justify-content:center;gap:6px;font-weight:550;font-size:14px;line-height:1.45;min-height:38px}
.dr-panel button:disabled{opacity:.52;cursor:default}
.dr-panel button:focus-visible,.dr-entry:focus-visible,.dr-panel select:focus-visible{outline:3px solid #98b7ff;outline-offset:2px}
.dr-heading,.dr-foot,.dr-field,.dr-answer,.dr-row{display:flex;align-items:center;gap:10px}
.dr-heading,.dr-field,.dr-foot{justify-content:space-between}
.dr-panel small,.dr-foot,.dr-breakdown small,#modal .dr-note,.dr-status{font-size:13px;color:#596b87;line-height:1.6}
#modal .dr-note{margin:12px 0 8px}
.dr-heading{margin:15px 0 9px}
.dr-heading b,.dr-field>span{font-size:15px;font-weight:650}
#modal label.dr-field{min-height:48px;margin-top:10px;border:0}
#modal .dr-field select{flex:1;max-width:65%;width:auto;min-width:0;font-size:15px;height:41px;padding:0 10px;border-radius:10px;background:white;color:#243653;border:1px solid #dbe3ef}
.dr-panel .dr-main,.dr-panel .dr-soft{padding:10px 14px;min-height:44px;border-radius:12px;font-size:15px}
.dr-panel .dr-main{background:var(--accent);color:white}
.dr-panel .dr-soft{background:var(--wash);color:var(--accent)}
.dr-panel .dr-text{color:var(--accent);min-height:34px;flex:none}
.dr-panel .dr-main:hover:not(:disabled),.dr-panel .dr-soft:hover:not(:disabled){filter:brightness(.95)}
.dr-actions,.dr-tabs,.dr-stats{display:flex;gap:8px}
.dr-actions{margin-top:17px;flex-wrap:wrap}
.dr-actions button{flex:1 0 auto}
.dr-actions .dr-main{flex-grow:1.5}
.dr-tabs{padding:4px;background:#f2f5fa;border-radius:12px;gap:3px;margin:9px 0}
.dr-tabs button{flex:1;min-width:0;color:#586985;border-radius:9px}
.dr-tabs [aria-pressed=true]{background:white;box-shadow:0 1px 4px #1a2a4818;color:var(--accent);font-weight:650}
.dr-stats{background:var(--wash);border-radius:15px;padding:14px 6px;gap:1px}
.dr-stats span{flex:1;min-width:0;text-align:center;font-size:13px;color:#456078}
.dr-stats b{display:block;color:var(--accent);font-size:22px;line-height:1.4}
.dr-panel .dr-foot{margin-top:8px;min-height:34px}
.dr-resume{width:100%}
.dr-sample{padding:18px 19px;background:var(--wash);border-radius:15px;margin:10px 0 16px}
.dr-sample span{display:block;font-size:20px;line-height:1.55;font-weight:550;letter-spacing:.005em}
.dr-sample mark{background:transparent;color:var(--accent);font-weight:700}
.dr-sample small{display:block;margin-top:7px;font-size:14px}
.dr-answered{background:#e8f7f1}
.dr-answered mark{color:#087151}
#dr-word{width:100%;border:1px solid #b8c7e1;border-radius:12px;padding:13px 15px;background:white;color:#1c2d4d;font-size:18px;text-align:left}
#dr-word:focus{border-color:var(--accent);outline:3px solid var(--wash)}
.dr-answer strong{font-size:22px;margin-right:auto}
#modal .dr-miss{color:#ae3722;font-size:14px;margin:6px 0}
.dr-meaning{font-size:14px;line-height:1.65}
.dr-panel progress{width:100%;height:6px;display:block;accent-color:var(--accent);margin-bottom:15px}
.dr-row{padding:10px 0;border-bottom:1px solid #edf1f7;font-size:14px}
.dr-row span:first-child{margin-right:auto;min-width:0}
.dr-row b,.dr-row small{display:block}
.dr-row em{flex:none;text-align:right;font-style:normal;font-weight:600;color:var(--accent,#2657bf)}
.dr-row .ib{flex:none}
.dr-empty{padding:18px 14px;font-size:14px;background:#f4f7fb;color:#52637b;border-radius:13px;text-align:center;margin:16px 0}
.dr-next{font-size:14px;color:#456078;padding:12px 0}
#modal .dr-next summary{margin:0;cursor:pointer}
.dr-forecast{display:flex;justify-content:space-around;background:#f5f9fb;border-radius:14px;padding:12px 4px}
.dr-forecast span{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;font-size:12px;color:#415f71;gap:5px}
.dr-forecast i{width:17px;background:#3cad98;border-radius:5px 5px 2px 2px}
.dr-categories{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.dr-categories button{border:1px solid #e0e6f1;border-radius:11px;padding:7px;flex-direction:column;gap:2px}
.dr-categories button[aria-pressed=true]{border-color:var(--accent);color:var(--accent);background:var(--wash)}
.dr-breakdown{text-align:left;margin-block:20px}
.dr-breakdown .dr-row{justify-content:flex-start}
.dr-mixed #number{margin-inline:6px;max-width:calc(100% - 38px)}
.dr-mixed>.between{gap:6px;flex-wrap:wrap}
.dr-mixed>.between .link{padding:6px}
@media(max-width:960px){
 .cyu-tools button{padding-block:10px}
 .cyu-tools small{font-size:11px}
}
@media(max-width:600px){
 #modal:has(.dr-panel){padding:16px;border-radius:18px;max-height:91dvh}
 .dr-heading b,.dr-field>span,.dr-panel .dr-main,.dr-panel .dr-soft{font-size:14px}
 .dr-sample{padding:15px}
 .dr-sample span{font-size:18px}
 #modal .dr-panel .dr-field select{font-size:16px}
 .dr-stats b{font-size:20px}
 .dr-stats span{font-size:12px}
 .mathdesk .calc:has(.dr-entry)>.choices:nth-child(3){grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media(max-width:355px){.cyu-tools small{font-size:10px}.dr-actions{gap:5px}.dr-panel .dr-main,.dr-panel .dr-soft{padding-inline:8px}}
`
 document.head.append(style)
}
})()
