import { RoomBuilder, alabaster, silver, iron, timber, oak, paper, navy, teal } from './furnish.ts'
import { random, offset } from './geo.ts'

// Furnishings drawn in local metres from the public tour's room views.
// Equipment is represented by static visual props.
const dark='#243038', pale='#edf2e9'
function screen(b:RoomBuilder,x:number,z:number,h=.83){
  b.box(x,z,h,.234,.17,.156,iron,'metal')
  b.box(x,z,h+.154,.604,.356,.061,dark,'metal')
  b.box(x,z+.034,h+.173,.574,.314,.016,'#354d60','window')
  b.box(x,z+.26,h,.414,.022,.146,iron,'metal')
}
function coffer(b:RoomBuilder,dx=1.68){
  for(let i=-Math.floor(b.w/dx/2);i<=Math.floor(b.w/dx/2);i++)
    b.box(i*dx,0,b.h-.141,.122,.132,b.d,alabaster)
  for(let i=-Math.floor(b.d/dx/2);i<=Math.floor(b.d/dx/2);i++)
    b.box(0,i*dx,b.h-.144,b.w,.145,.128,alabaster)
}
function workSeats(b:RoomBuilder,x:number,z:number,n:number,angle=0){
  for(let i=0;i<n;i++){
    const [u,v]=offset([x,z],angle,(i-(n-1)*.5)*.755,0)
    b.seat(u,v,angle,0,silver)
  }
  b.barrier(x,z,n*.75,.54,.93,angle)
}
function office(b:RoomBuilder){
  const id=b.room.id
  const rear=-b.d/2+.09
  if(id==='augsd'){
    b.door(0,1,3.36,'AUGSD')
    coffer(b);b.lights(2.17,2,.135)
    b.box(0,rear,0,8.78,b.h-.19,.107,'#9cc844')
    for(const s of [-1,1]){
      const x=s*2.68
      b.box(x,-5.39,0,2.3,2.36,.616,timber,'wood',true)
      for(let i=0;i<4;i++)b.box(x+(i-1.5)*.57,-5.066,.056,.55,2.257,.063,i%2?'#976643':'#a3714c','wood')
      for(let j=0;j<2;j++){
        const z=1.61-j*3.13
        b.table(x,z-.55,2.77,.87,alabaster)
        b.seat(x,z-1.47,Math.PI,0,dark)
        screen(b,x-.43,z-.616)
        b.box(x,z,.036,2.884,1.248,.099,silver,'metal',true)
        for(let i=-1;i<=1;i++){
          b.box(x+i*.966,z,.096,.908,.54,.118,paper)
          b.box(x+i*.966,z,.705,.909,.534,.122,'#bbca62')
        }
        b.box(s*1.267,z-.937,.035,.096,1.25,1.82,silver,'metal',true)
        b.box(s*1.267,z-.937,.689,.114,.54,1.76,'#aebb5d')
        b.sign(j?'ACADEMICS':'AUGSD',x,z+.067,1.107,.777,.165,0,'#506273')
      }
      workSeats(b,s*3.68,3.8,3,s*Math.PI*.5)
    }
    b.sign('AUGSD',0,rear+.076,2.4,2.68,.52,0,'#5b774a')
  }else if(id==='admissions'){
    b.door(0,1,3.21,'ADMISSIONS',false)
    b.lights(2.66,3.12,.11)
    for(let i=-2;i<=2;i++){
      const x=i*.903
      b.box(x,rear+.28,0,.884,2.56,.613,i%2?timber:alabaster,'wood',true)
      b.box(x,rear+.607,1.175,.874,1.372,.066,i%2?alabaster:timber,'wood')
      b.box(x+.34,rear+.661,1.24,.03,.262,.052,iron,'metal')
    }
    for(let j=0;j<2;j++){
      const z=1.356-j*4.31
      b.box(-1.22,z,0,2.318,.81,.938,timber,'wood',true)
      b.box(-1.22,z,.81,2.369,.052,.963,'#cbceaa','stone')
      screen(b,-1.83,z-.147,.87)
      b.seat(-.91,z-1.11,Math.PI,0,dark)
      b.seat(-.88,z+1.04,0,0,iron)
      b.board(2.49,z-.381,1.184,2.086,1.054,'#284e86',Math.PI/2)
      b.box(-2.51,z-.911,1.042,.068,1.654,1.56,'#cde2dc','window')
    }
    workSeats(b,2.16,3.67,3,Math.PI/2)
    b.sign('ADMISSIONS',0,rear+.69,2.93,2.535,.301,0,navy)
  }else{
    b.door(0,1,3.16,'MPOWER',false)
    b.lights(2.7,3,.13,'#fff4e6',.38)
    const bright=['#d84848','#299292','#e89526','#dadebd','#6682a3']
    b.box(.09,rear,0,4.88,3.16,.139,'#213965')
    for(const [i,title] of ['HOPE','CALM','JOY','DREAM','COURAGE'].entries()){
      b.sign(title,(i%3-1)*1.46+(i>2?.75:0),rear+.088,2.21-Math.floor(i/3)*.745,1.18,.38,0,bright[i===3?4:i],paper)
    }
    for(let j=0;j<5;j++){
      const a=(j-2)*Math.PI/4
      const x=Math.sin(a)*3.26,z=-.21-Math.cos(a)*3.08
      b.seat(x,z,Math.PI+a,0,bright[j])
      for(let i=0;i<5;i++){
        const t=a+Math.PI+(i-2)*.526
        b.box(...offset([x,z],t,0,.34),.396,.205,.461,.103,bright[(j+i)%5],'wood',false,t)
      }
      b.land.post(b.at(x,z),.39,.98)
    }
    b.disk(0,-.31,.03,.11,.4,timber)
    b.disk(0,-.31,.43,.814,.084,paper,'wood',24)
    b.land.post(b.at(0,-.31),.811,.558)
    for(let j=0;j<4;j++)b.box(-.21,-.31,.517+j*.042,.38,.042,.26,bright[j],'wood',false,j*.176)
    b.box(4.935,.18,1.42,.081,1.06,1.821,iron,'window')
    for(const s of [-1,1]){
      b.box(s*3.547,rear,.02,1.28,2.62,.19,timber,'wood')
      b.box(s*3.127,rear+.138,1.021,.054,.416,.079,silver,'metal')
      b.plant(s*3.957,3.82)
    }
  }
}

