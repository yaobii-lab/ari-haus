// 21–26. Render through the same room controls as the first collection.
function character(){
 const petal=series(12,i=>`<path transform="rotate(${30*i})" d="M-14 0L-15 -86Q-15 -91 -10 -91H10Q15 -91 15 -86L14 0Z"/>`)
 const eye=x=>`<g transform="translate(${x} -5)"><ellipse rx="14" ry="21" fill="white"/><ellipse class="pupil" rx="7.7" ry="13" fill="#19171c"/></g>`
 return `<button class="pet" aria-label="Move the star">${svg(`<g fill="#ff51b7" stroke="none"><g class="petals">${petal}</g><circle r="43"/><g class="eyes">${eye(-15)}${eye(15)}</g></g>`)}</button>`
}
function door(i){
 return `<span class="doorway"><span class="doorPanel">${i+1}</span></span>`
}
function windowPane(i){
 return `<span class="grab" title="Drag"><i></i><i></i><i></i><span>✥</span></span><span class="inside"><span class="typewall">ari.haus</span></span>`
}
function coupon(i){
 return `<span class="serial">A–0${i+1}</span><span class="code">${series(35,j=>`<i style="height:${(j*j+j*3+i)%7+1}px"></i>`)}</span>`
}
function tear(){
 return `<article class="flyer"><div class="press"><div class="pressline"><span>NO. 0001</span><span>ADMIT ONE</span></div>
 <b>ari.haus</b>
 <div class="printmark">${star}${star}${star}</div>
 <div class="pressline"><span>TAKE ONE</span><span>↓ &nbsp; ↓ &nbsp; ↓</span></div></div>${rooms(coupon)}</article>`
}
function mobileArt(i){
 const content=[
  `<rect x="15" y="20" width="98" height="66" fill="#fff"/><path d="M15 33H113"/><path d="M25 46l7 6-7 6M37 58h10"/><rect x="57" y="51" width="87" height="46" fill="#ceff5f"/><g fill="black">${series(3,k=>`<circle class="typing" style="animation-delay:${k*.17}s" cx="${83+k*17}" cy="74" r="4"/>`)}</g>`,
  `<g class="bend"><path d="M22 86Q45 -17 135 63" stroke="#ff3ea9" stroke-width="6"/><path d="M22 86L45 -17 135 63" stroke-dasharray="3 3"/><rect x="18" y="82" width="8" height="8" fill="white"/><rect x="131" y="59" width="8" height="8" fill="white"/></g><path d="M62 33L71 77 80 63 94 81 102 75 87 57 104 54Z" fill="#131313"/>`,
  `<g class="sun" fill="#ffe853"><circle cx="83" cy="51" r="28"/>${series(12,j=>`<path d="M83 9v8" transform="rotate(${30*j} 83 51)"/>`)}</g><path d="M6 92Q35 46 84 78Q121 48 154 92Z" fill="#97c7ff"/><path d="M61 90Q111 44 154 92Z" fill="#fff"/>`
 ]
 return `<span class="pin" title="Drag">✥</span>${svg('<g stroke-width="2">'+content[i]+'</g>','0 0 160 110')}`
}
const rounds=[
 ()=>mast('01 — 03')+character()+rooms(door)+foot('(ari)*','drag ✳'),
 ()=>'<div class="typewall">ari.haus</div>'+rooms(windowPane)+foot('ari.haus &nbsp; / &nbsp; layers','✥ &nbsp; move'),
 tear,
 ()=>mast('RGB &nbsp; / &nbsp; 03')+'<canvas aria-hidden="true"></canvas>'+rooms()+foot('light studies','x / y'),
 ()=>mast('mobile &nbsp; / &nbsp; 03')+'<svg class="strings" aria-hidden="true">'+series(3,()=>'<line stroke="currentColor"/><circle r="4"/>')+'</svg>'+rooms(mobileArt)+foot('(ari)*','✥ &nbsp; drag'),
 ()=>mast('A—01 &nbsp; / &nbsp; 03')+rooms(interior)+foot('ari.haus &nbsp; / &nbsp; interiors','(ari)*')
]
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches

