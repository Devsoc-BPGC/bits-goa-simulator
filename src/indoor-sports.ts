import {RoomBuilder,iron,silver,alabaster,paper,oak,navy,timber} from './furnish.ts'
import {sacPoint} from './rooms.ts'
import {label,point3} from './mesh.ts'
import {offset,rect} from './geo.ts'

function trusses(b:RoomBuilder){
  const {w,d,h}=b
  const columns=Math.floor(w/4.6)
  for(let j=0;j<=columns;j++){
    const x=(j/columns-.5)*(w-.42)
    const color='#475764'
    b.box(x,0,h-1.33,.15,.14,d,color,'metal')
    for(const s of [-1,1]){
      const edge=s*(d*.5-.16)
      b.pipe(x,0,h-.19,x,edge,h-1.28,.084,color)
      for(let i=0;i<5;i++){
        b.pipe(x,edge*i/5,h-.19-i*.215,x,edge*(i+1)/5,h-1.29,.044,color)
        b.pipe(x,edge*i/5,h-.19-i*.215,x,edge*i/5,h-1.29,.041,color)
      }
      b.pipe(x,edge*.37,h-1.32,x,edge*.37,h-1.85,.021,iron)
      b.disk(x,edge*.37,h-1.97,.261,.123,'#f0fffc','lamp')
    }
  }
  for(const v of [-.34,0,.34])b.box(0,d*v,h-.98,w,.11,.12,iron,'metal')
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const x=s*(w/2-.072),z=(j-1.5)*d*.23
    b.box(x,z,h-3.46,.128,1.22,2.36,'#435259','window')
    for(const t of [-.67,0,.67])b.box(x-s*.08,z+t,h-3.46,.056,1.22,.061,silver,'metal')
  }
}