function shopping(b:RoomBuilder){
  b.door(0,1,4.02,'J V SHETTY MEGA MART',true,0,'#88483f',2.38)
  b.lights(3,2.88,.096,'#f9ffff',.56)
  const rng=random(36)
  const paint=['#d54538','#ecae32','#388d7e','#557eba','#e4e2d9','#7c3956','#b3c553']
  for(const x of [-4.39,-2.176,2.176,4.39]){
    b.box(x,-1.079,0,.674,1.77,5.798,'#e8e6d9','metal',true)
    for(let i=0;i<4;i++){
      const y=i*.392+.157
      b.box(x,-1.079,y,.904,.053,5.868,silver,'metal')
      for(let j=0;j<18;j++){
        const color=paint[Math.floor(rng()*paint.length)]
        b.box(x,-3.812+j*.324,y+.06,.817,.18+rng()*.145,.296,color,'paint')
      }
    }
    b.box(x,-1.079,1.782,.779,.185,5.814,'#bd463e','paint')
    b.sign(Math.abs(x)<3?'PANTRY':'GROCERIES',x,1.843,1.864,.768,.168,0,'#bd463e')
  }
  b.box(-3.449,3.19,0,2.266,.987,.974,timber,'wood',true)
  b.box(-3.449,3.21,.986,2.322,.079,1.005,'#d9d7c5','stone')
  screen(b,-3.16,3.003,1.07)
  b.sign('CHECKOUT',-3.449,3.688,.616,1.449,.308)
  b.box(0,-4.878,.36,2.343,1.92,.176,'#7aa7b7','window',true)
  b.sign('S H E T T Y',0,-4.767,2.56,2.619,.407,0,'#99493f')
}

