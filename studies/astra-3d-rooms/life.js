const Life = (() => {
  const rooms = [
    { x:-5, name:'Ari Home', title:'今天，先做一件事。', text:'选一个今天想完成的小目标，拆成三步。每走完一步，日历上就多一片绿。' },
    { x:0, name:'Ari Desk', title:'把想法做成产品。', text:'摊开项目，把几件事分给不同的 AI 伙伴。成果送回同一张桌子，你来试用、修改、定稿。' },
    { x:5, name:'AriDesign', title:'画布由你做主。', text:'把参考、草图和能动的原型并排摆开。请 Ari 试几种画法，留下哪一笔，由你决定。' }
  ]
  const modes = [
    ['晨光',0xf4efe5,0xffebc4,3.3,1.8,-5,8],
    ['午后',0xf1dfcb,0xffc588,3.8,1.45,6,5],
    ['夜灯',0x151b28,0xa8c9ff,.72,.36,-4,10]
  ]
  const clamp = (x,a,b)=>Math.max(a,Math.min(b,x))
  function create(){
    return {x:-6.45,z:.7,phase:'rest',room:null,mode:0,
      lights:[0,0,0],lit:null,route:[],idle:0,pet:0,step:0}
  }
  function walk(s,i,x,z,focus=false){
    const center=rooms[i].x
    z=clamp(z,.46,2.03)
    x=clamp(x,center-(z<1?1.86:2.09),center+2.09)
    s.route=[]
    if(Math.abs(s.x-center)>2.5){
      s.route.push([s.x,1.48],[x,1.48])
    }
    s.route.push([x,z])
    s.phase=focus?'enter':'run'
    s.idle=0
  }
  function select(s,i){
    s.room=i
    s.lit=null
    if(i!==null) walk(s,i,rooms[i].x+.65,.65,true)
    else { s.route=[]; s.phase='rest'; s.idle=0 }
  }
  function mode(s,i){
    s.mode=i
    s.lights=rooms.map((_,j)=>Number(i===2 || s.lit===j))
  }
  function tick(s,dt){
    s.pet=Math.max(0,s.pet-dt)
    if(s.route.length){
      const [x,z]=s.route[0], dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz)
      const move=Math.min(dt*(s.phase==='stroll'?1:4.6),d)
      s.step+=move*9
      if(d>0){ s.x+=dx*move/d; s.z+=dz*move/d }
      if(move===d){
        s.route.shift()
        if(!s.route.length){
          if(s.phase==='enter') s.lit=s.room
          s.phase='rest'
        }
      }
    } else if((s.idle+=dt)>6){
      const i=s.room??clamp(Math.round(s.x/5)+1,0,2)
      walk(s,i,rooms[i].x+(s.x>=rooms[i].x?-1.45:1.18),s.x>=rooms[i].x?.7:1.4)
      s.phase='stroll'
    }
    s.lights.forEach((v,i)=>{
      const on=s.lit===i || s.mode===2
      s.lights[i]+=((on?1:0)-v)*(1-Math.exp(-dt*6))
    })
  }
  return {rooms,modes,create,walk,select,tick,mode,clamp}
})()
