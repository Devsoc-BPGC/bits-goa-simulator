import type {Group} from 'three'
import {clamp,distance,offset,random,rect,TAU,type Point} from './geo.ts'
import {label,Meshes,point3,type Palette} from './mesh.ts'
import type {Land} from './land.ts'
const cream='#f8ebd9',red='#a3543d',chalk='#f6eece',gray='#70635d',iron='#394240'
export function approaches(g:Group,land:Land,palette:Palette){
  const m=new Meshes(),detail=new Meshes(),rng=random(4396)
  function stairs(c:Point,a:number,n:number,run:number,rise:number,w:number){
    for(let i=0;i<n;i++){
      const q=offset(c,a,(i+.5)*run)
      const p=rect(q,run+.006,w,a),y=.123+(i+1)*rise
      m.block(p,.067,y-.067,'#8d735c','stone',[],'#b9a58a')
      detail.slab(offset(q,a,-run*.36),y+.004,.05,w,a,'#d3c7ae','stone')
      land.pads.add({p,h:y},p,.1)
    }
  }
  function plant(p:Point,t=1,flower=false){
    for(let i=0;i<8;i++){
      const a=i*2.4+t,q=offset(p,a,(.31+rng()*.25)*t),h=t*(.54+rng()*.49)
      const side=offset(q,a,.31*t)
      detail.crown(point3(q,h*.61),.55*t,.36*t,.335*t,i%2?'#588440':'#466e39',a)
      if(flower&&i%2)detail.crown(point3(q,h*.9),.217*t,.137*t,.155*t,i===3?'#faf1cf':'#ee7992',a)
      else detail.tri(point3(offset(p,a,.18*t,-.24*t),.22*t),point3(offset(p,a,.18*t,.24*t),.26*t),point3(side,h),i%2?'#568538':'#86a64e','leaf',.73,.68,1.07)
    }
  }
  function cApproach(start:Point,bend:Point,setback:number,high:boolean){
    const a=Math.atan2(bend[1]-start[1],bend[0]-start[0])
    const foot=offset(start,a,setback)
    const at=(u:number,v=0)=>offset(foot,a,u,v)
    const n=high?13:9,run=.386,rise=high?.171:.15,tread=n*run,h=n*rise
    const end=distance(foot,bend)+.48
    // The steps climb from the roadside into a laterite bank. The ground
    // sampler uses the same profile as the mesh, including both sloping ends.
    function ground(x:number,z:number){
      const [u,v]=offset([0,0],-a,x-foot[0],z-foot[1])
      const across=clamp(1-(Math.abs(v)-2.68)/6,0,1)
      return .054+across*clamp(Math.min(u/tread,1-(u-end+.63)/6.8),0,1)*(h+.048)
    }
    const bound=rect(at((end+6.18)*.5),end+6.18,17.4,a)
    land.banks.add(ground,bound)
    const v=(u:number,k:number)=>point3(at(u,k),ground(...at(u,k)))
    const cols=[-8.7,-6,-4,-2.67,-1.31,1.31,2.67,4,6,8.7]
    const lines=[0,tread*.5,tread,end-.63,end+6.18]
    for(let j=1;j<lines.length;j++)for(let i=1;i<cols.length;i++){
      const left=cols[i-1],right=cols[i],u=lines[j-1],b=lines[j]
      m.quad(v(u,left),v(u,right),v(b,right),v(b,left),high?'#a67d57':'#ad916c','stone',.85,1,a)
    }
    stairs(foot,a,n,run,rise,2.735)
    const top=rect(at((end+tread)*.5),end-tread,2.76,a)
    m.block(top,0,h+.123,'#7c5943','stone',[],'#b68c73')
    land.pads.add({p:top,h:h+.123},top)
    for(let i=0;i<6;i++){
      const q=at(end+(i+.5)*.92),step=.109+h*(1-(i+1)/6)
      const p=rect(q,.924,2.78,a)
      m.block(p,.05,step-.051,'#896548','stone',[],'#be9d7a')
      land.pads.add({p,h:step},p)
    }
    for(const s of [-1,1]){
      const side=s*1.49
      for(const u of [.56,tread+.28,end-.28]){
        const y=ground(...at(u,side)),p=at(u,side)
        const goal=3.045+Math.min(1,u/tread)*h
        m.box(p,y-.03,.45,.88,.45,high?'#98513e':'#dac8a7',a,'stone')
        m.box(p,y+.82,.51,.124,.51,cream,a)
        m.box(p,y+.921,.31,goal-y-.82,.33,cream,a)
        land.post(p,.232,goal)
      }
      for(let i=0;i<33;i++){
        const p=at(.1+rng()*(end+2),s*(2.2+rng()*5.84))
        const y=ground(...p)
        detail.crown(point3(p,y),.35+rng()*.36,.08+rng()*.21,.29+rng()*.47,i%6?'#886245':'#777735',i)
      }
      for(const [u,b,y,z] of [[-.3,tread,2.91,2.91+h],[tread,end+.3,2.91+h,2.91+h]]){
        const eave=s*2.045
        for(const shift of [0,.144]){
          m.quad(point3(at(u,eave),y+shift),point3(at(b,eave),z+shift),point3(at(b),z+1.03+shift),point3(at(u),y+1.03+shift),shift?red:'#705344',shift?'tile':'wood',.94,1,a)
        }
        m.rod(point3(at(u,eave),y),point3(at(b,eave),z),.109,high?'#b69879':iron,.11,5)
        if(u<0){
          const fascia=high?.605:.24
          m.quad(point3(at(u,eave),y-fascia),point3(at(u),y+1.03-fascia),point3(at(u),y+1.18),point3(at(u,eave),y+.15),high?'#e4ccb0':iron)
        }
        m.rod(point3(at(u,side),y),point3(at(b,side),z),.112,high?cream:iron,.112,6,'wood')
      }
    }
  }
  cApproach([-117,295],[-108,305],3.31,true)
  cApproach([32,191],[27,208],11.66,false)
  function laundry(p:Point,view:Point,name:string){
    const a=Math.atan2(view[1]-p[1],view[0]-p[0])-Math.PI/2
    const at=(u:number,v:number)=>offset(p,a,u,v)
    const body=(x:number,z:number,w:number,d:number,y:number,h:number,color:string)=>{
      const c=at(x,z)
      m.box(c,y,w,h,d,color,a)
      land.barrier(rect(c,w,d,a),y+h)
    }
    const y=.67
    const plinth=rect(at(0,-1.94),6.9,4.9,a)
    m.block(plinth,.047,y-.047,'#837260','stone',[],'#a59e8f')
    land.pads.add({p:plinth,h:y},plinth)
    stairs(at(0,2.05),a-Math.PI/2,4,.398,(y-.123)/4,2.82)
    body(0,-4.22,6.89,.26,y,3.18,'#e1ded4')
    for(const s of [-1,1]){
      body(s*3.24,-2.04,.25,4.41,y,3.1,cream)
      body(s*2.3,0,2.03,.26,y,3.04,'#f0efe5')
      const q=at(s*2.12,.143)
      m.box(q,1.754,1.22,1.19,.034,'#395859',a,'window')
      for(let k=-1;k<2;k++)detail.box(at(s*2.12+k*.36,.181),1.753,.031,1.24,.046,'#acb5b5',a,'metal')
      detail.box(at(s*2.13,.177),1.68,1.32,.086,.29,cream,a)
      detail.box(at(s*1.33,.185),y,.117,2.6,.105,gray,a)
      m.box(at(s*2.161,-2.72),.675,1.29,1.12,1.27,'#d7d4c9',a)
      detail.rod(point3(at(s*2.161,-2.12),1.257),point3(at(s*2.161,-2.03),1.257),.377,gray,.37,12)
      detail.rod(point3(at(s*2.161,-2.08),1.257),point3(at(s*2.161,-1.99),1.257),.313,'#355a69',.318,12,'window')
      land.barrier(rect(at(s*2.161,-2.72),1.32,1.28,a),1.87)
    }
    m.box(at(0,.03),3.14,3.22,.64,.41,cream,a)
    label(g,name,at(0,.252),3.39,a,3.18,.42,'#f5ecdf','#344c5f')
    m.roof(at(0,-1.98),3.81,7.52,5.59,1.23,a,'#ac734a')
    m.slab(at(0,4.73),.118,2.85,5.61,a,'#bb8766','paving')
    body(0,-2.91,2.75,.69,y,.824,'#956142')
    detail.box(at(0,-2.91),1.48,2.81,.123,.789,chalk,a,'stone')
    for(let j=0;j<7;j++){
      const q=at(j*.328-.96,-3)
      detail.box(q,1.61,.32,.175+(j%2)*.23,.45,j%2?'#ebe4d4':'#65999e',a,'paint')
    }
  }
  laundry([-106,261.5],[-98,255],'C SIDE LAUNDRY')
  laundry([-272.06,70.17],[-262,80],'COLOURS LAUNDRY')

  // Single-storey café front and shaded seating at the turn to CH-1.
  {
    const a=.694,c:Point=[13.83,166.66]
    const at=(x:number,z:number)=>offset(c,a,x,z)
    const w=8.53
    m.slab(at(0,3.98),.128,w+1.11,7.815,a,'#b6846a','pavers')
    const plinth=rect(at(0,1.95),w+.15,4.62,a)
    m.block(plinth,.113,.212,'#987058','stone',[],'#bfad98')
    land.pads.add({p:plinth,h:.325},plinth)
    m.roof(at(0,1.745),3.93,w+1.167,6.364,1.43,a,'#a95736',false)
    m.box(at(0,.334),.265,w,3.59,.354,'#e7d2a8',a)
    land.barrier(rect(at(0,.334),w,.367,a),4)
    for(const s of [-1,1]){
      const q=at(s*4.1,1.695)
      m.box(q,.312,.224,3.58,3.86,cream,a)
      land.barrier(rect(q,.245,3.86,a),3.92)
      m.box(at(s*2.34,3.56),.32,3.46,3.46,.22,'#f1d9a8',a)
      land.barrier(rect(at(s*2.34,3.56),3.46,.23,a),3.9)
      const frame=at(s*2.34,3.694)
      m.box(frame,1.44,2.64,1.65,.081,'#86563e',a,'wood')
      m.box(at(s*2.34,3.742),1.53,2.44,1.44,.05,'#2a4b51',a,'window')
      detail.box(at(s*2.34,3.78),1.526,.06,1.48,.058,gray,a)
      detail.box(at(s*2.34,3.78),1.37,2.79,.1,.42,cream,a)
      const post=at(s*1.27,5.4)
      m.drum(post,.121,.083,.083,3.26,gray,7,'metal')
      land.post(post,.083,3.41)
      for(let i=0;i<3;i++)plant(at(s*(4.94+i*.64),3.63+i*1.15),1.19,i>0)
      const q1=at(s*2.736,5.26)
      detail.drum(q1,.131,.07,.07,.83,iron,6)
      detail.drum(q1,.916,.58,.58,.074,'#ccab78',17,'wood')
      for(const j of [-1,1]){
        const q=at(s*2.736+.81*j,5.42)
        detail.drum(q,.143,.068,.064,.463,iron,7)
        detail.drum(q,.597,.262,.274,.071,'#3a6465',12)
        land.post(q,.22,.732)
      }
      land.post(q1,.56,.99)
    }
    m.box(at(0,1.022),.33,6.71,.92,.83,'#a54930',a,'wood')
    land.barrier(rect(at(0,1.022),6.78,.88,a),1.32)
    m.box(at(0,4.785),3.296,3.86,.169,1.68,'#745643',a,'wood',true)
    m.box(at(0,5.56),3.28,3.98,.18,.088,cream,a)
    for(let i=-9;i<=9;i++)detail.box(at(i*.202,5.581),3.24,.108,.165,.07,'#963e26',a)
    m.box(at(0,5.334),3.54,4.225,.635,.12,cream,a)
    label(g,'FOOD KING',at(0,5.409),3.872,a,4.2,.625,'#f5e7c6','#b12923')
    for(let j=-4;j<=4;j++)if(Math.abs(j)>=2)plant(at(j*1.095,7.76),.872,j%2===0)
  }
  // The red sheet roof by the CH-1 turning is visible from the other
  // side of the café. This is the low, pale frontage in the 2024 view.
  {
    const c:Point=[23.52,177.07],a=.32
    const at=(x:number,z:number)=>offset(c,a,x,z)
    m.slab(at(0,5.47),.126,12.33,10.51,a,'#ab7964','pavers')
    m.box(c,.067,9.1,3.11,6.87,'#f1dda9',a)
    land.barrier(rect(c,9.1,6.87,a),3.34)
    m.roof(c,3.26,10.16,8.25,1.22,a,'#bb4546')
    for(const x of [-3,-.49,1.02]){
      const door=x>0,w=x< -2?1.91:1.07,y=door?.131:1.26
      m.box(at(x,3.47),y,w,2.616-y,.13,'#81503a',a,'wood')
      m.box(at(x,3.56),y+.084,w-.16,2.46-y,.077,door?'#352d26':'#495557',a,door?'wood':'window')
      if(!door)detail.box(at(x,3.63),y,.061,1.287,.046,'#c4b297',a)
    }
    for(const k of [-1,1]){
      m.drum(at(k*3.62,3.96),.13,.219,.271,.698,'#294b8d',11)
      for(let j=0;j<3;j++)plant(at(k*(5+rng()),5+j*1.37),1.3,j===1)
    }
    for(let j=0;j<78;j++){
      const t=rng()*11.64-5.9
      if(Math.abs(t-1)<1.1)continue
      detail.drum(at(t,3.77+rng()*6.12),.126,.21,.163,.005,j%4?'#817849':'#a19158',6,'stone')
    }
  }
  m.put(g,palette,true,true,265)
  detail.put(g,palette,false,true,103)
}
