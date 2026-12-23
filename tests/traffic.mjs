// Standalone moving traffic and population check. No browser required.
import assert from 'node:assert/strict'
import {makeScene} from '../scripts/scene.mjs'
import {covers,touches} from '../src/traffic.ts'
import {distance,offset} from '../src/geo.ts'
const {group,life,land,places,camera,motion}=makeScene()
const {crowd,traffic}=life
const {people,cycles}=crowd
const {drivers}=traffic
const total=(xs,key)=>xs.reduce((stats,x)=>{const k=key(x);stats[k]=(stats[k]||0)+1;return stats},{})
const parked=group.children.filter(o=>o.userData.vehicle)
console.log({people:total(people,p=>p.role),cyclists:cycles.length,walking:people.filter(p=>p.path).length,parked:total(parked,o=>o.userData.vehicle),driving:total(drivers,d=>d.kind)})
const watch=places.find(p=>p.id==='lawn-drive')
assert.ok(people.length>120&&cycles.length>0)
assert.ok(people.some(p=>p.area==='spine-d'&&p.role==='professor'))
for(const v of parked)assert.ok(land.blocked(v.position.x,v.position.z,.21))
motion.travel(watch);motion.zoom=0;motion.camera(camera,.3)
life.update(0,0,motion.p,camera,true)
const before=drivers.map(d=>[...d.p])
for(let j=1;j<=60;j++)life.update(.05,j*.05,motion.p,camera,true)
for(const kind of ['car','motorbike']){
  assert.ok(drivers.some((d,i)=>d.kind===kind&&d.visual.root.visible&&distance(d.p,watch.at)<65&&distance(before[i],d.p)>6&&d.visual.wheels[0].rotation.z<0))
}
for(const area of ['dome','spine-d','nab-court','medc','ah-8-yard','relish','lawn-drive','gate']){
  motion.travel(places.find(p=>p.id===area))
  motion.camera(camera,.32)
  const t=performance.now()
  for(let i=0;i<60;i++)life.update(1/60,3+i/60,motion.p,camera,true)
  const milliseconds=(performance.now()-t)/60
  const parts=crowd.models.parts.filter(p=>p.mesh.visible)
  const persons=crowd.models.shade.mesh.count
  console.log(area,persons,'people visible,',parts.length,'instanced draws,',milliseconds.toFixed(2),'ms/update in Node')
  for(const part of parts)assert.ok(part.mesh.count<=part.mesh.instanceMatrix.count)
}
life.update(.05,0,motion.p,camera,false)
assert.equal(crowd.models.root.visible,false)
assert.ok(drivers.every(d=>!d.visual.root.visible))
const obstacle=drivers[0],stop=obstacle.lane.sample(obstacle.s+14)
for(let i=0;i<92;i++){
  traffic.update(.06,stop,camera,true)
  assert.ok(!covers(obstacle,...stop,.41))
}
assert.ok(obstacle.speed<.5)
assert.ok(traffic.blocked(...obstacle.p,.41))
const resumed=obstacle.travel
for(let k=0;k<6000;k++){
  traffic.update(.06,watch.at,camera,true)
  if(k%8===0)for(const d of drivers){
    assert.ok(!drivers.some(o=>o!==d&&touches(o,d,0)))
    assert.ok(!covers(d,...watch.at,.41))
  }
}
console.log('least distance driven after the stop',Math.round(Math.min(...drivers.map(d=>d.travel-resumed))),'m')
assert.ok(drivers.every(d=>d.travel-resumed>1150))
console.log('PASS travel, moving wheels, yielding, fixed barriers, resume, toggles and room for pedestrians')
