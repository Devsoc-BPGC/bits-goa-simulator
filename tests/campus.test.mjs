import {Scenery} from '../src/scenery.ts'
import {Frustum,Matrix4} from 'three'
import {reviewChart} from '../scripts/map-review.mjs'
import {courts} from '../src/courts.ts'
import {connections,entrances,placeLink} from '../src/connections.ts'
import clip from 'polygon-clipping'
import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {meshIndex,auditPlan} from '../scripts/geometry-audit.mjs'
import {makeScene} from '../scripts/scene.mjs'
import {Routes} from '../src/routes.ts'
import {arrived,interior,nearestPlace,searchPlaces} from '../src/places.ts'
import {walkPlan} from '../scripts/route-review.mjs'
import {distance,front,inside,lerp,offset} from '../src/geo.ts'
import {Motion,bearing,neutral} from '../src/motion.ts'
import {trails} from '../src/profile.ts'
import {PerspectiveCamera,Vector3} from 'three'

const setup=makeScene(),{land,places,scene}=setup,routes=new Routes(land)
const find=id=>places.find(p=>p.id===id)
const index=meshIndex(setup.group)
function check(from,to){
  const a=find(from),b=find(to)
  assert.ok(a&&b,'Lookup '+from+' and '+to)
  const plan=routes.plan(a.at,b.at,a.level,b.level)
  assert.equal(walkPlan(land,a,b,plan),'',from+' to '+to)
}
test('scene and texture coordinates are finite, and the map contains the academic centre',()=>{
  assert.ok(setup.data.buildings.length>=98)
  assert.ok(setup.data.roads.length>105)
  assert.ok(setup.data.passages.length>25)
  const checked=new Set()
  scene.traverse(o=>{
    if(o.geometry&&!checked.has(o.geometry)){
      for(const a of Object.values(o.geometry.attributes)){
        if(!a.array.every(Number.isFinite))assert.fail('Nonfinite geometry in '+o.name)
      }
      checked.add(o.geometry)
    }
    if(o.instanceMatrix)assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  })
  assert.ok(checked.size>70)
})
test('all stops have a unique ID and spawn clear of walls, posts and the boundary',()=>{
  assert.equal(new Set(places.map(p=>p.id)).size,places.length)
  const cam=new PerspectiveCamera(),m=new Motion(land)
  for(const p of places){
    assert.ok(land.deckClear(p.level||'ground',p.at,.44),p.id)
    m.travel(p);m.camera(cam,.17)
    assert.ok(cam.position.toArray().every(Number.isFinite))
    assert.ok(distance(p.at,p.look)>.4,p.id+' arrival must face a landmark')
  }
})
test('all B-Dome routes clear movement, stairs and visible solids',()=>{
  const failures=[]
  for(const p of places.slice(1)){
    const a=find('dome')
    const path=routes.plan(a.at,p.at,a.level,p.level)
    const error=walkPlan(land,a,p,path)
    if(error)failures.push([p.id,error])
    const hit=auditPlan(index,land,path)[0]
    if(hit)failures.push([p.id,hit.kind,hit.pos.toArray()])
  }
  assert.deepEqual(failures,[])
})
test('routes through the three timed trails and links between buildings and galleries',()=>{
  for(const trail of trails){
    let prev=trail.start
    for(const stop of trail.stops){check(prev,stop);prev=stop}
  }
  for(const [from,to] of [['dome','atrium'],['atrium','d-library'],['cs-stairs','cs-landing'],['phy-top','dash'],['lt12-road','lt12-hall'],['lt34-road','lt34-hall'],['medc','shopping'],['c-rooms','phy-lift'],['gate','ah-9'],['c-laundry','ch-5']]){
    check(from,to);check(to,from)
  }
})
test('walking integrates stair height and collision stopping, cycling, jumping and free flight',()=>{
  const m=new Motion(land)
  m.travel({at:front(-3.48,55),look:front(-3.48,20)})
  const held={...neutral(),z:1}
  let high=0
  for(let i=0;i<840;i++){m.step(1/60,held);high=Math.max(high,m.h)}
  assert.ok(high>1.2)
  assert.ok(distance(m.p,front(-3.48,6))<1.25,'open centre doors')
  m.travel({at:front(-12,38),look:front(-12,20)})
  for(let i=0;i<300;i++)m.step(1/60,held)
  assert.ok(land.walkable(...m.p,.409))
  assert.ok(distance(m.p,front(-12,38))<13,'solid side bay')
  m.travel(find('central'));m.cycle();m.jump()
  m.step(.07,held)
  assert.ok(m.h>.1&&m.bike)
  const cam=new PerspectiveCamera()
  m.camera(cam,.05);const pos=m.p
  m.photo(cam,true);m.step(.1,{...held,rise:1})
  assert.ok(m.drone.y>cam.position.y)
  m.photo(cam,false)
  assert.deepEqual(m.p,pos)
})
test('search gives exact places priority and distinguishes case-sensitive tour IDs',()=>{
  for(const [query,id] of [
    ['B Dome','dome'],['D Spine','spine-d'],['C Side Laundry','c-laundry'],['AH-9','ah-9'],
    ['lt12','lt12-hall'],['LT12','lt12-road'],['LT34','lt34-road'],['lt34','lt34-hall'],
    ['MEDC','medc'],['IC','ic'],['PU','pu'],['Shetty','shopping'],['DASH Lab','dash']
  ])assert.equal(searchPlaces(places,query,'')[0]?.id,id,query)
})
test('every fitted room has a clear arrival on the advertised floor and an exit back to B-Dome',()=>{
  const home=find('dome')
  const rooms=setup.data.rooms
  const indoors=searchPlaces(places,'','Indoors')
  assert.ok(rooms.length>=50)
  for(const room of rooms){
    assert.ok(room.doors.length&&room.stops.length,room.id)
    const b=setup.data.buildings.find(b=>b.id===room.building)
    for(const p of room.p){
      assert.ok(inside(...p,b.p)&&!b.holes.some(h=>inside(...p,h)),room.id+' inside mapped building')
    }
    for(const item of room.stops){
      const p=find(item.id)
      const level=p.level||'ground'
      assert.ok(inside(...p.at,room.p),p.id+' in the room')
      assert.ok(indoors.includes(p)&&interior(p),p.id+' is searchable')
      assert.ok(arrived(land,p.at,level,p),p.id+' arrives')
      assert.equal(nearestPlace(places,p.at,level,land).place.id,p.id)
      const legs=routes.plan(p.at,home.at,level,'ground')
      assert.equal(walkPlan(land,p,home,legs),'',p.id+' return')
      const hit=auditPlan(index,land,legs)[0]
      assert.ok(!hit,p.id+' intersects '+hit?.kind+' at '+hit?.pos.toArray())
    }
  }
})
test('rain stays outside covered rooms and returns on open ground, with indoor lighting at night',()=>{
  const {sky}=setup,cam=new PerspectiveCamera()
  const check=(id,expected)=>{
    const p=find(id)
    cam.position.set(p.at[0],land.deckHeight(p.level||'ground',p.at)+1.7,p.at[1])
    sky.shelter(cam,land,0)
    assert.equal(sky.rain.visible,expected,id)
  }
  sky.set(22,'Monsoon')
  check('telescope',true)
  check('central',true)
  const outside=sky.hemi.intensity
  for(const p of places)if(p.room||p.id==='atrium'||p.id==='ic')check(p.id,false)
  assert.ok(sky.hemi.intensity>outside)
  check('central',true)
  sky.set(16,'Clear')
})
test('an arrival behind the wall or one storey up does not count from outside',()=>{
  const upper=find('lib-upper'),bed=find('single')
  assert.equal(arrived(land,upper.at,'ground',upper),false)
  const room=land.roomAt(...bed.at)
  const p=offset(room.c,room.angle,0,room.depth*.5+.42)
  assert.ok(distance(p,bed.at)<bed.radius)
  assert.equal(arrived(land,p,'ground',bed),false)
})
test('rooms have disjoint floor areas and all have a return link',()=>{
  const rooms=setup.data.rooms
  for(let i=0;i<rooms.length;i++){
    const room=rooms[i]
    for(const p of room.stops){
      const {approach}=connections(find(p.id),places)
      assert.ok(approach&&!approach.room,p.id+' has a return route')
    }
    for(const other of rooms.slice(i+1)){
      if(room.building!==other.building)continue
      assert.deepEqual(clip.intersection([room.p],[other.p]),[],room.id+' overlaps '+other.id)
    }
  }
})
test('every walking shortcut in the place panel clears walls and furniture',t=>{
  const checks=new Set(),issues=[]
  for(const id of new Set(entrances.flat())){
    const a=find(id)
    assert.ok(a,id+' on campus')
    const {approach,nearby}=connections(a,places)
    for(const b of [approach,...nearby].filter(Boolean)){
      const label=a.id+' to '+b.id
      if(checks.has(label))continue
      checks.add(label)
      const plan=routes.plan(a.at,b.at,a.level,b.level)
      const err=walkPlan(land,a,b,plan)
      const hit=auditPlan(index,land,plan)[0]
      if(err||hit)issues.push(label+' '+(err||hit.kind+' '+hit.pos.toArray().map(n=>n.toFixed(2))))
    }
  }
  t.diagnostic(checks.size+' directed quick routes')
  assert.deepEqual(issues,[])
})
test('place links omit room data and local file paths',()=>{
  assert.equal(placeLink('http://127.0.0.1:5174/?room=friends#notes','lt450'),'http://127.0.0.1:5174/?place=lt450')
  assert.equal(placeLink('file:///offline.html','reading'),'')
})
test('rotating or moving the camera updates visible tree instances',()=>{
  const cam=new PerspectiveCamera(63,1.5,.12,2850)
  const counts=()=>{
    setup.forest(cam)
    return setup.group.children.filter(m=>m.name==='trees').map(m=>m.count)
  }
  cam.position.set(-480,2,550)
  cam.lookAt(-40,3,9)
  const forward=counts()
  assert.ok(forward.some(n=>n>0))
  cam.lookAt(-680,2,700)
  const back=counts()
  assert.notDeepEqual(forward,back)
  cam.position.set(198,4,73)
  assert.notDeepEqual(counts(),back)
})
test('all A and C hostel courts can be entered and left on foot',t=>{
  let count=0
  const errors=[]
  for(const [name,path] of Object.entries(courts)){
    const p=find(name.toLowerCase())
    const building=setup.data.buildings.find(b=>b.name===name)
    assert.equal(path.length-2,building.holes.length)
    for(const [i,at] of path.slice(2).entries()){
      assert.ok(building.holes.some(hole=>inside(...at,hole)),name+' mapped void')
      const stop={id:name+' court '+(i+1),at,look:path[1]}
      for(const [a,b] of [[p,stop],[stop,p]]){
        const plan=routes.plan(a.at,b.at)
        const issue=walkPlan(land,a,b,plan)
        const hit=auditPlan(index,land,plan)[0]
        if(issue||hit)errors.push(a.id+' to '+b.id+' '+(issue||hit.kind+' '+hit.pos.toArray()))
        count++
      }
    }
  }
  t.diagnostic(count+' court approaches and exits')
  assert.deepEqual(errors,[])
})
test('camera stays clear on arrival and through twelve rotations at each place',t=>{
  const player=new Motion(land),cam=new PerspectiveCamera(60,16/9,.086,2990)
  const issues=[]
  for(const p of places){
    for(let n=0;n<12;n++){
      player.travel(p)
      player.yaw+=n*Math.PI/6
      player.camera(cam,.45)
      const eye=new Vector3(p.at[0],player.h+1.57,p.at[1])
      const hit=index.sight(eye,cam.position)
      if(hit)issues.push(p.id+' behind at '+n*30+' degrees '+hit.kind)
      if(p.room&&land.roomAt(cam.position.x,cam.position.z,cam.position.y)?.id!==p.room)
        issues.push(p.id+' outside room at '+n*30+' degrees')
      if(!n){
        const focus=eye.clone().addScaledVector(cam.getWorldDirection(new Vector3()),1.53)
        const front=index.sight(eye,focus)
        if(front)issues.push(p.id+' facing '+front.kind)
      }
    }
  }
  t.diagnostic(places.length*12+' camera orientations')
  assert.deepEqual(issues,[])
})
test('direction boards sit beside paths and leave the width of the lane clear',()=>{
  const labels=setup.group.children.filter(o=>o.userData.guidepost)
  assert.equal(labels.length,12)
  for(const object of labels){
    const c=[object.position.x,object.position.z]
    for(let i=-17;i<=17;i++){
      const p=offset(c,-object.rotation.y,i*.1,-.079)
      assert.ok(land.nearRoad(...p)>.17,'board crosses the walk at '+c.join(','))
    }
  }
})
test('food counters have approach and return paths through the patio furniture',()=>{
  for(const [a,b] of [['relish','dh-corner'],['ice','dome-side'],['chillies','shopping'],['gajalakshmi','a-mess'],['subspot','library']]){
    check(a,b)
    check(b,a)
  }
})
test('each staircase can be climbed and descended, and the B-Dome gallery is a complete loop',t=>{
  let count=0
  for(const flight of land.flights){
    for(const down of [false,true]){
      const a=down?flight.b:flight.a,b=down?flight.a:flight.b
      const start={id:'start',at:a,look:b,level:down?flight.to:flight.from}
      const dest={id:'end',at:b,look:a,level:down?flight.from:flight.to}
      const plan=routes.plan(a,b,start.level,dest.level)
      assert.equal(plan[0]?.change?.flight,flight,flight.name+' landing')
      assert.equal(walkPlan(land,start,dest,plan),'',flight.name+' traversal')
      const hit=auditPlan(index,land,plan)[0]
      assert.ok(!hit,flight.name+' intersects '+hit?.kind+' at '+hit?.pos.toArray())
      count++
    }
  }
  const ring=land.gallery('rotunda').lines[0]
  const start={id:'ring',at:ring[0],look:ring[1],level:'rotunda'}
  const plan=[{path:ring,level:'rotunda'}]
  assert.equal(walkPlan(land,start,start,plan),'')
  const hit=auditPlan(index,land,plan)[0]
  assert.ok(!hit,'gallery crosses '+hit?.kind+' at '+hit?.pos.toArray())
  for(const step of ['atrium','pragati','ic','dome','auditorium','lib-upper','phy-top','cs-lift-up','c-rooms']){
    check(step,'dome-gallery')
    check('dome-gallery',step)
  }
  t.diagnostic(count+' stair directions, a full circuit and nine return trips')
})
test('map previews match walking directions across floors and fit three viewport sizes',()=>reviewChart(setup))
test('spatial batches retain visible detail through turns, nearby movement and shadow passes',t=>{
  const scenery=new Scenery(setup.group),cam=new PerspectiveCamera(60,16/9,.086,2990)
  const player=new Motion(land),frustum=new Frustum(),matrix=new Matrix4()
  let poses=0,culled=0,available=0
  try{
    assert.ok(scenery.batches.length>25)
    for(const {mesh,tiles,indices} of scenery.batches){
      const vertexCount=mesh.geometry.attributes.position.count
      assert.equal(indices.count,vertexCount)
      const used=new Uint8Array(vertexCount/3)
      for(const tile of tiles)for(let j=0;j<tile.indices.length;j+=3){
        const n=tile.indices[j]
        if(n%3||n>=vertexCount||tile.indices[j+1]!==n+1||tile.indices[j+2]!==n+2||used[n/3]++)assert.fail('invalid or repeated triangle '+n)
      }
      assert.ok(used.every(v=>v===1),'each source triangle belongs to exactly one tile')
    }
    const sample=['dome','spine-d','gate','dome-gallery','single','lib-upper','lt450','ah-8-yard','medc','telescope']
    for(const id of sample){
      player.travel(find(id));player.zoom=0
      for(const [yaw,width,move,shadow] of [[0,16/9,0,false],[.012,16/9,.87,false],[1.54,.58,0,false],[.8,1.2,0,true],[.8,1.2,0,false],[3.146,1.75,0,false]]){
        const ratio=width<1?.68:1
        player.yaw+=yaw
        cam.aspect=width
        player.camera(cam,.63)
        cam.position.x+=move;cam.updateMatrixWorld()
        scenery.update(cam,ratio,shadow)
        frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
        for(const {mesh,tiles,indices,range} of scenery.batches){
          let count=0
          for(const tile of tiles){
            const needed=tile.bounds.distanceToPoint(cam.position)<=range*ratio&&(shadow&&mesh.castShadow||frustum.intersectsBox(tile.bounds))
            if(needed&&!tile.active)assert.fail(id+' lost a visible '+mesh.name+' tile')
            if(!tile.active)continue
            if(indices.array[count]!==tile.indices[0])assert.fail('incorrect tile offset')
            count+=tile.indices.length
          }
          if(!shadow){available+=indices.count;culled+=indices.count-count}
          assert.equal(mesh.visible,count!==0)
          assert.equal(Math.min(indices.count,mesh.geometry.drawRange.count),count)
        }
        poses++
      }
    }
    assert.ok(culled>available*.31)
    t.diagnostic(poses+' camera and light checks, '+(100*culled/available).toFixed(1)+'% of tested batch triangles omitted on ordinary frames')
  }finally{
    for(const {mesh} of scenery.batches){
      mesh.visible=true;mesh.geometry.setIndex(null);mesh.geometry.setDrawRange(0,Infinity)
    }
  }
})
test('monsoon rain uses shader attributes and shadow map scales with quality',()=>{
  const {sky,camera}=setup
  const pos=sky.rain.geometry.getAttribute('position')
  const tip=sky.rain.geometry.getAttribute('tip')
  assert.ok(pos.count>=4600)
  assert.equal(tip.count,pos.count)
  assert.ok(sky.rain.material.uniforms?.clock)
  sky.set(16,'Monsoon')
  sky.update(camera,[0,0],65,12.5,.016)
  assert.equal(sky.rain.material.uniforms.clock.value,12.5)
  sky.setShadowSize(1024)
  assert.equal(sky.sun.shadow.mapSize.x,1024)
  sky.setShadowSize(2048)
  assert.equal(sky.sun.shadow.mapSize.x,2048)
  sky.set(16,'Clear')
})
test('static campus geometry stays within batch and triangle budgets',t=>{
  let meshes=0,triangles=0
  setup.group.traverse(o=>{
    if(!o.isMesh)return
    meshes++
    const count=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count
    triangles+=(o.isInstancedMesh?o.count:1)*Math.floor(count/3)
  })
  assert.ok(meshes<2000,'expected < 2000 static meshes, got '+meshes)
  assert.ok(triangles<2500000,'expected < 2.5M static triangles, got '+triangles)
  t.diagnostic(meshes+' static meshes, '+Math.round(triangles/1000)+'k triangles')
})
