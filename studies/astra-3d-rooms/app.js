function start(){
  const T=THREE,canvas=document.querySelector('canvas')
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.autoUpdate=false
  renderer.toneMapping=T.NeutralToneMapping
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,100)
  const sun=new T.DirectionalLight(),sky=new T.HemisphereLight(0xfffbef,0xf9c798)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-7,top:7,near:.1,far:35})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.014
  sun.shadow.bias=-.00017
  scene.add(sun,sky)
  const environment=new T.PMREMGenerator(renderer)
  const room=new T.RoomEnvironment()
  scene.environment=environment.fromScene(room,.04).texture
  room.dispose()
  environment.dispose()
  const model=pavilion(T,scene),s=Life.create()
  const nav=document.querySelector('nav'),card=document.querySelector('aside')
  const buttons=Array.from(document.querySelectorAll('#time button'))
  function focus(i){
    Life.select(s,i)
    document.body.classList.toggle('focus',i!==null)
    card.hidden=i===null
    nav.hidden=i!==null
    if(i===null) return
    const data=Life.rooms[i]
    card.querySelector('h1').textContent=data.name
    card.querySelector('strong').textContent=data.title
    card.querySelector('p').textContent=data.text
    card.querySelector('a').hidden=i!==1
  }
  const labels=Life.rooms.map(({name},i)=>{
    const el=document.createElement('button')
    el.textContent=name
    el.dataset.id='0'+(i+1)
    el.onclick=()=>focus(i)
    nav.append(el)
    return el
  })
  document.querySelector('#back').onclick=()=>focus(null)
  window.addEventListener('keydown',e=>{ if(e.key==='Escape') focus(null) })
  buttons.forEach((el,i)=>el.onclick=()=>{
    Life.mode(s,i)
    shadowTime=-1
    document.body.classList.toggle('night',i===2)
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
  })
  const ray=new T.Raycaster(),pointer=new T.Vector2(),gaze=new T.Vector2()
  function point(e){
    pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
  }
  function pick(){
    ray.setFromCamera(pointer,camera)
    return ray.intersectObjects(scene.children,true).find(h=>!h.object.userData.ignore)
  }
  canvas.addEventListener('pointermove',e=>{
    point(e)
    canvas.style.cursor=pick()?'pointer':'default'
  })
  canvas.addEventListener('pointerleave',()=>pointer.set(0,0))
  canvas.addEventListener('click',e=>{
    point(e)
    const hit=pick()
    if(!hit){ focus(null); return }
    let root=hit.object
    while(root.parent!==scene) root=root.parent
    if(root.userData.ari){ s.pet=.62; return }
    const i=root.userData.room
    if(i===undefined) return
    if(hit.object.userData.floor){
      if(s.room!==null && s.room!==i) focus(null)
      Life.walk(s,i,hit.point.x,hit.point.z)
    } else focus(i)
  })
  let w,h,viewWidth,cx,cy,prev,shadowTime=-1
  const windowColor=new T.Color(),dest=new T.Color()
  const mix=(a,b,k)=>a+(b-a)*k
  function frame(ms){
    const dt=Math.min(.08,(ms-(prev??ms))/1000),t=ms/1000
    prev=ms
    Life.tick(s,dt)
    if(w!==innerWidth||h!==innerHeight){
      w=innerWidth; h=innerHeight
      renderer.setSize(w,h,false)
    }
    const aspect=w/h,small=w<=760||aspect<=1,overview=s.room===null
    const width=overview?Math.max(17.45,9.85*aspect):
      small?Math.max(6.65,12.6*aspect):Math.max(10.7,8.65*aspect)
    const k=viewWidth===undefined?1:1-Math.exp(-dt*5.3)
    const x=overview?0:Life.rooms[s.room].x+(small?0:width*.17)
    const y=1.36+width/aspect*(overview?-.018:small?-.155:0)
    cx=mix(cx??x,x,k)
    cy=mix(cy??y,y,k)
    viewWidth=mix(viewWidth??width,width,k)
    const v=viewWidth/2
    Object.assign(camera,{left:-v,right:v,top:v/aspect,bottom:-v/aspect})
    camera.position.set(cx+2.6,cy+10,21)
    camera.lookAt(cx,cy,0)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    if(overview){
      // Keep one baseline below the lowest corner of the plinth.
      const edge=new T.Vector3(7.62,-.57,2.48).project(camera)
      nav.style.top=Math.min(h-51,h*.95-63,(1-edge.y)*h/2+Math.min(16,h*.014))+'px'
      labels.forEach((el,i)=>{
        const pt=new T.Vector3(Life.rooms[i].x,-.57,2.47).project(camera)
        el.style.left=(1+pt.x)*w/2+'px'
      })
    }
    const [,bg,tint,power,ambient,sx,sy]=Life.modes[s.mode]
    const night=s.mode===2
    const f=night||shadowTime<0?1:1-Math.exp(-dt*4)
    document.body.style.backgroundColor=dest.set(bg).getStyle()
    windowColor.lerp(dest.set([0xfff6d9,0xffdbb6,0x1e2d4b][s.mode]),f)
    sun.color.lerp(dest.set(tint),f)
    sun.position.lerp(new T.Vector3(sx,sy,-9),f)
    sun.intensity=mix(sun.intensity,power,f)
    sky.intensity=mix(sky.intensity,ambient,f)
    sky.color.lerp(dest.set(night?0x93b7ff:0xfffaff),f)
    sky.groundColor.lerp(dest.set(night?0x735f60:0xf9c798),f)
    scene.environmentIntensity=mix(scene.environmentIntensity,night?.075:.52,f)
    model.sunlight(sun.position.x,sun.position.y,sun.intensity,windowColor)
    const head=new T.Vector3(s.x,.72,s.z).project(camera)
    gaze.lerp(new T.Vector2(Life.clamp((pointer.x-head.x)*2,-1,1),Life.clamp((pointer.y-head.y)*2,-1,1)),k)
    model.animate(s,t,gaze)
    if(t-shadowTime>1/24){
      renderer.shadowMap.needsUpdate=true
      shadowTime=t
    }
    renderer.render(scene,camera)
    requestAnimationFrame(frame)
  }
  const first=performance.now()/1000
  frame(first*1000)
}
start()