// Capture the handle independently of the actual link. Release is also a click target on touch.
function handle(node,start,move,end){
 node.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()})
 node.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  e.preventDefault()
  node.setPointerCapture(e.pointerId)
  start(e)
  node.onpointermove=move
  node.onlostpointercapture=ev=>{
    node.onpointermove=node.onlostpointercapture=null
    end(ev)
  }
 }
}
function pet(){
 const p=area.querySelector('.pet'),links=[...area.querySelectorAll('.room')]
 const eyes=p.querySelector('.eyes')
 let targetX=innerWidth/2,targetY=innerHeight*.388,x=targetX,y=targetY,vx=0,vy=0,held=false,hot,frame
 const center=()=>{targetX=innerWidth/2;targetY=innerHeight*.388}
 const setHot=r=>{
  if(hot!==r){
    hot?.classList.remove('open')
    hot=r
    r?.classList.add('open')
  }
 }
 function tick(){
  vx=(vx+(targetX-x)*.16)*.71;vy=(vy+(targetY-y)*.16)*.71
  x+=vx;y+=vy
  p.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px) rotate(${Math.max(-28,Math.min(28,vx*1.3))}deg)`
  frame=Math.abs(targetX-x)+Math.abs(targetY-y)+Math.abs(vx)+Math.abs(vy)>.1?requestAnimationFrame(tick):0
 }
 function wake(){if(!frame)tick()}
 window.onresize=()=>{center();wake()}
 area.onpointermove=e=>{
  const dx=e.clientX-x,dy=e.clientY-y,d=Math.hypot(dx,dy)||1
  eyes.style.transform=`translate(${dx/d*5}px,${dy/d*5}px)`
  for(const pupil of p.querySelectorAll('.pupil'))pupil.setAttribute('transform',`translate(${dx/d*5} ${dy/d*6})`)
  if(held||lowMotion)return
  center()
  targetX+=(e.clientX-innerWidth/2)*.16;targetY+=(e.clientY-innerHeight/2)*.09
  wake()
 }
 for(const link of links){
   link.onpointerenter=link.onfocus=()=>{
    if(held||lowMotion)return
    const r=link.getBoundingClientRect()
    targetX=r.left+r.width/2;targetY=r.top-p.offsetWidth*.55;wake()
   }
   link.onpointermove=e=>{if(!held)e.stopPropagation()}
   link.onblur=()=>{center();wake()}
 }
 handle(p,()=>{held=true},e=>{
    targetX=e.clientX;targetY=e.clientY
    setHot(links.find(link=>{
      const r=link.getBoundingClientRect()
      return e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top-28&&e.clientY<r.bottom+24
    }))
    wake()
 },()=>{
   held=false
   if(hot)hot.click()
   else if(!lowMotion)vy=-23
   setHot(null);center();wake()
 })
 p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){vy=-23;wake()}}
 tick()
}
function layers(){
 const boxes=[...area.querySelectorAll('.room')]
 let z=1
 function align(box){
   const r=box.querySelector('.inside').getBoundingClientRect()
   box.querySelector('.typewall').style.transform=`translate(${-r.x}px,${-r.y}px)`
 }
 for(const box of boxes){
   let dx,dy
   handle(box.querySelector('.grab'),e=>{
     box.style.zIndex=++z;dx=e.clientX-box.offsetLeft;dy=e.clientY-box.offsetTop
   },e=>{
     box.style.left=Math.max(0,Math.min(innerWidth-box.offsetWidth,e.clientX-dx))+'px'
     box.style.top=Math.max(0,Math.min(innerHeight-box.offsetHeight,e.clientY-dy))+'px'
     align(box)
   },()=>{})
   box.onfocus=()=>box.style.zIndex=++z
   align(box)
 }
 window.onresize=()=>boxes.forEach(box=>{box.style.left=box.style.top='';align(box)})
 document.fonts.ready.then(()=>boxes.forEach(align))
}
function stubs(){
 for(const el of area.querySelectorAll('.room')){
   let start,dist=0
   el.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return
     el.setPointerCapture(e.pointerId)
     start=e.clientY;dist=0
     el.onpointermove=ev=>{
       dist=Math.max(0,ev.clientY-start)
       el.style.transform=`translateY(${Math.min(120,dist)*.68}px) rotate(${Math.min(12,dist/7)}deg)`
     }
     el.onlostpointercapture=()=>{el.onpointermove=null;el.style.transform=''}
   }
   el.addEventListener('dragstart',e=>e.preventDefault())
   el.addEventListener('click',()=>{
     if(lowMotion)return
     el.animate([{transform:`translateY(${Math.min(120,dist)*.68}px)`},{transform:'translateY(52vh) rotate(24deg)',opacity:0,offset:.52},{transform:'translateY(-10px)',opacity:0,offset:.75},{transform:'none',opacity:1}],{duration:940,easing:'ease-out'})
   })
 }
}


// Temporal echoes of three words. Horizontal motion stretches the print, vertical motion bends it.
function afterimage(){
 const c=area.querySelector('canvas'),g=c.getContext('2d')
 const lines=[...area.querySelectorAll('.name')]
 let xx=.6,yy=.32,tx=xx,ty=yy,frame
 function draw(){
   xx+=(tx-xx)*.14;yy+=(ty-yy)*.14
   g.clearRect(0,0,innerWidth,innerHeight)
   g.globalCompositeOperation='lighter'
   const colors=[[350,38],[253,183],[155,80]]
   lines.forEach((line,i)=>{
     const r=line.getBoundingClientRect(),font=getComputedStyle(line)
     g.font=font.fontWeight+' '+font.fontSize+' Archivo'
     g.letterSpacing=font.letterSpacing
     g.textBaseline='middle'
     const length=Math.min(innerWidth*.61,innerWidth-r.right-10)
     for(let n=1;n<=96;n++){
       const m=n/96,u=m*(.94+.06*Math.cos(i*4))
       const a=(yy-.5)*Math.sin(m*4.8+i*1.8)*m*.24
       const gap=length*u*(.5+xx*.5)
       g.save()
       g.translate(r.x+gap,r.y+r.height*.52+a*innerHeight)
       g.scale(1,1+Math.sin(m*6+i*1.7+yy*5)*m*.56)
       g.strokeStyle=`hsla(${colors[i][0]+(colors[i][1]-colors[i][0])*m} 100% 60% / ${.04+.53*m**1.9})`
       g.lineWidth=.8
       g.strokeText(line.textContent,0,0)
       g.restore()
     }
   })
   frame=Math.abs(tx-xx)+Math.abs(ty-yy)>.002?requestAnimationFrame(draw):0
 }
 function layout(){
   const dpr=Math.min(devicePixelRatio,1.5)
   c.width=innerWidth*dpr;c.height=innerHeight*dpr
   g.setTransform(dpr,0,0,dpr,0,0)
   cancelAnimationFrame(frame);draw()
 }
 document.fonts.ready.then(layout);window.onresize=layout
 if(!lowMotion)area.onpointermove=e=>{
    tx=e.clientX/innerWidth;ty=e.clientY/innerHeight
    if(!frame)frame=requestAnimationFrame(draw)
 }
}
// A damped pendulum per window. The hanging points stay fixed while the weights swing.
function pendulums(){
 const weights=[...area.querySelectorAll('.room')].map((el,i)=>{
   const w={el,i,a:[.1,-.08,.09][i],v:0,grab:false,line:area.querySelectorAll('line')[i],pin:area.querySelectorAll('circle')[i]}
   handle(el.querySelector('.pin'),()=>{w.grab=true;w.v=0},e=>{
    const a=Math.atan2(e.clientX-w.x,e.clientY-w.y)
    const next=Math.max(-w.max,Math.min(a,w.max))
    w.v=(next-w.a)*15;w.a=next
   },()=>{w.grab=false})
   el.onpointerenter=()=>{if(!lowMotion&&!w.grab)w.v+=w.i===2?-.23:.23}
   return w
 })
 function layout(){
   const tall=innerWidth<innerHeight
   weights.forEach((w,i)=>{
    w.x=innerWidth*(tall?[.29,.71,.3][i]:[.23,.5,.77][i]);w.y=innerHeight*.12
    w.l=innerHeight*(tall?[.086,.345,.59][i]:[.18,.35,.24][i])
    w.max=Math.min(.56,Math.asin(Math.min(1,(Math.min(w.x,innerWidth-w.x)-w.el.offsetWidth*.55)/(w.l+w.el.offsetHeight))))
    w.pin.setAttribute('cx',w.x);w.pin.setAttribute('cy',w.y)
    w.line.setAttribute('x1',w.x);w.line.setAttribute('y1',w.y)
   })
 }
 let prev=performance.now()
 function step(now){
   const dt=Math.min((now-prev)/1000,.036);prev=now
   for(const w of weights){
    if(!w.grab){
      w.v+=(-4500/(w.l+110)*Math.sin(w.a)-w.v*1.32)*dt
      w.a+=w.v*dt
      if(Math.abs(w.a)>w.max){w.a=Math.sign(w.a)*w.max;w.v*=-.42}
    }
    const x=w.x+Math.sin(w.a)*w.l,y=w.y+Math.cos(w.a)*w.l
    w.el.style.transform=`translate(${x}px,${y}px) translateX(-50%) rotate(${-w.a}rad)`
    w.line.setAttribute('x2',x);w.line.setAttribute('y2',y)
   }
   requestAnimationFrame(step)
 }
 layout();window.onresize=layout;requestAnimationFrame(step)
}
// Isometric rooms, from back walls towards the viewer. Keeping all geometry in the same
// projection makes the footprint and dimensions legible when doors open.
function interior(i){
 const project=([x,y,z])=>[120+(x-y)*.98,124+(x+y)*.48-z]
 const poly=(points,fill)=>`<polygon points="${points.map(project).join(' ')}" fill="${fill}"/>`
 const line=(...points)=>`<polyline points="${points.map(project).join(' ')}" fill="none"/>`
 const cube=(x,y,z,w,d,h,color='white',side='#eeeeee')=>{
    const a=x+w,b=y+d,c=z+h
    return poly([[x,b,z],[a,b,z],[a,b,c],[x,b,c]],side)+poly([[a,y,z],[a,b,z],[a,b,c],[a,y,c]],color)+poly([[x,y,c],[a,y,c],[a,b,c],[x,b,c]],color)
 }
 const accent=['#ff7cbd','#d0ff52','#7cc6ff'][i],dark='#222'
 const wall=poly([[0,0,0],[100,0,0],[100,0,94],[0,0,94]],'#f4f4f4')+poly([[0,0,0],[0,100,0],[0,100,94],[0,0,94]],'white')
 const mat=cube(18,20,0,71,65,1,accent)
 const floor=cube(0,0,-7,100,100,7)+series(9,k=>line([k*10+10,0,0],[k*10+10,100,0]))+mat
 const win=poly([[0,27,35],[0,76,35],[0,76,77],[0,27,77]],accent)+line([0,50,35],[0,50,77])+line([0,27,55],[0,76,55])
 const table=cube(22,13,1,4,27,29)+cube(78,13,1,4,27,29)+cube(19,11,29,67,32,4)
 const stuff=[
  table+cube(36,19,33,30,5,8)+cube(28,18,40,47,5,28,'white',dark)+cube(39,29,33,26,9,1)+series(3,k=>line([34,23,61-k*4],[46+7*k,23,61-k*4]).replace('fill="none"','stroke="white"'))+cube(48,54,1,5,6,17,dark)+cube(37,46,17,26,23,5)+cube(37,66,21,26,4,23,'white',accent),
  cube(25,11,1,6,28,43,dark)+cube(73,11,1,6,28,43,dark)+cube(22,19,23,61,4,57)+poly([[29,23,30],[49,23,69],[77,23,30]],accent)+cube(68,62,1,20,17,27)+cube(17,67,1,17,22,3,dark)+cube(18,65,4,18,22,3)+cube(21,68,7,18,22,2,accent),
  cube(19,11,1,65,25,43)+cube(18,26,1,66,28,17)+cube(20,26,18,30,26,4)+cube(51,26,18,32,26,4)+cube(60,29,22,17,12,14,accent)+cube(71,57,1,4,4,22,dark)+cube(58,52,23,30,17,3)+cube(20,70,1,13,14,12)+series(4,k=>line([27,76,13],[23+3*k,76,29+7*(k%2)],[15+8*k,76,36]))
 ]
 return svg(`<g stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">${floor}${wall}${win}<g class="furniture">${stuff[i]}</g></g>`,'0 0 240 250')
}

