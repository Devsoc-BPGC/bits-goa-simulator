import type {Group} from 'three'
import {offset,rect,TAU,type Point} from './geo.ts'
import type {Land} from './land.ts'
import {Meshes,label,point3,type Palette} from './mesh.ts'

// Positions use the OSM food POIs and the closest public-facing wall or
// path. The official Eatery 1–3 views inform the seating, awnings and paving.
// Shop assignments and finishes are estimates. No vendor artwork is used.
const steel='#b3bdbb', dark='#313b3c', white='#f5efe1', red='#bb3433'

export function eateries(g:Group,land:Land,palette:Palette){
  const m=new Meshes(),fine=new Meshes()
  function patio(c:Point,a:number,w:number,d:number){
    const p=rect(c,w,d,a)
    m.box(c,.001,w,.11,d,'#b7ad99',a,'paving')
    land.pads.add({p,h:.111},p,.22)
  }
  function table(c:Point,a:number,ink:string,shade=false){
    m.drum(c,.12,.28,.22,.085,dark,9,'metal')
    m.drum(c,.2,.053,.053,.643,steel,8,'metal')
    m.drum(c,.84,.59,.59,.059,white,12,'stone')
    land.post(c,.59,.9)
    for(let i=0;i<4;i++){
      const b=a+i*Math.PI*.5
      const u=(x:number,z:number)=>offset(c,b,x,.92+z)
      fine.box(u(0,0),.548,.425,.069,.448,ink,b,'paint',true)
      for(const x of [-.169,.169]){
        fine.box(u(x,-.154),.11,.044,.44,.047,ink,b,'paint')
        fine.rod(point3(u(x,.165),.11),point3(u(x,.241),.985),.032,ink)
      }
      fine.box(u(0,.21),.718,.417,.283,.048,ink,b,'paint')
      land.post(u(0,0),.266,1)
    }
    if(!shade)return
    m.drum(c,.899,.037,.039,2.32,steel,7,'metal')
    for(let i=0;i<10;i++){
      const rim=(n:number,r:number,y:number)=>point3(offset(c,a+TAU*n/10,r),y)
      const color=i%2?red:'#dd403a'
      const p=rim(i,1.78,2.661),q=rim(i+1,1.78,2.661)
      m.tri(point3(c,3.22),p,q,color,'paint',1.08,.96,.96)
      m.quad(p,q,rim(i+1,1.78,2.51),rim(i,1.78,2.51),color,'paint')
      fine.rod(point3(c,3.16),p,.017,white)
    }
    land.ceiling.add({a:c,b:offset(c,a,.01),r:1.41},[c],2.5)
  }
  function kiosk(c:Point,a:number,w:number,name:string,ink:string,depth:number){
    const at=(x:number,z:number)=>offset(c,a,x,z)
    const h=3.08
    m.box(at(0,-depth*.5),.08,w,h,depth,ink,a,'metal',true)
    // Counter lip, open serving area and stainless shutters.
    m.box(at(0,.31),.11,w,.971,.625,ink,a,'metal')
    m.box(at(0,.34),1.066,w+.17,.078,.86,steel,a,'metal',true)
    m.box(at(0,.035),1.132,w-.433,1.228,.07,'#3b352a',a,'wood')
    for(const s of [-1,1]){
      m.box(at(s*(w*.5-.111),.299),1.09,.204,1.319,.598,steel,a,'metal')
      const x=s*(w*.5-.638)
      fine.box(at(x,.143),1.24,.679,.881,.179,dark,a,'wood')
      for(let i=0;i<6;i++){
        fine.box(at(x-.077,.245),1.318+i*.108,.354,.027,.017,i%2?white:'#e6ad51',a)
        fine.box(at(x+.218,.245),1.318+i*.108,.089,.027,.017,white,a)
      }
      for(let j=0;j<4;j++){
        const p=at(x-s*(.59+j*.144),.39)
        fine.drum(p,1.144,.058,.064,.209,[red,white,'#eaa944','#88a231'][j],7)
        fine.drum(p,1.353,.038,.024,.054,white,7)
      }
    }
    // A steel rack, colourful cans, a warming case and stacked cups give
    // the serving aperture some depth, even when looking through it at night.
    const x0=name==='ICE & SPICE'?-.57:.64
    fine.box(at(-x0,.229),1.829,1.07,.047,.285,steel,a,'metal')
    for(let j=0;j<7;j++){
      const p=at(-x0+(j-3)*.129,.22)
      fine.drum(p,1.876,.052,.052,.21,['#fa9939',white,ink][j%3],7,'paint')
      fine.drum(p,2.086,.048,.048,.032,steel,7,'metal')
    }
    fine.box(at(x0,.356),1.149,.91,.086,.422,ink,a,'metal')
    fine.box(at(x0,.356),1.55,.945,.05,.452,steel,a,'metal')
    for(const s of [-1,1])fine.box(at(x0+s*.428,.529),1.208,.034,.353,.038,steel,a,'metal')
    for(let j=0;j<3;j++){
      const u=x0+(j-1)*.251
      fine.drum(at(u,.413),1.236,.112,.096,.084,'#d48a3f',9)
      fine.drum(at(u,.413),1.32,.103,.046,.065,'#e9a958',9)
    }
    fine.drum(at(0,.47),1.144,.08,.117,.231,white,9)
    for(let i=0;i<4;i++)fine.drum(at(0,.47),1.34+i*.031,.116,.12,.023,white,9)
    m.box(at(0,.371),2.36,w+.073,.154,.748,steel,a,'metal',true)
    fine.box(at(0,.656),2.319,w*.67,.034,.048,'#fff1bf',a,'lamp',true)
    m.box(at(0,.352),2.514,w+.07,.652,.795,ink,a,'metal',true)
    label(g,name,at(0,.768),2.844,a,w-.18,.573,ink,'#ffefba')
    m.box(at(0,.453),3.171,w+.331,.117,1.46,'#74402e',a,'wood',true)
    land.barrier(rect(at(0,(.769-depth)*.5),w+.08,depth+.769,a),3.24)
  }
  function canopy(c:Point,a:number,w:number,d:number){
    const at=(x:number,z:number)=>offset(c,a,x,z)
    const rim=(i:number,z:number)=>point3(at(w*(i/12-.5),z),3.391+1.496*(1-((i-6)/6)**2))
    for(let i=0;i<12;i++){
      m.quad(rim(i,0),rim(i,d),rim(i+1,d),rim(i+1,0),'#c9c6af','metal',1,.98)
      for(const z of [0,d*.5,d])fine.rod(rim(i,z),rim(i+1,z),.074,dark)
      if(i%2===0)fine.rod(rim(i,0),rim(i,d),.044,dark)
    }
    for(const z of [0,d*.5,d]){
      m.box(at(0,z),3.336,w,.12,.121,dark,a,'metal',true)
      for(const s of [-1,1]){
        const p=at(s*w*.489,z)
        m.drum(p,.11,.076,.076,3.273,dark,7,'metal')
        land.post(p,.106,3.36)
        fine.rod(point3(p,2.681),point3(at(s*w*.401,z),3.366),.041,dark)
        fine.rod(point3(at(s*w*.25,z),3.38),rim(6,z),.038,dark)
      }
      m.box(at(0,z),3.249,1.64,.059,.088,'#ffeea4',a,'lamp',true)
    }
    land.ceiling.add({a:c,b:at(0,d),r:w*.449},[c,at(0,d)],w)
  }
  // The kiosk beside the A-side road has a covered seating bay.
  {
    const c:Point=[-127.5,20],a=-.785
    const at=(x:number,z:number)=>offset(c,a,x,z)
    patio(at(0,4.143),a,11.8,8.61)
    kiosk(at(0,.251),a,6.92,'ICE & SPICE','#184968',.55)
    canopy(at(0,.67),a,10.35,7.24)
    for(const x of [-2.903,2.903])for(const z of [3.38,6.31])table(at(x,z),a+.07,'#cf5033')
  }
  // Two counters on the outer faces of the A-Mess and Shetty footprints.
  {
    const c:Point=[-299.1,133.3],a=.79
    const at=(x:number,z:number)=>offset(c,a,x,z)
    patio(at(.72,4.61),a,10.34,9.1)
    kiosk(at(.72,1.608),a,7.61,'GAJALAKSHMI','#8c3e2c',1.64)
    for(const x of [-2.31,3.942])table(at(x,5.55),a-.157,'#297461',true)
  }
  {
    const c:Point=[-438,54],a=2.193
    const at=(x:number,z:number)=>offset(c,a,x,z)
    patio(at(-4.55,4.08),a,8.12,7.45)
    kiosk(at(-4.43,1.136),a,5.81,'RED CHILLIES','#a22b23',1.11)
    table(at(-6.327,4.85),a+.03,red,true)
  }
  {
    const c:Point=[35.39,120.45],a=-.91
    const at=(x:number,z:number)=>offset(c,a,x,z)
    patio(at(-.89,1.61),a,11.83,10.06)
    kiosk(at(0,-.639),a,6.226,'SUBSPOT','#296159',3.99)
    for(const s of [-1,1])table(at(2.995*s,3.131),a+.581,red,true)
  }
  // Keep the food stop as a permanent kiosk with a striped shade.
  {
    const c:Point=[232.36,-31.1],a=-.364
    const at=(x:number,z:number)=>offset(c,a,x,z)
    const q=(x:number,y:number,z:number)=>point3(at(x,z),y)
    const paint='#118182', trim='#f2b63a', glass='#344d5b'
    patio(at(0,3.953),a,12.32,12.73)
    m.box(c,.111,6.34,.49,2.11,'#9c6340',a,'brick')
    m.box(at(-2.258,0),.593,1.813,2.36,2.079,white,a)
    m.box(at(-2.258,1.079),.603,1.147,1.983,.136,'#524035',a,'wood')
    m.box(at(-2.258,1.172),1.377,.993,.973,.058,glass,a,'window')
    m.box(at(-2.258,1.201),1.334,1.116,.093,.112,paint,a,'wood')
    for(const x of [-2.533,-2.258,-1.983])m.box(at(x,1.208),1.386,.047,.958,.067,white,a)
    m.box(at(-2.258,1.181),2.464,1.541,.291,.113,paint,a,'metal')
    label(g,'PICK UP',at(-2.258,1.25),2.596,a,1.08,.191,paint,white)
    m.box(c,2.912,6.76,.154,2.572,white,a,'metal',true)
    m.box(c,3.054,6.87,.084,2.678,paint,a,'metal',true)
    for(const side of [-1,1])m.box(at(3.071*side,.995),.133,.167,2.77,.206,'#815136',a,'wood')
    m.box(at(.864,0),.59,4.52,.669,2.108,paint,a,'metal',true)
    m.box(at(.864,-.106),1.255,4.51,1.659,1.883,paint,a,'metal')
    m.box(at(.864,0),2.909,4.68,.105,2.195,white,a,'metal',true)
    m.box(at(.864,1.03),2.499,4.49,.408,.21,paint,a,'metal')
    label(g,'R E L I S H',at(.864,1.15),2.72,a,2.813,.39,paint,'#ffe3a3')
    m.box(at(.864,.858),1.256,4.088,1.175,.068,'#533928',a,'wood')
    m.box(at(.864,1.232),1.219,4.161,.092,.77,steel,a,'metal',true)
    for(const s of [-1,1]){
      const x=.864+2.116*s
      m.box(at(x,.973),1.151,.253,1.441,.262,steel,a,'metal')
      fine.rod(q(x,1.512,1.017),q(x,2.329,2.15),.024,steel)
      for(let i=0;i<5;i++)fine.drum(at(.864+s*(1.673-.152*i),1.27),1.313,.057,.084,.193,i%2?trim:white,8)
    }
    m.box(at(.864,.954),1.56,1.451,.697,.117,dark,a,'metal')
    for(let i=0;i<4;i++){
      fine.box(at(.712,1.02),1.67+.147*i,.86,.028,.021,i%2?trim:white,a)
      fine.box(at(1.436,1.02),1.67+.147*i,.144,.028,.021,white,a)
    }
    for(let j=0;j<11;j++){
      const x=j*.409-1.384,ink=j%2?white:trim
      m.quad(q(x,2.49,1.05),q(x+.409,2.49,1.05),q(x+.409,2.296,2.19),q(x,2.296,2.19),ink,'paint')
      m.box(at(x+.205,2.19),2.188,.409,.114,.032,ink,a,'paint')
      if(j%2)fine.drum(at(x,1.454),2.243,.077,.057,.161,'#ffe2ae',7,'lamp')
    }
    land.barrier(rect(c,6.398,2.31,a),3.024)
    land.barrier(rect(at(.864,1.235),4.33,.762,a),1.356)
    land.ceiling.add({a:at(-1.38,1.26),b:at(3.13,1.26),r:.59},[c,at(3,1)],4)
    for(const x of [-4.132,4.269])table(at(x,4.41),a,x>0?paint:trim,true)
  }
  m.put(g,palette,true,true,281)
  fine.put(g,palette,false,true,98)
}
