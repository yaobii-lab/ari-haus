function pavilion(T,scene){
  const oak=0xc59261, pale=0xe2bb8a, ink=0x39433c, paper=0xfff3d9,
    brass=0xb88748, rust=0xc56442, sage=0x75946b, blue=0x527287
  const metal=new T.MeshStandardMaterial({color:0xc4c8c4,roughness:.39,metalness:.55})
  const materials=new Map(), geometries=new Map()
  function geometry(key,make){
    if(!geometries.has(key)) geometries.set(key,make())
    return geometries.get(key)
  }
  function add(parent,obj,x,y,z){
    parent.add(obj)
    obj.position.set(x,y,z)
    return obj
  }
  const group=(p,x,y,z)=>add(p,new T.Group(),x,y,z)
  function mesh(p,g,c,x,y,z){
    if(typeof c==='number'){
      if(!materials.has(c)) materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.78}))
      c=materials.get(c)
    }
    const obj=add(p,new T.Mesh(g,c),x,y,z)
    obj.castShadow=obj.receiveShadow=!c.isMeshBasicMaterial
    return obj
  }
  function box(p,c,x,y,z,w,h,d,r=.025){
    r=Math.min(w/2,h/2,d/2,r)
    const g=geometry([w,h,d,r].join(),()=>r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d))
    return mesh(p,g,c,x,y,z)
  }
  function cylinder(p,c,x,y,z,r,h,b=r){
    return mesh(p,geometry('c'+[r,h,b],()=>new T.CylinderGeometry(r,b,h,32)),c,x,y,z)
  }
  const profile=Array.from({length:21},(_,i)=>new T.Vector2(Math.sin(Math.PI*i/20),-Math.cos(Math.PI*i/20)))
  const sphere=new T.LatheGeometry(profile,32)
  function oval(p,c,x,y,z,w,h=w,d=w){
    const o=mesh(p,sphere,c,x,y,z)
    o.scale.set(w,h,d)
    return o
  }
  function rod(p,c,a,b,r){
    const start=new T.Vector3(...a),end=new T.Vector3(...b)
    const axis=end.clone().sub(start)
    const o=cylinder(p,c,...start.lerp(end,.5).toArray(),r,axis.length())
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
    return o
  }
  // Soft radial occlusion, layered with the directional shadow at each foot.
  const pad=document.createElement('canvas')
  pad.width=pad.height=128
  const ctx=pad.getContext('2d'),fade=ctx.createRadialGradient(64,64,0,64,64,64)
  fade.addColorStop(0,'white')
  fade.addColorStop(.42,'rgba(255,255,255,.56)')
  fade.addColorStop(1,'rgba(255,255,255,0)')
  ctx.fillStyle=fade
  ctx.fillRect(0,0,128,128)
  const texture=new T.CanvasTexture(pad)
  function wash(p,x,y,z,w,d,opacity,color=0x452515){
    const mat=new T.MeshBasicMaterial({map:texture,color,opacity,transparent:true,depthWrite:false})
    const o=mesh(p,new T.PlaneGeometry(w,d),mat,x,y+.006,z)
    o.rotation.x=-Math.PI/2
    o.userData.ignore=true
    return o
  }
  function halo(p,x,y,z,w,h,color){
    const m=new T.SpriteMaterial({map:texture,color,transparent:true,opacity:0,
      depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})
    const sprite=add(p,new T.Sprite(m),x,y,z)
    sprite.scale.set(w,h,1)
    sprite.userData.ignore=true
    return sprite
  }
  const lamps=[],skies=[],beams=[],signals=[],steam=[],stars=[]
  function nightWindow(p,i){
    const sky=group(p,-.97,2,-2.304)
    stars.push(sky)
    const random=seeded(309+i)
    const starlight=new T.MeshBasicMaterial({color:0xccdeff,toneMapped:false})
    for(let j=0;j<9;j++){
      const r=.009+random()*.01
      oval(sky,starlight,(random()-.5)*1.92,random()*2.1-1,0,r,r,.005)
    }
    const moon=halo(sky,.48,.73,0,1.48,1.48,0x80acff)
    moon.material.opacity=i===1?.44:.17
    if(i===1) oval(sky,starlight,.48,.73,.01,.112,.112,.006)
  }
  function lamp(p,x,y,z){
    const root=group(p,x,y,z)
    cylinder(root,ink,0,.03,0,.17,.055)
    rod(root,brass,[0,0,0],[0,.63,0],.025)
    rod(root,brass,[0,.63,0],[.2,.63,0],.025)
    const shade=new T.MeshStandardMaterial({color:paper,emissive:0xffc477})
    cylinder(root,shade,.2,.52,0,.102,.235,.226)
    cylinder(root,brass,.2,.65,0,.07,.045)
    const light=add(root,new T.PointLight(0xffad54,0,3.75,1.65),.2,.35,.085)
    const bloom=halo(root,.2,.45,.055,1.35,1.24,0xffae48)
    // Warm bounce below the front edge, leaving the corners in cool shadow.
    const pool=wash(p,Life.clamp(x+.38,-.91,.91),.021,.33,3.08,2.62,0,0xffa344)
    pool.material.blending=T.AdditiveBlending
    const wall=wash(p,1.23,1.71,-2.126,2.25,3.38,0,0xff9c40)
    wall.rotation.x=0
    wall.material.blending=T.AdditiveBlending
    const glow=wash(root,.2,0,.05,1.25,.85,0,0xffbf66)
    glow.material.blending=T.AdditiveBlending
    lamps.push({shade,light,glow,bloom,pool,wall})
  }
  function plant(p,x,y,z,size){
    const g=group(p,x,y,z)
    g.scale.setScalar(size)
    wash(g,0,0,0,1.1,.96,.65)
    cylinder(g,0xc67e55,0,.26,0,.35,.52,.25)
    cylinder(g,0xdd9666,0,.49,0,.38,.1)
    oval(g,0x526438,0,.54,0,.335,.08,.335)
    for(let j=0;j<10;j++){
      const a=j*2.4,h=.86+j*.102,r=.53-j*.032
      const tip=[Math.cos(a)*r,h,Math.sin(a)*r]
      rod(g,0x577048,[0,.5,0],tip,.012)
      const leaf=group(g,...tip)
      leaf.rotation.order='YXZ'
      leaf.rotation.y=Math.PI/2-a
      leaf.rotation.x=.6+(10-j)*.097
      const green=[0x47714a,0x72944e,0x385e45,0x91a852][j%4]
      oval(leaf,green,0,.13,0,.128,.32,.038)
      for(const side of [-1,1]) for(let k=0;k<3;k++){
        oval(leaf,green,side*.107,k*.108,0,.102,.166,.031).rotation.z=-side*.63
      }
      rod(leaf,0x98af68,[0,-.19,.036],[0,.392,.036],.009)
    }
  }
  // Grain runs along the length of each board, in local coordinates.
  function seeded(seed){
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  }
  function surface(width,height,seed){
    const canvas=document.createElement('canvas')
    canvas.width=width
    canvas.height=height
    const c=canvas.getContext('2d'),random=seeded(seed)
    c.fillStyle='#fffcf6'
    c.fillRect(0,0,width,height)
    for(let j=0;j<width*height*.4;j++){
      c.fillStyle=j%3?'#473b2710':'#fffdf784'
      c.fillRect(Math.floor(random()*width),Math.floor(random()*height),j%9?1:3,1)
    }
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    return map
  }
  const linen=surface(256,256,21)
  const plaster=new T.MeshStandardMaterial({color:0xefe5d2,map:linen,
    roughnessMap:linen,roughness:.94,bumpMap:linen,bumpScale:.014})
  const baseMap=linen.clone()
  baseMap.wrapS=T.RepeatWrapping
  baseMap.repeat.set(5,1)
  const base=plaster.clone()
  base.map=base.bumpMap=base.roughnessMap=baseMap
  const grainMap=surface(512,128,76)
  const grain=grainMap.image
  const brush=grain.getContext('2d')
  for(let n=0;n<124;n++){
    brush.fillStyle=n%3?'#94653a1a':'#8f54251c'
    for(let x=0;x<512;x+=2){
      const y=n+2*Math.sin(x*.019+n*.04)+Math.sin(x*.042+n*.8)
      brush.fillRect(x,y,2,.3+.25*Math.sin(n+x*.033))
    }
  }
  const boards=[0xe6c297,0xe9c79b,0xdfb689,0xe6bf90].map(color=>
    new T.MeshStandardMaterial({color,map:grainMap,roughnessMap:grainMap,roughness:.73,bumpMap:grainMap,bumpScale:.009}))
  const veil=document.createElement('canvas')
  veil.width=veil.height=128
  const paint=veil.getContext('2d')
  for(let j=0;j<128;j++){
    paint.fillStyle='rgba(255,255,255,'+(.86*(1-j/128))+')'
    paint.fillRect(0,j,128,1)
  }
  const shaft=new T.CanvasTexture(veil)
  function room(i){
    const root=group(scene,Life.rooms[i].x,0,0)
    root.userData.room=i
    // Rear wall has an actual opening. The sky behind it casts no shadow.
    box(root,plaster,-2.26,1.75,-2.23,.48,3.5,.19)
    box(root,plaster,1.29,1.75,-2.23,2.42,3.5,.19)
    box(root,plaster,-.97,.42,-2.23,2.1,.84,.19)
    box(root,plaster,-.97,3.35,-2.23,2.1,.3,.19)
    const sky=new T.MeshBasicMaterial({color:0xfff4d8,toneMapped:false})
    nightWindow(root,i)
    skies.push(sky)
    box(root,sky,-.97,2,-2.34,2.2,2.5,.025,0)
    for(const x of [-2.02,-.97,.08]) box(root,pale,x,2,-2.18,.075,2.4,.14,.01)
    for(const y of [.85,2.19,3.19]) box(root,pale,-.97,y,-2.18,2.17,.075,.14,.01)
    box(root,oak,-.97,.84,-2.045,2.35,.095,.4)
    box(root,oak,0,3.5,-2.2,5,.16,.32)
    box(root,pale,0,.095,-2.095,5,.19,.09)
    box(root,plaster,-2.5,1.72,-1.12,.17,3.44,2.39)
    box(root,oak,-2.5,3.48,-1.07,.22,.16,2.56)
    box(root,pale,-2.5,1.73,.06,.21,3.46,.17)
    const floor=box(root,oak,0,-.101,0,5,.184,4.8,.03)
    floor.userData.floor=true
    for(let k=0;k<14;k++){
      const plank=box(root,boards[(i+k)%4],0,-.017,-2.205+k*.341,4.994,.034,.34,.005)
      plank.userData.floor=true
      box(root,0xc89f76,(k%3-1)*1.31,.0001,plank.position.z,.009,.001,.33,0).userData.floor=true
    }
    wash(root,0,0,-2,7,.68,.48)
    wash(root,-2.38,0,-1.22,.55,3.6,.48)
    // Translucent slices follow the sun vector through the four panes.
    for(const left of [-1.97,-.92]) for(const bottom of [.91,2.26]){
      const top=bottom<2?2.13:3.13
      const geom=new T.BufferGeometry()
      geom.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(12),3))
      geom.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0],2))
      geom.setIndex([0,1,2,2,1,3])
      const ray=mesh(root,geom,new T.MeshBasicMaterial({color:0xffedba,map:shaft,transparent:true,
        opacity:.05,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}),0,0,0)
      ray.userData.ignore=true
      ray.frustumCulled=false
      beams.push({ray,left,height:(bottom+top)/2})
    }
    return root
  }
  function table(p,x,z,w,c){
    wash(p,x,0,z,w*1.43,1.86,.46)
    box(p,c,x,1.03,z,w,.14,1.12,.05)
    for(const side of [-1,1]) for(const depth of [-1,1]){
      const u=x+side*(w/2-.18),v=z+depth*.41
      box(p,c,u,.49,v,.115,.98,.115)
      wash(p,u,0,v,.43,.4,.63)
    }
  }
  box(scene,base,0,-.31,0,15.24,.32,4.96,.105)
  box(scene,oak,0,-.49,0,14.95,.11,4.68,.048)
  wash(scene,0,-.58,.06,22,7.8,.47)
  for(let x=-6;x<=6;x+=2) wash(scene,x,-.56,.12,5.6,5.94,.54)
  const [home,desk,studio]=[0,1,2].map(room)
  box(studio,plaster,2.5,1.72,-1.12,.17,3.44,2.39)
  box(studio,oak,2.5,3.48,-1.07,.22,.16,2.56)
  box(studio,pale,2.5,1.73,.06,.21,3.46,.17)
  table(home,.47,-1.04,3.02,oak)
  plant(home,-1.78,0,-.61,1.15)
  plant(home,-1.34,.895,-1.98,.42)
  plant(home,1.69,1.1,-1.31,.39)
  lamp(home,-.78,1.1,-1.24)
  box(home,paper,1.24,2.28,-2.074,1.38,1.29,.08)
  box(home,sage,1.24,2.85,-2.014,1.39,.18,.059)
  for(let j=0;j<28;j++) cylinder(home,j<17&&j%5?sage:0xe1d8c4,.74+j%7*.165,2.55-Math.floor(j/7)*.218,-2.02,.059,.024).rotation.x=Math.PI/2
  for(const side of [-1,1]) box(home,paper,.43+side*.269,1.135,-.91,.53,.065,.69).rotation.z=side*.05
  rod(home,ink,[.7,1.19,-1.15],[.55,1.19,-.72],.017)
  cylinder(home,paper,1.25,1.24,-.77,.145,.28,.118)
  cylinder(home,0x9c5526,1.25,1.383,-.77,.128,.01)
  mesh(home,new T.TorusGeometry(.087,.024,10,28),paper,1.392,1.26,-.77)
  for(let j=0;j<3;j++) steam.push(oval(home,new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}),1.25,1.5,-.77,.021,.094,.02))
  // Low woven rug in the reading corner
  for(let j=0;j<6;j++){
    const rug=cylinder(home,j%2?0xb9b990:0xa4ae83,-1,.009+j*.002,.84,1.04-j*.063,.014)
    rug.scale.z=.76
    rug.userData.floor=true
  }

  table(desk,0,-1.07,3.93,metal)
  lamp(desk,-1.65,1.1,-1.36)
  box(desk,metal,-.19,1.14,-1.32,.75,.078,.48)
  box(desk,metal,-.19,1.42,-1.38,.19,.58,.11)
  box(desk,ink,-.19,1.91,-1.35,1.88,1.09,.13,.06)
  const screen=new T.MeshStandardMaterial({color:0x253838,emissive:0x6ccbb4,emissiveIntensity:0})
  const phosphor=halo(desk,-.19,1.91,-1.222,2.43,1.42,0x85ebce)
  box(desk,screen,-.19,1.91,-1.276,1.76,.969,.02)
  for(let i=0;i<4;i++){
    box(desk,[sage,0xafd6ba,pale,paper][i],-.77+i*.377,1.86,-1.255,.255,.25+i*.11,.015)
  }
  box(desk,0xd5d6c9,-.21,1.135,-.77,1.16,.066,.368)
  for(let k=0;k<3;k++) box(desk,0x878d83,-.21,1.17,-.88+k*.104,1.03,.007,.021,0)
  for(let k=0;k<3;k++){
    const y=1.16+k*.147
    box(desk,ink,1.36,y,-.95,.86,.108,.72)
    box(desk,k===1?pale:paper,1.36,y+.064,-.91,.77,.045,.65)
    box(desk,brass,1.36,y,-.585,.24,.04,.024)
  }
  box(desk,oak,1.36,2.17,-1.93,1.56,.091,.37)
  for(const [k,color] of [0xffb454,0x6fcf96].entries()){
    const x=1.11+k*.49
    cylinder(desk,ink,x,2.269,-1.9,.135,.11)
    const mat=new T.MeshStandardMaterial({color,emissive:color})
    oval(desk,mat,x,2.405,-1.9,.113,.14,.113)
    signals.push(mat)
  }

  const easel=group(studio,-.92,0,-.62)
  easel.rotation.y=.19
  wash(easel,0,0,-.22,2.6,1.67,.47)
  rod(easel,oak,[0,0,-.97],[0,2.44,-.45],.067)
  const frame=group(easel,0,0,0)
  frame.rotation.x=-.195
  for(const s of [-1,1]) rod(frame,oak,[s*.79,0,0],[s*.17,2.68,0],.069)
  box(frame,oak,0,1.56,0,.114,3.11,.118)
  box(frame,oak,0,.89,.13,1.98,.11,.32)
  box(frame,paper,0,1.85,.13,1.78,1.8,.109)
  cylinder(frame,rust,.287,2.19,.192,.355,.012).rotation.x=Math.PI/2
  box(frame,blue,-.31,1.48,.207,.63,.66,.018)
  cylinder(frame,blue,-.31,1.8,.207,.315,.019).rotation.x=Math.PI/2
  box(frame,0xe7b464,.33,1.38,.222,.597,.456,.015)
  // A hooded picture light aimed down the canvas.
  rod(frame,brass,[0,2.94,0],[0,2.94,.66],.032)
  box(frame,ink,0,2.94,.64,.94,.126,.213,.045)
  const strip=new T.MeshStandardMaterial({color:paper,emissive:0xffc06b})
  box(frame,strip,0,2.875,.64,.825,.045,.158)
  const picture=add(frame,new T.PointLight(0xffc071,0,2.43,1.55),0,2.74,.73)
  // The bundled renderer has no SpotLight. Shape the lamp spill on the painting.
  const cone=document.createElement('canvas')
  cone.width=cone.height=128
  const pen=cone.getContext('2d')
  for(let row=0;row<128;row++){
    const u=row/128
    const radius=25+39*u
    for(let col=0;col<128;col++){
      const falloff=Math.max(0,1-((col-64)/radius)**2)
      pen.fillStyle='rgba(255,255,255,'+falloff*(1-u)**1.45+')'
      pen.fillRect(col,row,1,1)
    }
  }
  const spill=mesh(frame,new T.PlaneGeometry(1.76,1.78),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(cone),transparent:true,depthWrite:false,color:0xffc274,
    blending:T.AdditiveBlending,opacity:0}),0,1.85,.237)
  spill.userData.ignore=true
  const lens=halo(frame,0,2.85,.68,1.48,.51,0xffbf68)
  table(studio,1.23,-.96,1.87,pale)
  lamp(studio,1.62,1.1,-1.23)
  cylinder(studio,rust,.76,1.35,-.81,.145,.51,.24)
  oval(studio,paper,.76,1.766,-.81,.197)
  mesh(studio,new T.TorusGeometry(.205,.065,14,40),blue,1.27,1.367,-.79)
  rod(studio,ink,[.23,2.99,-2],[2.2,2.99,-2],.014)
  for(const [j,color] of [rust,0xe8bc70,sage,blue].entries()){
    const x=.48+.48*j,h=2.59-(j%2)*.12
    const swatch=group(studio,x,h,-2)
    swatch.rotation.z=(j%2?1:-1)*.08
    box(swatch,paper,0,0,0,.423,.78,.023)
    box(swatch,color,0,.048,.02,.36,.51,.012)
    box(studio,oak,x,2.96,-1.965,.075,.21,.075)
  }
  const stool=group(studio,1.78,0,-.037)
  cylinder(stool,rust,0,.56,0,.374,.118)
  for(const x of [-.21,.21]) for(const z of [-.18,.18]) rod(stool,oak,[x,0,z],[x*.8,.53,z*.8],.038)
  wash(stool,0,0,0,1.23,.89,.48)

  const ari=group(scene,0,0,0),body=group(ari,0,0,0),face=group(body,0,.55,0)
  ari.userData.ari=true
  ari.scale.setScalar(1.2)
  const fur=new T.MeshStandardMaterial({color:0xfff6de,emissive:0xffd799,roughness:.84})
  const rim=add(body,new T.PointLight(0xffdc8f,0,1.12,1.6),-.22,.87,-.46)
  const spark=halo(face,.07,.503,.09,.69,.64,0xffda60)
  const bud=new T.MeshStandardMaterial({color:sage,emissive:0xd4d953})
  const shadow=wash(scene,0,.027,0,1.31,.83,.59)
  const eyes=[]
  const feet=[-1,1].map(s=>{
    oval(body,fur,.331*s,.347,0,.094,.157,.102).rotation.z=s*.28
    const eye=group(face,.127*s,.042,.318)
    oval(eye,ink,0,0,0,.038,.067,.036)
    oval(eye,0xffffff,-.008,.025,.032,.011)
    eyes.push(eye)
    oval(face,0xf2a284,.205*s,-.022,.277,.055,.028,.028)
    return oval(body,oak,s*.153,.087,.068,.119,.083,.168)
  })
  oval(body,fur,0,.333,0,.32,.298,.266)
  oval(face,fur,0,0,0,.39,.364,.34)
  rod(face,0x526b41,[0,.32,0],[.036,.512,0],.021)
  oval(face,bud,.124,.536,0,.149,.056,.076).rotation.z=.38
  oval(face,0x92b660,-.067,.477,0,.117,.052,.066).rotation.z=-.41
  const sparks=[-1,1].map(s=>{
    const star=group(body,s*.44,.99,0)
    const gold=new T.MeshBasicMaterial({color:0xffcc57})
    oval(star,gold,0,0,0,.022,.127,.022)
    oval(star,gold,0,0,0,.09,.021,.021)
    return star
  })
  function animate(s,t,gaze){
    const running=s.route.length>0
    const hop=Math.sin(Math.PI*s.pet/.62)
    ari.position.set(s.x,.024,s.z)
    shadow.position.set(s.x,.034,s.z)
    shadow.material.opacity=.59-.32*hop
    body.position.y=.37*hop+(running?.068*Math.abs(Math.sin(s.step)):0)
    body.scale.y=1+.027*Math.sin(t*3)
    body.rotation.z=running?.095*Math.sin(s.step):0
    const heading=running?Math.atan2(s.route[0][0]-s.x,s.route[0][1]-s.z):0
    body.rotation.y+=((running?heading*.54:0)-body.rotation.y)*.14
    face.rotation.y=.14+gaze.x*.49
    face.rotation.x=-.14-gaze.y*.31
    const blink=Math.min(1,Math.abs(t%4.6-2.3)*11)
    eyes.forEach(eye=>eye.scale.y=.12+.88*blink*(1-hop))
    feet.forEach((f,i)=>f.position.z=.068+(running?.115*Math.sin(s.step+i*Math.PI):0))
    sparks.forEach(o=>o.scale.setScalar(hop))
    steam.forEach((o,i)=>{
      const u=(t*.64+i/3)%1
      o.position.y=1.46+u*.45
      o.position.x=1.25+.047*Math.sin(u*6)
      o.material.opacity=.46*Math.sin(Math.PI*u)
    })
    const night=Number(s.mode===2)
    stars.forEach(sky=>sky.visible=!!night)
    rim.intensity=.27+.75*night
    fur.emissiveIntensity=.025+.21*night
    spark.material.opacity=night*(.39+.05*Math.sin(2*t))
    bud.emissiveIntensity=.42*night
    screen.emissiveIntensity=.39*night
    phosphor.material.opacity=.13*night
    spill.material.opacity=.28*s.lights[2]
    picture.intensity=1.56*s.lights[2]
    strip.emissiveIntensity=2.1*s.lights[2]
    lens.material.opacity=.4*s.lights[2]
    lamps.forEach(({light,shade,glow,bloom,pool,wall},i)=>{
      light.intensity=(3+1.55*night)*s.lights[i]
      pool.material.opacity=.32*night
      wall.material.opacity=.22*night
      bloom.material.opacity=(.15+.25*night)*s.lights[i]
      shade.emissiveIntensity=1.6*s.lights[i]
      glow.material.opacity=.52*s.lights[i]
    })
    signals.forEach((m,i)=>m.emissiveIntensity=.24+.88*s.lights[1])
  }
  function sunlight(x,y,brightness,sky){
    skies.forEach(m=>m.color.copy(sky))
    for(const {ray,left,height} of beams){
      const pos=ray.geometry.attributes.position
      for(let j=0;j<4;j++){
        const k=j>1?Math.min(height/y, .464):0
        pos.setXYZ(j,left+(j%2)*.94-x*k,height-y*k,-2.08+9*k)
      }
      pos.needsUpdate=true
      ray.material.opacity=brightness*.038
    }
  }
  return {animate,sunlight,ari,lamps,stars,rim,screen,picture,spark}
}
