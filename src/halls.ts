import { RoomBuilder, alabaster, silver, iron, timber, oak, paper, navy } from './furnish.ts'

function auditorium(b:RoomBuilder){
  const {h,w}=b
  b.door(0,1,4.68,'AUDITORIUM',false)
  const burgundy='#85243f',stage='#ab583b'
  b.pad(0,-14.39,22.3,8.81,.81,stage,'wood')
  for(let j=0;j<5;j++)b.pad(0,-8.43-j*.345,3.37,.35,.139*(j+1),'#cd835a','wood')
  b.box(0,-18.43,.8,23.12,h-1,.57,'#16142d','wood',true)
  b.box(0,-18.01,1.5,11.95,4.55,.16,'#e6ccf1','paint')
  b.box(0,-18.06,1.27,12.38,4.96,.13,'#302546','metal')
  b.sign('BITS PILANI',0,-17.9,4.23,5.13,1.04,0,'#e6ccf1','#3d3066')
  b.sign('K K BIRLA GOA CAMPUS',0,-17.9,3.28,5.09,.489,0,'#e6ccf1','#684074')
  for(const s of [-1,1]){
    for(let i=0;i<11;i++){
      const x=s*(6.46+i*.398)
      b.body.drum(b.at(x,-17.45-(i%2)*.25),.94,.36,.28,h-1.01,i%2?'#3d1d50':'#67234c',9,'wood')
    }
    b.barrier(s*8.47,-17.57,4.8,1.04,h)
    b.box(s*10.59,-10.87,.81,1.87,h-.81,1.13,'#662344','wood',true)
    for(let i=0;i<4;i++)b.box(s*9.54,-11.02,3.36+i*.48,.51,.44,.58,iron,'metal')
    for(let j=0;j<9;j++){
      const z=-15.8+j*3.92
      b.box(s*14.41,z,.03,.14,h-.5,3.78,j%2?'#d7ae91':'#e5c1a0','wood')
      b.box(s*14.31,z,h-1.19,.14,.18,3.78,'#f4bc7b','lamp')
      b.box(s*14.14,z,h-.79,.58,.26,3.81,'#c5a6a2')
    }
    b.box(s*13.58,-8.6,.02,1.16,3.83,1.23,'#713647','wood',true)
    b.box(s*6.15,-10.14,.94,3.83,.21,.12,'#ee6a4a','lamp')
  }
  for(let i=-12;i<=12;i++){
    const x=i*.85,y=h-1.07-(x/10.2)**2*.62
    b.box(x,-11,y,.86,h-y,.89,i%2?'#812341':'#9b3241','wood')
    if(i%2===0)b.disk(x,-11.12,y-.22,.13,.22,i%4===0?'#ad71ff':'#ff9259','lamp')
  }
  // The walking surface follows every rise. Both the rear foyer and the
  // stage have a flight down to the continuous ground level.
  const rows=17,pitch=1.028,rise=.142
  for(let j=0;j<rows;j++){
    const z=-6.21+j*pitch,y=rise*(j+1)
    b.pad(0,z,w-.19,pitch,y,'#ac6169','stone')
    for(const s of [-1,1]){
      for(const [cx,len,count] of [[4.45,6.38,10],[11.02,4.37,7]]){
        b.barrier(s*cx,z,len,.75,y+1.13)
        const col=cx>7&&j<11?burgundy:j%2?'#177aaa':'#1b8bbf'
        b.box(s*cx,z,y,len,.41,.37,'#422f46','metal')
        for(let i=0;i<count;i++){
          const x=s*(cx+((i+.5)/count-.5)*len)
          b.box(x,z-.073,y+.42,.563,.136,.56,col,'metal')
          b.box(x,z+.209,y+.499,.551,.592,.137,col,'metal')
          b.box(x+s*.284,z,y+.597,.06,.063,.537,'#34283c','metal')
        }
      }
      b.line(.06*s,z-pitch*.46,1.06*s,z-pitch*.46,y+.006,.034,'#ffbe74')
    }
  }
  const top=rise*rows
  b.pad(0,11.82,w-.19,2.16,top,'#88424f','stone')
  for(let i=0;i<16;i++)b.pad(0,13.07+i*.337,w-.19,.337,top*(16-i)/17,'#995561','stone')
  for(let i=-3;i<=3;i++){
    b.box(i*4,2,h-.34,.26,.315,32,'#d3bfba')
    for(let j=0;j<9;j++)b.disk(i*4,-9+j*3.12,h-.401,.138,.079,'#ffdbc0','lamp')
  }
}
function seminar(b:RoomBuilder){
  const {d,h,w}=b
  b.door(5.18,1,3.63,'SEMINAR ROOM',false)
  b.pad(0,8.655,8.44,4.3,.31,'#c7894b','wood')
  b.pad(0,6.34,3.23,.34,.152,'#d19952','wood')
  b.box(0,d*.5-.14,.33,8,4.14,.22,'#292f3e','metal')
  b.box(0,d*.5-.283,.84,6.35,3.11,.08,'#94a7b2','paint')
  b.box(3,7.9,.31,.8,1.14,.62,timber,'wood',true)
  for(let j=0;j<10;j++){
    const z=3.78-j*1.027,y=.139*(j+1)
    b.pad(0,z,w-.2,1.027,y,'#656777','stone')
    for(const s of [-1,1]){
      b.barrier(s*4.04,z,5.38,.75,y+1.12)
      for(let i=0;i<8;i++){
        const x=s*(1.74+i*.663)
        b.box(x,z,y+.39,.63,.15,.56,'#174173','metal')
        b.box(x,z-.25,y+.456,.591,.683,.143,'#284f83','metal')
        b.box(x+s*.306,z,y+.23,.054,.403,.55,oak,'wood')
      }
    }
  }
  b.pad(0,-8.375,w-.2,4.73,1.39,'#676878','stone')
  for(const s of [-1,1]){
    for(let i=0;i<20;i++)b.box(s*(w/2-.085),-10.1+i*1.058,0,.126,h,1.039,i%2?'#8b593b':'#995f33','wood')
    b.box(s*7.89,0,h-.31,.165,.097,d,'#fdb65d','lamp')
  }
  b.lights(3.7,3.54,.139,'#f9fffe',.82)
}
export function teachingHall(b:RoomBuilder){
  if(b.room.id==='auditorium'){auditorium(b);return}
  if(b.room.id==='seminar'){seminar(b);return}
  const {w,d,h}=b
  const big=b.room.id==='lt450',flat=b.room.id==='class120'
  const slots=big?15:flat?6:10,rows=big?15:10,step=big?1.06:flat?1.15:1.27
  const board=d/2-.154,span=big?10.18:flat?9.26:7.24
  if(flat)b.door(-6.1,1,3.15,'CLASSROOM',false)
  else for(const s of [-1,1])b.door(s*(big?7.56:5.25),1,2.82,big?'LECTURE THEATRE':'LECTURE HALL',false)
  b.pad(0,board-1.48,span,2.86,.216,flat?'#cdc6af':big?'#aaa898':'#9a633d',flat||big?'stone':'wood')
  b.board(0,board,1,span-.4,2.25,'#21594e',Math.PI)
  if(!big)b.box(-.96,board-.176,1.22,4.03,2.12,.043,'#dedfd7','paint')
  for(let j=0;j<2;j++)b.box(j*1.35-1,board-.23,.982,.11,.039,.075,paper)
  const lectern=span*.33
  b.box(lectern,board-2,.22,1.22,1.03,.78,oak,'wood',true)
  b.box(lectern,board-2.403,.25,1.11,.78,.051,'#9f6a3e','wood')
  b.box(lectern,board-2,1.25,1.33,.12,.823,timber,'wood')
  b.pipe(lectern-.24,board-2,1.36,lectern-.17,board-1.89,1.59,.02,iron)
  const rowWidth=big?7.78:flat?5.55:4.86
  const rise=big?.148:flat?0:.142
  const start=big?5.9:flat?4.73:5.4
  for(let j=0;j<rows;j++){
    const z=start-step*j,y=rise*(j+1)
    if(y)b.pad(0,z,w-.2,step,y,'#a8aa9e','stone')
    for(const s of [-1,1]){
      const x=s*(1.059+rowWidth/2)
      b.barrier(x,z,rowWidth,.906,.99+y)
      b.box(x,z+.211,y+.135,rowWidth,.576,.088,flat?'#c5c5b7':'#c59e72','wood')
      b.box(x,z+.236,y+.71,rowWidth,.086,.412,flat?'#e2e0d2':'#e0ba84','wood')
      b.box(x,z-.222,y+.41,rowWidth,.103,.361,flat?'#bdbdb3':'#ae835c','wood')
      for(let i=0;i<slots;i++){
        const p=x+((i+.5)/slots-.5)*rowWidth
        b.box(p,z-.405,y+.47,rowWidth/slots-.043,.414,.074,flat?'#9da8a3':'#b78758','wood')
        if(big)b.box(p,z+.264,y+.597,.095,.067,.012,'#c33b2c','paint')
        if(i%3===0)b.box(p,z-.21,y,.07,.436,.292,iron,'metal')
      }
      if(y)b.line(s*.064,z+step*.446,s*.98,z+step*.446,y+.006,.042,alabaster)
    }
  }
  const back=start-(rows-.5)*step
  if(rise)b.pad(0,(back-d/2)/2,w-.17,back+d/2,rows*rise,'#a4a598','stone')
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const x=s*(w*.5-.19),z=(i-2.5)*d/6
    b.box(x,z,0,.311,h,.518,alabaster)
    if(i<5){
      b.box(s*(w*.5-.062),z+d/12,Math.max(1.6,h-.99),.074,.716,d/6-.79,'#95aeae','window')
      b.box(s*(w*.5-.129),z+d/12,h-1.04,.22,.094,d/6-.65,oak,'wood')
    }
  }
  for(let j=0;j<=6;j++)b.box(0,(j-3)*(d-.44)/6,h-.24,w,.205,.133,alabaster)
  b.lights(big?3.23:3.88,3.54,.148,'#fff9e2',big?.74:.68)
}
