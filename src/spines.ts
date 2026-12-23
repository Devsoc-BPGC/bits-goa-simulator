import * as T from 'three'
import {distance,eachStep,edges,lerp,nearLine,offset,random,TAU,type Point} from './geo.ts'
import {label,Meshes,point3,type Palette} from './mesh.ts'
import type {Land} from './land.ts'

const brick='#994c39',white='#f9eed9',beam='#6d4939',steel='#44544d'
export function canopies(g:T.Group,land:Land,palette:Palette){
  const roof=new Meshes()
  const chunks=new Map<string,Meshes>()
  const rng=random(7192)
  const ways=land.data.roads.filter(r=>r.covered)
  const chunk=(p:Point)=>{
    const key=p.map(v=>Math.floor(v/110)).join(',')
    if(!chunks.has(key))chunks.set(key,new Meshes())
    return chunks.get(key)!
  }
  for(const road of ways){
    const spine=road.name==='D Spine'
    const east=spine||road.p[0][0]>10&&road.p[0][0]<250
    const width=road.width, half=width/2, rise=east?1.43:.82,h=east?3.61:3.07
    const ink=east?'#ac593b':'#a65736'
    edges(road.p,(p,q)=>{
      const a=Math.atan2(q[1]-p[1],q[0]-p[0])
      const len=distance(p,q)
      if(len<.4)return
      const at=(u:number,v:number)=>offset(p,a,u,v)
      const start=-.26,end=len+.26
      for(const s of [-1,1]){
        const side=s*(half+.45)
        const A=at(start,side),B=at(end,side),C=at(end,0),D=at(start,0)
        // Separate outer tile surface and inner lining preserve the open gable.
        for(const [y,mat,col] of [[h,'tile',ink],[h-.107,east?'plaster':'tile',east?'#fff7e7':'#c78760']] as const){
          roof.quad(point3(A,y),point3(B,y),point3(C,y+rise),point3(D,y+rise),col,mat,.91,1.03,a)
        }
        roof.beam(A,B,h-.17,.18,.12,east?'#ebe0c8':beam,'wood',true)
        roof.beam(at(0,s*(half-.1)),at(len,s*(half-.1)),h-.21,.21,.18,east?white:steel,'wood',true)
      }
      roof.beam(at(start,0),at(end,0),h+rise-.08,.14,.21,ink,'tile')
    },false)
    const crossing=(p:Point)=>ways.some(r=>r!==road&&nearLine(...p,r.p)<r.width*.43)
    eachStep(road.p,east?5.42:4.69,(p,a,i)=>{
      const d=chunk(p)
      const column=(s:number)=>offset(p,a,0,s*(half-.1))
      for(const s of [-1,1]){
        const q=column(s)
        if(land.blocked(...q,.54)||crossing(q)||land.approach(...q,1.06))continue
        if([[297,-35],[330,-43],[358,38],[313,53],[394,-13]].some(p=>distance(p as Point,q)<2.99))continue
        const high=h+rise-.1
        d.rod(point3(q,h-.15),point3(p,high),east?.108:.078,east?white:steel,east?.11:.092,4)
        if(east){
          d.box(q,.07,.61,1.71,.61,brick,a,'brick')
          d.box(q,1.78,.51,.18,.5,'#d3ab8b',a)
          d.box(q,1.94,.32,h-2.06,.32,'#8e533e',a)
          d.box(q,h-.48,.33,.52,.33,white,a)
          d.rod(point3(q,h-.78),point3(offset(q,a,0,-s*.76),h+.03),.095,white,.094,4)
          if(i%2===0)d.box(offset(q,a,0,-s*.215),2.48,.17,.32,.2,'#ffdf90',a,'lamp')
          land.post(q,.35,h)
        }else{
          d.box(q,.075,.53,.59,.53,'#e7cda9',a)
          d.box(q,.665,.61,.11,.61,white,a)
          d.box(q,.78,.175,h-.84,.18,i%5===0?'#f8e2bf':steel,a)
          d.rod(point3(q,h-.68),point3(offset(q,a,0,-s*.62),h-.03),.053,steel,.06,4)
          land.post(q,.286,h)
        }
      }
      if(east&&i%2===0){
        const y=h+rise-.93
        d.drum(p,y+.39,.026,.027,.47,beam,5)
        d.drum(p,y,.125,.21,.37,'#ffdca1',6,'lamp')
        d.drum(p,y+.37,.27,.05,.18,beam,6)
        d.drum(p,y-.04,.067,.15,.063,beam,6)
      }
      if(spine){
        for(const s of [-1,1]){
          const plant=offset(p,a,1.7,s*(half+.89))
          if(land.approach(...plant,1.95)||land.nearRoad(...plant)<.52||land.blocked(...plant,.76)||crossing(plant))continue
          d.box(plant,.02,3.44,.4,1.04,brick,a,'brick')
          for(let j=0;j<7;j++){
            const q=offset(plant,a,(j-3)*.46,rng()*.42-.2)
            d.crown(point3(q,.7),.47,.41+.31*rng(),.53,j%2?'#507737':'#699143',rng()*TAU)
          }
          for(const t of [-1.22,0,1.22])land.post(offset(plant,a,t),.55,.6)
        }
      }
    },1.37)
  }
  // Brick arcade and cream architrave at the older D Spine junctions.
  const arch=(p:Point,a:number,w:number,y:number)=>{
    const m=chunk(p)
    for(const s of [-1,1]){
      const q=offset(p,a,s*w/2)
      m.box(q,.05,.52,3.29,.76,brick,a,'brick')
      for(const h of [1.53,2.24])m.box(q,h,.57,.15,.8,white,a)
      land.post(q,.4,3.38)
    }
    function pt(t:number){return point3(offset(p,a,w/2*Math.cos(t)),y+1.12*Math.sin(t))}
    for(let i=0;i<14;i++){
      const a0=pt(i*Math.PI/14),b0=pt((i+1)*Math.PI/14)
      m.rod(a0,b0,.13,white,.13,6)
      m.quad(a0,b0,[b0[0],4,b0[2]],[a0[0],4,a0[2]],brick,'brick')
    }
  }
  arch([38.2,81.9],1.401,4.95,2.48)
  arch([51,79.69],1.401,4.95,2.48)
  for(const [name,p,ang] of [
    ['D SPINE',[20.7,82.2],1.62],['LIBRARY',[33,87],-.25],['CC',[56.8,85],-.26],
    ['PHOENIX',[171,55],-.27],['SNAKE PATH',[199,35],2.84],['CS DEPT',[229,37],-.42],
    ['D HOSTELS',[262.5,22],-1.9],['COLOURS LAUNDRY',[-262,80],.79],['C SIDE LAUNDRY',[-98,255],.8]
  ] as [string,Point,number][]){
    const y=p[0]<0?2.84:3.14
    const d=chunk(p)
    d.box(p,y-.225,2.27,.45,.083,'#185549',ang,'metal')
    for(const s of [-1,1]){
      d.box(offset(p,ang,s*.82),y+.223,.04,.82,.042,steel,ang,'metal')
      label(g,name,offset(p,ang,0,s*.054),y,ang+(s<0?Math.PI:0),2.24,.403)
    }
  }
  for(const d of chunks.values())d.put(g,palette,true,true,168)
  roof.put(g,palette,true,true,485)
}
