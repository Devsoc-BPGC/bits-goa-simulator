import type {Group} from 'three'
import {distance,eachStep,edges,front,lerp,mainAngle,offset,random,rect,TAU,type Point} from './geo.ts'
import {label,Meshes,point3,type Palette} from './mesh.ts'
import type {Land} from './land.ts'
import {median,mound} from './access.ts'

const limestone='#f0dfbe',iron='#262d2c'
function foliageType(m:Meshes){
  const letters:Record<string,string[]>={
    B:['1110','1001','1110','1001','1110'],
    I:['111','010','010','010','111'],
    T:['11111','00100','00100','00100','00100'],
    S:['1111','1000','1111','0001','1111'],
    G:['01111','10000','10111','10001','01111'],
    O:['01110','10001','10001','10001','01110'],
    A:['0110','1001','1111','1001','1001'],
    ' ':['00','00','00','00','00']
  }
  const glyphs=[...'BITS GOA'].map(ch=>letters[ch])
  const pitch=.76
  const columns=glyphs.reduce((n,g)=>n+g[0].length+1,-1)
  // Centre the hedge on the planted mound, facing B-Dome.
  let left=-5+(columns-1)*pitch/2
  for(const glyph of glyphs){
    for(const [i,row] of glyph.entries())for(const [j,active] of [...row].entries())if(active==='1'){
      const u=left-j*pitch,v=146.36-i*1.39
      m.box(front(u,v),mound(u,v)-.125,pitch+.02,.655,1.405,'#789842',mainAngle,'leaf')
      m.crown(point3(front(u,v),mound(u,v)+.55),pitch*.7,.192,.87,'#c5d83d',mainAngle)
    }
    left-=(glyph[0].length+1)*pitch
  }
}

