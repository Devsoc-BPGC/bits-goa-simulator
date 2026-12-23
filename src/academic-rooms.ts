import {RoomBuilder,iron,silver,alabaster,paper,teal,timber,oak,navy} from './furnish.ts'
import {random,offset,rect,TAU} from './geo.ts'
import {point3,label} from './mesh.ts'

function fan(b:RoomBuilder,x:number,z:number){
  const y=b.h-.37
  b.disk(x,z,y,.048,.32,iron)
  b.disk(x,z,y-.089,.129,.113,'#b3aa94')
  for(let j=0;j<3;j++){
    const a=j*TAU/3+.23
    const [u,v]=offset([x,z],a,.38)
    b.box(u,v,y-.036,.589,.027,.108,'#c5bba5','metal',false,a)
  }
}
function windowPanel(b:RoomBuilder,x:number,z:number,w:number,h=1.64,sill=.855){
  b.box(x,z,sill,w,h,.118,timber,'wood')
  b.box(x,z+.071,sill+.075,w-.14,h-.15,.046,'#aacac4','window')
  for(let j=1;j<7;j++)b.box(x+w*(j/7-.5),z+.102,sill+.07,.027,h-.12,.036,iron,'metal')
  for(let j=1;j<4;j++)b.box(x,z+.103,sill+h*j/4,w-.13,.025,.027,iron,'metal')
  b.box(x,z+.076,sill-.043,w+.15,.084,.246,'#665444','stone')
}
function hostel(b:RoomBuilder){
  const {w,d,h,room}=b
  const foyer=room.id.includes('foyer')
  if(foyer){
    const id=room.id[2]
    b.door(0,1,3.42,'DH-'+id,false,0,'#96452f',2.41)
    b.box(-2.63,-.32,1.06,.115,1.43,2.73,'#134c54','metal')
    for(let i=0;i<6;i++)b.box(-2.54,-1.2+(i%3)*.84,1.277+Math.floor(i/3)*.551,.042,.43,.49,i%2?paper:'#e2c783','paint')
    for(let i=0;i<3;i++)b.seat(2.18,-1.11+i*.697,Math.PI/2,0,timber)
    b.barrier(2.18,-.386,.674,2.14)
    b.plant(2.07,2.53,.84)
    b.lights(3.75,3.01,.139)
    if(id==='2'||id==='3'){
      b.box(0,-4.31,0,1.65,2.56,.123,timber,'wood')
      b.sign('DH-'+id,0,-4.23,1.834,1.09,.367)
    }
    return
  }
  const single=room.id==='single'
  b.door(0,1,2.29,single?'SINGLE ROOM':'DOUBLE ROOM',false,0,timber,2.29)
  windowPanel(b,0,-d*.5+.093,1.15,1.48)
  for(const s of (single?[-1]:[-1,1])){
    const x=s*(w*.5-.49),a=s*Math.PI/2
    b.box(x,-1.551,.72,.84,.08,1.485,'#d9ae76','wood',true)
    for(const k of [-1,1])b.box(x,-1.55+k*.65,.001,.778,.71,.089,oak,'wood')
    b.box(x,-1.551,.629,.79,.103,1.37,'#b0885c','wood')
    b.box(s*(w/2-.084),-1.422,1.1,.108,.806,1.39,silver,'metal')
    b.box(s*(w/2-.146),-1.422,1.149,.036,.703,1.28,paper,'paint')
    b.seat(x-s*.437,-1.49,a,0,'#303e49')
    b.barrier(x-s*.47,-1.49,.495,.62)
    b.box(s*(w*.5-.12),-.399,2.431,.16,.087,2.1,paper,'lamp')
  }
  for(const s of (single?[1]:[-1,1])){
    const x=s*(w*.5-.544),v=single?-.98:.354
    b.box(x,v,.28,.994,.139,2.015,'#8a735c','metal',true)
    b.box(x,v,.419,.988,.103,2,'#caac81','wood')
    for(const u of [-1,1])for(const k of [-1,1])b.box(x+u*.425,v+k*.94,0,.049,.31,.05,silver,'metal')
    b.box(x,v-1.017,.282,.979,.469,.067,oak,'wood')
    b.box(x,v+1.039,.296,.983,.249,.048,iron,'metal')
  }
  // Metal wardrobes against the wall by the entrance.
  for(const s of (single?[-1]:[-1,1])){
    const x=s*(w*.5-.321),z=single?1.25:1.927
    b.box(x,z,0,.585,2.029,.876,'#617179','metal',true)
    b.box(x-s*.305,z,.044,.044,1.927,.785,'#799196','metal')
    b.box(x-s*.345,z+.229,.974,.058,.216,.074,'#d0c4a9','metal')
    for(let j=0;j<4;j++)b.box(x-s*.338,z,1.68+j*.042,.014,.013,.391,iron,'metal')
  }
  if(single)b.box(w*.5-.12,-.399,2.431,.16,.087,2.1,paper,'lamp')
  fan(b,0,.05)
}

