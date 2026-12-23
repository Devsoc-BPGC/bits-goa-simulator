import {courtyardGround,courtWindow,innerBalcony} from './courtyard-detail.ts'
import {observatory,observingCourt} from './observatory.ts'
import {courts} from './courts.ts'
import type {Land} from './land.ts'
import { ceilingPanels,wingFootprint } from './access.ts'
import * as T from 'three'
import {area, buildingInfo, center, circle, nearLine, distance, edges, frame, front, isRoofDetail, lerp, levelOf, mainAngle, offset, random, rect, TAU, toFront, type Building, type Campus, type Point, type Ring} from './geo.ts'
import {label, Meshes, point3, type Ink, type Palette, type V} from './mesh.ts'

const cream='#fff1d3',ivory='#fff7e7',laterite='#b55838',ochre='#df9b5d',sand='#e4ccac',glass='#285661'
const roofs=['#c95631','#d66b3e','#bf4a2d','#d46538','#b94b32']
const roofPartIds=[374527286,374527287,374535099,374535100]
const bright=['#204c51','#296069','#366774','#285965','#447879','#326575']
const signs:Record<number,string>={360813877:'SHETTY COMPLEX',360813949:'SAC',360813974:'LIBRARY',374521827:'LIBRARY',360813887:'MEDICAL CENTRE',1465670505:'PIZZA',1257355123:'NAB',1257355126:'NAB',1489509108:'OBSERVATORY'}

