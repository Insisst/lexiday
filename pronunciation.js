// Shared by the private study pack, the local site and the standalone page.
;(()=>{
 const style=document.createElement('style')
 style.textContent=`
 .card .auto-voice{display:inline-flex;align-items:center;gap:7px;min-height:36px;margin:0 6px 0 auto;padding:0 5px;color:#52647b;cursor:pointer;font-size:13px;font-weight:500;white-space:nowrap;user-select:none}
 .card .auto-voice input{position:absolute;opacity:0;width:1px;height:1px}
 .card .auto-voice i{box-sizing:border-box;display:block;position:relative;width:32px;height:19px;flex:none;border-radius:20px;background:#a1afc0}
 .card .auto-voice i:before{content:'';position:absolute;top:3px;left:3px;width:13px;height:13px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #18376733}
 .card .auto-voice input:checked+i{background:#3765d4}
 .card .auto-voice input:checked+i:before{transform:translateX(13px)}
 .card .auto-voice input:focus-visible+i{outline:2px solid #3765d4;outline-offset:3px}
 .card>.between:has(.auto-voice){flex-wrap:wrap}
 @media(prefers-reduced-motion:no-preference){.card .auto-voice i:before{transition:transform .15s}}
 `
 document.head.append(style)
 function attach(){
  const appRoot=document.getElementById('app')
  if(!appRoot)return false
  function decorate(){
   const tag=appRoot.querySelector('.card>.between>.tag')
   if(!tag||!appRoot.querySelector('.card .word')||tag.parentElement.querySelector('.auto-voice'))return
   const control=document.createElement('label')
   control.className='auto-voice'
   control.innerHTML='自动发音<input type="checkbox" role="switch" aria-label="自动发音"><i aria-hidden="true"></i>'
   const toggle=control.querySelector('input')
   toggle.checked=!!db.auto
   toggle.onkeydown=e=>{if(e.key===' ')e.stopPropagation()}
   toggle.onchange=()=>{
    db.auto=toggle.checked
    if(db.auto&&current!=null)say(current)
    else window.speechSynthesis?.cancel()
    save()
   }
   tag.after(control)
  }
  new MutationObserver(decorate).observe(appRoot,{childList:true})
  decorate()
  // "开始学习" and "下一个" already speak. Direct navigation uses jump() instead.
  window.addEventListener('click',e=>{
   const act=e.target.closest('[data-do]')?.dataset.do
   if(act==='home'&&page==='home'&&!mode&&current!=null&&db.auto)say(current)
  })
  return true
 }
 if(!attach()){
  const watcher=new MutationObserver(()=>{if(attach())watcher.disconnect()})
  watcher.observe(document.body,{childList:true})
 }
})()
