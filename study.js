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
 const data={key,learn:d.learn?.length||0,review:d.review?.length||0,grid:d.grid||0,graded:d.sgGraded||0,right:d.sgCorrect||0,math:m.total||0,ok:m.right||0,analysis:d.analysis||0,minutes:(d.rounds||0)*25,typed:d.typed||0,quiz:d.flashTotal||0,hit:d.flashHit||0,cloze:d.clozeTotal||0,clozeHit:d.clozeHit||0,clozeHint:d.clozeHint||0}
 for(const k in data)if(k!=="key")data[k]=count(data[k])
 return data
}
const weekDays=()=>Array.from({length:7},(_,i)=>daily(i-6))
const active=x=>x.learn+x.review+x.grid+x.math+x.minutes+x.typed+x.analysis+x.quiz+x.cloze>0||db.days[x.key]?.passages||db.days[x.key]?.pk
function chapters(){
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

function tasks(){
 const d=day(),due=list('due').length
 return [
  ['新学单词',d.learn.length,goal(),'learnNow'],
  ['到期复习',d.review.length,d.review.length+due,'session:due'],
  ['速算练习',count(db.math?.daily?.[date()]?.total),db.mathGoal||10,'fastCalc'],
  ['国网刷题',count(d.grid),gridState().goal||10,'sgContinue']
 ].filter(t=>t[2]>0)
}
function taskMeter(root){
 const items=tasks(),done=items.filter(t=>t[1]>=t[2]).length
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


function mount(){
 const root=document.getElementById('app')
 if(!root)return false
 function update(){
  window.CiyuDrills?.paint(root)
  const entry=root.querySelector('.overview>.sgEntry')
  if(!entry||root.querySelector('.cyu-tools'))return
  const waiting=window.CiyuOnline?.loadingBank
  if(waiting){
   const info=entry.querySelector('small')
   if(info)info.textContent='正在加载题库，点击后自动进入'
   root.querySelectorAll('[data-do="sgLink:miss"]').forEach(b=>b.disabled=true)
  }
  const weak=new Set(),records=waiting?null:db.grid?.stats
  for(const id in records){
   const s=records[id]
   if(!s.wrong||s.n===(s.ungraded||0))continue
   const q=gridIndex.get(+id)
   if(q)weak.add(q.group+'|'+q.topic)
  }
  const weakCount=weak.size
  const links=[['quiz','book','词义快测',count(day().flashTotal)?'今日 '+count(day().flashTotal)+' 题':'听音 · 辨义'],['gaps','bolt','薄弱章节',weakCount?weakCount+' 章待巩固':'国网专项'],['report','trend','学习周报','近 7 天学了 '+weekDays().filter(active).length+' 天']]
  const nav=document.createElement('section')
  nav.className='cyu-tools'
  nav.setAttribute('aria-label','学习与复盘')
  nav.innerHTML=links.map(([code,ic,title,desc])=>button(code,`<i>${icon(ic,21)}</i><span><b>${title}</b><small>${h(desc)}</small></span>`)).join('')
  if(waiting)nav.querySelector('[data-cyu=gaps]').disabled=true
  window.CiyuDrills?.tools(nav,waiting)
  entry.after(nav);taskMeter(root)
 }
 new MutationObserver(update).observe(root,{childList:true})
 update();return true
}
if(!mount()){
 const observer=new MutationObserver(()=>{if(mount())observer.disconnect()})
 observer.observe(document.body,{childList:true})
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
 <p>新学 ${d.learn} 词 · 复习 ${d.review} 词 · 跟打 ${d.typed} 词<br>词义快测 ${d.hit}/${d.quiz} 题正确 · 填词独立答对 ${d.clozeHit}/${d.cloze} 题 · 专注 ${d.minutes} 分钟<br>国网 ${d.grid} 题 · 已判分正确率 ${percent(d.right,d.graded)}<br>速算 ${d.math} 题 · 正确率 ${percent(d.ok,d.math)} · 资料分析 ${d.analysis} 题</p>
 ${row(button('csv','导出周报 CSV')+button('gaps','查看薄弱章节','go'))}`)
}
function csv(){
 const rows=weekDays().map(d=>Object.values(d).join(','))
 const url=URL.createObjectURL(new Blob(['\uFEFF日期,新学,复习,国网作答,国网判分,国网正确,速算作答,速算正确,资料分析,专注分钟,跟打,词义快测,快测正确,语境填词,独立填对,使用提示\r\n'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}))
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


let pool=0,kind=0,size=10,round=null
const sources=['今日所学','易错词','收藏词','全部已学','六级词库','快测错词']
const pools=()=>[list('today'),list('weak'),db.stars,list('learned'),ids,ids.filter(i=>db.flashMistakes?.[i]===true)]
function setup(){
 const all=pools()
 const settings=[['词源','source',all.map((v,i)=>sources[i]+' · '+v.length+' 词'),pool],['题型','kind',['看英文选词义','看中文选单词','听发音选单词'],kind],['题量','size',['5 题','10 题','20 题'],[5,10,20].indexOf(size)]]
 panel('六级 · 词义快测',settings.map(([name,key,items,chosen])=>`<label>${name}<select style="width:62%" data-quiz="${key}">${items.map((s,i)=>`<option value="${i}" ${chosen===i?'selected':''}>${s}</option>`).join('')}</select></label>`).join('')+
 `<p>每题四选一，答完可重练错词。快测单独计分，不影响原来的复习日期。</p>${total([['今日作答',count(day().flashTotal)],['答对',count(day().flashHit)],['正确率',percent(day().flashHit,day().flashTotal)]])}
 ${row((all[5].length?button('mistakes','错词 '+all[5].length):'')+(round?button('resume',round.at<round.items.length?'继续上次':'上次结果'):'')+button('begin','开始快测','go'))}`)
}
function begin(poolIds){
 const items=shuffle(unique(poolIds)).slice(0,size)
 if(!items.length){notify('这个词源暂时为空，请换一个');return}
 if(kind===2&&!window.speechSynthesis){notify('当前设备无法朗读，请选择其他题型');return}
 round={items,at:0,miss:[],kind,answers:[],questions:items.map(i=>{
  const seen=new Set([vocab(i)]),options=[i]
  for(const j of shuffle(ids)){
   if(seen.has(vocab(j))||WORDS[j].w===WORDS[i].w)continue
   seen.add(vocab(j));options.push(j)
   if(options.length===4)break
  }
  return shuffle(options)
 })}
 questionView(true)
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
 ${row(button('next',r.at+1===r.items.length?'查看结果':'下一题','go'))}`:'<p>按 1 – 4 选择答案</p>'}`)
 if(read&&(k===2||(!k&&db.auto)))say(i)
}
function choose(id){
 const r=round,i=r.items[r.at]
 if(i==null||r.answers[r.at]!=null||!r.questions[r.at].includes(id))return
 r.answers.push(id)
 if(!db.flashMistakes||typeof db.flashMistakes!=='object'||Array.isArray(db.flashMistakes))db.flashMistakes={}
 if(id!==i){r.miss.push(i);db.flashMistakes[i]=true}else delete db.flashMistakes[i]
 const d=activeDay()
 d.flashTotal=count(d.flashTotal)+1
 d.flashHit=count(d.flashHit)+(id===i?1:0)
 save()
 const hint=document.querySelector('[data-cyu=quiz] small')
 if(hint)hint.textContent='今日 '+d.flashTotal+' 题'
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
})
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-cyu]')
 if(!target)return
 const [op,arg]=target.dataset.cyu.split(':')
 switch(op){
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
 case 'quiz':if(!pools()[pool].length)pool=list('learned').length?3:4;setup();break
 case 'begin':begin(pools()[pool]);break
 case 'mistakes':begin(pools()[5]);break
 case 'resume':questionView(true);break
 case 'retry':kind=round.kind;begin(round.miss);break
 case 'listen':say(round.items[round.at]);break
 case 'choice':choose(+arg);break
 case 'next':if(round.answers.length>round.at){round.at++;questionView(true)}break
 }
})
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||!document.querySelector('#modal[open] .cyu-opt'))return
 if(/^[1-4]$/.test(e.key)){e.preventDefault();modal.querySelectorAll('.cyu-opt')[+e.key-1]?.click()}
})
})()