// The facade runs along increasing u and faces increasing v in the local frame.
function entrance(data:Campus,m:Meshes,d:Meshes){
  const a=mainAngle,stone='#a29186',limestone='#f6f0e5',shadow='#836f66',band='#77615e',aluminium='#bdc3bd'
  const fx=(u:number,v:number,y:number,w:number,h:number,depth:number,ink:Ink,mat:Parameters<Meshes['box']>[7]='plaster')=>m.box(front(u,v),y,w,h,depth,ink,a,mat,true)
  for(const s of data.areas.filter(t=>t.type==='wall').sort((x,y)=>levelOf(x.id)-levelOf(y.id))){
    const h=levelOf(s.id)
    m.block(s.p,h-.215,.215,'#7e6862','stone',[],'#b9aaa0')
  }
  fx(-3.43,23.18,0,36.28,1.22,7.3,stone,'stone')
  // The southwest end of the ground passage climbs to the raised landing.
  m.quad(point3(front(-7,10),.125),point3(front(-.01,10),.125),point3(front(-.01,20),1.228),point3(front(-7,20),1.228),'#a67b69','paving',1,1,a)
  for(const sign of [-1,1]){
    const mid=-3.48+sign*10.86
    fx(mid,22.57,1.22,14.81,7.26,6.11,'#d8cbbb')
    fx(mid,25.71,4.22,14.82,.27,.23,band)
    fx(mid,25.71,7.66,14.82,.21,.23,band)
    for(const u of [5.57,8.71,11.36,13.92,16.45]){
      const x=-3.48+u*sign
      for(const y of [1.95,5.08]){
        fx(x,25.69,y,1.24,2,.12,'#ece6db')
        fx(x,25.78,y+.09,1.02,1.78,.1,'#345055','window')
        fx(x,25.84,y+1.21,1.05,.06,.055,aluminium,'metal')
      }
    }
    // Recessed side bays and the two deep outer frames.
    fx(-3.48+sign*11.85,27.34,4.32,12.85,.35,3.74,limestone)
    for(const u of [5.7,11.74,17.42]){
      const x=-3.48+sign*u
      fx(x,29.11,1.22,1.08,7.19,1.16,limestone)
      for(const y of [1.22,4.28,6.11,7.6])fx(x,29.13,y,1.15,.24,1.24,band)
      fx(x,29.13,8,1.29,.37,1.31,limestone)
    }
    for(const y of [4.79,5.05,5.28])fx(-3.48+sign*11.62,29.09,y,11.25,.045,.05,'#646a66','metal')
    for(let i=0;i<8;i++)fx(-3.48+sign*(6.45+i*1.48),29.07,4.68,.05,.64,.06,'#646a66','metal')
    const pillar=-3.48+sign*5.18
    fx(pillar,27.43,1.22,.69,7.04,4.82,limestone)
    fx(pillar,29.95,1.22,.95,7.18,.49,limestone)
    for(const y of [1.23,4.29,6.11,7.7])fx(pillar,30.19,y,.98,.24,.1,band)
    // Slim glazed sidelights. The central pair is held open.
    fx(-3.48+sign*2.7,25.72,1.23,1.49,2.65,.1,'#294850','window')
    for(const u of [1.89,2.7,3.44])fx(-3.48+sign*u,25.82,1.22,.078,4.74,.12,aluminium,'metal')
    for(const y of [1.31,2.43,3.83])fx(-3.48+sign*2.7,25.87,y,1.62,.074,.15,aluminium,'metal')
    fx(-3.48+sign*1.86,24.98,1.22,.095,2.67,1.68,'#355356','window')
    for(const j of [1.48,2.02,2.57]){
      fx(-3.48+sign*2.7,25.875,j,1.62,.038,.062,'#c3c8be','metal')
    }
    for(const v of [24.17,25.76])fx(-3.48+sign*1.86,v,1.22,.09,2.67,.09,aluminium,'metal')
    d.box(front(-3.48+sign*1.75,24.44),2.1,.07,.56,.08,'#e7ded2',a,'metal')
    // Gabled wings, with two light storeys and dark continuous belt courses.
    const x=-3.48+sign*25.4
    for(const part of wingFootprint(data,sign))m.block(part.p,0,3.76,'#f8f1e3','plaster',part.holes)
    fx(x,19.38,3.76,8.95,4.5,9.1,'#f8f1e3')
    for(const y of [.2,3.68,6.84,8.21])fx(x,23.96,y,9.07,.23,.2,band)
    for(const side of [-1,1]){
      fx(x+side*4.06,24.085,.12,.46,8.23,.41,limestone)
      for(const y of [1.23,4.28,6.11,7.6])fx(x+side*4.06,24.31,y,.53,.19,.07,band)
    }
    for(const u of [-2.64,0,2.64])for(const y of [.79,4.45]){
      fx(x+u,24.02,y,u===0?2:1,2.66,.16,'#dedbd4')
      fx(x+u,24.15,y+.12,u===0?1.78:.8,2.42,.15,'#497374','window')
      for(const t of [.95,1.84])fx(x+u,24.24,y+t,u===0?1.78:.83,.065,.06,aluminium,'metal')
    }
    // Small arched top light and a continuous white gable over the window.
    m.roof(front(x,19.34),8.26,9.45,9.91,2.65,a,'#9e5034',false)
    for(let i=0;i<14;i++){
      const edge=(k:number)=>point3(front(x+.892*Math.cos(k*Math.PI/14),24.245),7.036+.502*Math.sin(k*Math.PI/14))
      m.tri(point3(front(x,24.245),7.035),edge(i+1),edge(i),'#537679','window')
      d.rod(edge(i),edge(i+1),.056,limestone,.056,5,'plaster')
    }
    for(const h of [1.086,4.477]){
      for(const k of [-1,1])d.box(front(x+k*.31,24.26),h,.048,2.5,.075,aluminium,a,'metal')
    }
  }
  // A short stepped clerestory sits above the shadowed main opening.
  // The highest strip has five square lights and the two lower wings descend
  // toward the outer columns. The roof behind it rises to the circular drum.
  for(let panel=-2;panel<=2;panel++){
    const q=Math.abs(panel),s=Math.sign(panel)
    const w=q===0?10.19:q===1?5.35:3.18
    const x=-3.48+s*(q===0?0:q===1?7.76:12.01)
    const v=26.52-q*1.03,h=11.583-q*.643
    fx(x,v-3.956,8.704,w,h-8.704,8.13,'#efe9da')
    fx(x,v+.17,h-.312,w+.138,.143,.279,'#90786c')
    fx(x,v+.045,h-.176,w+.318,.24,.66,'#fff6e8')
    fx(x,v+.059,h-1.812,w+.13,.215,.517,limestone)
    const n=q===0?5:q===1?3:2
    for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5)
      fx(u,v+.135,h-1.55,w/n-.325,1.156,.084,'#695f53','metal')
      fx(u,v+.194,h-1.495,w/n-.433,1.065,.054,'#345358','window')
      fx(u,v+.187,h-1.566,w/n-.218,.079,.185,'#ddd5bd')
    }
  }
  // Layer the cream rectangle around the inner door and continue the thin
  // horizontal trim across each reveal. Keep the opening underneath clear.
  fx(-3.48,30.064,7.42,9.672,.365,.392,limestone)
  for(const s of [-1,1]){
    fx(-3.48+s*4.639,30.041,1.231,.364,6.478,.312,'#e4dcd2')
    fx(-3.48+s*4.76,29.858,1.231,.12,6.448,.53,'#887973')
    fx(-3.48+s*3.56,25.88,1.224,.137,6.419,.23,'#c9c5b6','metal')
    // The paired glass leaves are swung back against the side panels.
    for(const k of [0,1,2]){
      d.box(front(-3.48+s*1.786,24.166+k*.8),1.23,.051,2.62,.048,'#c2ccc7',a,'metal')
      d.box(front(-3.48+s*1.813,24.963),1.33+k*.891,.062,.043,1.643,'#bfc5c1',a,'metal')
    }
    // Shallow pots flank the landing under the side bays.
    for(const n of [6.49,7.42,8.432,14.37,15.52,16.42]){
      const p=front(-3.48+n*s,26.21)
      d.drum(p,1.225,.183,.264,.354,'#9d6242',9,'stone')
      for(let j=0;j<3;j++)d.crown(point3(offset(p,2.4*j,.134),1.762),.209,.347,.19,j===1?'#538643':'#34613b',j)
    }
  }
  fx(-3.48,25.32,8.3,36.9,.58,9.2,limestone)
  fx(-3.48,25.35,8.88,37.1,.18,9.35,'#b4a69d')
  fx(-3.48,27.71,7.74,10.9,.69,5.14,limestone)
  fx(-3.48,27.7,8.41,11.46,.19,5.37,band)
  fx(-3.48,27.7,8.6,11.6,.49,5.44,limestone)
  fx(-3.48,25.73,3.86,6.87,3.55,.12,'#274650','window')
  for(let i=-3;i<=3;i++)fx(-3.48+i*.95,25.82,3.86,.072,3.6,.09,aluminium,'metal')
  for(const h of [3.86,4.84,6.2,7.4])fx(-3.48,25.88,h,6.88,.087,.1,aluminium,'metal')
  for(const u of [-14,-9,-3.48,2.45,8.4])fx(u,28.1,8.15,.59,.14,.48,'#fff1b2','lamp')
}