function workshop(b:RoomBuilder){
  b.door(0,1,4.84,'WORKSHOP',false,0,teal,3.67)
  const steel='#325e76',gold='#f0c832',cabinet='#57777a'
  for(const s of [-1,1]){
    b.box(s*8.96,0,.006,2.63,.015,19.88,'#268355','paint')
    b.line(s*7.603,-7.432,s*7.603,7.434,.014,.111,gold)
    b.box(0,s*8.62,.005,15.47,.014,2.523,'#268355','paint')
    b.line(-7.662,s*7.372,7.662,s*7.372,.014,.111,gold)
    b.board(s*5.27,-9.87,1.095,3.34,1.51)
    for(let j=-1;j<=1;j++){
      b.box(s*10.385,j*6.22,3.87,.13,1.68,3.79,'#d8e7dd','window')
      for(let t=-1;t<=1;t++)b.box(s*10.286,j*6.22+t*.93,3.83,.067,1.776,.075,alabaster)
    }
  }
  for(let i=-2;i<=2;i++){
    const z=4*i
    b.pipe(-10.4,z,4.89,10.4,z,4.89,.0876,steel)
    for(const s of [-1,1]){
      b.pipe(s*10.42,z,4.95,0,z,6.37,.098,steel)
      for(let j=0;j<5;j++)b.pipe(s*j*2.02,z,6.36-j*.272,s*(j+1)*2.01,z,4.907,.054,steel)
      b.pipe(5.24*s,z,4.885,5.24*s,z,4.154,.037,iron)
      b.disk(5.24*s,z,4.027,.325,.134,silver)
      b.disk(5.24*s,z,3.984,.295,.054,'#fff5d8','lamp')
    }
  }
  for(const s of [-1,1])for(const i of [-1,0,1])for(const j of [0,1]){
    const x=s*(2.529+j*3.607),z=i*4.54+(j-.5)*.91
    const metal=i===0?cabinet:j?'#356494':'#485957'
    b.box(x,z,0,1.584,.156,2.32,dark,'metal',true)
    b.box(x,z,.145,1.28,.72,1.946,metal,'metal',true)
    b.box(x,z,.842,1.515,.188,2.18,silver,'metal')
    b.box(x-.372,z-.556,1.03,.764,.638,.855,metal,'metal')
    for(const u of [.09,.38])b.pipe(x+u,z-.56,1.238,x+u,z+.869,1.238,.051,iron)
    b.disk(x-.386,z+.395,1.035,.246,.211,steel)
    b.box(x+.48,z+.499,1.029,.19,.39,.493,iron,'metal')
    b.box(x+.49,z+.745,1.24,.101,.093,.046,gold,'paint')
  }
}
function club(b:RoomBuilder){
  const {id}=b.room
  const aero=id==='aero',rover=id==='kratos',electronics=id==='erc'
  const z=-b.d/2+.11
  b.door(0,1,electronics?3.19:aero||rover?3.13:3.5,b.room.name.toUpperCase(),false)
  for(const sign of [-1,1]){
    b.box(sign*(b.w*.5-.41),0,b.h-.49,.69,.455,b.d-.08,rover||electronics?silver:alabaster,rover||electronics?'metal':'plaster')
    for(let i=0;i<3;i++)b.box(sign*2.17,(i-1)*b.d*.337,b.h-.17,2.08,.082,.164,'#f9fcee','lamp')
  }
  const colors=['#a83324','#d4562a','#f39546','#f0c863','#adced6','#7eaed3']
  if(aero){
    for(let i=0;i<6;i++)b.box(0,z,.14+.466*i,11.486,.47,.115,colors[i],'paint')
  }else{
    b.sign(electronics?'E R C':rover?'PROJECT KRATOS':'INNOVATION LAB',0,z+.043,2.023,3.41,.667,0,rover?navy:alabaster,rover?paper:teal)
  }
  for(const s of [-1,1]){
    const x=(b.w*.5-1.887)*s
    b.table(x,-.066,1.54,b.d*.595,rover||!electronics&&!aero?iron:timber)
    b.box(x,z+.476,0,2.469,1.997,.863,aero?oak:alabaster,'metal',true)
    for(let i=0;i<4;i++){
      b.box(x-.918+i*.613,z+.915,.069,.578,1.86,.071,i%2?alabaster:'#c0c3b8','metal')
      b.box(x-.8+i*.613,z+.976,.879,.052,.334,.078,iron,'metal')
    }
    for(const i of [-1,0,1]){
      const q=i*b.d*.159
      b.seat(x-s*1.065,q,-s*Math.PI/2,0,i===0?navy:dark)
      if(aero){
        const color=colors[(i+2)*(s>0?1:2)%6]
        b.box(x,q,.85,.196,.152,1.105,paper,'wood')
        b.box(x,q,.996,1.46,.063,.334,color,'wood')
        b.box(x,q+.457,1.015,.577,.08,.176,paper,'wood')
        b.box(x,q+.46,1.065,.045,.192,.254,color,'wood')
      }else{
        b.box(x,q,.824,.604,.224,.438,i%2?navy:'#486660','metal')
        for(const j of [-1,1])for(const k of [-1,1]){
          b.detail.rod(b.pos(x+j*.24,q+k*.149,.926),b.pos(x+j*.374,q+k*.149,.926),.109,dark,.109,10,'metal')
        }
        b.pipe(x,q,1.01,x-.13,q-.051,1.269,.023,silver)
        b.disk(x-.13,q-.05,1.27,.056,.083,colors[i+1])
      }
    }
  }
  if(rover){
    b.table(0,-1.993,1.923,2.11,iron,.41)
    b.box(0,-2,.556,.789,.327,1.192,silver,'metal')
    for(const x of [-.609,.609])for(let i=-1;i<=1;i++){
      const z=-2+i*.588
      b.pipe(x*.42,z,.77,x,z,.608,.056,oak)
      b.detail.rod(b.pos(x*.817,z,.612),b.pos(x*1.193,z,.612),.207,dark,.207,12,'metal')
      b.pipe(x,z,.612,x*1.24,z,.612,.082,silver)
    }
    b.pipe(.088,-2.288,.79,.088,-2.288,1.421,.037,navy)
    b.box(.088,-2.277,1.413,.324,.118,.114,iron,'metal')
    b.pipe(-.24,-1.438,.828,-.52,-1.24,1.22,.037,oak)
    b.pipe(-.52,-1.24,1.22,-.33,-.989,1.446,.036,silver)
  }else if(!aero&&!electronics){
    b.table(0,-.691,3.71,1.493,iron)
    b.box(-.89,-.607,.821,.796,.24,.473,'#3e7984','metal')
    screen(b,.838,-.86)
    for(const s of [-1,1])b.line(s*4.36,-6,s*4.36,6.12,.016,.087,'#e7ae36')
  }
}

