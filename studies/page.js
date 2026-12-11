const id=Number(new URLSearchParams(location.search).get('v'))||1
const names=['desk','design','home']
const titles=['Agent workspace','Design canvas','Daily planner']
const copy=[
 'Dispatch tasks to agents and review their work together.',
 'A canvas for collecting references, arranging drafts and choosing what to keep.',
 'A personal space for today’s tasks, focus sessions and longer-term plans.'
]
const word='<b class="brand">ari.haus</b>'
const mast=(label='',logo=word)=>`<header>${logo}<small>${label}</small></header>`
const foot=(a,b)=>`<footer><small>${a}</small><small>${b}</small></footer>`
const artboard='<canvas width="1000" height="1000" aria-hidden="true"></canvas>'
const area=document.querySelector('main')
function room(i, graphic='',desc=false){
 const tag=i?'button':'a'
 const attrs=i?'aria-haspopup="dialog"':'href="../desk/" target="_blank" rel="noopener"'
 return `<${tag} ${attrs} class="room r${i}" data-i="${i}">${graphic}<span class="name">ari/${names[i]}</span>${desc?'<span class="desc">'+titles[i]+'</span>':''}<span class="state">${i?'developing':'preview <span aria-hidden="true">↗</span>'}</span></${tag}>`
}
const rooms=(fn=()=>'',desc=false)=>'<section>'+names.map((_,i)=>room(i,fn(i),desc)).join('')+'</section>'
const num=i=>'<small>0'+(i+1)+'</small>'
const op=i=>'<div class="op">'+print(i)+'</div>'
const studies=[
 ()=>`<div class="group"><header><b>house of <em>(ari)*</em></b><span>still decorating.</span><span>ari.haus</span></header>${rooms()}</div>`,
 ()=>mast('Index &nbsp; / &nbsp; 01—03')+rooms(wire,true)+foot('Ari &nbsp; / &nbsp; Software','( 2026 )'),
 ()=>mast('Digital tools','<b class="brand">ARI.HAUS ✳</b>')+artboard+rooms(i=>num(i),true),
 ()=>`<div class="tiles"><h1>ari.<br>haus</h1>${room(0,wire(0),true)}${room(1,wire(1))}<div class="dot"></div>${room(2,wire(2))}<div class="edition">Digital tools<br>01 — 03</div></div>`,
 ()=>mast('Volume 01','<i>House of Ari</i>')+rooms(i=>'<span class="pearl"></span>')+foot('Product catalogue','ari.haus'),
 ()=>mast('Product studies &nbsp; (03)')+rooms(i=>instrument(i)+num(i),true),
 ()=>mast('TOOLS (3)','<b class="brand">ari.haus</b>')+rooms(pixel)+foot('✳','[ 01 – 03 ]'),
 ()=>`<div class="tree">${pixel(2)}<h1>ari.haus<span>_</span></h1>${rooms()}</div>`,
 ()=>mast('Library / 3 volumes')+rooms(i=>num(i)+'<div class="binding">'+wire(i)+'</div>',true)+foot('Series A','Digital editions'),
 ()=>mast('Particle studies &nbsp; / &nbsp; 01')+artboard+rooms(i=>num(i),true)+foot('ari.haus','+ &nbsp; + &nbsp; +'),
 ()=>mast('Plan no. 01 &nbsp; / &nbsp; Ground floor')+`<div class="floor">${plan}${rooms()}</div>`+foot('Ari &nbsp; / &nbsp; 3 rooms','N ↑'),
 ()=>mast('Keyboard &nbsp; / &nbsp; 3 keys')+rooms(i=>'<span class="cap">'+pixel(i)+'</span>'),
 ()=>mast('Digital tools &nbsp; / &nbsp; Vol. 1')+`<article>${room(0,op(0))}${room(1,op(1))}${room(2,op(2))}</article>`+foot('Edition 2026','Ari · Product index'),
 ()=>mast('Colour separation &nbsp; / &nbsp; CMY')+rooms(i=>'<span class="disc"></span>')+foot('⊕','⊕'),
 ()=>mast('Product directory')+rooms(i=>num(i)+op(i),true),
 ()=>mast('Desktop','<b>✿ &nbsp; ari.haus</b>')+rooms(i=>'<span class="bar">× <span>− &nbsp; □</span></span>'+pixel(i),true)+foot('3 items','ari.haus'),
 ()=>mast('Spectrum','<b class="brand">ari.haus</b>')+rooms(i=>'<span class="beam"></span>'+num(i)),
 ()=>mast('System map &nbsp; / &nbsp; 03')+`<div class="map">${orbit}<strong>ari<span>.</span></strong>${rooms()}</div>`+foot('Orbital view','+'),
 ()=>mast('Software collection')+landscape+rooms(i=>num(i),true),
 ()=>`<div class="seal">${star}<b>ari.haus</b></div>${rooms()}`
]
document.body.className='v'+id
studies.push(...rounds)
area.innerHTML=(studies[id-1]||studies[0])()
const canvas=document.querySelector('canvas')
if(canvas&&id!==24)sculpture(canvas,id===3)
const dialog=document.querySelector('dialog')
for(const el of document.querySelectorAll('.room')){
 const i=Number(el.dataset.i)
 if(i)el.onclick=()=>{
   dialog.querySelector('h2').textContent='ari/'+names[i]
   dialog.querySelector('p').textContent=copy[i]
   dialog.showModal()
 }
 if(id===16){
   const bar=el.querySelector('.bar')
   bar.onpointerdown=e=>{
     e.preventDefault()
     bar.setPointerCapture(e.pointerId)
     const x=e.clientX-el.offsetLeft,y=e.clientY-el.offsetTop
     area.querySelectorAll('.room').forEach(o=>o.style.zIndex='1')
     el.style.zIndex='2'
     bar.onpointermove=ev=>{
       el.style.left=Math.max(0,Math.min(innerWidth-el.offsetWidth,ev.clientX-x))+'px'
       el.style.top=Math.max(46,Math.min(innerHeight-el.offsetHeight,ev.clientY-y))+'px'
     }
     bar.onlostpointercapture=()=>bar.onpointermove=null
   }
   bar.onclick=e=>{e.preventDefault();e.stopPropagation()}
 }
}
dialog.querySelector('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
document.addEventListener('keydown',e=>{
 if(!e.ctrlKey && !e.metaKey && !e.altKey && !dialog.open && parent!==window && ['ArrowLeft','ArrowRight','Escape','f','F'].includes(e.key)){
   e.preventDefault()
   parent.postMessage({key:e.key},location.origin)
 }
})
if([7,19,20].includes(id)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 area.onpointermove=e=>{
    area.style.setProperty('--x',e.clientX+'px')
    area.style.setProperty('--y',e.clientY+'px')
    area.style.setProperty('--t',e.clientX/innerWidth-.5)
 }
}
if(id===8)meetAri()

if(id>=21&&id<=25)[pet,layers,stubs,afterimage,pendulums][id-21]()