function dome(data:Campus,group:T.Group,m:Meshes,d:Meshes){
  const c:Point=[-1.97,-.15],a=mainAngle
  entrance(data,m,d)
  // Central lantern. The dome footprint is approximately 20 m in diameter.
  const top=data.parts.find(p=>p.id===374528056)!
  m.block(top.p,8.05,2,ivory)
  m.drum(c,9.83,11.23,11.2,.56,sand,48)
  m.drum(c,10.39,11.54,11.54,.3,ivory,48)
  m.drum(c,10.69,10.27,10.27,2.08,'#f1e1c2',48)
  for(let i=0;i<40;i++){
    const theta=i*TAU/40
    const pos=offset(c,theta,10.29)
    m.box(pos,10.85,1.27,1.64,.09,i%4===0?'#245552':'#347379',theta-Math.PI/2,'window')
    d.box(offset(c,theta+.077,10.33),10.75,.23,1.89,.23,ivory,theta)
  }
  m.drum(c,12.68,10.4,10.76,.32,ivory,52)
  m.drum(c,13,10.78,10.78,.23,'#cb9671',52)
  m.drum(c,13.23,10.86,10.69,.32,cream,52)
  const shell=(t:number,r:number):V=>[
    c[0]+10.38*Math.cos(t)*Math.cos(r),13.54+4.63*Math.sin(r),c[1]+10.38*Math.sin(t)*Math.cos(r)]
  for(let i=0;i<64;i++){
    const t=i*TAU/64,t2=(i+1)*TAU/64
    for(let j=0;j<12;j++){
      const r=j*Math.PI/24,s=(j+1)*Math.PI/24
      m.quad(shell(t,r),shell(t2,r),shell(t2,s),shell(t,s),'#fff4dc','plaster',.98,1)
      if(i%4===0)d.rod(shell(t,r),shell(t,s),.083,'#e2cdb0',.08,4)
    }
  }
  m.drum(c,18.12,.88,.66,.31,cream,24)
  d.drum(c,18.38,.27,.14,.52,'#c49357',16)
  // Raised wings with stepped white parapets that frame the dome.
  for(const sign of [-1,1]){
    const u=sign*15.7
    m.box(front(u,11.36),8.03,8.1,2.45,15.75,'#f3deba',a)
    m.box(front(u,11.36),10.48,8.61,.26,16.35,cream,a)
    m.roof(front(u,10.84),10.76,8.89,17.52,1.97,a,'#c55b35')
    for(let i=-1;i<=1;i++)m.box(front(u+i*2.19,19.27),8.4,1.53,1.67,.15,glass,a,'window')
  }
}

