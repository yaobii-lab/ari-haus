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
Life.mode(s,2)
advance(24)
assert(s.lights[0]>.85 && s.lights[1]<.01)
advance(24)
assert(s.lights[1]>.85 && s.lights[2]<.01)
advance(90)
assert(s.lights.every(x=>x>.99))
for(const i of [2,1,0]){
  Life.mode(s,i)
  advance(90)
  const [,,,power,,x,y]=Life.modes[i]
  model.sunlight(x,y,power,new T.Color())
  model.animate(s,1,{x:1,y:0})
  assert(model.lamps.every(l=>i===2?l.light.intensity>2.9:l.light.intensity<.01))
}
console.log('OK: room coordinates, picking, routes, pet, idle, arrival lights, three sun modes and night sequence')
