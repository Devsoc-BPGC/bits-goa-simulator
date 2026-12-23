import {median} from './access.ts'
import * as T from 'three'
import {bounds,distance,eachStep,edges,front,inside,isRoofDetail,lerp,nearLine,offset,random,TAU,toFront,type Point,type Campus} from './geo.ts'
import type {Land} from './land.ts'
import {Meshes,point3,texture,type Palette,type V} from './mesh.ts'

// Small hand-shaped crowns, tapered leaves and branch forks become shared
// geometry. Separate the high and low detail trees to keep distant hills cheap.
function palm(seed:number){
  const m=new Meshes(),r=random(seed)
  const h=7+r()*2.8,dx=r()*1.4-.7
  const base:V=[0,0,0],bend:V=[dx*.74,h*.46,.15],c:V=[dx,h,.3]
  const colors=['#4f873f','#589737','#327040','#467f39','#72a533','#659433']
  m.rod(base,bend,.285,'#926a48',.189,8,'leaf')
  m.rod(bend,c,.19,'#b48b61',.135,8,'leaf')
  for(let j=1;j<10;j++){
    const t=j/10,from=j<5?base:bend,to=j<5?bend:c
    const f=j<5?t/.46:(t-.46)/.54
    const p:V=[from[0]+(to[0]-from[0])*f,h*t,from[2]+(to[2]-from[2])*f]
    m.rod(p,[p[0],p[1]+.064,p[2]],.292-.143*t,'#694d36',.298-.143*t,8,'leaf')
  }
  for(let i=0;i<14;i++){
    const a=i*2.399+r()*.3,l=3.1+r()*1.42,raised=(i/13)
    const len=l*(1-.45*raised**3),height=-2.37+4.6*raised
    const ink=colors[(r()*colors.length)|0]
    const pt=(t:number,v:number,drop:number):V=>{
      const [x,z]=offset([dx,.3],a,t*len,v+Math.sin(t*3.14)*.22)
      return [x,h+height*t+Math.sin(t*Math.PI)*1.29-drop,z]
    }
    for(let j=0;j<6;j++){
      const t=j/6,t1=t+1/6,wd=.59*Math.sin((.07+t)*Math.PI)
      const p=pt(t,0,0),q=pt(t1,0,0)
      for(const s of [-1,1]){
        m.quad(p,q,pt(Math.min(1.04,t1+.053),s*wd*.81,.26),pt(t+.108,s*wd,.28),ink,'leaf',.86,1.02)
        m.tri(p,pt(t+.141,.74*s*wd,.14),pt(t+.22,1.12*s*wd,.53),ink,'leaf',.78,.98,1.06)
      }
    }
  }
  for(let i=-1;i<=1;i++)m.crown([dx+.18*i,h-.18,.37+i*.19],.23,.36,.2,'#8f832b',i)
  return m
}
const canopies=['#4c843f','#659444','#528343','#457846','#719948','#2c7049','#5d9036','#578d4e']
function broadleaf(seed:number,flowers=false,far=false){
  const m=new Meshes(),r=random(seed)
  const color=canopies[Math.floor(r()*canopies.length)]
  const h=4.3+r()*2.82
  m.rod([0,0,0],[.14,h,.1],.34,'#705038',.2,far?4:7,'leaf')
  if(far){
    m.crown([0,h+.75,0],4.6,3.6,4.2,color)
    return m
  }
  for(let i=0;i<7;i++){
    const a=i*2.399+r()*.4
    const p=offset([0,0],a,1.5+r()*1.26)
    const top=h+r()*1.47-.23
    const size=2.11+r()*.85
    m.rod([0,h*.54,0],point3(p,top),.148,'#765036',.052,5,'leaf')
    m.crown(point3(p,top),size,size*.74,size*.89,i%3===0?canopies[seed%canopies.length]:color,a)
    if(flowers){
      const q=offset(p,a,size*.59)
      m.crown(point3(q,top+.85),size*.75,1.3,1.66,i%2?'#ef7751':'#dd5737',a)
    }
  }
  m.crown([0,h+2.14,0],3.45,2.64,3.2,color)
  return m
}
// Compact silhouettes for trees beyond the near shadow volume. The trunk and
// the tips of opposite leaves keep the same dimensions as the detailed palm.
function farPalm(seed:number){
  const m=new Meshes(),r=random(seed)
  const h=7+r()*2.8,x=r()*1.4-.7
  const top:V=[x,h,.3]
  m.rod([0,0,0],top,.274,'#936c52',.17,5,'leaf')
  for(let j=0;j<13;j++){
    const a=j*2.399+r()*.3,l=3.1+r()*1.42,t=j/13
    const len=l*(1-.45*t**3),height=-2.37+4.6*t
    const ink=['#497e33','#6a993b','#39773e','#618735'][Math.floor(r()*4)]
    const left=point3(offset([x,.3],a,len*.47,.664),h+height*.5+1.1)
    const right=point3(offset([x,.3],a,len*.47,-.664),h+height*.5+1.06)
    const tip=point3(offset([x,.3],a,len),h+height)
    m.tri(top,left,right,ink,'leaf',.76,1,1)
    m.tri(left,tip,right,ink,'leaf',1,.92,1)
  }
  return m
}
function farCrown(seed:number,flower:boolean){
  const m=new Meshes(),r=random(seed)
  const ink=canopies[Math.floor(r()*canopies.length)],h=4.3+r()*2.82
  m.rod([0,0,0],[.14,h,.1],.334,'#694937',.18,4,'leaf')
  m.crown([0,h+.49,0],5.03,2.715,4.97,ink)
  m.crown([.25,h+2.16,.18],3.59,2.7,3.43,canopies[seed%canopies.length],.75)
  if(flower)m.crown([-.63,h+1.134,.31],4.894,1.704,4.714,'#d76a3c',.51)
  return m
}
class Grove{
  items:T.Matrix4[]=[]
  model:Meshes
  proxy?:Meshes
  near?:T.InstancedMesh
  far?:T.InstancedMesh
  constructor(model:Meshes,proxy?:Meshes){this.model=model;this.proxy=proxy}
  add(p:Point,y:number,s:number,a:number){
    const mat=new T.Matrix4().makeRotationY(a).scale(new T.Vector3(s,s,s))
    mat.setPosition(p[0],y,p[1]);this.items.push(mat)
  }
  prepare(g:T.Group,palette:Palette){
    const mesh=(model:Meshes,shadow:boolean)=>{
      const geo=model.batches.get('leaf')!.geometry()
      const obj=new T.InstancedMesh(geo,palette.all.get('leaf'),this.items.length)
      obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
      obj.castShadow=shadow
      obj.receiveShadow=shadow
      obj.name='trees'
      obj.count=0;obj.visible=false
      // The visible instance list already passed a per-tree frustum test.
      // A fixed conservative bound stays valid when that list changes.
      obj.boundingSphere=new T.Sphere(new T.Vector3(),3200)
      obj.frustumCulled=false
      g.add(obj)
      return obj
    }
    if(this.proxy)this.near=mesh(this.model,true)
    this.far=mesh(this.proxy??this.model,false)
  }
  select(eye:T.Vector3,frustum:T.Frustum,detail:number){
    const near=this.near,far=this.far!
    let a=0,b=0
    const close=detail*detail
    const cutoff=detail<130?760:detail>240?1270:1080
    const limit=cutoff*cutoff
    const planes=frustum.planes
    tree:for(const m of this.items){
      const x=m.elements[12],y=m.elements[13]+7,z=m.elements[14]
      const d=(x-eye.x)**2+(y-eye.y)**2+(z-eye.z)**2
      if(d>limit)continue
      // Include off-camera casters around the visitor. More distant trees get
      // an angular margin so a quick pan cannot expose an empty band.
      if(d>84*84||!near){
        const margin=21+.071*Math.sqrt(d)
        for(const {normal:n,constant:c} of planes){
          if(n.x*x+n.y*y+n.z*z+c< -margin)continue tree
        }
      }
      if(near&&d<close)near.setMatrixAt(a++,m)
      else far.setMatrixAt(b++,m)
    }
    const ready=(o:T.InstancedMesh,n:number)=>{
      o.count=n
      o.visible=n!==0
      if(!n)return
      o.instanceMatrix.clearUpdateRanges()
      o.instanceMatrix.addUpdateRange(0,16*n)
      o.instanceMatrix.needsUpdate=true
    }
    if(near)ready(near,a)
    ready(far,b)
  }
}