function storey(m:Meshes,d:Meshes,b:Building,ink:Ink,top:Ink,h:number,land:Land){
  const rooms=land.data.rooms?.filter(r=>r.building===b.id)??[]
  const g=b.ground
  if(!g){m.block(b.p,0,h,ink,'plaster',b.holes,top);return}
  const isMain=b.id===360813921
  if(b.layers?.length){
    for(const level of b.layers){
      const isTop=level===b.layers.at(-1)
      const cap=isTop?h:level.top
      for(const block of level.walls)m.block(block.p,level.bottom,cap-level.bottom,ink,'plaster',block.holes,top)
      for(const r of level.open){
        for(const c of ceilingPanels(r,level.top)){
          m.flat(c.p,level.top-.015,'#f6eddf','plaster',c.holes)
        }
        if(isTop)m.flat(r.p,h,top,'plaster',r.holes)
      }
    }
  }else if(h>g.height)m.block(b.p,g.height,h-g.height,ink,'plaster',b.holes,top)
  for(const r of g.open){
    for(const c of ceilingPanels(r,g.height,isMain,rooms.filter(r=>r.height>4).map(r=>r.p)))m.flat(c.p,g.height-.014,'#f1e9df','plaster',c.holes)
  }
  for(const section of g.walls){
    const colour=b.id===360813877?'#f1debd':ink
    m.block(section.p,0,g.height,colour,'plaster',section.holes)
    for(const ring of [section.p,...section.holes]){
      const flip=(area(ring)>0)===(ring===section.p)
      edges(ring,(p0,q0)=>{
        const p=flip?q0:p0,q=flip?p0:q0
        const mid=lerp(p,q,.5),len=distance(p,q)
        if(len<.13)return
        const a=Math.atan2(q[1]-p[1],q[0]-p[0])
        const at=(x:number,v:number)=>offset(p,a,x,v)
        if(nearLine(...mid,b.p,true)<.013||b.holes.some(h=>nearLine(...mid,h,true)<.013))return
        const room=rooms.find(r=>nearLine(...mid,r.p,true)<.015)
        if(room){
          m.side(at(0,.012),at(len,.012),.1,room.height-.1,room.wall)
          m.side(at(0,.028),at(len,.028),.11,.145,'#716256','stone')
          return
        }
        m.side(at(0,.018),at(len,.018),0,g.height,'#f8f2e6')
        m.side(at(0,.035),at(len,.035),.095,1,'#e0cbb2')
        m.side(at(0,.044),at(len,.044),.09,.16,'#86756a','stone')
        if(len<3||isMain&&distance(mid,[-2,0])<17.66)return
        const n=Math.max(1,Math.floor(len/3.92))
        for(let j=0;j<n;j++){
          const x=(j+.5)*len/n
          if(j%2===0){
            d.box(at(x,.09),.08,1.41,2.55,.13,'#694836',a,'wood')
            d.box(at(x,.17),.1,1.25,2.42,.069,'#8c5d46',a,'wood')
            d.box(at(x+.32,.22),1.23,.25,.66,.038,'#385956',a,'window')
            d.box(at(x-.39,.25),1.06,.062,.26,.086,'#d6b67d',a,'metal')
            d.box(at(x,.21),2.15,.57,.25,.061,'#176156',a,'metal')
          }else{
            d.box(at(x,.079),1.03,2.34,1.58,.128,'#825339',a,'wood')
            d.box(at(x,.16),1.12,2.15,1.38,.08,'#73a19b',a,'window')
            d.box(at(x,.21),1.12,.065,1.38,.08,'#5c483b',a,'wood')
            d.box(at(x,.23),.98,2.46,.11,.36,'#dbd4c1',a,'stone')
          }
        }
      })
    }
  }
}

