import type {Land} from './land.ts'
import * as T from 'three'
import {clamp,mix,random,TAU,type Point} from './geo.ts'
import {Meshes,texture,type Palette} from './mesh.ts'

export type Weather='Clear'|'Cloudy'|'Monsoon'
export const goaHour=()=> (Date.now()/3600000+5.5)%24
export function displayHour(h:number){
  const minutes=Math.round(h*60)%1440
  return ((Math.floor(minutes/60)+11)%12+1)+':'+String(minutes%60).padStart(2,'0')+(minutes<720?' AM':' PM')
}
const vert=`
  varying vec3 vRay;
  void main(){
    vRay=position;
    vec4 clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_Position=clip.xyww;
  }
`
const frag=`
  varying vec3 vRay;
  uniform vec3 horizon,upper,sunDir,cloudCol;
  uniform float clock,night,haze;
  uniform sampler2D rough;
  float noise(vec2 p){return texture2D(rough,p/256.).r;}
  float cumulus(vec2 p){
    float q=noise(p)*.49;
    p=p*2.06+2.;
    q+=noise(p)*.26;
    q+=noise(p*2.17)*.14;
    q+=noise(p*4.45)*.075;
    q+=noise(p*8.95)*.037;
    return q;
  }
  void main(){
    vec3 v=normalize(vRay);
    float skyH=max(.0,v.y);
    vec3 sky=mix(horizon,upper,smoothstep(-.06,.64,pow(skyH,.8)));
    float d=distance(v,sunDir);
    sky+=vec3(1.,.67,.35)*pow(max(0.,1.-d*.91),5.)*.54*(1.-night);
    sky+=vec3(1.,.79,.57)*pow(max(0.,1.-d),76.)*.65*(1.-night);
    sky=mix(sky,vec3(1.,.975,.84),1.-smoothstep(.025,.027,d));
    vec3 grid=floor(v*490.);
    float star=fract(sin(dot(grid,vec3(41.317,25.239,64.319)))*1324.11);
    sky+=step(.998,star)*night*smoothstep(.02,.4,skyH)*.73;
    if(v.y>.015){
      vec2 p=v.xz*2.5/(skyH+.072)+vec2(clock*.021,0.);
      float cloud=cumulus(p);
      float mask=smoothstep(.49-.25*haze,.68-.2*haze,cloud);
      float shade=smoothstep(.33,.81,cloud);
      vec3 cloudLight=mix(cloudCol,cloudCol*vec3(.8,.86,.91),shade*.63);
      sky=mix(sky,cloudLight,mask*smoothstep(.02,.21,v.y)*(.94-.52*night));
    }
    gl_FragColor=vec4(sky,1.);
  }
`
const rgb=(s:string)=>new T.Color(s).convertLinearToSRGB()
const ceiling=new T.Color('#fffefa'),bounce=new T.Color('#eee7dc')
const blend=(a:string,b:string,k:number)=>new T.Color(a).lerp(new T.Color(b),k)
export class Sky {
  renderer:T.WebGLRenderer
  scene:T.Scene
  palette:Palette
  ambient=1
  ambientColor=new T.Color()
  bouncedColor=new T.Color()
  shade=0
  sun=new T.DirectionalLight(0xffffff,2.4)
  hemi=new T.HemisphereLight(0xfffdf0,0xffd8c5,1.92)
  dome:T.Mesh<T.SphereGeometry,T.ShaderMaterial>
  rain:T.LineSegments<T.BufferGeometry,T.ShaderMaterial>
  focus=new T.Vector3(1e4,0,1e4)
  hours=16.75
  weather:Weather='Clear'
  night=0
  shadows=true
  span=0
  constructor(scene:T.Scene,renderer:T.WebGLRenderer,palette:Palette){
    this.scene=scene;this.renderer=renderer;this.palette=palette
    const rng=random(816)
    const rough=texture(256,256,c=>{
      const data=c.createImageData(256,256)
      for(let i=0;i<data.data.length;i+=4){data.data[i]=rng()*256;data.data[i+3]=255}
      c.putImageData(data,0,0)
    })
    rough.colorSpace=T.NoColorSpace
    rough.magFilter=T.LinearFilter;rough.minFilter=T.LinearFilter
    const uniforms:Record<string,T.IUniform>={
      horizon:{value:rgb('#ffe5b7')},upper:{value:rgb('#398dd1')},sunDir:{value:new T.Vector3()},cloudCol:{value:rgb('#ffffed')},
      clock:{value:0},night:{value:0},haze:{value:0},rough:{value:rough}
    }
    const skyMat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms,side:T.BackSide,depthWrite:false,fog:false,toneMapped:false})
    this.dome=new T.Mesh(new T.SphereGeometry(1450,36,16),skyMat)
    this.dome.renderOrder=5;this.dome.frustumCulled=false
    scene.add(this.dome,this.hemi,this.sun,this.sun.target)
    scene.fog=new T.FogExp2('#ffe5b7',.00155)
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFShadowMap
    renderer.shadowMap.autoUpdate=false
    this.sun.castShadow=true
    this.sun.shadow.mapSize.set(2048,2048)
    this.sun.shadow.bias=-.00031
    this.sun.shadow.normalBias=.092
    this.sun.shadow.radius=2
    const pos:number[]=[],tip:number[]=[]
    for(let i=0;i<2300;i++){
      const x=rng()*62-31,y=rng()*36,z=rng()*62-31
      pos.push(x,y,z,x-.067,y,z+.065)
      tip.push(0,1)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('tip',new T.Float32BufferAttribute(tip,1))
    const rainMat=new T.ShaderMaterial({
      uniforms:{clock:{value:0}},
      vertexShader:`
        attribute float tip;
        uniform float clock;
        void main(){
          float y=mod(position.y-clock*22.,36.)-tip*.52;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,y,position.z,1.);
        }
      `,
      fragmentShader:`
        void main(){
          gl_FragColor=vec4(.776,.902,.996,.47);
        }
      `,
      transparent:true,depthWrite:false,fog:false
    })
    this.rain=new T.LineSegments(geo,rainMat)
    this.rain.frustumCulled=false
    scene.add(this.rain)
    this.set(this.hours,this.weather)
  }
  setShadowSize(size:number){
    if(this.sun.shadow.mapSize.x===size)return
    this.sun.shadow.mapSize.set(size,size)
    this.sun.shadow.map?.dispose()
    this.sun.shadow.map=null
    this.span=0
  }
  set(hour:number,weather:Weather){
    this.hours=hour;this.weather=weather
    const u=this.dome.material.uniforms
    const h=hour/24*TAU,alt=-Math.cos(h)
    this.night=clamp((.028-alt)*4.1,0,1)
    const n=this.night,glow=clamp(1-Math.abs(alt-.055)*1.92,0,1)
    const haze=weather==='Clear'?0:weather==='Cloudy'?.63:1
    const col=(day:string,dusk:string,dark:string,cloud:string)=>blend(day,dusk,glow).lerp(new T.Color(dark),n).lerp(blend(cloud,'#243147',n),haze*.9)
    const horizon=col('#ffeac8','#ffab72','#35476b','#bcc9ce')
    u.horizon.value.copy(horizon).convertLinearToSRGB()
    u.upper.value.copy(col('#378fce','#718db9','#081330','#607583')).convertLinearToSRGB()
    u.cloudCol.value.copy(col('#fffef0','#ffd6ae','#47547c','#afbabe')).convertLinearToSRGB()
    u.sunDir.value.set(Math.sin(h)*1.1,Math.max(.073,alt),.37).normalize()
    u.night.value=n;u.haze.value=haze
    this.sun.color.copy(col('#fff0d4','#ffb574','#b8d1ff','#e7f6ff'))
    this.sun.intensity=(2.09+.38*glow-1.48*n)*(1-haze*.79)
    this.hemi.color.copy(col('#e9f7ff','#ffdfd1','#8baaff','#deefff'))
    this.hemi.groundColor.copy(col('#ffe1c2','#ffd8b0','#837aaa','#b8bbc1'))
    this.hemi.intensity=(1.86+.14*glow-.89*n)*(1-.05*haze)
    this.ambient=this.hemi.intensity
    this.ambientColor.copy(this.hemi.color)
    this.bouncedColor.copy(this.hemi.groundColor)
    const fog=this.scene.fog as T.FogExp2
    fog.color.copy(horizon);fog.density=.00139+.00051*n+.00187*haze
    this.palette.light(n)
    this.rain.visible=weather==='Monsoon'
    this.span=0
  }
  shelter(cam:T.Camera,land:Land,dt:number){
    const {x,y,z}=cam.position
    const indoor=land.insideBuilding(x,y,z)
    this.rain.visible=this.weather==='Monsoon'&&!land.sheltered(x,y,z)
    const k=dt>0?1-Math.exp(-dt*6.23):1
    this.shade=mix(this.shade,indoor?1:0,k)
    // Fade into the neutral fluorescents of the occupied rooms. Preserve
    // the tint of the evening sky at entrances and along outdoor walks.
    this.hemi.color.copy(this.ambientColor).lerp(ceiling,this.shade)
    this.hemi.groundColor.copy(this.bouncedColor).lerp(bounce,this.shade)
    this.hemi.intensity=mix(this.ambient,2.29-.18*this.night,this.shade)
  }
  update(cam:T.Camera,focus:Point,span:number,t:number,dt:number){
    this.dome.position.copy(cam.position)
    this.dome.material.uniforms.clock.value=t
    if(this.span!==span||Math.hypot(focus[0]-this.focus.x,focus[1]-this.focus.z)>span*.34){
      this.focus.set(focus[0],0,focus[1]);this.span=span
      const c=this.sun.shadow.camera
      c.left=c.bottom=-span;c.right=c.top=span;c.near=.2;c.far=1000;c.updateProjectionMatrix()
      this.sun.target.position.copy(this.focus)
      this.sun.position.copy(this.focus).addScaledVector(this.dome.material.uniforms.sunDir.value,435)
      this.renderer.shadowMap.needsUpdate=true
    }
    if(this.rain.visible){
      this.rain.position.copy(cam.position);this.rain.position.y-=8
      this.rain.material.uniforms.clock.value=t
    }
  }
}

export function horizon(g:T.Scene,palette:Palette){
  const m=new Meshes(),rng=random(851)
  const wave=(a:number)=>23+Math.sin(a*5)*23+Math.cos(a*13)*6+Math.sin(a*2)*16
  for(let i=0;i<150;i++){
    const a=i*TAU/150,r=1170+rng()*400
    const h=57+rng()*88+wave(a)
    m.crown([-120+Math.cos(a)*r,-37,130+Math.sin(a)*r],356,h,296,i%2?'#47756d':'#52795d',a)
  }
  m.slab([0,-1230],-1,4100,1250,0,'#5aa2b3','water')
  m.put(g,palette,false,false)
}
