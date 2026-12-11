// Ari lives at the file tree. Coordinates describe the point between the feet.
function meetAri(host=area,onDrop){
 const area=host
 const tree=area.querySelector('.tree')
 const house=document.createElement('button')
 house.className='nest'
 house.setAttribute('aria-label','Call Ari home')
 house.title='叫 Ari 回家'
 tree.prepend(house)
 house.append(tree.querySelector('.art'))
 const pet=document.createElement('button')
 pet.className='ari'
 pet.setAttribute('aria-label','Ari · 点一下摸摸，拖动可以拎起来')
 pet.innerHTML='<canvas width="32" height="36" aria-hidden="true"></canvas>'
 const mark=document.createElement('span')
 mark.className='ping'
 area.append(mark,pet)
 const brush=pet.firstChild.getContext('2d')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const links=[...tree.querySelectorAll('.room')]
 const random=(a,b)=>a+Math.random()*(b-a)
 const limit=(a,v,b)=>Math.min(b,Math.max(a,v))
 const now=()=>performance.now()/1000
 let x,y,px,py,scale,last=now(),next=last+3,blink=last+1.8,steps=0
 let trip,grab,pointed=false,atHome=true,sleeping=false,restUntil=0,heart=0,gasp=0,visits=0
 function home(){
  const h=house.getBoundingClientRect()
  return [h.right+scale*11,h.bottom+3]
 }
 // Each branch has a perch in the whitespace between its name and status.
 function perch(link){
  const a=link.querySelector('.name').getBoundingClientRect()
  const b=link.querySelector('.state').getBoundingClientRect()
  return [(a.right+b.left)/2,a.bottom+scale*3.5]
 }
 function size(){
  scale=area.clientWidth<410?2:3
  pet.style.setProperty('--pixel',scale+'px')
  ;[x,y]=home()
  px=x+30;py=y;trip=grab=null;atHome=true
  pet.classList.remove('held')
 }
 function safe(X,Y){
  const box=tree.getBoundingClientRect()
  if(X>box.left-26&&X<box.right+26&&Y>box.top-6&&Y<box.bottom+55){
   if(Y<box.top+90)return home()
   return perch(links.reduce((a,b)=>Math.abs(perch(a)[1]-Y)<Math.abs(perch(b)[1]-Y)?a:b))
  }
  return [limit(28,X,area.clientWidth-28),limit(61,Y,area.clientHeight-10)]
 }
 function go(dest,kind='walk'){
  const [tx,ty]=dest,d=Math.hypot(tx-x,ty-y)
  const bound=kind==='jump'||kind==='drop'||(Math.abs(ty-y)>32&&d<240)
  const duration=kind==='drop'?.34:bound?.47:limit(.22,d/335,1.95)
  trip={x,y,tx,ty,start:now(),duration,bound,height:kind==='drop'?8:Math.min(y-47,ty-47,22+d*.19)}
  atHome=kind==='home'
  sleeping=false
  next=now()+duration+random(2.2,4.2)
  if(reduce){x=tx;y=ty;trip=null}
 }
 function pat(){
  heart=now()+1.4;next=now()+3.4;sleeping=false
  if(trip){x=trip.tx;y=trip.ty;trip=null}
 }
 function roam(){
  visits++
  if(visits%5===0){
    go(home(),'home')
    restUntil=next+4
  }else if(visits%5===2||visits%5===4){
    const r=tree.getBoundingClientRect()
    go(safe(random(area.clientWidth*.14,area.clientWidth*.86),visits%5===2?r.bottom+random(64,106):r.top-random(20,90)))
  }else go(perch(links[Math.floor(Math.random()*3)]),'jump')
 }
 function draw(t,dt){
  let lift=0,run=false,dir=0
  if(!grab&&trip){
    const m=trip,u=limit(0,(t-m.start)/m.duration,1),p=u*u*(3-2*u)
    x=m.x+(m.tx-m.x)*p
    y=m.y+(m.ty-m.y)*p
    dir=Math.sign(m.tx-m.x)
    if(m.bound)lift=m.height*4*u*(1-u)
    else{
     run=true;steps+=dt*19
     lift=Math.abs(Math.sin(steps))*scale*1.6
    }
    if(u>=1)trip=null
  }
  if(!trip&&!grab&&!pointed&&!reduce&&t>next&&!document.querySelector('dialog[open]')){
    if(atHome&&t<restUntil)sleeping=true
    else roam()
  }
  const happy=heart>t&&!grab
  if(happy&&!reduce)lift+=Math.max(0,Math.sin((heart-t)*12))*Math.max(0,heart-t-.75)*23
  if(t>blink+.13)blink=t+random(1.9,4.5)
  const shut=t>blink||sleeping
  const gaze=run?dir:Math.round(limit(-1,(px-x)/63,1))
  const bob=reduce?0:Math.round(Math.sin(t*3.4))
  const swing=Math.sign(Math.sin(steps)),leg=grab?Math.sign(Math.sin(t*20)):run?swing:0
  pet.style.transform=`translate(${Math.round(x)}px,${Math.round(y-lift)}px) translate(-50%,-100%)`
  const c=brush,pink='#ff76b4',shadow='#f44c93',ink='#241928'
  c.clearRect(0,0,32,36)
  const box=(x,y,w,h,color=ink)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  // Two feet, cheeks, tiny hands and the upturned tuft from the Ari Desk mark.
  if(lift<4&&!grab)box(10,35,12,1,'#eae6eb')
  box(11-leg*2,33+(leg<0?-1:0),3,2,ink)
  box(18-leg*2,33+(leg>0?-1:0),3,2,ink)
  c.save()
  c.translate(run?dir:0,sleeping?2:grab?-1:0)
  const top=sleeping?24:21+(run||grab?0:Math.min(0,bob))
  box(12,top,8,33-top,pink)
  box(10,top+1,12,32-top,pink)
  box(9,top+3,14,28-top,pink)
  box(12,32,8,1,shadow)
  box(10,31,2,1,shadow);box(20,31,2,1,shadow)
  box(18,top-1,3,2,pink)
  box(20,top-2,2,2,pink)
  box(21+(run?-dir:bob),top-4,1,3,pink)
  box(12,top+1,3,1,'#ffb6d6')
  box(8,grab?24:28+leg,2,2,shadow)
  box(22,grab?24:28-leg,2,2,shadow)
  const eyeY=sleeping?28:25+Math.round(limit(-1,(py-y+23)/115,1))
  for(const ex of [12+gaze,18+gaze]){
    if(happy){box(ex,eyeY,2,1);box(ex-1,eyeY+1,1,1);box(ex+2,eyeY+1,1,1)}
    else if(shut)box(ex,eyeY+1,2,1)
    else box(ex,eyeY,2,3)
  }
  if(grab||gasp>t)box(15+gaze,eyeY+3,2,2)
  else if(!sleeping){
    box(14+gaze,eyeY+3,1,1);box(17+gaze,eyeY+3,1,1);box(15+gaze,eyeY+4,2,1)
    if(happy){box(10,eyeY+3,3,1,'#ff3077');box(19,eyeY+3,3,1,'#ff3077')}
  }
  c.restore()
  const symbol=(ox,oy,lines,color)=>lines.forEach((row,j)=>[...row].forEach((bit,i)=>{if(bit==='1')box(ox+i,oy+j,1,1,color)}))
  if(happy)symbol(13,Math.round(1+8*(heart-t)),['0110110','1111111','1111111','0111110','0011100','0001000'],'#ff378c')
  else if(sleeping)symbol(22,12+bob,['11111','00010','00100','01000','11111'],ink)
  else if(grab||gasp>t)symbol(15,8+bob,['11','11','11','11','00','11'],ink)
 }
 function frame(){
  const t=now()
  if(area.clientWidth&&t-last>=.032){
    draw(t,Math.min(.08,t-last));last=t
  }
  requestAnimationFrame(frame)
 }
 area.addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY})
 area.addEventListener('click',e=>{
  if(e.target.closest('a,button')||grab)return
  const pos=safe(e.clientX,e.clientY)
  mark.style.left=pos[0]+'px';mark.style.top=pos[1]+'px'
  if(!reduce)mark.animate([{opacity:1,transform:'scale(.3)'},{opacity:0,transform:'scale(1.5)'}],400)
  go(pos)
 })
 house.onclick=()=>{if(!grab){go(home(),'home');next=now()+1.9;restUntil=next+7}}
 for(const link of links){
   link.onpointerenter=link.onfocus=()=>{
     if(!grab&&!pointed){go(perch(link),'jump');gasp=now()+.55}
   }
 }
 pet.onpointerenter=()=>{pointed=true;sleeping=false;next=now()+3}
 pet.onpointerleave=()=>{pointed=false;next=now()+2.5}
 pet.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   pet.setPointerCapture(e.pointerId)
   grab={x:e.clientX,y:e.clientY,dx:x-e.clientX,dy:y-e.clientY,moved:false}
   trip=null;sleeping=false
 }
 pet.onpointermove=e=>{
   if(!grab)return
   if(Math.hypot(e.clientX-grab.x,e.clientY-grab.y)>5)grab.moved=true
   if(!grab.moved)return
   pet.classList.add('held')
   x=limit(24,e.clientX+grab.dx,area.clientWidth-24)
   y=limit(60,e.clientY+grab.dy,area.clientHeight-8)
 }
 pet.onlostpointercapture=()=>{
   if(!grab)return
   pet.classList.remove('held')
   const moved=grab.moved
   grab=null
   const target=onDrop&&links.findIndex(el=>{
     const r=el.getBoundingClientRect()
     return x>=r.left&&x<=r.right&&y-9*scale>=r.top&&y-9*scale<=r.bottom
   })
   if(moved&&target>=0)onDrop(target)
   else if(moved)go(safe(x,y+34),'drop')
   else pat()
 }
 pet.onclick=e=>{if(e.detail===0)pat()}
 size()
 new ResizeObserver(size).observe(area)
 frame()
 return {pet,pat,visit:i=>go(i<0?home():perch(links[i]),i<0?'home':'jump')}
}