function badminton(b:RoomBuilder){
  trusses(b)
  for(const s of [-1,1])b.door(13*s,1,3.6,'BADMINTON',true,0,alabaster)
  for(let i=-1;i<=1;i++){
    const x=i*10.2
    for(const s of [-1,1]){
      for(const t of [3.05,2.59])b.line(x+s*t,-6.7,x+s*t,6.7,.006,.051,paper)
      for(const t of [6.7,5.94,1.98])b.line(x-3.05,t*s,x+3.05,t*s,.006,.051,paper)
      b.line(x,s*1.98,x,s*6.7,.006,.045,paper)
      b.disk(x+s*3.22,0,0,.048,1.55,'#295060','metal')
      b.box(x+s*3.22,0,0,.37,.235,.57,navy,'metal')
    }
    b.barrier(x,0,6.78,.23,1.56)
    for(let y=.816;y<1.52;y+=.092)b.box(x,0,y,6.44,.012,.013,'#576060','metal')
    for(let j=-28;j<=28;j++)b.box(x+j*.113,0,.81,.012,.713,.013,iron,'metal')
    b.box(x,0,1.52,6.52,.056,.041,alabaster)
    b.sign('COURT '+(i+2),x,-7.836,3.72,2.29,.469,0,'#316853')
  }
  b.box(0,-7.78,4.21,4.13,1.75,.2,'#192734','metal')
  b.sign('00     •     00',0,-7.65,5.03,3.49,1.06,0,'#192734','#fdb459')
}
function gym(b:RoomBuilder){
  b.door(0,1,3.42,'GYM')
  b.lights(3.5,3.21,.233)
  for(let i=-3;i<=3;i++)b.box(i*2.6,0,b.h-.31,.129,.28,b.d,alabaster)
  for(let j=-2;j<=2;j++)b.box(0,j*2.61,b.h-.31,b.w,.28,.13,alabaster)
  b.box(0,-5.25,.44,17.36,2.36,.15,'#b9cfca','window')
  for(let j=-4;j<=4;j++)b.box(2*j,-5.15,.21,.075,2.78,.072,'#bda883','metal')
  for(const s of [-1,1]){
    b.box(s*9.28,0,0,.17,b.h,10.6,'#d37032','paint')
    // Inclined benches, barbell racks and treadmills with small consoles.
    for(const x of [2.33,5.05,7.67]){
      b.barrier(s*x,1.72,1.75,2.87,1.51)
      for(const k of [-1,1]){
        b.box(s*x+k*.79,1.11,.03,.079,1.315,.089,iron,'metal')
        b.box(s*x+k*.79,1.124,0,.17,.08,.91,iron,'metal')
        for(let j=0;j<2;j++)b.pipe(s*x+k*(.72+.074*j),1.159,1.21,s*x+k*(.79+.074*j),1.159,1.21,.22,iron)
      }
      b.pipe(s*x-.99,1.161,1.21,s*x+.99,1.161,1.21,.037,silver)
      b.box(s*x,2.14,.061,.11,.439,1.52,iron,'metal')
      b.box(s*x,2.1,.468,.65,.143,1.68,'#293f51','metal')
      b.barrier(s*x,-2.4,1.41,2.37,1.44)
      b.box(s*x,-2.4,.04,1.26,.24,2.28,iron,'metal')
      b.box(s*x,-2.4,.263,.96,.072,2.11,'#23282e','metal')
      for(const k of [-1,1])b.pipe(s*x+k*.56,-3.3,.2,s*x+k*.56,-2.95,1.36,.071,silver)
      b.box(s*x,-2.93,1.17,1.27,.38,.21,iron,'metal')
      b.box(s*x,-2.795,1.269,.83,.193,.058,'#5aafc2','window')
    }
  }
}
function games(b:RoomBuilder){
  const {id}=b.room
  b.door(0,1,3.39,id==='snooker'?'SNOOKER':id==='tt'?'TABLE TENNIS':'CARROM')
  if(id==='tt')trusses(b);else b.lights(4.5,4.3,.128)
  const cloth=id==='snooker'?'#128347':id==='tt'?'#1d659c':'#dbab6f'
  for(const s of [-1,1]){
    const x=s*(id==='tt'?4.2:id==='snooker'?2.89:2.32)
    const z=0
    if(id==='tt'){
      for(const q of [-1,1]){
        const v=q*2.44
        b.table(x,v,2.74,1.525,cloth)
        b.box(x,v,.81,.035,.186,1.59,'#afc6c8','metal')
        b.box(x,v,.996,.04,.021,1.59,paper,'paint')
        for(const k of [-1,1]){
          b.line(x-1.37,v+k*.74,x+1.37,v+k*.74,.815,.029,paper)
          b.line(x+k*1.354,v-.74,x+k*1.354,v+.74,.815,.029,paper)
        }
        b.line(x-1.37,v,x+1.37,v,.815,.025,paper)
      }
    }else if(id==='snooker'){
      b.table(x,z,2.01,3.85,cloth,.857)
      b.box(x,z,.53,2.02,.272,3.84,'#4f3127','wood')
      for(const q of [-1,1]){
        b.box(x+q*.991,z,.809,.119,.178,3.95,timber,'wood')
        b.box(x,z+q*1.854,.809,2.02,.178,.128,timber,'wood')
        for(const k of [-1,0,1])b.disk(x+q*.93,z+k*1.814,.977,.079,.018,iron)
      }
      for(let j=0;j<15;j++){
        const p=x+Math.sin(j*2.312)*.73,v=Math.cos(j*2.341)*1.37
        b.detail.crown(b.pos(p,v,.892),.038,.038,.038,j===0?paper:j===1?iron:j<10?'#c92d26':'#e7bf37')
      }
      for(const v of [-1,0,1]){
        b.pipe(x,v,2.18,x,v,b.h,.021,iron)
        b.detail.drum(b.at(x,v),2.277,.259,.11,.232,'#346744',10,'metal')
        b.disk(x,v,2.088,.213,.055,'#fffdcd','lamp')
      }
    }else{
      for(const v of [-2.36,1.71]){
        b.table(x,v,1.03,1.03,cloth,.8)
        for(const t of [-1,1]){
          b.box(x+t*.48,v,.8,.079,.083,1,timber,'wood')
          b.box(x,v+t*.48,.8,1,.083,.079,timber,'wood')
          for(const k of [-1,1])b.disk(x+t*.405,v+k*.405,.801,.034,.012,iron)
          b.seat(x,v+t*.893,t<0?Math.PI:0,0,timber)
        }
        for(let i=0;i<12;i++)b.disk(x+Math.sin(i*2.615)*.19,v+Math.cos(i*.85)*.26,.802,.022,.013,i%2?paper:iron)
        b.barrier(x,v,1.1,2.28)
        b.pipe(x,v,1.91,x,v,b.h,.021,timber)
        b.disk(x,v,1.899,.21,.06,'#fff7c1','lamp')
      }
    }
  }
}
function squash(b:RoomBuilder){
  const {w,d,h}=b
  b.door(0,1,3.38,'SQUASH')
  b.lights(4.6,3.1)
  const red='#ae3735'
  b.box(0,-d*.5+.061,4.58,w,h-4.63,.101,'#5ea2bd')
  for(const y of [.49,1.77,4.57])b.box(0,-d*.5+.128,y,w,.079,.11,red,'paint')
  for(const s of [-1,1]){
    b.box(s*(w*.5-.07),0,4.58,.109,h-4.63,d,'#68adcc')
    b.pipe(s*(w*.5-.14),-d*.5,4.58,s*(w*.5-.14),d*.5,2.21,.052,red)
    b.line(s*(w*.5-.12),.86,s*(w*.5-.12),2.65,.017,.059,red)
    b.line(s*(w*.5-.12),2.65,s*(w*.5-1.91),2.65,.017,.059,red)
    b.line(s*(w*.5-1.91),.86,s*(w*.5-1.91),2.65,.017,.059,red)
  }
  b.line(0,.86,0,d/2,.011,.064,red)
  b.line(-w/2,.86,w/2,.86,.011,.064,red)
}
export function sportsRooms(b:RoomBuilder){
  if(b.room.id==='sac-lobby'){
    const a=b.a,c=sacPoint(0,.25)
    const roof=b.body
    roof.roof(offset(c,a,0,2),4.24,8.36,5.21,1.35,a,'#a74831',false)
    for(const s of [-1,1]){
      const p=offset(c,a,3.61*s,3.7)
      roof.box(p,.04,.52,4.18,.61,'#efe0bf',a)
      b.land.barrier(rect(p,.55,.64,a),4.2)
      b.plant(21.5+s*1.66,.74,.83)
    }
    roof.box(offset(c,a,0,4.51),3.32,7.97,.83,.19,'#f5e9ce',a)
    label(b.g,'STUDENT ACTIVITY CENTRE',offset(c,a,0,4.63),3.72,a,6.8,.627,'#f7efde','#3a574d')
    for(const x of [11,-5,-20]){
      b.box(x,0,2.49,3.4,.471,.117,iron,'metal',false,Math.PI/2)
      b.sign(x===11?'GYM   •   COURTS':x===-5?'CARROM   •   TT':'BADMINTON',x+.067,0,2.723,3.32,.438,-Math.PI/2)
      for(const s of [-1,1])b.pipe(x,s,2.832,x,s,b.h,.022)
    }
    b.lights(4.2,3,.17)
  }
  if(b.room.id==='badminton')badminton(b)
  if(b.room.id==='gym')gym(b)
  if(b.room.id==='squash')squash(b)
  if(['tt','snooker','carrom'].includes(b.room.id))games(b)
}
