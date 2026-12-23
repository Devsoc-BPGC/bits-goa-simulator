import {eateries} from './eateries.ts'
import {streetFurniture} from './street-furniture.ts'
import {porches} from './porches.ts'
import {approaches} from './approaches.ts'
import {furnishedRooms} from './fitted.ts'
import {landmarks} from './landmarks.ts'
import {median} from './access.ts'
import { interiors } from './interiors.ts'
import * as T from 'three'
import {center,circle,distance,eachStep,edges,front,lerp,mainAngle,offset,random,TAU,type Point} from './geo.ts'
import {label,Meshes,point3,texture,type Palette,type V} from './mesh.ts'
import type {Land} from './land.ts'

function tricolour(g:T.Group,pos:Point){
  const tex=texture(384,256,c=>{
    for(const [i,s] of ['#ff9638','#fffdf6','#16823a'].entries()){
      c.fillStyle=s;c.fillRect(0,i*256/3,384,256/3+1)
    }
    c.strokeStyle='#12256c';c.lineWidth=4;c.beginPath();c.arc(192,128,38,0,TAU);c.stroke()
    c.lineWidth=2
    for(let i=0;i<24;i++){
      c.beginPath();c.moveTo(192,128);c.lineTo(192+Math.cos(i*TAU/24)*38,128+Math.sin(i*TAU/24)*38);c.stroke()
    }
  })
  const geo=new T.PlaneGeometry(4.8,3.2,24,8)
  const flag=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide}))
  const p=offset(pos,mainAngle,2.4)
  flag.position.set(p[0],15.3,p[1]);flag.rotation.y=-mainAngle
  g.add(flag)
  const vs=geo.attributes.position
  return (t:number)=>{
    for(let i=0;i<vs.count;i++){
      const u=(vs.getX(i)+2.4)/4.8
      vs.setZ(i,u*(Math.sin(u*6.41-t*2.74)*.57+Math.cos(u*11.7-t*4.6+vs.getY(i)*.5)*.17))
    }
    vs.needsUpdate=true;geo.computeVertexNormals()
  }
}
function bench(m:Meshes,c:Point,a:number){
  const wood='#ad663e',iron='#274445'
  for(let i=0;i<4;i++)m.box(offset(c,a,0,(i-1.5)*.148),.48,2.46,.068,.13,wood,a,'wood')
  for(let i=0;i<3;i++)m.box(offset(c,a,0,-.31),.676+.156*i,2.46,.135,.075,wood,a,'wood')
  for(const s of [-1,1]){
    m.box(offset(c,a,s*.88,-.3),.01,.095,1.06,.079,iron,a,'metal')
    m.box(offset(c,a,s*.88,.27),.01,.095,.49,.095,iron,a,'metal')
    m.box(offset(c,a,s*.88),.37,.09,.1,.71,iron,a,'metal')
  }
}
function planter(m:Meshes,c:Point){
  const stone='#e9dbbf'
  m.drum(c,.094,1.34,1.28,.115,'#c0b49b',32,'stone')
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2
    m.box(offset(c,a,.846),.201,.679,.438,.261,stone,a,'stone')
  }
  m.drum(c,.61,1.23,1.51,.185,stone,36,'stone')
  m.drum(c,.787,1.56,1.56,.1,'#fff1d8',36,'stone')
  m.drum(c,.887,1.35,1.36,.07,'#754c35',32,'stone')
  const rng=random(6013)
  for(let i=0;i<42;i++){
    const a=i*2.39,p=offset(c,a,1.26*Math.sqrt(rng()))
    m.crown(point3(p,.989),.342,.14+rng()*.13,.31,rng()>.5?'#598337':'#43763e',a)
    if(i%2===0)m.crown(point3(p,1.201),.084,.067,.076,i%4?'#f8e5d1':'#efbaba',a)
  }
}
function lantern(m:Meshes,p:Point){
  m.drum(p,0,.16,.124,.58,'#234748',7,'metal')
  m.drum(p,.54,.084,.051,3.92,'#24474c',7,'metal')
  m.drum(p,4.38,.13,.32,.16,'#2f4544',8,'metal')
  m.drum(p,4.54,.239,.26,.41,'#ffdf98',8,'lamp')
  m.drum(p,4.95,.36,.13,.19,'#294340',8,'metal')
}
function roadLamp(m:Meshes,p:Point,heading:number){
  const ink='#353c3c',light=offset(p,heading,1.58)
  m.drum(p,.07,.138,.106,.59,ink,7,'metal')
  m.drum(p,.63,.072,.052,3.63,ink,7,'metal')
  m.rod(point3(p,4.07),point3(offset(p,heading,.98),4.8),.055,ink,.046)
  m.rod(point3(offset(p,heading,.95),4.79),point3(light,4.815),.046,ink)
  m.box(light,4.768,.762,.132,.32,ink,heading,'metal')
  m.box(light,4.706,.675,.064,.287,'#ffedc4',heading,'lamp',true)
  return light
}
function lampGlow(g:T.Group,lights:Point[]){
  const tex=texture(64,64,c=>{
    const q=c.createRadialGradient(32,32,0,32,32,32)
    q.addColorStop(0,'#fff9d9ff');q.addColorStop(.23,'#ffc67c80')
    q.addColorStop(.64,'#ffb24433');q.addColorStop(1,'#ffa84300')
    c.fillStyle=q;c.fillRect(0,0,64,64)
  })
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
  const pool=new T.InstancedMesh(new T.PlaneGeometry(14,14),mat,lights.length)
  const glow=new T.InstancedMesh(new T.PlaneGeometry(3.35,3.35),mat.clone(),lights.length)
  lights.forEach((p,i)=>{
    const matrix=new T.Matrix4().makeRotationX(-Math.PI/2)
    matrix.setPosition(p[0],.156,p[1]);pool.setMatrixAt(i,matrix)
  })
  pool.renderOrder=2
  g.add(pool,glow)
  const mat4=new T.Matrix4()
  return (night:number,cam:T.Camera)=>{
    pool.visible=glow.visible=night>.01
    if(night<=.01)return
    pool.material.opacity=night*.44;glow.material.opacity=night*.83
    mat4.makeRotationFromQuaternion(cam.quaternion)
    lights.forEach((p,i)=>{
      mat4.setPosition(p[0],4.73,p[1]);glow.setMatrixAt(i,mat4)
    })
    glow.instanceMatrix.needsUpdate=true
  }
}