function workstation(b:RoomBuilder,x:number,z:number,turn=0,tint=navy){
  const q=(u:number,v:number)=>offset([x,z],turn,u,v)
  b.box(x,z,.827,.367,.05,.227,iron,'metal',false,turn)
  b.box(x,z,.873,.071,.29,.067,silver,'metal')
  b.box(x,z,.991,.68,.446,.081,'#283239','metal',false,turn)
  b.box(...q(0,.045),1.02,.611,.386,.019,tint,'paint',false,turn)
  for(let j=0;j<3;j++)b.box(...q(-.062+j*.021,.059),1.27-j*.065,.33-.04*j,.021,.011,'#8ab7c2','paint',false,turn)
  b.box(...q(0,.31),.819,.429,.036,.163,iron,'metal',false,turn)
  b.seat(...q(0,.86),turn,0,'#315074')
}
function lab(b:RoomBuilder){
  const {id}=b.room
  const {w,d,h}=b
  const computing=['cc-lab','cs-lab','economics-lab','humanities-lab','electrical-lab'].includes(id)
  const mach=id==='mechanical-lab',bio=id==='biology-lab'
  const blue='#37659a',stone='#d8cbb5'
  const rng=random(w*1012)
  const title=b.room.name.replace('Electrical and Electronics','ELECTRICAL').replace('Humanities and Social Sciences','HUMANITIES').replace('Economics and Finance','ECONOMICS').toUpperCase()
  if(id==='cc-lab')b.door(0,1,3.74,'COMPUTER CENTRE',true)
  else b.door(0,1,3.39,title,true,0,timber,2.71)
  b.lights(3.45,3.3,.145)
  for(let i=0;i<Math.floor(d/3.66);i++){
    const z=(i+.5)*3.66-d/2
    for(const s of [-1,1]){
      const x=s*(w*.5-.107)
      b.box(x,z,1.1,.145,1.31,2.59,computing?'#a9c6c4':'#ebe0c9','window')
      for(const k of [-1,0,1])b.box(x-s*.109,z+k*.71,1.1,.08,1.39,.064,alabaster)
    }
  }
  b.board(0,-d/2+.106,1.018,Math.min(w*.47,6.65),1.29,computing?paper:'#34554c')
  b.sign(title,0,-d/2+.142,2.817,Math.min(5,w*.41),.45,0,teal)
  for(const s of [-1,1])b.box(s*(w/2-1.87),-d/2+.28,2.22,2.34,.59,.461,'#f0ebdd')
  if(computing){
    const n=id==='cc-lab'?5:Math.max(2,Math.floor((d-1.26)/3.6))
    const width=w*.5-2.81,pc=Math.max(2,Math.floor(width/1.247))
    for(const s of [-1,1])for(let j=0;j<n;j++){
      const x=s*(1.74+width/2),z=-(d*.5-2.32)+(d-4.91)*j/(n-1)
      b.table(x,z,width,1.08,'#d4ae77')
      b.box(x,z-.39,.09,width-.29,.572,.105,'#817a68','metal')
      b.barrier(x,z+.293,width,1.72,1.49)
      for(let i=0;i<pc;i++){
        const t=x+((i+.5)/pc-.5)*width
        if(id==='electrical-lab'&&i%2===0){
          b.box(t,z,.82,.811,.448,.54,'#dce4df','metal')
          b.box(t-.11,z+.28,.898,.466,.254,.033,'#32515e','window')
          for(let j=0;j<3;j++)b.box(t+.265,z+.28,.878+j*.124,.095,.075,.045,j===0?blue:iron,'metal')
          b.seat(t,z+.95,0)
        }else workstation(b,t,z-.127,0,rng()>.34?'#326d97':'#345153')
      }
    }
  }else{
    const rowCount=Math.max(1,Math.floor((d-1.5)/4.05))
    const span=w*.5-2.97
    for(const s of [-1,1])for(let j=0;j<rowCount;j++){
      const z=(j+.5)*d/rowCount-d*.5,x=s*(1.58+span/2)
      b.box(x,z,.075,span,.748,1.307,mach?'#488887':blue,'metal',true)
      b.box(x,z,.817,span+.046,.091,1.418,stone,'stone')
      b.barrier(x,z+.256,span,1.87,1.21)
      const n=Math.floor(span/1.69)
      for(let k=0;k<n;k++){
        const u=x+span*((k+.5)/n-.5)
        b.box(u,z+.68,.688,span/n-.02,.083,.081,silver,'metal')
        b.box(u,z+.66,.136,.058,.65,.073,'#bccac9','metal')
        b.seat(u,z+.968,0,0,mach?'#298791':'#355172')
        const height=.45+rng()*.482
        if(bio){
          b.box(u,z-.27,.92,1.44,1.42,.506,'#4a5454','metal')
          b.box(u,z+.017,1.048,1.215,.721,.096,'#9facaf','window')
          b.box(u,z+.078,1.863,1.396,.383,.213,'#323f46','metal')
        }else if(mach){
          b.disk(u,z,.93,.43,.28,'#c4cbbe')
          b.box(u,z-.25,.93,.52,1.04,.33,teal,'metal')
          b.box(u,z-.02,1.797,.662,.299,.79,'#347767','metal')
          b.disk(u,z+.163,1.315,.094,.486,silver)
        }else if(id==='physics-lab'){
          b.box(u,z,.922,1.27,.135,.525,iron,'metal')
          for(const v of [-.419,.396]){
            b.pipe(u+v,z,1,u+v,z,1.621,.021,silver)
            b.pipe(u+v,z-.026,1.637,u+v,z+.035,1.637,.193,iron)
          }
        }else{
          b.box(u,z,.92,.95,height,.711,k%2?'#d2d5cf':'#959e96','metal')
          b.box(u,z+.364,1,.633,height*.55,.039,'#39535c','window')
          for(let l=0;l<3;l++)b.box(u-.31+l*.102,z+.368,.948,.041,.033,.04,l===0?blue:'#d97851','metal')
        }
      }
    }
    if(mach||id==='physics-lab')b.body.slab(b.at(0,0),.144,2.98,d,b.a,'#638a99','paint')
  }
}

