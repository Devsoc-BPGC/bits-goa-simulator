import * as T from 'three'
import {circle, distance, edges, frame, lerp, mainAngle, offset, random, rect, TAU, type Point, type Ring} from './geo.ts'

export type V=[number,number,number]
export type Ink=number|string
export type Finish='earth'|'brick'|'plaster'|'tile'|'leaf'|'window'|'lamp'|'panel'|'stone'|'grass'|'road'|'paving'|'granite'|'pavers'|'water'|'wood'|'metal'|'paint'
export const point3=([x,z]:Point,h:number):V=>[x,h,z]
const colourCache=new Map<Ink,T.Color>()
function color(s:Ink){
  if(!colourCache.has(s))colourCache.set(s,new T.Color(s))
  return colourCache.get(s)!
}
export const shade=(s:Ink,k:number)=>color(s).clone().multiplyScalar(k).getHex()
export const texture=(w:number,h:number,draw:(ctx:CanvasRenderingContext2D)=>void)=>{
  const canvas=document.createElement('canvas'); canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d')!)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=4
  return tex
}
function grain(type:Finish){
  const rng=random(56)
  if(type==='earth')return texture(512,512,c=>{
    // Seamless, multi-scale laterite and gravel. The mottling and the fine
    // grit are both generated here, so the courts need no image assets.
    const img=c.createImageData(512,512)
    const shade=new Float32Array(512*512)
    for(const [n,power] of [[4,38],[11,27],[22,18],[58,17]]){
      const noise=Float32Array.from({length:n*n},()=>rng()-.5)
      for(let y=0;y<512;y++){
        const v=y*n/512,j=Math.floor(v),a=j*n,b=((j+1)%n)*n,t=v-j
        for(let x=0;x<512;x++){
          const u=x*n/512,i=Math.floor(u),k=(i+1)%n,z=u-i
          shade[y*512+x]+=power*((noise[a+i]*(1-z)+noise[a+k]*z)*(1-t)+(noise[b+i]*(1-z)+noise[b+k]*z)*t)
        }
      }
    }
    for(let i=0;i<shade.length;i++){
      const x=shade[i],v=201+x*1.41+(rng()-.5)*59
      img.data.set([v+11,v+Math.max(0,x*.45),v-9+Math.max(0,x*.71),255],i*4)
    }
    c.putImageData(img,0,0)
    const colours=['#ab987866','#60473d90','#eddcc565','#a69c7550']
    for(let i=0;i<2800;i++){
      c.fillStyle=colours[i%4]
      const d=rng()**4*3.91+.73
      c.fillRect(rng()*512,rng()*512,d,d*(.42+.57*rng()))
    }
  })
  if(type==='granite')return texture(512,512,c=>{
    // The forecourt is a field of individual granite slabs with light joints.
    // Tiling the variation avoids adding thousands of physical edges.
    c.fillStyle='#e9e8de';c.fillRect(0,0,512,512)
    for(let y=0;y<512;y+=64)for(let x=0;x<512;x+=64){
      const light=190+rng()*44,warm=rng()*13
      c.fillStyle='rgb('+(light+warm)+','+light+','+(light-warm*.47)+')'
      c.fillRect(x+.5,y+.4,62.45,62.56)
      c.fillStyle='#5e595333';c.fillRect(x+.5,y+.4,1.4,62.54);c.fillRect(x+.5,y+.4,62.4,1.3)
      for(let k=0;k<25;k++){
        c.fillStyle=k%2?'rgba(66,73,48,.076)':'rgba(255,255,225,.14)'
        c.fillRect(x+1+rng()*57,y+1+rng()*58,rng()*4.29,rng()*3.29)
      }
      if(rng()<.22){
        c.fillStyle='#676c3860'
        c.fillRect(x-.6,y+3,1.49,12+rng()*44)
      }
    }
    const im=c.getImageData(0,0,512,512)
    for(let i=0;i<im.data.length;i+=4){
      const shade=(rng()-.5)*51+(rng()-.5)*14
      for(let j=0;j<3;j++)im.data[i+j]+=shade
    }
    c.putImageData(im,0,0)
  })
  return texture(256,256,c=>{
    c.fillStyle='#fafafa';c.fillRect(0,0,256,256)
    if(type==='tile'){
      for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=16){
        c.fillStyle='rgba(120,50,40,'+(.02+rng()*.18)+')';c.fillRect(x,y,16,32)
        c.fillStyle='#4d1f1633';c.fillRect(x,y,3,32);c.fillRect(x,y,16,3)
        c.fillStyle='#ffffffe0';c.fillRect(x+6,y+3,2,27)
      }
    }
    if(type==='wood'){
      c.fillStyle='#fff9ef';c.fillRect(0,0,256,256)
      for(let j=0;j<16;j++){
        const v=j*16
        c.fillStyle='rgba(125,89,56,'+(.04+rng()*.155)+')';c.fillRect(0,v,256,16)
        c.fillStyle='#4a2e1c40';c.fillRect(0,v,256,1);c.fillRect((j%4)*64,v,1,16)
        for(let k=0;k<15;k++){
          c.fillStyle=k%2?'#51332411':'#ffffff2e'
          c.fillRect(rng()*256,v+1+rng()*14,5+rng()*74,.7)
        }
      }
    }
    if(type==='paving'){
      for(let y=0;y<256;y+=32)for(let x=-(y%64);x<256;x+=64){
        c.fillStyle='rgba(125,99,87,'+(.03+rng()*.14)+')';c.fillRect(x,y,64,32)
        c.fillStyle='#6b453031';c.fillRect(x,y,64,1);c.fillRect(x,y,1,32)
        c.fillStyle='#ffffffaa';c.fillRect(x,y+1,64,1)
      }
    }
    if(type==='pavers'){
      c.fillStyle='#b39284';c.fillRect(0,0,256,256)
      for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=32)for(let i=0;i<2;i++){
        const vertical=(x+y)%64===0
        const u=vertical?x+i*16:x,v=vertical?y:y+i*16,w=vertical?16:32,h=vertical?32:16
        const l=231+Math.floor(rng()*25)
        c.fillStyle='rgb('+l+','+(l-9)+','+(l-16)+')';c.fillRect(u+.7,v+.7,w-1.4,h-1.4)
        c.fillStyle='#ffffffaa';c.fillRect(u+1,v+1,w-2,.8)
      }
    }
    if(type==='brick'){
      c.fillStyle='#ffe7cf';c.fillRect(0,0,256,256)
      for(let i=0;i<16;i++)for(let x=-16*(i%2);x<256;x+=32){
        const l=Math.round(197+rng()*58)
        c.fillStyle='rgb('+l+','+(l-11)+','+(l-22)+')'
        c.fillRect(x+1,i*16+1,30,14.5)
      }
    }
    if(type==='grass'){
      for(let i=0;i<3500;i++){
        c.fillStyle=i%2?'#7b97492b':'#39653226'
        const x=rng()*256,y=rng()*256
        c.beginPath();c.moveTo(x,y);c.lineTo(x+1+rng()*3,y);c.lineTo(x+4,y-rng()*8);c.fill()
      }
    }
    const img=c.getImageData(0,0,256,256)
    const strength=type==='grass'?45:type==='road'?32:type==='paving'?19:10
    for(let i=0;i<img.data.length;i+=4){
      const v=(rng()-.66)*strength
      for(let j=0;j<3;j++)img.data[i+j]+=v
    }
    c.putImageData(img,0,0)
  })
}
export class Palette {
  all=new Map<Finish,T.MeshLambertMaterial>()
  constructor(){
    for (const f of ['earth','brick','plaster','tile','leaf','window','lamp','panel','stone','grass','road','paving','granite','pavers','water','wood','metal','paint'] as Finish[]){
      const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
      if(['earth','brick','tile','grass','road','paving','granite','pavers','plaster','stone','wood'].includes(f))mat.map=grain(f)
      if(f==='window'||f==='lamp') mat.emissive.set('#ffb976')
      if(f==='panel'){mat.emissive.set('#fff8e5');mat.emissiveIntensity=.78}
      this.all.set(f,mat)
    }
  }
  light(night:number){
    this.all.get('window')!.emissiveIntensity=.40*night
    this.all.get('lamp')!.emissiveIntensity=1.35*night+.06
  }
}

