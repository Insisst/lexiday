// Only execute code from the release pinned by pack.js.
self.window=self
importScripts('pack.js?v=fast1')
const js=source=>new Blob([source],{type:'text/javascript'})
function png(data){
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 return new Blob([bytes],{type:'image/png'})
}
// The installed archive bundles the original grid UI. Adapt just its library
// and statistics calls after verification. Other releases use their own UI.
function adaptLibrary(source){
 if(self.CIYU_PARTS?.[0]!=='535e1df7a217e4c7b5c0ecbd33ad9a3e1a3a3e742cde936d6edc691679515e3a')return source
 const stats=source.indexOf('o=R.sections.map((t,n)=>{let r=R.bank.filter')
 const endStats=source.indexOf(',s=Array.from({length:90}',stats)
 const fields=source.indexOf('a=R.sections.filter((e,t)=>n.some',endStats)
 const endFields=source.indexOf(',{size:c}=e',fields)
 const type=source.indexOf('n.map(R.type)',endFields)
 const pager=source.indexOf('(0,I.jsx)(`select`,{"aria-label":`跳转题组`',type)
 const next=source.indexOf(',/* @__PURE__ */ (0,I.jsxs)(L,{"data-do":`sgPage:`',pager)
 if([stats,endStats,fields,endFields,type,pager,next].some(i=>i<0))return source
 return source.slice(0,stats)+'o=R.subjectStats(t)'+source.slice(endStats,fields)+
  '{subjects:a,years:o,topics:s,types:bankTypes}=R.libraryFields(n,e.subject)'+
  source.slice(endFields,type)+'bankTypes'+source.slice(type+'n.map(R.type)'.length,pager)+
  'R.groupSelectors(I.jsx,r.length,c,l)'+source.slice(next)
}
async function catalog(content,app){
 // The legacy bundle registers UI components alongside its data loader.
 // Only the loader runs here. No UI is mounted in the worker.
 self.document={compatMode:'CSS1Compat',createElement:()=>({style:{},setAttribute(){}})}
 self.DOMParser=class {}
 const urls=[content,app].map(b=>URL.createObjectURL(b))
 try{importScripts(...urls)}finally{urls.forEach(u=>URL.revokeObjectURL(u))}
 const sources={past:{rows:[]},extra:{rows:[]},papers:{rows:[]}}
 const model={bank:[],index:new Map(),sections:[],sources}
 await self.CiyuSGCC.bootBank(model)
 const {bank,index,byNumber,...rest}=model
 // Send each question once and rebuild references by ID on the main thread.
 for(const list of [...Object.values(sources),...rest.editions.values(),...rest.sets]){
  list.rows=list.rows.map(q=>q.id)
 }
 for(let i=0;i<bank.length;i+=400)postMessage({batch:bank.slice(i,i+400)})
 postMessage({model:rest})
}
async function verified(blob,expected){
 if(!blob||blob.size>40000000)return false
 const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
 return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('')===expected
}
self.onmessage=({data})=>run(data).catch(()=>postMessage({fallback:true}))
async function run({blob,parts}){
 let data
 if(parts){
  if(!await verified(parts[0],CIYU_PARTS[0])||!await verified(parts[1],CIYU_PARTS[1]))return postMessage({invalid:true})
  data=JSON.parse(await parts[0].text())
 }else{
  if(!await verified(blob,self.CIYU_PACK))return postMessage({invalid:true})
  data=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).json()
  if(data[3].length===9&&self.CIYU_PARTS){
   const content=js(data[3][6])
   data[3][6]=''
   parts=[new Blob([JSON.stringify(data)]),content]
   postMessage({cache:parts})
  }
 }
 const [html,css,sg,code]=data
 const images=[]
 const style=css.replace(/data:image\/png;base64,([a-zA-Z0-9+/=]+)/g,(_,data)=>'__png'+(images.push(png(data))-1)+'__')
 if(code.length===9)code[7]=adaptLibrary(code[7])
 const scripts=code.map(js)
 if(parts)scripts[6]=parts[1]
 postMessage({page:{html,style,images,sg:sg+'@media(max-width:640px){.bank-pager [data-sg-filter=range]{order:-1;min-width:100%}}',scripts}})
 await catalog(scripts[6],scripts[7])
}