function meeting(b:RoomBuilder){
  const {d,w,room}=b
  b.door(0,1,3.43,'CONFERENCE ROOM',true,0,timber,2.69)
  const placement=room.id==='placement-hall'
  b.lights(3.96,3.57,.116)
  b.board(0,-d/2+.11,.791,w*.59,1.86,'#b5c2c5')
  for(const s of [-1,1]){
    const x=s*(w*.237),span=d-5.72
    b.table(x,-.58,1.087,span,placement?'#b37b4b':'#b96d3f')
    b.barrier(x+s*.389,-.58,1.92,span)
    for(let j=0;j<Math.floor(span/1.02);j++){
      const z=(j+.5)*1.02-span*.5-.58
      b.seat(x+s*.938,z,s*Math.PI/2,0,'#344951')
      b.box(x,z,.818,.27,.021,.366,paper,'paint')
      b.pipe(x-s*.3,z,.83,x-s*.2,z,1.112,.015,iron)
    }
    b.box(s*(w/2-.087),0,.98,.143,1.666,d*.51,'#709694','window')
  }
  if(!placement)b.table(0,-d/2+2.3,w*.47,1.04,'#b96d3f')
}
function waitingRoom(b:RoomBuilder){
  b.lights(3.57,3.1,.163)
  b.door(0,1,3.36,'PLACEMENT UNIT',true)
  b.box(0,-4.289,1.676,4.171,.994,.093,'#853830','wood')
  b.sign('PLACEMENT UNIT',0,-4.23,2.163,3.847,.541,0,'#853830',paper)
  b.table(0,-1.82,2.23,1.05,timber,.48)
  for(const s of [-1,1]){
    b.plant(s*3.94,-3.59,.931)
    b.box(s*2.163,-1.89,.009,.95,.48,2.43,'#92725f','wood',true)
    b.box(s*2.53,-1.89,.467,.221,.579,2.45,'#ae8a6b','wood')
  }
}
function hospitality(b:RoomBuilder){
  if(b.room.id==='visitor-room'){
    b.door(0,1,2.79,'GUEST ROOM',false)
    for(const x of [-1.01,1.01]){
      b.box(x,-1.61,.031,1.39,.41,2.32,'#815438','wood',true)
      b.box(x,-1.61,.438,1.43,.251,2.36,paper)
      b.box(x,-2.35,.683,.89,.131,.51,'#efead4')
      b.box(x,-2.89,0,1.54,1.3,.163,timber,'wood')
    }
    b.box(-2.61,1.36,.08,.65,.73,1.56,oak,'wood',true)
    b.box(-2.8,1.36,1.31,.064,.94,1.11,'#669597','window')
    b.disk(0,-2.47,.01,.23,.678,timber)
    b.box(0,-2.68,1.2,.54,.26,.29,'#ffe1a3','lamp')
    fan(b,0,.44)
  }else if(b.room.id==='visitor-dining'){
    b.door(0,1,3.57,'DINING HALL')
    b.lights(3.4,3,.168)
    for(let i=-3;i<=3;i++)b.box(i*1.84,0,b.h-.34,.132,.29,b.d,alabaster)
    for(const x of [-3.9,-1.78,1.78,3.9])for(const z of [-2.18,1.65]){
      b.table(x,z,1.544,1.24,alabaster)
      for(const s of [-1,1])for(const q of [-1,1])b.seat(x+s*.386,z+q*.893,q===1?0:Math.PI,0,'#94483c')
      b.barrier(x,z,1.61,2.13)
    }
  }else{
    b.lights(3.5,3.7,.13,'#ffe3af',.57)
    b.door(0,1,5.26,'TEMPLE HALL',false,0,'#c29161',3.72)
    for(let i=-2;i<=2;i++){
      const x=i*3.41
      b.box(x,-6.84,0,3.12,3.98,.48,'#be8c59','stone',true)
      b.box(x,-6.51,.104,2.55,3.18,.12,'#f3d28d','stone')
      b.box(x,-6.36,.17,1.8,2.85,.17,'#945b3e','wood')
      for(const s of [-1,1])b.disk(x+s*1.47,-5.98,0,.227,4.47,alabaster,'stone')
      for(let j=0;j<12;j++){
        const p=(t:number)=>b.pos(x+Math.cos(t*Math.PI/12)*1.478,-5.98,4.25+Math.sin(t*Math.PI/12)*1.2)
        b.body.rod(p(j),p(j+1),.165,'#f2bf70',.16,6,'stone')
      }
    }
    b.barrier(0,-6.04,17,.804,5.07)
    for(const s of [-1,1])for(const z of [-4.53,-.06,4.46]){
      b.disk(s*7.86,z,0,.331,b.h,'#f0ce9a','stone')
      b.land.post(b.at(s*7.86,z),.351,b.h)
      for(const y of [.33,.72,b.h-.82,b.h-.337])b.disk(s*7.86,z,y,.49,.159,alabaster)
    }
  }
}
export function subjectRooms(b:RoomBuilder){
  const id=b.room.id
  if(id==='single'||id==='double'||id.startsWith('dh')&&id.endsWith('foyer'))hostel(b)
  else if(id.endsWith('-lab'))lab(b)
  else if(id==='boardroom'||id==='placement-hall')meeting(b)
  else if(id==='placement-lobby')waitingRoom(b)
  else if(['visitor-room','visitor-dining','mandir'].includes(id))hospitality(b)
}
