// Offline geometry proofs for checking composition, normals, occlusion and
// placement on systems without a WebGL display. This approximates the lighting.
// It deliberately has no DOM, network, browser, or driver dependency.
import * as T from 'three'
import { createCanvas } from '@napi-rs/canvas'
import { mkdirSync,writeFileSync } from 'node:fs'
import {Scenery} from '../src/scenery.ts'
import { makeScene } from './scene.mjs'
import { front, clamp, lerp } from '../src/geo.ts'
const state=makeScene()
const scenery=new Scenery(state.group)
const {scene,camera,sky,lobby}=state
const temp=new T.Matrix4(),model=new T.Matrix4(),proj=new T.Matrix4()
const sun=sky.sun
const imageCache=new Map()
function pixels(mat){
  const tex=mat.map?.image
  if(!tex)return null
  if(!imageCache.has(tex))imageCache.set(tex,tex.getContext('2d').getImageData(0,0,tex.width,tex.height))
  return imageCache.get(tex)
}
const gamma=new Uint8ClampedArray(4097)
for(let i=0;i<gamma.length;i++)gamma[i]=Math.round(255*(i<13?12.92*i/4096:1.055*(i/4096)**(1/2.4)-.055))
const srgb=v=>gamma[Math.min(4096,Math.max(0,Math.round(v*4096)))]
const linear=Array.from({length:256},(_,i)=>Math.pow((i/255+.055)/1.055,2.4))
function skyPixels(cam,W,H,buf){
  const u=sky.dome.material.uniforms
  const horizon=u.horizon.value,zenith=u.upper.value,cloudCol=u.cloudCol.value
  const {night:{value:night},haze:{value:haze},sunDir:{value:sun}}=u
  const noise=pixels({map:u.rough.value}).data
  const smooth=(l,h,k)=>{const t=clamp((k-l)/(h-l),0,1);return t*t*(3-2*t)}
  const value=(x,y)=>noise[(((255-y)&255)*256+(x&255))*4]/255
  const sample=(x,y)=>{
    x-=.5;y-=.5
    const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
    return (value(i,j)*(1-a)+value(i+1,j)*a)*(1-b)+(value(i,j+1)*(1-a)+value(i+1,j+1)*a)*b
  }
  const ray=new T.Vector3(),inv=new T.Matrix4().multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
  let o=0
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    ray.set((x+.5)/W*2-1,1-(y+.5)/H*2,.99).applyMatrix4(inv).sub(cam.position).normalize()
    const high=Math.max(0,ray.y)
    const k=smooth(-.06,.64,high**.8),d=ray.distanceTo(sun)
    const sun1=Math.max(0,1-d*.91)**5*.54*(1-night),sun2=Math.max(0,1-d)**76*.65*(1-night)
    let r=horizon.r+(zenith.r-horizon.r)*k+sun1+sun2
    let g=horizon.g+(zenith.g-horizon.g)*k+.67*sun1+.79*sun2
    let b=horizon.b+(zenith.b-horizon.b)*k+.35*sun1+.57*sun2
    const disc=1-smooth(.025,.027,d)
    r+=(1-r)*disc;g+=(.975-g)*disc;b+=(.84-b)*disc
    if(high>.015){
      const f=2.5/(high+.072)
      const p=ray.x*f,q=ray.z*f,t=p*2.06+2,v=q*2.06+2
      const density=sample(p,q)*.49+sample(t,v)*.26+sample(t*2.17,v*2.17)*.14+sample(t*4.45,v*4.45)*.075+sample(t*8.95,v*8.95)*.037
      const mask=smooth(.49-.25*haze,.68-.2*haze,density)*smooth(.02,.21,high)*(.94-.52*night)
      const shade=smooth(.33,.81,density)*.63
      r+=(cloudCol.r*(1-.2*shade)-r)*mask
      g+=(cloudCol.g*(1-.14*shade)-g)*mask
      b+=(cloudCol.b*(1-.09*shade)-b)*mask
    }
    buf[o++]=r*255;buf[o++]=g*255;buf[o++]=b*255;buf[o++]=255
  }
}
function render(cam,W,H,shadow=null){
  const shade=!shadow
  const depth=new Float32Array(W*H).fill(Infinity)
  const buf=shade?null:new Uint8ClampedArray(W*H*4)
  const dir=sun.position.clone().sub(sun.target.position).normalize()
  const view=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const frustum=new T.Frustum().setFromProjectionMatrix(view)
  const fog=scene.fog.color,den=scene.fog.density
  const hemi=sky.hemi
  const ground=hemi.groundColor.clone().multiplyScalar(hemi.intensity/Math.PI)
  const up=hemi.color.clone().multiplyScalar(hemi.intensity/Math.PI)
  const light=sun.color.clone().multiplyScalar(sun.intensity/Math.PI)
  const shadowSize=shadow?.W||1
  if(!shade)skyPixels(cam,W,H,buf)
  let tris=0,calls=0
  const objects=[]
  scene.traverseVisible(o=>{
    if(!o.isMesh||o===sky.dome||o.material.visible===false||shade&&!o.castShadow)return
    const b=o.isInstancedMesh?o.boundingSphere:o.geometry.boundingSphere
    if(b&&Number.isFinite(o.userData.range)&&b.center.clone().applyMatrix4(o.matrixWorld).distanceTo(camera.position)>b.radius+o.userData.range)return
    if(!frustum.intersectsObject(o))return
    objects.push(o)
  })
  objects.sort((a,b)=>Number(a.material.transparent)-Number(b.material.transparent))
  for(const obj of objects){
    const geo=obj.geometry,m=obj.material,tex=shade?null:pixels(m)
    const pos=geo.attributes.position.array,color=geo.attributes.color?.array
    const normals=geo.attributes.normal.array,uv=geo.attributes.uv?.array,idx=geo.index?.array
    const count=Math.min(geo.drawRange.count,idx?.length||pos.length/3)
    const ninst=obj.isInstancedMesh?obj.count:1
    calls++;tris+=ninst*count/3
    for(let inst=0;inst<ninst;inst++){
      const tint=new T.Color()
      if(obj.isInstancedMesh){
        if(obj.instanceColor)obj.getColorAt(inst,tint)
        obj.getMatrixAt(inst,temp);model.multiplyMatrices(obj.matrixWorld,temp)
        const s=geo.boundingSphere.clone().applyMatrix4(model)
        if(!frustum.intersectsSphere(s))continue
      }else model.copy(obj.matrixWorld)
      proj.multiplyMatrices(view,model)
      const mm=model.elements,pe=proj.elements
      const sh=shade?null:new T.Matrix4().multiplyMatrices(shadow.view,model).elements
      const norm=new T.Vector3()
      const vertex=i=>{
        const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2]
        const a=[pe[0]*x+pe[4]*y+pe[8]*z+pe[12],pe[1]*x+pe[5]*y+pe[9]*z+pe[13],pe[2]*x+pe[6]*y+pe[10]*z+pe[14],pe[3]*x+pe[7]*y+pe[11]*z+pe[15]]
        if(!shade){
          a.push(sh[0]*x+sh[4]*y+sh[8]*z+sh[12],sh[1]*x+sh[5]*y+sh[9]*z+sh[13],sh[2]*x+sh[6]*y+sh[10]*z+sh[14],uv?.[i*2]||0,uv?.[i*2+1]||0,(color?.[3*i]??1)*tint.r,(color?.[3*i+1]??1)*tint.g,(color?.[3*i+2]??1)*tint.b)
        }
        return a
      }
      let nd=0,ar=0,ag=0,ab=0
      function raster(a,b,c){
        const wa=1/a[3],wb=1/b[3],wc=1/c[3]
        const ax=(a[0]*wa+1)*.5*W,ay=(1-a[1]*wa)*.5*H
        const bx=(b[0]*wb+1)*.5*W,by=(1-b[1]*wb)*.5*H
        const cx=(c[0]*wc+1)*.5*W,cy=(1-c[1]*wc)*.5*H
        const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)-.5))
        const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)-.5))
        if(x0>x1||y0>y1)return
        const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
        if(Math.abs(det)<1e-6)return
        const k0=(by-cy)/det,k1=(cx-bx)/det,k2=(cy-ay)/det,k3=(ax-cx)/det
        for(let y=y0;y<=y1;y++){
          for(let x=x0;x<=x1;x++){
            const u=k0*(x+.5-cx)+k1*(y+.5-cy),v=k2*(x+.5-cx)+k3*(y+.5-cy),w=1-u-v
            if(u< -1e-6||v< -1e-6||w< -1e-6)continue
            const offset=x+W*y
            const z=shade?u*a[2]+v*b[2]+w*c[2]:1/(u*wa+v*wb+w*wc)
            if(z>depth[offset]||z< -1)continue
            if(!m.transparent)depth[offset]=z
            if(shade)continue
            const pa=u*wa*z,pb=v*wb*z,pc=w*wc*z
            const interp=i=>a[i]*pa+b[i]*pb+c[i]*pc
            let illum=nd
            if(obj.receiveShadow&&nd>0){
              const px=Math.floor((interp(4)+1)*.5*shadowSize),py=Math.floor((1-interp(5))*.5*shadowSize)
              if(px>0&&py>0&&px<shadowSize-1&&py<shadowSize-1){
                const idx=px+shadowSize*py
                if(interp(6)>shadow.depth[idx]+.00064)illum*=.055
              }
            }
            let rr=1,gg=1,bb=1,alpha=m.opacity
            if(tex){
              const tx=interp(7),ty=1-interp(8)
              const off=4*(Math.floor((tx-Math.floor(tx))*tex.width)+tex.width*Math.floor((ty-Math.floor(ty))*tex.height))
              rr=linear[tex.data[off]];gg=linear[tex.data[off+1]];bb=linear[tex.data[off+2]];alpha*=tex.data[off+3]/255
            }
            if(alpha<.008)continue
            const e=m.emissiveIntensity||0, f=m.fog?Math.exp(-den*den*z*z):1, j=offset*4
            const r=m.color.r*rr*interp(9)*(ar+light.r*illum)+(m.emissive?.r||0)*e
            const g=m.color.g*gg*interp(10)*(ag+light.g*illum)+(m.emissive?.g||0)*e
            const blue=m.color.b*bb*interp(11)*(ab+light.b*illum)+(m.emissive?.b||0)*e
            buf[j]=srgb(r*f+(1-f)*fog.r)*alpha+buf[j]*(1-alpha)
            buf[j+1]=srgb(g*f+(1-f)*fog.g)*alpha+buf[j+1]*(1-alpha)
            buf[j+2]=srgb(blue*f+(1-f)*fog.b)*alpha+buf[j+2]*(1-alpha)
          }
        }
      }
      for(let j=0;j<count;j+=3){
        const i=idx?idx[j]:j
        const a=vertex(i),b=vertex(idx?idx[j+1]:j+1),c=vertex(idx?idx[j+2]:j+2)
        if(a[3]<cam.near&&b[3]<cam.near&&c[3]<cam.near&&!shade)continue
        if(!shade){
          const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2]
          norm.fromArray(normals,3*i).transformDirection(model)
          const facing=norm.x*(cam.position.x-(mm[0]*x+mm[4]*y+mm[8]*z+mm[12]))+norm.y*(cam.position.y-(mm[1]*x+mm[5]*y+mm[9]*z+mm[13]))+norm.z*(cam.position.z-(mm[2]*x+mm[6]*y+mm[10]*z+mm[14]))
          if(facing<0)norm.negate()
          const k=norm.y*.5+.5
          nd=m.isMeshBasicMaterial?0:Math.max(0,norm.dot(dir))
          ar=m.isMeshBasicMaterial?1:ground.r*(1-k)+up.r*k
          ag=m.isMeshBasicMaterial?1:ground.g*(1-k)+up.g*k
          ab=m.isMeshBasicMaterial?1:ground.b*(1-k)+up.b*k
        }
        if(!shade&&(a[3]<cam.near||b[3]<cam.near||c[3]<cam.near)){
          const vs=[a,b,c],poly=[]
          for(let k=0;k<3;k++){
            const p=vs[k],q=vs[(k+1)%3]
            if(p[3]>=cam.near)poly.push(p)
            if((p[3]>=cam.near)!==(q[3]>=cam.near)){
              const r=(cam.near-p[3])/(q[3]-p[3])
              poly.push(p.map((s,i)=>s+(q[i]-s)*r))
            }
          }
          for(let i=1;i+1<poly.length;i++)raster(poly[0],poly[i],poly[i+1])
        }else raster(a,b,c)
      }
    }
  }
  return {buf,depth,view,W,tris,calls}
}
mkdirSync('.scratch',{recursive:true})
const gallery=process.argv.includes('--gallery')
if(gallery)mkdirSync('docs/views',{recursive:true})
for(const arg of process.argv.slice(2).filter(a=>a!=='--gallery')){
  const [name,width='1200',height='675',hour='16.75']=arg.split(':')
  const aa=gallery?2:1,W=+width*aa,H=+height*aa
  camera.aspect=W/H
  sky.set(+hour,'Clear')
  let target=lobby(Number(name)||0)
  let span=158
  if(name==='walk'||name==='stairs'){
    const [x,z]=front(-3.7,name==='walk'?71:47)
    camera.position.set(x,3.73,z)
    const [u,v]=front(-3.7,12)
    camera.lookAt(u,5.84,v)
    camera.fov=64;camera.near=.17;camera.updateProjectionMatrix()
    target=[x,z];span=67
  }
  const destPlace=state.places.find(p=>p.id===name)
  if(destPlace||name.includes(',')){
    const [x,z,u,v,h=1.72,r=destPlace?.id==='dome-gallery'?-.219:.03,f=74]=name.split(',').map(Number)
    const at=destPlace?.at||[x,z],look=destPlace?.look||[u,v]
    camera.position.set(at[0],state.land.deckHeight(destPlace?.level||'ground',at)+h,at[1])
    camera.rotation.set(r,-Math.atan2(look[0]-at[0],at[1]-look[1]),0,'YXZ')
    camera.fov=f;camera.near=.087;camera.updateProjectionMatrix()
    target=at;span=56
  }
  sky.shelter(camera,state.land,0)
  sky.update(camera,target,span,0,0)
  state.avatar.root.visible=name==='walk'||name==='bike'
  if(state.avatar.root.visible){
    state.motion.travel({at:front(-3.7,64),look:front(-3.48,16)})
    state.motion.pitch=.06
    state.motion.bike=name==='bike'
    state.motion.camera(camera,.4)
    state.avatar.animate(state.motion,1)
    target=state.motion.p;span=70
  }
  state.life.update(.01,2,state.motion.p,camera,true)
  state.animate(1,sky.night,camera)
  const eye=camera.position
  state.forest(camera,state.land.roomAt(eye.x,eye.z,eye.y)?68:191)
  scene.updateMatrixWorld(true);camera.updateMatrixWorld()
  sun.shadow.updateMatrices(sun)
  scenery.update(camera,1,true)
  const shadow=render(sun.shadow.camera,2048,2048)
  scenery.update(camera,1,false)
  const pic=render(camera,W,H,shadow)
  const canvas=createCanvas(W,H),ctx=canvas.getContext('2d'),im=ctx.createImageData(W,H)
  im.data.set(pic.buf);ctx.putImageData(im,0,0)
  let dest='.scratch/proof-'+arg.replaceAll(':','-')+'.png'
  if(gallery){
    const out=createCanvas(+width,+height),c=out.getContext('2d')
    c.imageSmoothingQuality='high'
    c.drawImage(canvas,0,0,out.width,out.height)
    dest='docs/views/'+name.replace(/[^a-z0-9-]+/gi,'-')+'.webp'
    writeFileSync(dest,out.toBuffer('image/webp',92))
  }else writeFileSync(dest,canvas.toBuffer('image/png'))
  console.log(dest,pic.tris,'triangles,',pic.calls,'geometry batches')
}
