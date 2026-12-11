const $=s=>document.querySelector(s)
const $$=s=>Array.from(document.querySelectorAll(s))
const area=$('#world')
const tree=new URLSearchParams(location.search).get('v')==='8'
const names=['desk','design','home']
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const body=document.body
body.className=tree?'files':'houses'
let active='',ari,scene=0,night=false
const state=i=>i?'developing':'preview'
const pixelHouse='<svg class="art" viewBox="0 0 11 10" aria-hidden="true"><path d="M5 0h1v1h1v1h1v1h1v1h1v1h1v2h-1v3H1V7H0V5h1V4h1V3h1V2h1V1h1zM2 6v3h2V7h3v2h2V6z" fill-rule="evenodd" fill="currentColor"/></svg>'
const friend=`<svg class="tenant" viewBox="-21 -29 42 51" fill="none" aria-hidden="true">
 <ellipse cy="16" rx="14" ry="4.5" fill="#222" opacity=".13"/>
 <g stroke="#261f2a" stroke-width="1.35" stroke-linejoin="round">
 <path d="M-7 9v6h-3M6 9v6h3" stroke-width="3" stroke-linecap="round"/>
 <path d="M-15 -2Q-15 -16 2 -15Q10 -15 11 -22Q15 -20 10 -13Q16 -10 16 -1Q16 12 1 12Q-15 12 -15 -2Z" fill="#ff79b0"/>
 <g class="face" stroke-width="2.5" stroke-linecap="round"><path d="M-6 -3v3M5 -3v3"/><path d="M-3 3q2.5 3 5 0" stroke-width="1.5"/></g></g>
 </svg>`
const roomLabel=i=>`<span class="name">ari/${names[i]}</span><span class="state">${state(i)}</span>`
if(tree){
 area.innerHTML=`<div class="tree">${pixelHouse}<h1>ari.haus<span>_</span></h1><section>
 ${names.map((n,i)=>`<a class="room" href="#${n}">${roomLabel(i)}</a>`).join('')}
 </section></div>`
 ari=meetAri(area,i=>{location.hash=names[i]})
}else{
 area.innerHTML=names.map((n,i)=>`<a href="#${n}" class="room suite s${i}"><span class="model">${roomDrawing(i)}</span><span class="caption">${roomLabel(i)}</span></a>`).join('')
 area.insertAdjacentHTML('beforeend',`<button class="resident" aria-label="叫 Ari 串门" title="叫 Ari 串门">${friend}</button>`)
 const resident=$('.resident')
 $('.easel').innerHTML=flower('#ff619e',9)
 function visit(i,animate=true){
   const before=resident.getBoundingClientRect()
   const box=$$('.model')[i].getBoundingClientRect()
   const root=area.getBoundingClientRect()
   if(!box.width)return
   scene=i
   resident.style.left=box.x-root.x+box.width*[.37,.53,.43][i]+'px'
   resident.style.top=box.y-root.y+box.height*[.677,.748,.708][i]+'px'
   resident.style.width=box.width*.126+'px'
   resident.getAnimations().forEach(a=>a.cancel())
   const after=resident.getBoundingClientRect()
   if(animate&&!reduced){
    const x=before.left-after.left,y=before.top-after.top
    resident.animate([{translate:`${x}px ${y}px`},{translate:`${x/2}px ${y/2-38}px`},{translate:'0 0'}],{duration:480,easing:'cubic-bezier(.2,.65,.31,1)'})
   }
 }
 function pat(){
   if(!reduced)resident.querySelector('svg').animate([{translate:'0 0'},{translate:'0 -16px'},{translate:'0 0'}],{duration:330})
   const love=document.createElement('span')
   love.className='love';love.textContent='♥'
   resident.append(love);setTimeout(()=>love.remove(),950)
 }
 ari={visit}
 resident.onclick=()=>active?pat():visit((scene+1)%3)
 $$('.suite').forEach((a,i)=>{
   a.onpointerenter=a.onfocus=()=>{if(!active&&scene!==i)visit(i)}
 })
 new ResizeObserver(()=>visit(scene,false)).observe(area)
}
function flower(ink,count){
 const blade=`<path d="M0 0C-9 -13 -32 -44 -18 -76Q0 -109 18 -76C32 -44 9 -13 0 0Z" fill="${ink}"/>`
 return `<g>${Array.from({length:count},(_,i)=>`<g transform="rotate(${360*i/count})">${blade}</g>`).join('')}
 <circle r="22" fill="#201925"/><circle cx="-6" cy="-3" r="2.2" fill="white"/><circle cx="6" cy="-3" r="2.2" fill="white"/><path d="M-5 5q5 5 10 0" stroke="white" stroke-width="2" fill="none" stroke-linecap="round"/></g>`
}

