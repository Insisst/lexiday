// Only execute code from the release pinned by pack.js.
self.window=self
importScripts('pack.js?v=fast1')
const js=source=>new Blob([source],{type:'text/javascript'})
function png(data){
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 return new Blob([bytes],{type:'image/png'})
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
 const scripts=code.map(js)
 if(parts)scripts[6]=parts[1]
 postMessage({page:{html,style,images,sg,scripts}})
 await catalog(scripts[6],scripts[7])
}