function facade(m:Meshes,d:Meshes,b:Building,group:T.Group,land:Land){
  const {h,isMain,big,hostel,newer,mess,levels}=buildingInfo(b)
  const rand=random(b.id)
  const ink=[360813917,360813919].includes(b.id)?'#f4e4b6':newer?'#fcf4e6':big?ivory:hostel?'#f4ebd8':rand()>.4?'#e9ceab':'#f5e6cd'
  const trim=newer?'#f2dcc0':hostel?'#8a5141':'#e7d0b3'
  const glazing=newer?'#2e4c4c':glass
  const rc=hostel?(newer?'#b46240':'#945139'):roofs[b.id%roofs.length]
  storey(m,d,b,ink,big?'#ede4cd':'#dfbe99',h,land)
  const court=courts[b.name]
  if(court){
    const [start,turn]=court
    const entryAngle=Math.atan2(turn[1]-start[1],turn[0]-start[0])+Math.PI/2
    const c=offset(start,entryAngle,0,-2.53)
    m.box(offset(c,entryAngle,0,.49),2.963,4.66,.17,1.42,cream,entryAngle,'plaster',true)
    m.box(offset(c,entryAngle,0,1.07),2.623,2.79,.459,.091,'#184d44',entryAngle)
    label(group,b.name+'   •   HOSTEL',offset(c,entryAngle,0,1.124),2.848,entryAngle,2.72,.442)
    courtyardGround(b,m,d,land)
  }
  const longFace=frame(b.p)
  let doorEdge=-1,score=-Infinity
  edges(b.p,(p,q,i)=>{
    const f=distance(p,q)
    const mid=lerp(p,q,.5)
    const value=f*.86-Math.hypot(mid[0]+123,mid[1]-90)*.14
    if(value>score){score=value;doorEdge=i}
  })
  const named=signs[b.id]||b.name
  const repeatingRoof=b.id!==360813877&&!big&&!b.holes.length&&Math.abs(area(b.p))/(longFace.w*longFace.d)>.75
  if((newer&&Math.abs(area(b.p))/(longFace.w*longFace.d)>.73)||repeatingRoof||mess){
    m.roof(longFace.c,h+.1,longFace.w+1.28,longFace.d+1.17,Math.min(3.3,longFace.d*.22),longFace.angle,rc)
  }
  for(const ring of [b.p,...b.holes]){
    const exterior=ring===b.p
    const flip=(area(ring)>0)===exterior
    edges(ring,(p0,q0,index)=>{
      const p=flip?q0:p0,q=flip?p0:q0
      const len=distance(p,q)
      if(len<.4)return
      const a=Math.atan2(q[1]-p[1],q[0]-p[0])
      const at=(t:number,v:number)=>offset(p,a,t,v)
      const mid=lerp(p,q,.5)
      const [u,v]=toFront(...mid)
      if(isMain&&(Math.abs(u)<21&&v>15||Math.abs(u)<8.9&&v< -8&&v> -14.1))return
      const doorway=b.id!==360813952&&!courts[b.name]&&!land.data.rooms?.some(r=>r.building===b.id)&&exterior&&index===doorEdge&&len>4&&!isMain
      if(len>1.2){
        if(!b.ground)m.side(at(0,.045),at(len,.045),.02,.57,newer?'#733d32':'#ba9575','stone')
        m.beam(at(-.09,.07),at(len+.09,.07),h-.2,.29,.46,big?ivory:trim,'plaster',true)
      }
      if(!big&&!repeatingRoof&&!mess&&len>4.1&&b.id!==360813877){
        const depth=Math.min(4.6,len*.43)
        // Perimeter tile courses keep the open court clear.
        const a0=at(-.34,.63),a1=at(len+.34,.63),a2=at(len-.17,-depth),a3=at(.17,-depth)
        m.quad(point3(a0,h+.13),point3(a1,h+.13),point3(a2,h+1.53),point3(a3,h+1.53),rc,'tile',.82,1.12,a)
        m.side(a0,a1,h-.08,.2,'#763f30','wood')
        m.side(a3,a2,h,1.51,'#b8613e','tile')
      }
      if(len<2.05)return
      const storey=h/levels
      const count=Math.max(1,Math.floor(len/(hostel?2.74:newer?3.52:3.12)))
      const step=len/count
      const arcade=newer&&exterior&&len>12&&!b.name.startsWith('DLT')
      for(let floor=0;floor<levels;floor++){
        const y=floor*storey
        if(len>4&&floor>0&&(!court||exterior)){
          const extent=hostel?.36:big?.48:.3
          m.beam(at(0,extent*.35),at(len,extent*.35),y-.1,.24,extent*1.62,big?cream:court&&!exterior?ivory:trim,'plaster',true)
        }
        for(let i=0;i<count;i++){
          const x=(i+.5)*step
          const floorOpen=floor===0?b.ground?.open:b.layers?.[floor-1]?.open
          if(floorOpen?.some(r=>nearLine(...at(x,0),r.p,true)<step*.73))continue
          const entrance=doorway&&floor===0&&i===Math.floor(count/2)
          const win=step*(entrance?.8:hostel?.54:newer?.61:.69)
          const wy=y+(entrance?.05:storey*.245),wh=entrance?Math.min(3.3,storey*.8):storey*.53
          const col=bright[Math.floor(rand()*bright.length)],lit=rand()>.63
          const l=x-win/2,r=x+win/2
          const kind=lit?'window':'metal'
          // Inward corridors on the old hostel blocks have open bays with
          // green railings, solid cream piers and shallow window hoods.
          if(court&&!exterior){
            const variant=index*7+i*11+floor*13
            if(floor>0&&len>6.81&&(i%3===1||i%4===3)){
              innerBalcony(m,d,at(x,0),a,step,y,storey,variant)
            }else{
              courtWindow(m,d,at(x,0),a,step,y+.96,variant)
            }
            if(floor===0&&i===0&&len>8.82){
              d.box(at(.11,.139),.161,.116,h-.35,.149,'#dabfa5',a,'metal')
            }
            continue
          }
          m.side(at(l-.09,.045),at(r+.09,.045),wy-.085,wh+.17,newer?'#683e32':'#766553','wood')
          m.side(at(l,.065),at(r,.065),wy,wh,entrance?glazing:col,kind,.62,1.1)
          if(len>2.3){
            d.side(at(x-.045,.083),at(x+.045,.083),wy,wh,'#b6cbc0','metal')
            d.side(at(l,.083),at(r,.083),wy+.76*wh,.069,'#abc2b9','metal')
            d.beam(at(l-.14,.21),at(r+.14,.21),wy+wh+.05,.115,.61,court&&!exterior?ivory:trim,'plaster',true)
            d.side(at(l-.17,.092),at(r+.17,.092),wy-.15,.14,sand,'plaster')
          }
          if(hostel&&!newer&&exterior&&len>19&&i===Math.floor(count*.5)&&!entrance){
            m.side(at(x-step*.44,.102),at(x+step*.44,.102),y+.12,storey-.17,'#594b3e')
            for(const side of [-1,1])d.box(at(x+side*step*.439,.355),y+.1,.24,storey,.724,ivory,a)
            for(let j=0;j<11;j++){
              const dx=(j-5)*(step*.068)
              const ay=y+.27+(floor%2===0?j:10-j)*.252
              d.box(at(x+dx,.297),ay,step*.071,.253,.41,'#b49a7e',a,'stone')
              d.box(at(x+dx,.507),ay+.246,.033,.805,.035,'#8b8882',a,'metal')
            }
            d.rod(point3(at(x-step*.373,.508),y+(floor%2===0?1.01:3.69)),point3(at(x+step*.373,.508),y+(floor%2===0?3.69:1.01)),.037,'#d6d6ca')
            d.box(at(x,.494),y+.131,step,.114,.76,ivory,a)
            if(floor===0)land.barrier(rect(at(x,.337),step,.757,a),h)
          }
          if(entrance){
            m.box(at(x,.47),wh+.28,step, .23,1.24,cream,a,'plaster',true)
            d.box(at(x,.45),0,step,.16,.9,sand,a,'stone')
            if(named)label(group,named.toUpperCase(),at(x,1.108),wh+.45,a,Math.min(5,step+.35),.74)
          }
          if(arcade&&floor===levels-1&&floor>0){
            const top=y+storey-.17
            d.rod(point3(at(i*step,.11),top-1.43),point3(at(i*step,1.04),top),.105,'#804838',.095,5,'wood')
          }
          if(arcade&&floor===0){
            const top=y+storey-.34,radius=step*.43
            // Brick arch spandrels. Openings reveal the recessed windows behind them.
            land.barrier(rect(at(i*step,.65),.14*step,1.32,a),storey)
            d.box(at(i*step,.65),y,.14*step,storey,1.32,'#9f523d',a,'brick')
            for(let k=0;k<8;k++){
              const ang=k*Math.PI/8,bng=(k+1)*Math.PI/8
              const xp=x+radius*Math.cos(ang),xq=x+radius*Math.cos(bng)
              const yp=top-.99+.94*Math.sin(ang),yq=top-.99+.94*Math.sin(bng)
              d.quad(point3(at(xp,1.3),yp),point3(at(xq,1.3),yq),point3(at(xq,1.3),top+.24),point3(at(xp,1.3),top+.24),'#994e3b','brick')
              d.quad(point3(at(xp,1.31),yp),point3(at(xq,1.31),yq),point3(at(xq,1.31),yq+.1),point3(at(xp,1.31),yp+.1),ochre,'stone')
            }
          }
        }
        if(arcade)d.beam(at(0,.65),at(len,.65),y+storey-.17,.22,1.45,trim,'plaster',true)
      }
    })
  }
}