// Upload compact instance lists only when the view has changed appreciably.
// The ordinary camera, flying camera and offline renders all use this path.
function forestSelection(all:Grove[]){
  const oldEye=new T.Vector3(1e4,0,0),oldRotation=new T.Quaternion()
  const frustum=new T.Frustum(),view=new T.Matrix4()
  let oldDetail=0,oldFov=0,oldAspect=0
  return (cam:T.PerspectiveCamera,detail=191)=>{
    if(oldEye.distanceToSquared(cam.position)<8&&oldRotation.angleTo(cam.quaternion)<.049&&
       oldDetail===detail&&Math.abs(oldFov-cam.fov)<1&&oldAspect===cam.aspect)return
    oldEye.copy(cam.position);oldRotation.copy(cam.quaternion)
    oldDetail=detail;oldFov=cam.fov;oldAspect=cam.aspect
    cam.updateMatrixWorld()
    frustum.setFromProjectionMatrix(view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    for(const grove of all)grove.select(cam.position,frustum,detail)
  }
}

export function vegetation(data:Campus,land:Land,g:T.Group,palette:Palette){
  const r=random(817392),shadows:[Point,number][]=[]
  const palms=[new Grove(palm(912),farPalm(912)),new Grove(palm(453),farPalm(453))]
  const trees=[318,785,99,675,777,12].map((seed,i)=>new Grove(broadleaf(seed,i===5),farCrown(seed,i===5)))
  const far=[421,105,65,80,198].map(seed=>new Grove(broadleaf(seed,false,true)))
  const herb=new Meshes()
  function plant(p:Point,isPalm=false,s=1,flower=false,force=false){
    const [x,z]=p
    if(land.blocked(x,z,force?.77:2.9)||land.onField(x,z,1.95)||land.nearRoad(x,z)<(force?.78:1.85))return
    if(!force&&nearLine(x,z,median)<5.3)return
    if(!force&&nearLine(x,z,[[23,173],[24,196]])<7.8)return
    if(!force&&nearLine(x,z,[[-17.8,162.63],[-4.25,178.9],[32,190]])<7.2)return
    if(!force&&x< -454&&x> -516&&z>454&&z<564&&nearLine(x,z,median)<16&&r()>.34)return
    if(inside(x,z,land.lake)||land.indoor.at(x,z).length||land.upper.at(x,z).some(b=>inside(x,z,b.p)&&!b.holes.some(h=>inside(x,z,h))))return
    if(nearLine(x,z,[[-473,90],[-462,102]])<6.3||nearLine(x,z,[[-117,295],[-108,305],[-108,315]])<5.22)return
    const [u,v]=toFront(x,z)
    if(!force&&nearLine(x,z,[[32,191],[27,208],[26,216]])<5.59)return
    if(!force&&Math.abs(u+3.7)<47&&v>0&&v<125)return
    if(!force&&data.areas.some(a=>a.name==='Central Lawns'&&inside(x,z,a.p)))return
    const grove=isPalm?palms[r()>.5?1:0]:flower?trees[5]:trees[Math.floor(r()*5)]
    grove.add(p,0,s,r()*TAU)
    land.post(p,(isPalm?.24:.34)*s,6*s)
    shadows.push([p,(isPalm?3.4:5.3)*s])
  }
  for(const sign of [-1,1]){
    for(let v=159;v<=451;v+=25.35){
      const u=sign<0?-55.16:46.41
      plant(front(u+(r()-.5)*3,v+r()*5),false,1.13+r()*.3,v%2<.29,true)
    }
  }
  for (const s of [-1,1]){
    for(const [i,v] of [33,49,66,81,96,112].entries()){
      plant(front(-3.7+s*(i===0?41.8:i===1?39.7:i<3?31:34),v),true,1.23+r()*.34,false,true)
    }
    for(let i=0;i<5;i++)plant(front(-3.7+s*(43+i*6),40+i*6),false,.74+r()*.27,i===1,true)
    const centre=front(-4+s*27.5,73)
    for(let i=0;i<3;i++){
      const p=offset(centre,i*TAU/3,1.44)
      plant(p,true,1.02+i*.114,false,true)
    }
    const conifer=front(-4+s*23.1,71)
    herb.drum(conifer,0,.26,.145,6.9,'#614532',8,'wood')
    for(let j=0;j<8;j++)herb.drum(conifer,.83+j*1.02,2.2-.2*j,.19,2.23,'#3d643c',12,'leaf')
    land.post(conifer,.3,8.5)
  }
  eachStep(median,24.4,p=>{
    if(land.blocked(...p,.69))return
    const s=1.6+r()*.32
    palms[r()>.5?1:0].add(p,0,s,r()*TAU)
    land.post(p,.27*s,7*s)
    shadows.push([p,4.2])
  },5)
  for(const o of data.poi.filter(p=>p.type==='tree'))plant(o.p,true,1.23,false,true)
  for(const road of data.roads.filter(o=>o.type==='service')){
    for(const side of [-1,1])eachStep(road.p,14+r()*6,(pos,a,i)=>{
      const v=offset(pos,a,0,side*(road.width*.5+2.9+r()*1.9))
      plant(v,i%6===1,.68+r()*.47,i%13===4)
    },5+r()*8)
  }
  for(let i=0;i<3150;i++){
    const p:Point=[-818+r()*1290,-320+r()*934]
    if(!inside(...p,data.boundary))continue
    const near=land.nearRoad(...p)
    if(near>8&&land.insideWall(...p,4.6))continue
    const busy=near<12||land.insideWall(...p,6.5)
    if(busy&&r()>.27)continue
    plant(p,r()<.155,.62+r()*.68,busy&&r()<.14)
  }
  // Woodland beyond campus, with two scales for the distant ridges.
  for(let i=0;i<17500;i++){
    const x=-1620+r()*2940,z=-1100+r()*2470
    if(inside(x,z,data.boundary)||inside(x,z,land.forecourt)||z>234&&x>185&&inside(x,z,land.lake))continue
    const away=nearLine(x,z,data.boundary,true)
    if(away<17||land.nearRoad(x,z)<4)continue
    if(away<80&&r()<.8){plant([x,z],false,1.1+r()*.7);continue}
    far[(r()*far.length)|0].add([x,z],-1,1.27+r()*1.9,r()*TAU)
  }
  const lawns=data.areas.filter(a=>a.name==='Central Lawns'||a.name==='Flag Lawns')
  for(const lawn of lawns){
    const flag=lawn.name==='Flag Lawns'
    edges(lawn.p,(p,q)=>{
      if(distance(p,q)>.2){
        const a=lerp(p,q,.017),b=lerp(p,q,.983)
        herb.beam(a,b,.04,.27,.87,'#587c33','leaf')
      }
    })
    eachStep([...lawn.p,lawn.p[0]],flag?.88:2.32,(p,a,i)=>{
      herb.crown(point3(p,.31),flag?.77:1.55,.44,.68,i%3===2?'#73a73b':'#699442',a)
      if(flag||i%4===0){
        for(let j=0;j<3;j++){
          const q=offset(p,a,r()*.68-.34,r()*.88-.44)
          herb.crown(point3(q,.66+r()*.12),.28,.165,.25,flag?i%7<4?'#ffbd40':'#ffe386':'#ef7258',a)
        }
      }
    })
  }
  for(const s of [-1,1])for(const v of [46,63,79]){
    const c=front(s*(v===79?31:v===46?35.4:30.6)-3.7,v)
    for(let j=0;j<13;j++){
      const pos=offset(c,r()*TAU,r()*2.46)
      if(land.nearRoad(...pos)<.8)continue
      herb.crown(point3(pos,v===46?1.47:.75),1.3,v===46?1.74:.93,1.34,v===46?'#385b31':'#58943c',j)
      for(let k=0;k<4;k++)herb.crown(point3(offset(pos,k*1.83,.77),1.19+r()*.43),.59,.44,.62,v===46?'#456e3b':k%3===1?'#ec5884':'#cd2c63',j)
    }
  }
  herb.put(g,palette,true,true,360)
  const all=[...palms,...trees,...far]
  for(const a of all)a.prepare(g,palette)
  ambientShade(data,shadows,g)
  return forestSelection(all)
}

function ambientShade(data:Campus,shadows:[Point,number][],g:T.Group){
  const width=1536,depth=1024
  const tex=texture(3072,2048,c=>{
    c.scale(2,2);c.translate(992,320)
    // Vary turf colour over tens of metres as well as at the blade scale.
    // This shares the contact-shadow atlas and adds no draw calls.
    const rng=random(43586)
    for(const lawn of data.areas.filter(a=>a.type==='garden')){
      const {x0,x1,z0,z1}=bounds(lawn.p)
      c.save()
      c.beginPath()
      for(const point of lawn.p)c.lineTo(...point)
      c.closePath();c.clip()
      const main=lawn.name==='Central Lawns'
      const n=main?1350:42
      for(let i=0;i<n;i++){
        const x=x0+(x1-x0)*rng(),z=z0+(z1-z0)*rng()
        if(!inside(x,z,lawn.p))continue
        const broad=i%4===0
        c.save();c.translate(x,z);c.rotate(-.785+(rng()-.5)*.54)
        c.scale(1.35+rng()*1.17,.59+rng()*.61)
        const r=broad?8+rng()*19:.71+rng()*5.6
        const grad=c.createRadialGradient(0,0,0,0,0,r)
        const ink=i%4===0?'#28493222':i%4===1?'#8e642832':i%4===2?'#fbda8f21':'#32653822'
        grad.addColorStop(0,ink);grad.addColorStop(.6,ink.slice(0,-2)+'12');grad.addColorStop(1,ink.slice(0,-2)+'00')
        c.fillStyle=grad;c.fillRect(-r,-r,r*2,r*2);c.restore()
      }
      c.restore()
    }
    for(const [p,r] of shadows){
      const [x,z]=p
      const grad=c.createRadialGradient(x,z,0,x,z,r)
      grad.addColorStop(0,'#192f20af');grad.addColorStop(.42,'#1e331d57');grad.addColorStop(1,'#1f382400')
      c.fillStyle=grad;c.fillRect(x-r,z-r,2*r,2*r)
    }
    for(const b of data.buildings){
      if(isRoofDetail(b.id))continue
      for(const path of [b.p,...b.holes]){
        c.beginPath()
        for(const p of path)c.lineTo(...p)
        c.closePath()
        c.lineJoin='round'
        for(const [s,a] of [[10,.04],[6,.09],[3,.13],[1.4,.25]]){
          c.lineWidth=s;c.strokeStyle='rgba(64,46,30,'+a+')';c.stroke()
        }
      }
    }
  })
  const plane=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({color:0xffffff,map:tex,transparent:true,depthWrite:false}))
  plane.rotation.x=-Math.PI/2;plane.position.set(-224,.099,192);plane.name='Contact shading';g.add(plane)
}
