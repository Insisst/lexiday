// Word-card controls and resumable spelling. Only IDs and results are persisted.
;(()=>{
const kinds=['','拼写练习','听写练习']
let installed=false,undo=null,focus=false
const iconPath=(d,n=17)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
const undoIcon=iconPath('M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2')
const enterIcon=iconPath('M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5',16)
const exitIcon=iconPath('M9 4v5H4M20 9h-5V4M4 15h5v5M15 20v-5h5',16)
const button=(key,text,cls='flow-link',attrs='')=>'<button type="button" data-flow="'+key+'" class="'+cls+'" '+attrs+'>'+text+'</button>'
const validID=i=>Number.isInteger(i)&&i>=0&&i<WORDS.length
const more=r=>r&&r.results.length<r.items.length
function read(m){
 const r=db.wordRounds?.[m]
 if(!r||!Array.isArray(r.items)||!r.items.length||r.items.length>WORDS.length||
  !r.items.every(validID)||new Set(r.items).size!==r.items.length||
  !Array.isArray(r.results)||r.results.length>r.items.length||
  !r.results.every(c=>c===0||c===1||c===2))return null
 return r
}
function pending(){
 const out=[]
 for(const m of [1,2]){
  const r=read(m)
  if(more(r))out.push({id:'word'+m,title:kinds[m],done:r.results.length,total:r.items.length,updated:Number.isSafeInteger(r.updated)?r.updated:0})
 }
 return out
}
function restore(m,r){
 mode=m;focusSet=null;shown=false;undo=null
 practice={set:r.items,custom:true,label:kinds[m],result:null,pos:r.results.length,
  right:r.results.filter(n=>n===1).length,bad:r.items.filter((_,j)=>j<r.results.length&&r.results[j]!==1)}
}
function speakCurrent(){
 const i=practice?.set[practice?.pos]
 if(i!=null&&(mode===2||db.auto))say(i)
}
function resume(m){
 const r=read(m)
 if(!r)return notify('题组已更新，请重新选择练习')
 if(m===2&&more(r)&&!window.speechSynthesis)return notify('此浏览器无法朗读，请在支持语音的设备上继续听写')
 modal.close()
 restore(m,r)
 page='home';render();window.scrollTo(0,0);speakCurrent()
}
function incoming(old){
 undo=null
 if(!mode||!practice)return
 const r=read(mode)
 if(!r){mode=0;practice=null;resetCard();return}
 if(JSON.stringify(old.wordRounds?.[mode])===JSON.stringify(r))return
 restore(mode,r)
 notify('已切换到最新的'+kinds[mode]+'进度')
}
function canUndo(){
 return undo&&undo.book===db&&!mode&&undo.session===focusSet&&undo.date===date()&&
  db.cards[undo.id]===undo.after&&day()===undo.day&&
  (!undo.list||undo.day[undo.list].at(-1)===undo.id)
}
function undoGrade(){
 if(page!=='home'||modal.open||!canUndo())return notify('进度已更新，无法撤销这次评分')
 const u=undo,d=u.day
 if(u.previous)db.cards[u.id]=u.previous
 else delete db.cards[u.id]
 if(u.list)d[u.list].pop()
 // Undoing the very first action should not leave a phantom study day.
 if(!u.hadDay&&Object.keys(d).every(k=>k==='learn'||k==='review'?!d[k].length:['tries','correct','extra'].includes(k)&&d[k]===0))delete db.days[u.date]
 if(!save()){
  db.cards[u.id]=u.after
  db.days[u.date]=d
  if(u.list)d[u.list].push(u.id)
  return
 }
 undo=null
 if(focusSet)focusSet.queue=u.queue
 current=u.id;grade=null;shown=u.shown;translation=u.translation;ex=u.ex;stamp=u.date
 render();window.scrollTo(0,0)
 if(db.auto)say(current)
 notify('已撤销评分，请重新选择')
}
// Align the typed and target strings for insertion, deletion and substitution.
// The original input is used only for the feedback currently on screen.
function differences(typed,word){
 const a=Array.from(typed),b=Array.from(word),x=Array.from(typed.toLowerCase()),y=Array.from(word.toLowerCase())
 const rows=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i?j?0:i:j))
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  rows[i][j]=x[i-1]===y[j-1]?rows[i-1][j-1]:1+Math.min(rows[i-1][j-1],rows[i-1][j],rows[i][j-1])
 }
 const left=[],right=[]
 let i=a.length,j=b.length
 const mark=s=>s==null?'<i aria-label="空位">·</i>':'<mark>'+h(s)+'</mark>'
 while(i||j){
  if(i&&j&&x[i-1]===y[j-1]){left.push(h(a[--i]));right.push(h(b[--j]))}
  else if(i&&j&&rows[i][j]===1+rows[i-1][j-1]){left.push(mark(a[--i]));right.push(mark(b[--j]))}
  else if(i&&rows[i][j]===1+rows[i-1][j])left.push(mark(a[--i]))
  else{left.push(mark());right.push(mark(b[--j]))}
 }
 return '<div class="flow-diff" role="status"><span>你的拼写</span><b lang="en">'+left.reverse().join('')+'</b><span>正确拼写</span><b lang="en">'+right.reverse().join('')+'</b></div>'
}
function wrongList(){
 if(page!=='home'||!mode||!practice?.bad.length)return
 const items=practice.bad.map(i=>'<div class="flow-miss"><div><b lang="en">'+h(WORDS[i].w)+'</b><small>'+h(WORDS[i].d[0]?.[1]||'')+'</small></div>'+speakBtn(i)+star(i)+'</div>')
 show('本组错词 · '+items.length,items.join('')+button('retry','重练这些词','primary wide'))
}
function keepInputVisible(){
 const field=document.activeElement
 if(field?.id!=='answer'||page!=='home'||!mode)return
 const box=field.getBoundingClientRect(),view=window.visualViewport
 const top=view?.offsetTop||0,bottom=top+(view?.height||innerHeight)
 const space=focus||innerWidth>900?70:130
 if(box.bottom>bottom-space||box.top<top+10){
  window.scrollBy(0,Math.round(box.top+box.height/2-top-(bottom-top)*.58))
 }
}
function install(){
 if(installed||!window.studioHeader)return
 installed=true
 styles()
 const previousRate=rate
 rate=function(g){
  if(mode||grade!==null||current==null||stamp!==date()||![0,1,2].includes(g))return previousRate(g)
  const id=current,old=day(),previous=db.cards[id]
  const checkpoint={book:db,id,previous,session:focusSet,queue:focusSet?.queue.slice(),shown,translation,ex,date:stamp,
   hadDay:!!db.days[stamp],list:!previous?'learn':!old.learn.includes(id)&&!old.review.includes(id)?'review':null}
  previousRate(g)
  if(grade===g)undo={...checkpoint,after:db.cards[id],day:day()}
 }
 const start=startPractice
 startPractice=function(m,group,label,fresh=false){
  if(m!==1&&m!==2)return start(m,group,label)
  const r=read(m)
  if(m===2&&!window.speechSynthesis)return notify('当前浏览器无法朗读，可以改用拼写练习')
  if(more(r)){
   if(!fresh&&!group)return resume(m)
   if(!confirm('替换未完成的'+kinds[m]+'？已答的成绩和错词会保留。'))return
  }
  const before=practice
  start(m,group,label)
  if(!practice||before===practice)return
  if(!db.wordRounds||typeof db.wordRounds!=='object'||Array.isArray(db.wordRounds))db.wordRounds={}
  db.wordRounds[m]={items:practice.set,results:[],updated:Date.now()}
  undo=null
  save()
 }
 const original=submit
 submit=function(skip){
  const p=practice,i=p?.set[p.pos],input=document.getElementById('answer')
  if(i==null||p.result||!input)return
  const text=input.value.trim()
  if(!skip&&!text)return notify('请先输入单词')
  const r=read(mode)
  if(!r||r.results.length!==p.pos||r.items[p.pos]!==i||
    (r.items!==p.set&&r.items.join()!==p.set.join())){
   if(r)resume(mode)
   else{mode=0;practice=null;resetCard();render()}
   return notify('题组进度已更新，请重新作答')
  }
  r.results.push(skip?2:text.toLowerCase()===WORDS[i].w.toLowerCase()?1:0)
  r.updated=Date.now()
  p.input=''
  original(skip)
  if(p.result&&!p.result.ok&&!skip)p.result.typed=text
 }
 const draw=exercise
 exercise=()=>{
  const value=draw()
  if(!practice||practice.result||!practice.input)return value
  return value.replace('id="answer"',()=> 'id="answer" value="'+h(practice.input)+'"')
 }
 document.addEventListener('input',e=>{
  if(e.target.id==='answer'&&practice)practice.input=e.target.value
 })
 window.visualViewport?.addEventListener('resize',keepInputVisible)
 document.addEventListener('focusin',e=>{
  if(e.target.id==='answer')requestAnimationFrame(keepInputVisible)
 })
 document.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(!el)return
  if(el.dataset.do==='checkin'&&undo)undo.hadDay=true
  if(el.dataset.do==='keys'&&modal.open)modal.insertAdjacentHTML('beforeend','<p>Ctrl / ⌘ + Z　撤销上一个单词的评分</p>')
  switch(el.dataset.flow){
   case 'undo':undoGrade();break
   case 'focus':focus=!focus;setFocus();window.scrollTo(0,0);document.querySelector('#answer')?.focus({preventScroll:true});break
   case 'restart':if(mode&&practice)startPractice(mode,practice.set,practice.label,true);break
   case 'bad':wrongList();break
   case 'retry':modal.close();action('redo');break
  }
 })
 document.addEventListener('keydown',e=>{
  if(page!=='home'||modal.open||e.repeat||e.isComposing||e.altKey||e.shiftKey)return
  if(e.key==='Escape'&&focus){e.preventDefault();focus=false;setFocus();return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&canUndo()&&!e.target.closest('input,textarea,[contenteditable=true]')){
   e.preventDefault();undoGrade()
  }
 })
}
function setFocus(){
 const on=page==='home'&&focus
 document.body.classList.toggle('flow-focus',on)
 const toggle=document.querySelector('[data-flow=focus]')
 if(toggle){
  toggle.innerHTML=on?exitIcon+'退出专注':enterIcon+'专注'
  toggle.setAttribute('aria-pressed',String(on))
  toggle.title=on?'退出专注 (Esc)':'隐藏侧栏，专注背词'
 }
}
function paint(root){
 if(!window.studioHeader)return
 install()
 if(page!=='home'){
  if(focus){focus=false;setFocus()}
  return
 }
 const card=root.querySelector('.workspace .card'),bar=root.querySelector('.workspace .modes')
 if(!card||!bar||card.dataset.flow)return
 card.dataset.flow='on'
 const controls=document.createElement('div')
 controls.className='flow-modes'
 bar.before(controls)
 controls.append(bar)
 controls.insertAdjacentHTML('beforeend',button('focus','','flow-toggle','aria-label="切换专注背词"'))
 setFocus()
 if(window.scrollY>0&&(mode?practice?.result:grade!==null||shown)&&card.getBoundingClientRect().top<0){
  card.scrollIntoView({block:'start'})
 }
 if(mode&&practice)return paintPractice(card)
 if(canUndo()){
  const text=grade!==null?'撤销':'撤销上词'
  const trigger=button('undo',undoIcon+'<span>'+text+'</span>','flow-undo','title="撤销对 '+h(WORDS[undo.id].w)+' 的评分 (Ctrl / ⌘ + Z)" aria-label="撤销上次评分"')
  const tag=card.querySelector('.tag')
  if(tag)tag.insertAdjacentHTML('afterend',trigger)
  else card.querySelector('.finish')?.insertAdjacentHTML('beforeend',trigger)
 }
}
function paintPractice(card){
 const p=practice,i=p.set[p.pos],n=p.set.length
 const done=p.pos+Number(!!p.result)
 if(i==null){
  if(p.bad.length)card.querySelector('.finish')?.insertAdjacentHTML('beforeend',button('bad','查看本组错词 · '+p.bad.length))
  return
 }
 const row=card.querySelector('.between')
 row?.querySelector('.tag')?.insertAdjacentHTML('afterend',button('restart','重来','flow-link flow-restart'))
 row?.insertAdjacentHTML('afterend','<div class="flow-progress"><progress value="'+done+'" max="'+n+'" aria-label="本组已答"></progress><small>'+(done?'答对 '+p.right+' / '+done:'每题自动保存')+'</small></div>')
 const stop=document.querySelector('.workspace>.stop')
 if(stop&&i!=null)stop.textContent='暂停，返回单词学习'
 if(p.result?.typed){
  const result=card.querySelector('.result')
  if(result)result.outerHTML=differences(p.result.typed,WORDS[i].w)
 }
 const field=card.querySelector('#answer')
 if(field){
  field.setAttribute('enterkeyhint','done')
  field.setAttribute('autocorrect','off')
 }
}
window.CiyuFlow={paint,pending,resume,incoming}
function styles(){
 const sheet=document.createElement('style')
 sheet.textContent=`
body[data-page=home] #app{display:block}
body[data-page=home] #app>.corner{margin-top:16px}
body[data-page=home] .desk{width:100%}
.flow-modes{grid-row:2;display:flex;width:100%;align-items:center;justify-content:space-between;gap:6px;min-width:0}
.flow-modes .modes{width:auto;min-width:0}
.flow-modes .modes button{white-space:nowrap;min-width:0;padding-inline:clamp(9px,1.15vw,18px);font-size:14px}
.flow-modes .selected{box-shadow:0 3px 10px #315bdd1a}
.flow-toggle,.flow-link,.flow-undo{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:5px 7px;border-radius:9px;font-size:14px;color:#4161a9;white-space:nowrap;min-height:36px}
.flow-toggle{flex:none;background:#fff;color:#40577b;border:1px solid #e4eaf5;padding-inline:12px}
.flow-toggle[aria-pressed=true]{background:#e8eeff;color:#284eca}
.flow-undo{margin-left:8px;font-size:13px;color:#4664a4;padding-inline:6px}
.flow-link:hover,.flow-undo:hover,.flow-toggle:hover{background:#edf2ff;color:#2a50c9}
.card .flow-restart{margin-left:auto;margin-right:10px}
.card[data-flow]{scroll-margin-top:12px}
.card .flow-progress{display:flex;align-items:center;gap:14px;margin:12px 0}
.flow-progress small{flex:none;font-size:13px;color:#586d90;font-variant-numeric:tabular-nums}
.flow-progress progress{width:100%;height:5px;min-width:0;accent-color:#375fee;border:none;border-radius:9px;overflow:hidden;background:#edf1fa}
.flow-progress progress::-webkit-progress-bar{background:#edf1fa}
.flow-progress progress::-webkit-progress-value{background:#375fee;border-radius:9px}
.flow-progress progress::-moz-progress-bar{background:#375fee;border-radius:9px}
.card .flow-diff{display:grid;align-items:baseline;grid-template-columns:auto minmax(0,1fr);gap:7px 16px;max-width:100%;text-align:left;margin:20px 0 4px;background:#f6f8fc;border-radius:15px;padding:16px 22px}
.flow-diff span{font-size:13px;color:#596884}
.flow-diff b{font:600 22px/1.5 ui-monospace,Consolas,monospace;overflow-wrap:anywhere;white-space:pre-wrap}
.flow-diff mark,.flow-diff i{font-style:normal;border-radius:4px}
.flow-diff i{color:#8b9bb3;background:#e2e8f3}
.flow-diff b:first-of-type mark{color:#ba3835;background:#ffe0dd;text-decoration:line-through}
.flow-diff b:last-of-type mark{color:#07795c;background:#caf3e6;text-decoration:underline;text-underline-offset:3px}
.flow-miss{display:flex;align-items:center;gap:9px;padding-block:11px;border-bottom:1px solid #edf1f8}
.flow-miss>div{flex:1;min-width:0;overflow-wrap:anywhere}
.flow-miss small{display:block;font-size:13px;margin-top:5px}
.flow-miss b{font-size:17px}
.flow-miss .ib{flex:none}
body[data-page=home] .card .word,body[data-page=home] .card .result{overflow-wrap:anywhere;max-width:100%}
body[data-page=home] .card .auto-voice{margin-left:auto}
body[data-page=home] #toast{bottom:auto;top:max(14px,env(safe-area-inset-top));z-index:8;max-width:92vw}
body[data-page=home] .card :is(.grades,.feedback){
 position:sticky;bottom:calc(6px + env(safe-area-inset-bottom));z-index:2;
 background:#fff;box-shadow:0 -8px 10px 1px #ffffffed,0 5px 0 1px #fff;border-radius:10px
}
body[data-page=home] .card .prompt{overflow-wrap:anywhere;max-width:100%}
@media(max-width:900px){
 body[data-page=home]:not(.flow-focus) .card :is(.grades,.feedback){bottom:calc(71px + env(safe-area-inset-bottom))}
 .card[data-flow] .big{width:48px;height:48px;margin:16px auto}
 .card[data-flow] .prompt{font-size:1.06rem;line-height:1.65}
 .card[data-flow] .meaning{font-size:1rem;line-height:1.65;margin-top:14px}
 .card[data-flow] .center{padding-bottom:20px}
}
body[data-page=home].flow-focus{padding:0;background:linear-gradient(160deg,#e9f2ff,#f6f8fe 60%,#ebf7fb)}
body[data-page=home].flow-focus :is(.rail,.top,#side,#mobilebar,.corner){display:none}
body[data-page=home].flow-focus #app{max-width:828px;padding-block:clamp(18px,7svh,84px) max(32px,env(safe-area-inset-bottom))}
body[data-page=home].flow-focus .desk{display:block}
body[data-page=home].flow-focus .banner{background:none;border:none;padding:0;box-shadow:none;min-height:0}
body[data-page=home].flow-focus .plan :is(.book,.examBar){display:none}
body[data-page=home].flow-focus .plan .between{justify-content:center}
body[data-page=home].flow-focus .plan .progress{margin:9px 0 2px;background:#dfe8fc;height:4px;width:100%}
body[data-page=home].flow-focus .card{min-height:clamp(340px,58svh,600px);box-shadow:0 16px 50px #355fb80e}
body[data-page=home].flow-focus .plan{width:100%}
@media(min-width:901px) and (max-width:1080px),(max-width:570px){
 .flow-modes .modes button{padding-inline:10px;font-size:13px;gap:4px}
 .flow-modes .modes{gap:3px}
 .flow-modes .modes button svg{display:none}
 .flow-toggle{font-size:13px;padding-inline:8px}
}
@media(max-width:460px){
 .flow-modes .modes{flex:1;padding:0}
 .flow-modes .modes button{padding-inline:2px;flex:1}
 .flow-toggle{padding-inline:7px;gap:3px}
 .card .flow-diff{gap:6px 10px;padding:12px}
 .flow-diff b{font-size:19px}
 .card .flow-undo{margin-left:5px;font-size:12px;gap:2px;padding-inline:3px}
 .card .auto-voice{font-size:12px;gap:5px;margin-right:0;padding-inline:2px}
 .card[data-flow]>.between{gap:3px}
 .card[data-flow]>.between>.row{gap:0}
 .card[data-flow] .tag{padding:5px 10px;font-size:13px}
 .card[data-flow] .feedback{gap:7px;flex-wrap:wrap}
 .card[data-flow] .feedback .primary{padding-inline:16px}
}
@media(max-width:372px){
 .flow-toggle svg,.card .flow-undo svg{display:none}
 .flow-modes .modes button{font-size:12px}
 .card .flow-undo{margin-left:2px;padding-inline:3px}
 .card[data-flow] .tag{padding-inline:7px}
 .card[data-flow]>.between>.row .ib{width:31px}
 .card .auto-voice i{width:28px}
 .card .auto-voice input:checked+i:before{transform:translateX(9px)}
}
@media(max-width:900px) and (max-height:755px){
 body[data-page=home]:not(.flow-focus) .workspace{display:flex;flex-direction:column}
 body[data-page=home]:not(.flow-focus) .flow-modes{order:-1}
 body[data-page=home]:not(.flow-focus) .banner{order:2}
 body[data-page=home]:not(.flow-focus) .workspace>.stop{align-self:center}
 body[data-page=home].flow-focus #app{padding-top:max(8px,env(safe-area-inset-top))}
}
`
 document.head.append(sheet)
}
})()