export function buildings(data:Campus,group:T.Group,palette:Palette,land:Land){
  const centerMesh=new Meshes(),detail=new Meshes()
  const tiles=new Map<string, [Meshes,Meshes]>()
  for(const b of data.buildings){
    if(isRoofDetail(b.id))continue
    const [x,z]=center(b.p),key=[Math.floor(x/135),Math.floor(z/135)].join()
    if(!tiles.has(key))tiles.set(key,[new Meshes(),new Meshes()])
    const [m,d]=tiles.get(key)!
    if(b.id===observatory&&b.ground){
      for(const part of b.ground.walls)m.block(part.p,0,b.ground.height,ivory,'plaster',part.holes)
      observingCourt(group,land,palette)
    }else facade(m,d,b,group,land)
  }
  for(const [m,d] of tiles.values()){
    m.put(group,palette,true,true,580);d.put(group,palette,false,true,116)
  }
  for(const p of data.parts){
    if(p.shape==='flat')continue
    centerMesh.tiled(p.p,8.16,Math.min(3.4,p.h-8),roofs[p.id%roofs.length],p.shape!=='gabled')
  }
  for(const b of data.buildings.filter(o=>roofPartIds.includes(o.id))){
    centerMesh.block(b.p,8.09,1.06,cream)
    centerMesh.tiled(b.p,9.2,2.95,'#bd5133')
  }
  dome(data,group,centerMesh,detail)
  centerMesh.put(group,palette);detail.put(group,palette,true,true,205)
}
