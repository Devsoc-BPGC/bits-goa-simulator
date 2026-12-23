import {distance,offset,edges,lerp,nearLine,inside,type Point} from './geo.ts'
import {deckPanels} from './access.ts'
import {elevation,nab} from './levels.ts'
import {Meshes,label,point3,type Palette} from './mesh.ts'
import type {Land} from './land.ts'
import type {Group} from 'three'

export function upperFloors(g:Group,land:Land,palette:Palette){
  const m=new Meshes(),d=new Meshes()
  const wood='#80513c',light='#eee0c7',tread='#c7c3b9'
  for(const deck of land.galleries){
    if(deck.id==='rotunda')continue
    const y=deck.height
    const masses=land.data.buildings.flatMap(b=>b.layers?.filter(f=>Math.abs(f.bottom-y)<.4).flatMap(f=>f.walls)??[])
    const wall=(p:Point)=>masses.some(r=>inside(...p,r.p)&&!r.holes.some(h=>inside(...p,h)))
    for(const panel of deckPanels(deck,land.flights)){
      m.block(panel.p,y-.225,.225,tread,'paving',panel.holes)
      m.flat(panel.p,y-.224,light,'plaster',panel.holes)
      for(const ring of [panel.p,...panel.holes]){
        edges(ring,(p,q)=>{
          const len=distance(p,q)
          if(len<.19)return
          const angle=Math.atan2(q[1]-p[1],q[0]-p[0])
          const count=Math.max(1,Math.floor(len/3.14))
          for(let j=0;j<count;j++){
            const start=lerp(p,q,j/count),end=lerp(p,q,(j+1)/count),c=lerp(start,end,.5)
            if(land.flights.some(t=>(deck.id===t.from||deck.id===t.to)&&nearLine(...c,[t.a,t.b])<1.68))continue
            // A strip may border a room on one side and an open court on the
            // other. Check actual walls at this level, including inset holes.
            const side=[1,-1].find(v=>wall(offset(c,angle,0,.36*v)))
            if(side){
              const at=(u:number,v:number)=>offset(c,angle,u,v*side)
              const span=len/count
              d.box(at(0,.054),y,span,.166,.164,'#836956',angle,'wood')
              if(span<2.6||![-.9,.9].every(u=>wall(at(u,.36))))continue
              const door=j%3===1||count===1
              d.box(at(0,.067),y+(door?0:.96),door?1.32:1.94,door?2.5:1.37,.18,wood,angle,'wood')
              d.box(at(0,-.029),y+(door?.058:1.04),door?1.15:1.77,door?2.32:1.21,.061,door?'#986148':'#89a8a6',angle,door?'wood':'window')
              if(door){
                d.box(at(0,-.078),y+1.99,.56,.212,.046,'#235b4f',angle,'metal')
                d.box(at(-.423,-.109),y+.94,.065,.29,.087,'#dec18e',angle,'metal')
                d.box(at(.26,-.076),y+1.14,.29,.63,.05,'#426466',angle,'window')
              }else{
                for(const u of [-.31,.31])d.box(at(u,-.069),y+1,.054,1.26,.091,wood,angle,'wood')
                d.box(at(0,-.066),y+.918,2.03,.081,.32,light,angle,'stone')
              }
              continue
            }
            for(const h of [.11,1.02])m.beam(start,end,y+h,.075,.075,wood,'metal')
            const parts=Math.ceil(len/count/1.41)
            for(let i=0;i<parts;i++){
              const a=lerp(start,end,i/parts),b=lerp(start,end,(i+1)/parts)
              d.rod(point3(a,y),point3(a,y+1.04),.044,wood,.044,4)
              if(deck.id!=='classrooms'){
                d.rod(point3(a,y+.14),point3(b,y+1),.026,wood,.026,4)
                d.rod(point3(a,y+1),point3(b,y+.14),.026,wood,.026,4)
              }else d.beam(a,b,y+.45,.09,.07,wood)
            }
          }
        })
      }
    }
  }
  for(const stair of land.flights){
    const {a,b}=stair,h=elevation[stair.from],rise=elevation[stair.to]-h
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
    const at=(t:number,v=0)=>offset(lerp(a,b,t),angle,0,v)
    const atrium=stair.to==='rotunda'
    const treadStone=atrium?'#544f45':tread
    const handrail=atrium?'#343735':wood
    const n=23
    for(let i=0;i<n;i++){
      const y=h+rise*i/n
      m.box(at((i+.5)/n),y-.23,distance(a,b)/n+.006,.23+rise/n,2.46,treadStone,angle,'stone',true)
      d.box(at(i/n+.003),y+rise/n,.045,.018,2.44,atrium?'#c0b5a1':'#675848',angle,'stone')
    }
    for(const s of [-1,1]){
      const u=s*1.17
      for(const y of atrium?[.19,.59,1.04]:[.18,1.04]){
        m.rod(point3(at(0,u),h+y),point3(at(1,u),h+rise+y),.044,handrail,.044,6)
      }
      for(let i=0;i<=8;i++){
        const p=at(i/8,u),z=h+rise*i/8
        d.rod(point3(p,z),point3(p,z+1.05),.034,handrail,.034,5)
      }
    }
    if(atrium){
      // The signs hang just before the toe instead of clipping the rails.
      const p=at(-.089)
      m.box(p,2.71,1.68,.338,.072,'#214d43',angle+Math.PI/2,'metal')
      for(const k of [-1,1])d.box(at(-.089,.601*k),3.048,.023,.802,.027,'#5d5a4d',angle,'metal')
      label(g,stair.name.toUpperCase(),at(-.096),2.879,angle+Math.PI/2,1.622,.304)
    }else label(g,stair.name.toUpperCase(),at(.05,1.16),h+1.35,angle+Math.PI/2,1.44,.33)
  }
  for(const [p,y,txt] of [
    [nab(-14,-33),4.06,'CS CHAMBERS'],[nab(15,15.5),4.06,'DASH LAB'],[nab(16,24),8.06,'PHYSICS'],
    [[58.8,47.4],4.06,'C - 305']
  ] as [Point,number,string][]){
    const a=-Math.PI/12,w=txt.length>9?1.92:1.46
    for(const s of [-1,1]){
      m.box(offset(p,a,s*w*.31),y+3.03,.036,.68,.036,'#5e635d',a,'metal')
      label(g,txt,offset(p,a,0,s*.043),y+2.89,s===1?a:a+Math.PI,w,.345)
    }
    m.box(p,y+2.695,w+.038,.388,.071,'#1c5249',a,'metal')
  }
  m.put(g,palette,true,true,195);d.put(g,palette,false,true,100)
}