const uvScale:Partial<Record<Finish,number>>={earth:.121,brick:.39,wood:.36,tile:.36,grass:.16,road:.32,granite:.163,paving:.25,pavers:.42,plaster:.29,stone:.38}
// Combine static objects into material batches so a facade with hundreds of
// individual details still costs a handful of draw calls.
class Buffer {
  vertices:number[]=[]
  col:number[]=[]
  uv:number[]=[]
  scale:number
  constructor(material:Finish){this.scale=uvScale[material]||0}
  vertex(p:V,c:T.Color,v:number,axis:number,angle:number){
    this.vertices.push(p[0],p[1],p[2]);this.col.push(c.r*v,c.g*v,c.b*v)
    if(this.scale){
      const x=axis===0?p[2]:p[0],z=axis===1?p[2]:p[1]
      const ca=Math.cos(angle)*this.scale,sa=Math.sin(angle)*this.scale
      this.uv.push(x*ca+z*sa,z*ca-x*sa)
    }
  }
  geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.col,3))
    if(this.scale)g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
  }
}
const ico=new T.IcosahedronGeometry(1,0).getAttribute('position')
export class Meshes {
  batches=new Map<Finish,Buffer>()
  vertices=0
  tri(a:V,b:V,c:V,ink:Ink,f:Finish='plaster',ka=1,kb=1,kc=1,angle=0){
    if(!this.batches.has(f))this.batches.set(f,new Buffer(f))
    const batch=this.batches.get(f)!,rgb=color(ink)
    let axis=1
    if(batch.scale){
      const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]
      const nx=Math.abs(v*z-y*w),ny=Math.abs(w*x-z*u),nz=Math.abs(u*y-x*v)
      if(nx>ny||nz>ny)axis=nx>nz?0:2
    }
    batch.vertex(a,rgb,ka,axis,angle);batch.vertex(b,rgb,kb,axis,angle);batch.vertex(c,rgb,kc,axis,angle)
    this.vertices+=3
  }
  quad(a:V,b:V,c:V,d:V,ink:Ink,f:Finish='plaster',low=1,high=1,angle=0){
    this.tri(a,b,c,ink,f,low,low,high,angle);this.tri(c,d,a,ink,f,high,high,low,angle)
  }
  flat(p:Ring,y:number,ink:Ink,f:Finish='stone',holes:Ring[]=[],angle=0){
    const path=(r:Ring)=>r.map(([x,z])=>new T.Vector2(x,z))
    const pts=[...p,...holes.flat()].map(a=>point3(a,y))
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(path(p),holes.map(path))){
      this.tri(pts[a],pts[c],pts[b],ink,f,1,1,1,angle)
    }
  }
  slab(c:Point,y:number,w:number,d:number,a:number,ink:Ink,f:Finish='stone'){
    const [p,q,r,s]=rect(c,w,d,a).map(i=>point3(i,y))
    this.quad(p,q,r,s,ink,f,1,1,a)
  }
  side(p:Point,q:Point,y:number,h:number,ink:Ink,f:Finish='plaster',lo=.81,hi=1){
    this.quad(point3(p,y),point3(q,y),point3(q,y+h),point3(p,y+h),ink,f,lo,hi)
  }
  block(p:Ring,y:number,h:number,ink:Ink,f:Finish='plaster',holes:Ring[]=[],lid:Ink=ink){
    for(const r of [p,...holes])edges(r,(a,b)=>this.side(a,b,y,h,ink,f,.65,1))
    this.flat(p,y+h,lid,f,holes)
  }
  box(c:Point,y:number,w:number,h:number,d:number,ink:Ink,a=0,f:Finish='plaster',bottom=false){
    const p=rect(c,w,d,a)
    edges(p,(a,b)=>this.side(a,b,y,h,ink,f))
    this.slab(c,y+h,w,d,a,ink,f)
    if(bottom)this.slab(c,y,w,d,a,shade(ink,.7),f)
  }
  beam(a:Point,b:Point,y:number,h:number,w:number,ink:Ink,f:Finish='plaster',bottom=false){
    this.box(lerp(a,b,.5),y,distance(a,b),h,w,ink,Math.atan2(b[1]-a[1],b[0]-a[0]),f,bottom)
  }
  drum(c:Point,y:number,r:number,rt:number,h:number,ink:Ink,n=12,f:Finish='plaster',cap=true){
    const base=circle(c,r,n),top=circle(c,rt,n)
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      this.quad(point3(base[i],y),point3(base[j],y),point3(top[j],y+h),point3(top[i],y+h),ink,f,.78,1)
      if(cap&&rt>0)this.tri(point3(c,y+h),point3(top[j],y+h),point3(top[i],y+h),ink,f)
    }
  }
  rod(from:V,to:V,r:number,ink:Ink,tip=r,n=6,f:Finish='metal'){
    const dir=new T.Vector3(...to).sub(new T.Vector3(...from)).normalize()
    const u=new T.Vector3(Math.abs(dir.y)>.95?1:0,Math.abs(dir.y)>.95?0:1,0).cross(dir).normalize()
    const v=new T.Vector3().crossVectors(dir,u)
    const p=(a:V,t:number,i:number):V=>{
      const s=Math.sin(i*TAU/n)*t,c=Math.cos(i*TAU/n)*t
      return [a[0]+u.x*c+v.x*s,a[1]+u.y*c+v.y*s,a[2]+u.z*c+v.z*s]
    }
    for(let i=0;i<n;i++)this.quad(p(from,r,i),p(from,r,i+1),p(to,tip,i+1),p(to,tip,i),ink,f,.78,1)
  }
  crown(pos:V,w:number,h:number,d:number,ink:Ink,a=0,f:Finish='leaf'){
    const pt=(i:number):V=>{
      const [x,z]=offset([pos[0],pos[2]],a,ico.getX(i)*w,ico.getZ(i)*d)
      return [x,pos[1]+ico.getY(i)*h,z]
    }
    for(let i=0;i<ico.count;i+=3){
      this.tri(pt(i),pt(i+1),pt(i+2),ink,f,.85+ico.getY(i)*.33,.85+ico.getY(i+1)*.33,.85+ico.getY(i+2)*.33)
    }
  }
  roof(c:Point,y:number,w:number,d:number,rise:number,a:number,ink:Ink='#c45b36',hip=true){
    if(d>w){this.roof(c,y,d,w,rise,a+Math.PI/2,ink,hip);return}
    const [p,q,r,s]=rect(c,w,d,a).map(i=>point3(i,y))
    const len=(w-(hip?d*.88:0))*.5
    const u=offset(c,a,-len),v=offset(c,a,len)
    const m=point3(u,y+rise),n=point3(v,y+rise)
    this.quad(p,q,n,m,ink,'tile',.88,1.07,a)
    this.quad(r,s,m,n,ink,'tile',.88,1.07,a)
    this.tri(p,s,m,hip?ink:'#f2dfc4',hip?'tile':'plaster',.9,.9,1,a+Math.PI/2)
    this.tri(q,r,n,hip?ink:'#f2dfc4',hip?'tile':'plaster',.9,.9,1,a+Math.PI/2)
    this.box(c,y-.19,w,.19,d,'#843d2d',a,'wood',true)
    this.beam(u,v,y+rise-.03,.13,.21,shade(ink,1.12),'wood')
  }
  tiled(p:Ring,y:number,rise:number,ink:Ink,hip=true){
    const {c,angle,w,d}=frame(p)
    this.roof(c,y,w+.7,d+.7,rise,angle,ink,hip)
  }
  put(group:T.Object3D,palette:Palette,cast=true,receive=true,range=Infinity){
    for(const [f,b] of this.batches){
      const mesh=new T.Mesh(b.geometry(),palette.all.get(f))
      mesh.geometry.userData.campusBatch=true
      mesh.castShadow=cast&&f!=='lamp'&&f!=='window'
      mesh.receiveShadow=receive&&f!=='lamp'
      mesh.userData.range=range
      mesh.name=f
      group.add(mesh)
    }
    this.batches.clear()
  }
}
const signs=new Map<string,T.MeshLambertMaterial>()
export function label(group:T.Object3D,text:string,p:Point,y:number,a:number,w:number,h:number,bg='#1c5249',fg='#fff7d9'){
  // Share repeated signs (especially room exits). A short door plaque needs
  // fewer texels than a full-width fascia on the academic block.
  const size=w>=4.5||text.length>25?512:w<=1.5&&text.length<9?128:256
  const key=[size,bg,fg,text].join('|')
  if(!signs.has(key)){
    const tex=texture(size,Math.max(48,size*3/16),ctx=>{
      ctx.scale(size/512,Math.max(.5,size/512))
      ctx.fillStyle=bg;ctx.fillRect(0,0,512,96)
      ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.font='bold 58px Arial, sans-serif';ctx.fillText(text,256,51,480)
    })
    tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
    signs.set(key,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide}))
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,h),signs.get(key)!)
  m.position.set(p[0],y,p[1]);m.rotation.y=-a;m.userData.range=160
  group.add(m)
  return m
}
export {mainAngle}