export function details(g:T.Group,land:Land,palette:Palette){
  interiors(g,land,palette)
  landmarks(g,land,palette)
  approaches(g,land,palette)
  porches(g,land,palette)
  furnishedRooms(g,land,palette)
  streetFurniture(g,land,palette)
  eateries(g,land,palette)
  const m=new Meshes(),extra=new Meshes(),lights:Point[]=[]
  for(const sign of [-1,1])for(const [u,v] of [[9.2,48.1],[22,41.9]]){
    const c=front(-3.7+sign*u,v)
    planter(m,c);land.post(c,1.49,1.19)
  }
  const pole=front(17.9,90.6)
  m.drum(pole,0,1.43,1.43,.41,'#c78c67',16)
  m.drum(pole,.41,1.13,.82,.6,'#e6ca9a',16)
  m.drum(pole,1,.145,.063,16.26,'#c6beb3',12,'metal')
  m.crown(point3(pole,17.32),.16,.16,.16,'#f4bb53')
  land.post(pole,1.28,17.2)
  const flag=tricolour(g,pole)
  function light(p:Point,heading?:number){
    if(land.blocked(...p,.98)||land.nearRoad(...p)<.28||land.onField(...p,.85)||lights.some(q=>distance(q,p)<9.5))return
    land.post(p,.135,4.55)
    if(heading!==undefined)lights.push(roadLamp(m,p,heading))
    else{lantern(m,p);lights.push(p)}
  }
  for(const s of [-1,1]){
    for(const v of [40,59,76])light(front(s*21.3-3.8,v))
    for(const v of [49,65,86,104]){
      const pos=front(s*(v<80?25.5:29.6)-3.8,v)
      if(land.nearRoad(...pos)<1.1||land.blocked(...pos,1.65))continue
      bench(extra,pos,mainAngle+s*Math.PI/2)
      for(const x of [-.88,0,.88])land.post(offset(pos,mainAngle,0,x),.45,1.03)
    }
  }
  for(const r of land.data.roads)if(r.type==='service'&&![359871143,274058595].includes(r.id)){
    eachStep(r.p,27,(p,a,i)=>light(offset(p,a,0,(i%2===0?1:-1)*(r.width/2+.67)),a+(i%2===0?-1:1)*Math.PI/2),7)
  }
  eachStep(median,24.4,(p,a,i)=>{
    const q=offset(p,a,0,i%2===0?9.11:-9.11)
    if(land.blocked(...q,.48))return
    m.drum(q,.05,.19,.12,.53,'#212929',7,'metal')
    m.drum(q,.58,.076,.048,4.18,'#242b2c',7,'metal')
    m.drum(q,4.76,.16,.29,.27,'#ffe2a4',9,'lamp')
    m.drum(q,5.03,.35,.12,.21,'#1b2326',9,'metal')
    land.post(q,.13,5.15);lights.push(q)
  },9)
  const lamps=lampGlow(g,lights)
  const signs:[Point,number,string,string][]=[
    [front(-22,85),mainAngle,'←   A SIDE     •     SAC','LIBRARY     •     C SIDE   →'],
    [[-152,37],.79,'←   A MESS','B-DOME   →'],
    [[43,94],-.3,'←   LIBRARY','D SPINE   →'],
    [[-340,342.2],mainAngle,'↑   ACADEMIC BLOCK','GUEST HOUSE   →'],
    [[141,50.39],Math.PI/2-.3,'NAB   →','↑   D HOSTELS'],
    [[-420.43,115.92],.23,'←   SAC','SHETTY COMPLEX   ↑']
  ]
  for(const [hint,a,top,bottom] of signs){
    // Fit the entire board beside a path, including the two ends.
    // Checking just its pole would still leave a sign in the bike lane.
    const p=signLocation(land,hint,a)
    if(!p)continue
    m.box(p,0,.149,3.17,.141,'#4a504a',a,'metal')
    for(const [i,txt] of [top,bottom].entries()){
      const y=2.98-i*.61
      m.box(p,y-.293,3.48,.57,.14,'#154847',a,'metal')
      label(g,txt,offset(p,a,0,.079),y,a,3.38,.55).userData.guidepost=true
    }
    land.post(p,.155,3.12)
  }
  m.put(g,palette,true,true,580)
  extra.put(g,palette,true,true,190)
  return (t:number,night:number,cam:T.Camera)=>{
    flag(t);lamps(night,cam)
  }
}
function signLocation(land:Land,hint:Point,a:number){
  for(let r=0;r<13;r+=.55){
    const count=1+Math.round(TAU*r/.65)
    for(let n=0;n<count;n++){
      const p=offset(hint,TAU*n/count,r)
      if(!land.walkable(...p,1.45)||land.nearRoad(...p)<.72||land.onField(...p,1))continue
      if([-1.74,-.87,0,.87,1.74].every(x=>{
        const q=offset(p,a,x)
        return land.nearRoad(...q)>.34&&!land.blocked(...q,.237)
      }))return p
    }
  }
}
