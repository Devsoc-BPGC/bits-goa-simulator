import type {Group} from 'three'
import {offset,rect,TAU,type Point} from './geo.ts'
import {Meshes,label,point3,type Palette} from './mesh.ts'
import type {Land} from './land.ts'

const white='#f6eddb',metal='#adbbb9',dark='#303538',red='#af473d'
export const observatory=1489509108
const a=2.864
export const deck=(x:number,z:number)=>offset([268.92,169.7],a,x,z)

// A cream observing court, open to the sky. The official tour shows a
// telescope on a tripod and a curved red roof section behind the wall.
export function observingCourt(g:Group,land:Land,palette:Palette){
  const m=new Meshes(),d=new Meshes()
  const at=deck
  const pt=(x:number,z:number,y:number)=>point3(at(x,z),y)
  m.slab(at(0,0),.13,8.95,7.83,a,'#d4d2c0','paving')
  m.slab(at(0,5.44),.105,4.27,4.37,a,'#c3b5a1','paving')
  for(const s of [-1,1]){
    m.box(at(s*4.197,0),3.01,.593,.124,7.9,'#cac4b3',a,'stone')
    m.box(at(s*2.99,3.689),3.01,3.1,.121,.51,'#cac4b3',a,'stone')
    m.box(at(s*1.495,3.663),.123,.198,2.914,.68,'#8a5640',a,'wood')
    m.box(at(s*1.444,2.95),.131,.101,2.666,1.3,'#9c5f44',a,'wood')
    land.barrier(rect(at(s*1.477,3.065),.152,1.573,a),2.91)
    for(const z of [-1.976,1.08]){
      m.box(at(s*3.925,z),1.047,.129,1.36,2.22,'#8d7863',a,'wood')
      m.box(at(s*3.858,z),1.113,.066,1.21,2.053,'#9abbbb',a,'window')
      d.box(at(s*3.805,z),1.115,.066,1.224,.053,metal,a,'metal')
      d.box(at(s*3.836,z),.986,.285,.08,2.29,white,a)
    }
  }
  m.box(at(0,3.638),2.727,3.31,.39,.58,'#835741',a,'wood')
  label(g,'PHYSICS OBSERVATORY',at(0,3.94),2.921,a,3.28,.384,'#224f56')
  m.box(at(0,-3.475),.132,1.602,2.451,.184,'#715241',a,'wood')
  m.box(at(0,-3.373),.15,1.442,2.355,.073,'#936146',a,'wood')
  d.box(at(-.522,-3.321),1.113,.23,.074,.083,metal,a,'metal')
  for(let j=0;j<16;j++){
    const u=j*Math.PI/16,v=(j+1)*Math.PI/16
    const edge=(t:number,z:number)=>pt(3.107*Math.cos(t),z,3.011+1.172*Math.sin(t))
    m.quad(edge(u,-3.4),edge(u,-5.326),edge(v,-5.326),edge(v,-3.4),red,'metal')
    m.tri(pt(0,-3.4,3.01),edge(v,-3.4),edge(u,-3.4),'#b64846')
    d.rod(edge(u,-3.337),edge(v,-3.337),.047,dark)
  }
  // Tubular telescope, twin forks, focus wheel, finder and three struts.
  const instrument=(x:number,z:number,h:number)=>pt(x-.42,z-.46,h)
  for(let j=0;j<3;j++){
    const t=j*TAU/3
    const point=(r:number,h:number)=>instrument(r*Math.cos(t),r*Math.sin(t),h)
    m.rod(point(.952,.138),point(.145,1.172),.036,metal,.056)
    d.rod(point(.071,.561),point(.614,.561),.017,metal)
    d.rod(point(.861,.143),point(.838,.286),.057,dark)
  }
  const hub=at(-.42,-.46)
  m.drum(hub,1.064,.256,.236,.206,dark,16,'metal')
  m.drum(hub,1.256,.261,.245,.075,'#bd6631',16,'metal')
  for(const s of [-1,1])m.rod(instrument(.178*s,0,1.255),instrument(.247*s,0,1.713),.064,dark,.098,8)
  const axis=(t:number,x=0)=>instrument(x,t*.423,1.712+t*.72)
  m.rod(axis(-.59),axis(.61),.211,'#424654',.213,20)
  for(const k of [-.575,.516])m.rod(axis(k),axis(k+.103),.228,dark,.228,18)
  m.rod(axis(.618),axis(.626),.186,'#174665',.185,20,'window')
  d.rod(axis(-.594),axis(-.718),.052,dark,.051,8)
  d.rod(axis(.011,.244),axis(.511,.244),.045,metal,.045,9)
  land.post(hub,.917,2.223)
  d.box(at(-2.43,-2.708),.848,1.689,.092,.749,'#a2744e',a,'wood')
  for(const u of [-3.166,-1.699])for(const z of [-2.986,-2.426])d.box(at(u,z),.124,.061,.732,.061,dark,a,'metal')
  land.barrier(rect(at(-2.43,-2.708),1.696,.756,a),.94)
  for(const i of [-2.819,-1.657]){
    m.box(at(i,-3.401),1.348,.813,1.037,.114,'#1d375d',a,'paint')
    for(const j of [0,1,2])d.box(at(i,-3.321),1.481+j*.098,.609,.043,.043,'#b2b7d5',a,'paint')
    d.drum(at(i,-3.31),2,.053,.058,.121,'#ffcb55',8,'lamp')
  }
  m.put(g,palette,true,true,265)
  d.put(g,palette,true,true,62)
}
