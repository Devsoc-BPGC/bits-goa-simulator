import {RoomBuilder,alabaster,iron,silver,timber,oak,paper,teal,navy} from './furnish.ts'
import {random} from './geo.ts'

function library(b:RoomBuilder){
  const rng=random(2933)
  const {h}=b
  const wine='#952e3d',glass='#7c9f9d'
  // Green-grey floor inlays continue from the front doors to the split stairs.
  for(const x of [-2.63,2.63])b.line(x,-1,x,7.06,.005,.155,'#343d3b')
  for(const z of [-.33,2.41])for(const s of [-1,1])b.line(s*2.67,z,s*22.4,z,.008,.147,'#424442')
  for(const s of [-1,1]){
    const x=s*6.63
    for(const z of [3.55,-5.91]){
      b.disk(x,z,0,.37,3.62,'#b86448','stone',16)
      b.land.post(b.at(x,z),.37,3.66)
      for(let i=0;i<6;i++)b.disk(x,z,i*.59+.123,.382,.072,i%2?'#ebaf72':'#806556','stone',16)
    }
    b.box(s*3.92,6.93,.11,3.14,3.15,.125,'#eadfc9')
    for(const u of [2.64,3.33,4.02,4.71]){
      b.box(s*u,6.845,.89,.603,1.86,.065,glass,'window')
      for(const y of [1.4,2.12])b.box(s*u,6.8,y,.61,.07,.074,alabaster)
    }
    b.plant(s*3.41,5.77,1.08)
    // The broad inner fascias keep a strip of red below the upper handrail.
    for(const z of [-3.59,3.59]){
      b.box(s*10.55,z,3.546,18.6,.305,.12,alabaster)
      b.box(s*10.55,z,3.871,18.6,.438,.068,wine,'wood')
    }
  }
  b.box(0,-5.81,.14,8.23,2.91,.198,'#d2aa79','wood',true)
  b.box(0,-5.69,.32,7.8,2.58,.08,'#8d593c','wood')
  b.sign('BITS PILANI',0,-5.6,1.97,3.8,.66,0,'#885637','#fdd490')
  b.sign('K K BIRLA GOA CAMPUS',0,-5.59,1.27,3.8,.374,0,'#885637',paper)
  // A timeline wall uses original geometric marks instead of portraits.
  for(let i=0;i<9;i++){
    const x=(i-4)*.855
    b.box(x,-6.84,4.78,.68,.98,.13,timber,'wood')
    b.box(x,-6.75,4.843,.548,.842,.072,i%2?'#d9e4e1':'#e7cfac','paint')
    b.box(x,-6.7,5.057,.223,.408,.052,i%2?'#5b6b6f':wine,'paint')
  }
  b.sign('THE LIBRARY',0,-6.79,6.38,5.21,.71,0,'#f8f1dc','#6f4733')
  // Issue desk, return counter and two display screens.
  for(const s of [-1,1]){
    b.box(s*7.54,4.88,0,4.75,1.05,1.05,s>0?'#734e40':'#8a785a','wood',true)
    b.box(s*7.54,4.88,1.04,4.88,.094,1.16,'#ddd5b3','stone')
    b.box(s*7.54,4.88,.3,4.84,.066,1.066,silver,'metal')
    b.sign(s>0?'RETURNS':'ISSUE',s*7.54,4.335,.74,1.72,.31,Math.PI,teal)
    b.box(s*7.57,4.78,1.146,.064,.264,.18,iron,'metal')
    b.box(s*7.57,4.78,1.259,.719,.447,.08,iron,'metal')
    b.box(s*7.57,4.72,1.287,.661,.388,.046,'#65abc2','window')
  }
  for(const x of [-12.4,-16.4,-20.45])for(const z of [-2.66,4.19]){
    b.table(x,z,2.69,1.32,'#d9b679')
    for(const s of [-1,1])for(let j=-1;j<=1;j++)b.seat(x+j*.799,z+s*.94,s===1?0:Math.PI,0,'#344752')
    b.barrier(x,z,2.68,2.23)
    b.box(x-.54,z,.816,.38,.09,.23,indigo(jitter()))
  }
  function jitter(){return Math.floor(rng()*5)}
  function indigo(j:number){return ['#b6603c','#346780','#dad297',wine,'#41765c'][j]}
  for(let j=0;j<4;j++){
    const x=-12.38-2.9*j
    b.box(x,-6.55,0,2.86,2.58,.49,timber,'wood',true)
    for(let row=0;row<5;row++){
      b.box(x,-6.273,.184+row*.471,2.73,.067,.17,'#dfba8d','wood')
      for(let i=0;i<17;i++)b.box(x+(i-8)*.151,-6.24,.244+row*.471,.145,.274+rng()*.124,.185,indigo(jitter()),'paint')
    }
  }
  // Low lounge armchairs and glass-fronted meeting space.
  for(let i=0;i<4;i++){
    const x=11+i*3.28
    b.box(x,5.12,.05,1.91,.416,.92,'#9e7858','wood',true)
    const col=['#59734d','#cb663e','#5a635a','#cf8836'][i]
    b.box(x,5.48,.372,1.92,.64,.23,col,'wood')
    b.box(x,4.99,.396,1.91,.2,.77,col,'wood')
    for(const s of [-1,1])b.box(x+s*.93,5.11,.33,.18,.45,.96,col,'wood')
    b.table(x,3.25,1.43,.69,'#8e6245',.45)
  }
  for(const x of [13.6,16.17,21.69]){
    b.box(x,-1.518,0,2.47,2.62,.1,glass,'window',true)
    for(const u of [-1.23,1.23])b.box(x+u,-1.518,0,.079,3.46,.125,timber,'wood')
    b.box(x,-1.515,2.64,2.49,.85,.124,'#dbbf98','wood')
    b.box(x,-1.515,.92,2.49,.083,.122,timber,'wood')
  }
  b.box(12.37,-4.28,0,.125,3.36,5.61,glass,'window',true)
  b.box(18.89,-1.52,2.61,3.26,.89,.135,'#d9b993','wood')
  b.sign('MEETING ROOM',18.89,-1.44,3.02,2.53,.426)
  for(const x of [15.12,20.85]){
    b.table(x,-4.74,2.44,1.41,'#b18054')
    for(const s of [-1,1])for(const u of [-.52,.52])b.seat(x+u,-4.74+s*1.04,s>0?0:Math.PI)
    b.barrier(x,-4.74,2.41,2.38)
  }
  for(const z of [-5.4,5.4]){
    for(let j=0;j<11;j++){
      const x=(j-5)*3.82
      b.box(x,z,h-.2,.69,.169,.68,'#fff9df','lamp')
    }
  }
  for(let j=0;j<8;j++){
    const x=(j-3.5)*5.51
    b.box(x,0,h-.65,.293,.627,14.05,alabaster)
    for(const z of [-2.36,1.62])b.disk(x,z,h-.713,.151,.111,paper,'lamp')
  }
  for(let i=0;i<5;i++){
    const z=(i-2)*2.51
    for(const level of [.93,4.37]){
      b.box(-23.22,z,level,.124,2.375,2.375,timber,'wood')
      b.box(-23.12,z,level+.112,.089,2.14,2.156,'#94b9b7','window')
      b.box(-23.06,z,level,.082,2.282,.069,alabaster)
      b.box(-23.06,z,level+1.52,.075,.077,2.27,alabaster)
    }
  }
  b.sign('READING HALL',-16.1,-6.37,2.98,3.81,.483)
  b.sign('READING LOUNGE',16.83,6.793,2.72,3.81,.483,Math.PI)
}
function mess(b:RoomBuilder){
  const {h,d,w}=b
  const side=b.room.id==='a-dining'?'A':b.room.id==='c-dining'?'C':'D'
  const span=w/43.52
  b.door(0,1,5.65,side+'-MESS',true,0,'#745540',3.41)
  if(side==='C'){
    const z=d*.5+14.26
    for(const x of [-1.67,1.67])b.box(x,z,4.19,.048,1.636,.052,iron,'metal')
    b.box(0,z,3.493,4.193,.805,.08,teal,'metal')
    b.sign('C-MESS',0,z+.05,3.89,4.12,.704)
  }
  for(let k=-3;k<=3;k++){
    const x=k*6.2*span
    b.box(x,0,h-.36,.29,.315,d,'#835a45','wood')
    for(const s of [-1,1]){
      b.pipe(x,s*11.51,h-1.56,x,s*4.32,h-.21,.124,'#844e34','wood')
      if(k!==0)b.box(x,s*11.39,0,.264,h,.245,alabaster)
    }
    for(const z of [-6.34,1.03,8.4]){
      b.pipe(x,z,h,x,z,h-.83,.029,timber)
      b.detail.drum(b.at(x,z),h-.83,.51,.12,.29,'#754732',10,'metal')
      b.disk(x,z,h-1.01,.238,.147,'#fff3b8','lamp')
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<(span>.9?5:4);j++){
      const x=s*(3.29+j*3.76)
      for(const z of [-2.58,5.63]){
        b.table(x,z,1.065,6.07,silver)
        for(const u of [-1,1]){
          const pos=x+u*.865
          b.box(pos,z,.388,.421,.105,5.83,'#deded0','metal')
          b.box(pos+u*.163,z,.826,.089,.19,5.86,silver,'metal')
          for(let i=-2;i<=2;i++)b.box(pos+u*.163,z+i*1.31,0,.082,.94,.062,iron,'metal')
        }
        b.barrier(x,z,2.19,6.08,1.01)
      }
    }
    b.box(s*10.1*span,-8.31,0,15.89*span,1.04,1.21,'#8d9488','metal',true)
    b.box(s*10.1*span,-8.31,1.04,15.97*span,.087,1.34,silver,'metal')
    b.box(s*10.1*span,-8.31,3,16.45*span,.619,1.71,'#dea528','metal')
    for(let j=0;j<12;j++)b.disk(s*(3.54+j*1.17)*span,-8.31,1.119,.281,.138,silver,'metal')
    for(const t of [2.41,10.1,17.91])b.box(s*t*span,-8.31,0,.23,3.18,.23,'#e99f1b','metal')
    b.sign(s<0?'SERVING COUNTER':'TRAY RETURN',s*10.1*span,-7.44,3.285,4.94,.452,0,'#dfa624','#493628')
    for(let j=0;j<5;j++){
      const z=(j-2)*4.12
      b.box(s*(w/2-.074),z,1,.133,2.07,3.7,'#587674','window')
      for(const t of [-1,0,1])b.box(s*(w/2-.151),z+t,1,.081,2.07,.06,alabaster)
    }
  }
}
function medical(b:RoomBuilder){
  if(b.room.id==='reception'){
    // Warm, curved front desk set against a teal back wall.
    for(let i=-6;i<=6;i++){
      const a=i*.124,x=3.63*Math.sin(a),z=-4.58+3.63*Math.cos(a)
      b.box(x,z,.04,.485,.99,.73,'#984b33','wood',true,-a)
      b.box(x,z,.29,.485,.42,.783,i<2&&i>-2?silver:'#b64740','metal',false,-a)
      b.box(x,z,1.03,.48,.096,.87,'#e6c3a3','stone',false,-a)
    }
    b.box(0,-4.76,.46,5.5,2.69,.259,'#729eae','paint')
    b.box(0,-4.58,.728,3.5,2.02,.23,'#794837','wood')
    b.sign('MEDICAL CENTRE',0,-4.44,1.85,3.19,.54,0,'#864c3b',alabaster)
    for(const x of [-5.28,5.28]){
      const a=x<0?-Math.PI*.5:Math.PI*.5
      for(let i=0;i<3;i++)b.seat(x,2.31+i*.635,a,0,silver)
      b.barrier(x,3,.63,2.04)
      if(x>0)b.box(x,4.824,.84,1.02,1.58,.092,'#b4d0c5','window')
    }
    b.sign('RECEPTION',0,-4.65,2.987,3.33,.347,0,'#59928c')
    b.plant(-4.93,-3.76,.886)
    b.lights(3.81,3,.12)
  }else{
    b.door(0,1,3.03,'EMERGENCY ROOM',false,0,'#56776a',2.69)
    for(const sign of [-1,1]){
      const x=sign*2.55
      b.box(x,-.64,.24,1.27,.121,2.78,silver,'metal',true)
      b.box(x,-.64,.361,1.21,.231,2.71,sign===1?'#6291b3':'#6aab9f','wood')
      b.box(x,-1.47,.592,.874,.104,.441,alabaster)
      for(const u of [-1,1])for(const v of [-1,1])b.box(x+u*.556,-.64+v*1.29,.02,.061,.434,.061,iron,'metal')
      b.box(x,-3.82,.06,1.71,1.021,.842,'#ced7c9','metal',true)
      b.box(x,-4.26,1.39,1.69,1.14,.33,'#b6beb5','metal')
      b.box(x,-4.082,1.48,1.47,.976,.057,'#627d78','window')
    }
    b.lights(3.2,3.1,.123)
  }
}
export function commons(b:RoomBuilder){
  switch(b.room.id){
    case 'reading':return library(b)
    case 'mess-hall':case 'a-dining':case 'c-dining':return mess(b)
    case 'reception':case 'med-room':return medical(b)
  }
}