export function entranceAvenue(g:Group,land:Land,palette:Palette){
  const m=new Meshes(),shrubs=new Meshes(),rng=random(236)
  // Low earth mound on the lawn edge. The same height field supports feet.
  const vertex=(u:number,v:number)=>point3(front(u,v),mound(u,v)+.04)
  for(let u=-32;u<22;u+=1.5)for(let v=132;v<163;v++){
    m.quad(vertex(u,v),vertex(u+1.5,v),vertex(u+1.5,v+1),vertex(u,v+1),'#88a73d','grass')
  }
  foliageType(shrubs)
  // The road sees a low red-leaved edge, a continuous clipped hedge
  // and individual rounded crowns. Keep the central walk clear.
  for(let j=-11;j<=11;j++){
    const u=-4.04+j*3.11
    m.box(front(u,119.14),.033,3.125,.594,1.39,'#527a35',mainAngle,'leaf')
    m.box(front(u,119.14),.595,3.127,.131,1.42,'#78a236',mainAngle,'leaf')
    m.box(front(u,120.91),.068,3.149,.341,.94,j%4===1?'#814d3b':'#557735',mainAngle,'leaf')
    if(j%2===0){
      const c=front(u,119.14)
      shrubs.drum(c,.64,1.42,1.37,.33,'#6a9138',12,'leaf')
      shrubs.drum(c,.974,1.39,1.34,.11,'#a6b940',12,'leaf')
      shrubs.crown(point3(c,1.099),.598,.461,.624,'#9aba47',mainAngle)
    }
    for(let i=-2;i<=2;i++){
      const p=front(u+i*.598,120.78+rng()*.21)
      shrubs.crown(point3(p,.407),.62,.26,.53,j%4===1?'#933f37':'#61813a',mainAngle)
      if(i%2)shrubs.crown(point3(p,.611),.23,.106,.35,j%4===1?'#e9b3b1':'#d76455',j)
    }
  }
  // A curved low border running into Central Lawns, seen from both drives.
  for(const s of [-1,1]){
    const pt=(u:number)=>front(-3.7+s*(6.4+Math.cos((u-163)*.017)*4.61),u)
    for(let t=163;t<445;t+=2.7){
      const c=pt(t),q=pt(t+2.7)
      m.beam(c,q,.027,.251,.85,'#678035','leaf')
      for(let j=0;j<3;j++){
        const p=pt(t+j*.94)
        shrubs.crown(point3(p,.327),.646,.23,.48,j===0?'#879f39':'#638538',mainAngle)
      }
    }
  }
  const booth:Point=[-489.45,575.2],a=.022
  for(const side of [-1,1]){
    const c=offset(booth,a,side*12)
    m.box(c,.06,1.42,3.08,2.63,limestone,a)
    m.box(c,3.1,1.7,.27,2.91,'#fff6e2',a)
    land.post(c,1.2,3.37)
    const w=offset(booth,a,side*23)
    m.box(w,.07,21,1.98,.54,'#dcc9a9',a)
    land.barrier(rect(w,21,.54,a),2.21)
    m.box(w,2.04,21.25,.21,.76,'#f9ebd4',a)
    for(const i of [2,3]){
      const q=offset(booth,a,side*3.5,(i-2.5)*5.2)
      m.box(q,.08,.42,3.53,.53,limestone,a)
      m.box(q,.08,.51,.63,.63,'#847461',a)
      land.post(q,.32,3.6)
    }
    const q=offset(booth,a,side*8.63,-4.6)
    m.box(q,0,.28,1.08,.28,iron,a)
    m.box(q,1.01,.1,3.07,.1,'#faf5dd',a)
    for(let i=0;i<4;i++)m.box(q,1.31+i*.71,.11,.36,.11,'#d44237',a)
  }
  m.box(booth,3.46,8.61,.46,7.61,limestone,a,'plaster',true)
  m.box(booth,3.92,8.83,.11,7.73,'#a59882',a)
  label(g,'CAMPUS SECURITY',offset(booth,a,0,-3.83),3.7,a+Math.PI,4.7,.39,'#ebe2ca','#342f29')
  // The gatehouse is a mapped footprint. Do not duplicate it with an arch.
  edges(median,(p,q)=>{
    const mid=lerp(p,q,.5),ang=Math.atan2(q[1]-p[1],q[0]-p[0])
    const w=mid[1]>534?3.34:mid[1]<430?2.08:2.84
    m.slab(mid,.083,distance(p,q)+.57,w+.32,ang,'#bcad96','stone')
    m.slab(mid,.091,distance(p,q)+.41,w,ang,'#73a348','grass')
  },false)
  eachStep(median,12.2,(p,a,i)=>{
    if(i%2===0)return
    m.drum(p,.08,.81,.88,.53,'#dfc19e',16,'stone')
    for(let k=0;k<11;k++){
      const t=TAU*k/11,pos=offset(p,t,rng()*.78)
      shrubs.crown(point3(pos,.92),.5,.62,.52,'#497441',t)
      shrubs.crown(point3(pos,1.26+.35*rng()),.39,.41,.38,i%4===1?'#e44183':'#ffe08c',t)
    }
    land.post(p,.83,1.49)
  },5)
  const barriers=(p:Point,angle:number,n:number,span:number)=>{
    for(let i=0;i<n;i++){
      const q=offset(p,angle,(i-(n-1)*.5)*span)
      m.box(q,.05,1.76,.77,.45,i%2?'#e55546':'#f5bb31',angle,'paint')
      m.box(q,.82,1.79,.078,.53,i%2?'#db4233':'#f8b12e',angle,'paint')
      for(const sign of [-1,1]){
        m.box(offset(q,angle,.52*sign),.18,.21,.185,.46,'#854732',angle)
        m.box(offset(q,angle,.52*sign),.57,.35,.07,.46,'#fff7d7',angle)
        land.post(offset(q,angle,sign*.48),.41,.92)
      }
    }
  }
  barriers([-369.5,353.4],mainAngle,4,1.86)
  barriers([-481.3,557.1],a,2,1.86)
  barriers([-258.8,193.7],mainAngle,1,2.1)
  const road=land.data.roads.find(r=>r.id===359871145)!
  const cuts:Point[]=[[-357,289],[-335,269],[-256,190],[-206,142],[-128,59]]
  eachStep(road.p,3,(p,a,i)=>{
    for(const s of [-1,1]){
      if(s>0||cuts.some(c=>distance(p,c)<4.65))continue
      const c=offset(p,a,0,-6.52)
      if(land.blocked(...c,1.3)||land.nearRoad(...c)<.55)continue
      m.box(c,.055,3.02,.76,1.17,'#568036',a,'leaf')
      if(i%5!==0)continue
      const t=offset(p,a,0,-8.15)
      if(land.blocked(...t,1.6)||land.nearRoad(...t)<.8)continue
      m.drum(t,0,.28,.19,2.97,'#815d41',7,'wood')
      shrubs.drum(t,1.97,1.14,1.56,1,'#4a7138',10,'leaf')
      shrubs.drum(t,2.97,1.56,1.42,2.76,'#4d7938',10,'leaf')
      shrubs.drum(t,5.73,1.42,.95,.68,'#5e873d',10,'leaf')
      land.post(t,.26,6.5)
    }
  },1.5)
  for(let j=0;j<9;j++)m.slab(offset([-140,76],-.785,j*.72-2.9),.079,.38,3.3,-.785,'#efe9d7','paint')
  m.put(g,palette,true,true,460)
  shrubs.put(g,palette,true,true,305)
}