function research(b:RoomBuilder){
  const walnut='#895134'
  b.lights(3.16,3.57,.12,'#f9f7eb',.36)
  if(b.room.id==='csif'){
    b.door(0,1,3.57,'CSIF')
    b.box(.664,-7.818,0,5.112,b.h,.302,walnut,'wood')
    b.box(.664,-7.621,1.165,3.694,1.899,.154,iron,'metal')
    b.box(.664,-7.524,1.256,3.526,1.743,.041,'#233236','window')
    b.sign('C S I F',.66,-7.474,2.118,1.445,.488,0,'#243741')
    b.box(.974,-1.41,0,7.544,1.015,1.362,walnut,'wood',true)
    b.box(.974,-1.41,1.013,7.706,.111,1.459,'#b27c5c','wood')
    b.box(.974,-.716,.183,7.525,.066,.036,silver,'metal')
    for(let i=-1;i<=1;i++){
      const x=.974+i*2.196
      b.seat(x,-2.728,Math.PI,0,dark)
      b.box(x,-1.381,1.139,.351,.023,.347,i%2?paper:'#71aba1','wood',false,i*.25)
    }
    for(let i=-1;i<=1;i++){
      b.box(6.148,i*3.08,1.015,.178,1.864,2.487,timber,'wood')
      b.box(6.04,i*3.08,1.083,.078,1.73,2.329,'#acc9c5','window')
    }
    b.plant(4.89,6.81,1.08)
  }else{
    b.door(0,1,3.26,'INSTRUMENT ROOM')
    b.box(-5.018,2.92,0,5.837,2.731,.097,'#92ada9','window',true)
    b.box(-5.018,2.92,.841,5.848,.74,.112,'#bdcdc9','metal')
    for(const x of [-7.91,-6.024,-4.047,-2.1])b.box(x,2.92,.009,.062,2.74,.139,silver,'metal')
    b.box(-2.57,-3.3,0,4.13,.238,3.39,silver,'metal',true)
    b.disk(-3.23,-3.385,.236,1.246,2.373,pale,'metal',22)
    b.disk(-3.23,-3.385,2.35,1.258,.242,'#b4c0c0','metal',22)
    b.land.post(b.at(-3.23,-3.385),1.263,2.94)
    b.box(-4.478,-.762,0,2.392,1.423,1.337,alabaster,'metal',true)
    b.box(-4.478,-.762,1.118,2.427,.229,1.365,navy,'paint')
    for(let i=0;i<4;i++){
      b.box(-.435,-.469-i*.433,0,1.405,.271*(i+1),.436,timber,'wood',true)
      b.box(-.435,-.469-i*.433,.271*(i+1),1.421,.055,.436,'#bd363f','wood')
    }
    b.pipe(.271,-.23,1.14,.271,-2.176,2.13,.038,iron)
    b.pipe(.271,-.23,0,.271,-.23,1.14,.038,iron)
    b.table(4.555,-2.226,5,1.474,oak)
    for(let i=-1;i<=1;i++){
      screen(b,4.565+i*1.579,-2.393)
      b.seat(4.565+i*1.579,-.879,0,0,iron)
    }
    b.box(4.588,-5.817,0,5.695,2.532,1.103,pale,'metal',true)
  }
}
function telepresence(b:RoomBuilder){
  b.door(0,1,3.67,'TELEPRESENCE',false)
  b.lights(2.9,3.14,.15);coffer(b,2.104)
  b.box(0,-11.232,0,16.06,4.775,.254,'#b0774c','wood')
  for(const s of [-1,1]){
    b.box(3.46*s,-11.031,1.33,5.727,2.677,.169,iron,'metal')
    b.box(3.46*s,-10.938,1.431,5.54,2.486,.059,s>0?'#b3cdde':'#e9ebee','window')
    for(let j=0;j<5;j++)b.box(7.917*s,j*4.29-8.776,0,.237,4.583,.438,timber,'wood')
    b.sign(s>0?'GOA':'BITS PILANI',3.46*s,-10.896,2.601,3.247,.558,0,s>0?'#b3cdde':'#e9ebee',navy)
  }
  b.box(-5.557,-8.446,0,1.35,1.19,.778,'#943d32','wood',true)
  b.box(-5.557,-8.436,1.169,1.431,.125,.874,'#75372e','wood')
  // A level centre aisle connects the exit and the front. Each tier starts
  // at the side of that aisle, keeping both the seats and the return usable.
  for(let i=0;i<8;i++)for(const s of [-1,1]){
    const z=-6.319+i*1.955,x=3.864*s,h=.089*(i+1)
    const sand='#e6c589'
    b.pad(x,z,5.87,1.964,h,'#72737b')
    b.box(x,z-.68,h,5.654,.873,.136,sand,'wood',true)
    b.box(x,z-.473,h+.717,5.695,.083,.492,'#ecd397','wood')
    b.box(x,z+.493,h+.379,5.546,.12,.498,sand,'wood')
    b.box(x,z+.689,h+.391,5.601,.487,.108,sand,'wood')
    for(let k=-2;k<=2;k++){
      b.box(x+k*1.104,z+.478,h,.071,.413,.343,silver,'metal')
      b.pipe(x+k*1.104,z-.51,h+.81,x+k*1.104,z-.42,h+1.035,.0176,dark)
    }
    b.barrier(x,z+.519,5.561,.431,h+.821)
  }
}
export function additionalRooms(b:RoomBuilder){
  switch(b.room.id){
    case 'augsd':case 'admissions':case 'mpower':return office(b)
    case 'mart':return shopping(b)
    case 'machine-shop':return workshop(b)
    case 'aero':case 'kratos':case 'erc':case 'innovation':return club(b)
    case 'instruments':case 'csif':return research(b)
    case 'teleclass':return telepresence(b)
  }
}
