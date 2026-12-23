import {streets} from './roadsides.ts'
import {entranceAvenue} from './avenue.ts'
import {canopies} from './spines.ts'
import * as T from 'three'
import {center, circle, distance, eachStep, edges, frame, front, lerp, mainAngle, offset, random, rect, TAU, type Campus, type Point, type Ring} from './geo.ts'
import {label, Meshes, point3, type Palette, type Ink} from './mesh.ts'
import type { Land } from './land.ts'

function ribbon(m:Meshes,p:Ring,width:number,h:number,ink:Ink,material:'road'|'paving'|'pavers'|'stone'|'grass'){
  edges(p,(a,b)=>{
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
    m.slab(lerp(a,b,.5),h,distance(a,b)+.018,width,angle,ink,material)
  },false)
  for(const c of p)m.flat(circle(c,width/2,12),h,ink,material)
}
export function strip(m:Meshes,p:Ring,h:number,w:number,ink:Ink,closed=true){
  edges(p,(a,b)=>m.slab(lerp(a,b,.5),h,distance(a,b)+w*.22,w,Math.atan2(b[1]-a[1],b[0]-a[0]),ink,'paint'),closed)
}
function pitch(m:Meshes,p:Ring,type:string,id:number,land:Land){
  const {c,angle:a,w,d,at}=frame(p)
  const line='#f9f3df',white='#fff5dc', dark='#475758'
  const ring=(u:number,v:number,r:number)=>strip(m,circle(at(u,v),r,40),.094,.105,line)
  const box=(u:number,v:number,l:number,s:number)=>strip(m,rect(at(u,v),l,s,a),.091,.12,line)
  const post=(u:number,v:number,h:number)=>{m.drum(at(u,v),.08,.083,.074,h,white,8,'metal');land.post(at(u,v),.083,h)}
  function net(u:number,v:number,run:number,h:number,base:number,along=false){
    const len=Math.abs(run)
    land.barrier(rect(at(u+(along?run/2:0),v+(along?0:run/2)),along?len:.075,along?.075:len,a),h)
    for(let i=0;i<=Math.ceil(len/.5);i++){
      const x=run*i/Math.ceil(len/.5)
      const pos=at(u+(along?x:0),v+(along?0:x))
      m.rod(point3(pos,base),point3(pos,h),.015,white,.015,3)
    }
    for(let y=base;y<=h;y+=.33)m.beam(at(u,v),at(u+(along?run:0),v+(along?0:run)),y,.019,.019,white,'metal')
  }
  if(type==='cricket'&&id!==1257355136){
    const pitch=center(p),radius=67
    m.flat(p,.051,'#95b95c','grass')
    m.slab(pitch,.07,24,4.34,a,'#d9bc87','stone')
    strip(m,circle(pitch,radius-5,80),.086,.32,line)
    strip(m,circle(pitch,31,48),.084,.15,line)
    for(const k of [-1,1]){
      const end=offset(pitch,a,k*10)
      m.slab(end,.085,.16,4,a,line,'paint')
      for(const v of [-.18,0,.18])m.drum(offset(end,a,0,v),.08,.038,.038,.81,white,6)
      m.box(end,.87,.07,.068,.46,white,a)
    }
    for(let i=0;i<6;i++){
      const theta=TAU*i/6+.29
      const x=offset(pitch,theta,70)
      m.drum(x,0,.3,.15,17,dark,8,'metal')
      land.post(x,.302,17)
      m.box(x,16.4,4.35,1.94,.29,dark,theta+Math.PI/2,'metal')
      for(let j=-2;j<=2;j++)for(let b=0;b<2;b++)m.box(offset(x,theta,-.16,j*.81),16.5+b*.85,.69,.72,.1,white,theta+Math.PI/2,'lamp')
    }
    return
  }
  const grass=type==='soccer'||type==='cricket'
  m.flat(p,.055,grass?'#7ab456':type==='basketball'?'#4b9391':type==='tennis'?'#4c9474':'#e2b982',grass?'grass':'road')
  const width=w-2.5,depth=d-2.5
  if(type==='soccer'){
    for(let i=0;i<12;i+=2)m.slab(at(-width/2+(i+.5)*width/12,0),.073,width/12,depth,a,'#8ac062','grass')
    for(const k of [-1,1]){
      box(k*(width/2-7),0,14,depth*.54);box(k*(width/2-2.6),0,5.2,depth*.24)
      post(k*width/2,-3.65,2.5);post(k*width/2,3.65,2.5)
      m.beam(at(k*width/2,-3.65),at(k*width/2,3.65),2.54,.13,.13,white,'metal')
      net(k*(width/2+1.66),-3.65,7.3,2.55,.06)
      for(const sign of [-1,1])m.rod(point3(at(k*(width/2+1.66),3.65*sign),.07),point3(at(k*width/2,3.65*sign),2.57),.056,white)
    }
    ring(0,0,9)
  }else if(type==='basketball'){
    for(const k of [-1,1]){
      m.slab(at(k*(width/2-2.7),0),.068,5.4,4.6,a,'#c3724c','road')
      box(k*(width/2-2.7),0,5.4,4.6);ring(k*(width/2-5.4),0,1.82)
      const base=k*(width/2+.81),head=k*(width/2-.83)
      m.drum(at(base,0),0,.14,.1,3.33,dark,7)
      land.post(at(base,0),.145,3.33)
      m.beam(at(base,0),at(head,0),3.27,.12,.16,dark)
      m.box(at(head,0),2.97,.13,1.06,1.85,white,a)
      const hoop=circle(at(head-k*.39,0),.32,14)
      edges(hoop,(p,q)=>m.beam(p,q,3.03,.055,.055,'#e76436'))
    }
    ring(0,0,1.7)
  }else if(type==='tennis'||type==='volleyball'){
    const tennis=type==='tennis'
    m.slab(c,.073,width,depth,a,tennis?'#4984a6':'#cc9668','road')
    const h=tennis?1.06:2.41
    post(0,depth/2,h);post(0,-depth/2,h)
    net(0,-depth/2,depth,h,h-.95)
    m.beam(at(0,-depth/2),at(0,depth/2),h,.067,.045,white)
    box(0,0,width*.65,depth*(tennis?.67:1))
    if(tennis)m.slab(c,.09,width,.11,a,line)
  }else if(type==='cricket'){
    for(let i=-2;i<=2;i++){post(-width/2,i*3.7,3.4);post(width/2,i*3.7,3.4);net(-width/2,i*3.7,width,3.4,.07,true)}
  }
  box(0,0,width,depth)
  m.slab(c,.092,.12,depth,a,line,'paint')
}