// Small prints accompany the file-tree edition. The room edition already has a full-size illustration.
const makePrint=(content)=>`<svg viewBox="0 0 470 130" fill="none" stroke="var(--ink)" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`
const group=(x,y,content)=>`<g transform="translate(${x} ${y})">${content}</g>`
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const tile=(i)=>`<rect x="-33" y="-27" width="66" height="54" rx="2" fill="var(--surface)"/><path d="M-33 -16H33M-28 -21h1m4 0h1m4 0h1"/>${[
 '<rect x="-22" y="-7" width="12" height="12" fill="var(--tone)"/><path d="M-3 -6h23M-3 2h15M-22 14h42"/>',
 '<path d="M-18 -6l11 10-11 10M-1 14h19"/>',
 '<path d="M-17 1l10 11 23 -20" stroke="var(--tone)" stroke-width="7"/>'
][i]}`
$('#deskPane .print').innerHTML=makePrint(`<path d="M146 65H212Q233 65 233 42V35M146 65H212Q233 65 233 88V95M230 35H260M230 95H260M280 35Q307 35 307 65H352M280 95Q307 95 307 65" stroke-dasharray="4 4"/>
 ${group(115,65,tile(0))}${group(246,34,tile(1))}${group(246,96,tile(0))}${group(355,65,tile(2))}`)
$('#designPane .print').innerHTML=makePrint(`<g stroke="none">${series(3,i=>group(120+i*115,65,`<g transform="scale(.43)">${flower(['#a8b0bc','#ff84b0','var(--tone)'][i],5+i*2)}</g>`))}</g>
 <rect x="302" y="17" width="96" height="96" stroke-dasharray="3 3"/>
 ${[302,398].map(x=>[17,113].map(y=>`<rect x="${x-3}" y="${y-3}" width="6" height="6" fill="var(--surface)"/>`).join('')).join('')}`)
$('#homePane .print').innerHTML=makePrint(`<path d="M51 104H419"/>${series(7,i=>group(82+i*51,104,`<path d="M-12 -22H12L9 0H-9Z" fill="var(--surface)"/>
 <path d="M0 -22v-${i*8+3}"/><path d="M0 -25Q-14 -22 -15 -36Q-4 -35 0 -25Z" fill="var(--tone)"/>
 ${i?'<path d="M0 -28Q2 -41 15 -41Q15 -28 0 -28Z" fill="var(--tone)"/>':''}
 ${i>=3?'<path d="M0 -43Q-14 -40 -16 -54Q-2 -54 0 -43Z" fill="var(--tone)"/>':''}
 ${i>=4?group(0,-i*8-24,`<g transform="scale(${i*.032})" stroke="none">${flower(i===6?'#ffc650':'var(--tone)',7)}</g>`):''}`))}`)
$('.brand').insertAdjacentHTML('beforeend','<span class="pocket">'+friend+'</span>')
$('#info').onclick=()=>$('#about').showModal()
$('.hint').textContent=tree?'点空白处叫 Ari 过来，把它拖到文件名上打开介绍。点粉色小屋，让它回家。':'点 Ari 让它串门，点房间看看里面的产品。右上角可以切换昼夜。'
$('#swap').textContent=tree?'26  玩具屋 ↗':'08  文件树 ↗'
function lighting(){
 body.classList.toggle('night',night)
 const control=$('.light')
 control.textContent=night?'☾':'☼'
 control.setAttribute('aria-label',night?'开灯':'关灯')
 control.setAttribute('aria-pressed',night)
}
$('.light').onclick=()=>{night=!night;lighting()}
function clock(){
 const now=new Date()
 $('.hour')?.setAttribute('transform','rotate('+(now.getHours()*30+now.getMinutes()*.5)+')')
 $('.minute')?.setAttribute('transform','rotate('+now.getMinutes()*6+')')
 $('time').textContent=now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})
}
function route(){
 const index=names.indexOf(location.hash.slice(1))
 active=names[index]||''
 const color=['#ff7cb3','#c6ee58','#54b583'][index]||'#ff7cb3'
 $('link[rel=icon]').href='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="1" y="3" width="30" height="27" rx="11" fill="'+color+'"/><path d="M10 12v4m12-4v4m-10 4q4 5 8 0" fill="none" stroke="#181122" stroke-linecap="round" stroke-width="2.6"/></svg>')
 document.title=(active?'ari/'+active+' · ':'')+'ari.haus'
 body.classList.toggle('opened',!!active)
 body.style.setProperty('--active',color)
 $('#folio').hidden=!active
 $('#swap').href='?v='+(tree?26:8)+(active?'#'+active:'')
 for(const link of $$('a[href^="#"]')){
    if(link.hash==='#'+active)link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
 }
 $$('#folio article').forEach(el=>el.hidden=el.id!==active+'Pane')
 $$('.suite').forEach((el,i)=>{
   el.hidden=!!active&&i!==index
   el.tabIndex=active?-1:0
 })
 if(active)$('#'+active+'Pane').scrollTop=0
 if(!tree)ari.visit(index<0?scene:index,false)
 else requestAnimationFrame(()=>ari.visit(index))
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('#about').open&&active)location.hash='index'
})
window.onhashchange=()=>{
 if(document.startViewTransition&&!reduced)document.startViewTransition(route)
 else route()
}
lighting();clock();setInterval(clock,15000);route()
