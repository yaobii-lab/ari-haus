import {readFileSync,existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'

const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const html=read('index.html')
assert(html.includes('href="../../desk/"') && existsSync(new URL('../../desk/index.html',import.meta.url)))
const ctx={createRadialGradient:()=>({addColorStop(){}}),fillRect(){}}
const source=['vendor/three.min.js','life.js','pavilion.js'].map(read).join('\n;')
const {T,Life,pavilion}=runInNewContext(source+';({T:THREE,Life,pavilion})',{
  document:{createElement:()=>({getContext:()=>ctx})}
})
const scene=new T.Scene(),model=pavilion(T,scene),s=Life.create()
assert.equal(Life.rooms.map(r=>r.x).join(),'-5,0,5')
const roots=scene.children.filter(o=>o.userData.room!==undefined)
assert.equal(roots.length,3)
assert.equal(model.lamps.length,3)
const advance=n=>{for(let j=0;j<n;j++) Life.tick(s,1/60)}
const camera=new T.OrthographicCamera(-8.725,8.725,5,-5,.1,100)
camera.position.set(2.6,11.18,21)
camera.lookAt(0,1.18,0)
camera.updateMatrixWorld()
function hit(x,y,z){
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector3(x,y,z).project(camera),camera)
  const first=ray.intersectObjects(scene.children,true).find(h=>!h.object.userData.ignore)
  assert(first)
  let root=first.object
  while(root.parent!==scene) root=root.parent
  return {...root.userData,...first.object.userData}
}
for(const i of [2,0,1]){
  const x=Life.rooms[i].x
  assert.equal(roots[i].position.x,x)
  Life.select(s,i)
  assert.equal(s.phase,'enter')
  for(let j=0;j<240;j++){
    Life.tick(s,1/60)
    if(Math.abs(Math.abs(s.x)-2.5)<.45) assert(s.z>.5)
    if(s.phase==='enter') assert.equal(s.lit,null)
  }
  assert.equal(s.phase,'rest')
  assert.equal(s.lit,i)
  assert(s.lights[i]>.99)
  assert.equal(s.x,x+.65)
  model.animate(s,0,{x:0,y:0})
  scene.updateMatrixWorld(true)
  assert(hit(s.x,.58,s.z).ari)
  const floor=hit(x-.65,0,1.72)
  assert.equal(floor.room,i)
  assert(floor.floor)
  const furniture=hit(x,1.05,-1)
  assert.equal(furniture.room,i)
  assert(!furniture.floor)
  Life.walk(s,i,x-1,1.31)
  advance(60)
  assert.equal(s.x,x-1)
  s.pet=.62
  advance(40)
  assert.equal(s.pet,0)
  advance(350)
  assert.equal(s.phase,'stroll')
}
Life.select(s,null)
advance(100)
// A night switch must present the finished lighting even before a second frame.
assert.equal(model.ari.scale.x,1.2)
assert.equal(Life.modes[2][1],0x151b28)
assert.match(read('style.css'),/linear-gradient\(#151b28,#1e2638\)/)
assert.match(read('style.css'),/nav button\{position:absolute;top:0;/)
assert(!read('app.js').includes('el.style.top'))
const textures=new Set()
scene.traverse(o=>{
  if(o.material?.roughnessMap?.isCanvasTexture) textures.add(o.material.roughnessMap)
})
assert.equal(textures.size,3)
for(const i of [2,1,0,2]){
  Life.mode(s,i)
  const night=i===2
  assert(s.lights.every(value=>value===Number(night)))
  const [,,,power,,x,y]=Life.modes[i]
  model.sunlight(x,y,power,new T.Color())
  model.animate(s,1,{x:1,y:0})
  assert(model.lamps.every(l=>night?l.light.intensity>4:l.light.intensity===0))
  assert(model.lamps.every(l=>[l.pool,l.wall,l.bloom].every(o=>(o.material.opacity>0)===night)))
  assert(model.stars.every(o=>o.visible===night))
  assert.equal(model.picture.intensity>0,night)
  assert.equal(model.screen.emissiveIntensity>0,night)
  assert.equal(model.spark.material.opacity>0,night)
  assert.equal(model.rim.intensity>1,night)
  advance(90)
  assert(s.lights.every(value=>value===Number(night)))
}
Life.select(s,0)
advance(180)
assert(s.lights.every(value=>value===1))
Life.mode(s,0)
assert.equal(s.lights.join(),'1,0,0')
console.log('OK: picking, routes, pet, three modes, simultaneous lamps, pools, stars, screen, easel, Ari, textured surfaces and label baseline')