export function grounds(data:Campus,land:Land,g:T.Group,palette:Palette){
  const m=new Meshes(),paths=new Meshes(),courts=new Meshes()
  const rng=random(543)
  m.slab([0,0],-.11,6900,6900,0,'#63894d','grass')
  m.flat(data.boundary,0,'#99b763','grass')
  for(const a of data.areas){
    if(a.type==='garden'||a.type==='grass'){
      m.flat(a.p,.027,a.name==='Flag Lawns'?'#88bb46':a.name?'#a2b65e':rng()>.5?'#86b453':'#86ab4e','grass')
      strip(m,a.p,.033,.33,'#e6c49a')
    }
    if(a.type==='water')m.flat(a.p,.012,'#4ba7ad','water')
    if(a.type==='wood')m.flat(a.p,.014,'#5f904c','grass')
    if(a.type==='plant'){
      const {c,w,d,angle}=frame(a.p)
      for(let i=-w/2+4;i<w/2;i+=6){
        const at=offset(c,angle,i,0)
        m.slab(at,.14,4.5,d,angle,'#345864','metal')
        for(let j=-d/2;j<d/2;j+=4)m.slab(offset(at,angle,0,j),.17,4.5,.12,angle,'#b0bcb8','metal')
      }
    }
    if(['soccer','tennis','basketball','volleyball','cricket'].includes(a.type))pitch(courts,a.p,a.type,a.id,land)
  }
  // A short length of pale irrigation hose by the curve of Central Lawns.
  // The hose is a ground detail and is safe to walk over.
  const hose:Ring=[[-160.43,126.3],[-159.21,127.96],[-157.53,129.72],[-155.2,131.07],[-152.9,131.79],[-150.34,131.88],[-148.13,131.66],[-146.54,130.61],[-146.44,129.95]]
  edges(hose,(p,q)=>courts.rod(point3(p,.061),point3(q,.061),.037,'#d6d8cb',.037,6,'paint'),false)
  courts.drum(hose.at(-1)!,.033,.057,.047,.216,'#4d5650',6,'metal')
  courts.drum(hose.at(-1)!,.248,.109,.089,.044,'#363e39',6,'metal')
  // A11–A13 show continuous rectangular grey pavers across the approach.
  const plaza=([[-47,44],[-29,28],[-21,28],[14,28],[21,32],[37,45],[46,76],[46,119],[25,119],[25,76],[-34,76],[-34,119],[-53,119],[-53,62]] as Ring).map(q=>front(...q))
  m.flat(plaza,.094,'#c4c2b9','granite',[],mainAngle)
  const flag=data.areas.find(o=>o.name==='Flag Lawns')!
  m.flat(flag.p,.086,'#88b24c','grass')
  for(const r of data.roads){
    if(r.type==='concourse'){
      ribbon(paths,r.p,r.width+.045,.108,r.p[0][0]<-300?'#cba58b':'#c0c2b9','paving')
      continue
    }
    if([362800530,362800531,362800549,362800561,362811787,362816249].includes(r.id)){
      ribbon(paths,r.p,r.width+.22,.081,'#928475','stone')
      ribbon(paths,r.p,r.width,.09,'#ae7560','pavers')
      continue
    }
    const paved=r.foot||r.type==='path'
    ribbon(paths,r.p,r.width+.73,paved?.067:.057,paved?'#d7bf9e':'#e0c9b0','stone')
    ribbon(paths,r.p,r.width,paved?.074:.064,paved?(r.covered?r.p[0][0]>0?'#b3b6ad':'#b5785d':'#d3bb9d'):'#878788',paved?'paving':'road')
    if(!r.covered&&!paved){
      if(r.type==='trunk'){
        eachStep(r.p,7,(p,a)=>paths.slab(p,.069,2.7,.13,a,'#faf2d7','paint'),2)
      }
    }
  }
  m.flat(land.forecourt,.044,'#86a754','grass')
  m.slab([-544.42,549.88],.073,23.1,14.27,.65,'#ccb39d','paving')
  canopies(g,land,palette)
  entranceAvenue(g,land,palette)
  streets(g,land,palette)
  m.put(g,palette,false);paths.put(g,palette,false);courts.put(g,palette,true,true,550)
}
