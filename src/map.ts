import type {Land} from './land.ts'
import {paintWalk,previewWalk,storey,frameWalk,type Preview} from './walk-preview.ts'
import {flights,galleries,type Floor} from './levels.ts'
import {clamp,distance,edges,eachStep,front,inside as within,isRoofDetail,lerp,offset,random, type Campus,type Point,type Ring} from './geo.ts'
import {categories,searchPlaces,interior,floorLabel,type Place} from './places.ts'
import {el,esc,icon,kindIcon,round,credit} from './view.ts'
import type {Shell} from './shell.ts'
import type {Pose} from './avatar.ts'

const colors={Landmarks:'#126457',Academics:'#b55b38',Hostels:'#8c628c',Food:'#d38831',Sports:'#337b9c'}
export type MapState={player:Pose & {level:Floor,land?:Land};route:Ring;peers:Point[];visited:Set<string>;north:boolean}
export const metre=(m:number)=>m>=1000?(m/1000).toFixed(1)+' km':Math.round(m)+' m'

function path(c:CanvasRenderingContext2D,p:Ring,closed=true){
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i]
    if(!i)c.moveTo(x,z)
    else c.lineTo(x,z)
  }
  if(closed)c.closePath()
}
function line(c:CanvasRenderingContext2D,p:Ring,width:number,color:string){
  c.beginPath();path(c,p,false);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function dot(c:CanvasRenderingContext2D,p:Point,r:number,color:string){
  c.beginPath();c.arc(...p,r,0,Math.PI*2);c.fillStyle=color;c.fill()
}
export function baseMap(c:CanvasRenderingContext2D,data:Campus,zoom=0){
  const rng=random(36)
  c.fillStyle='#d6e3c9';c.fillRect(-1600,-1024,3200,2450)
  c.lineCap=c.lineJoin='round'
  if(!zoom)for(let i=0;i<4000;i++)dot(c,[-1200+rng()*1930,-585+rng()*1512],rng()*2+1,'#8cb08d55')
  c.beginPath();path(c,data.boundary);c.fillStyle='#e8ecd4';c.fill()
  c.setLineDash([5,4]);c.strokeStyle='#85a786';c.lineWidth=1.4;c.stroke();c.setLineDash([])
  for(const a of data.areas){
    c.beginPath();path(c,a.p)
    c.fillStyle=({water:'#93cdd3',wood:'#a8ca9b',garden:'#b2d590',grass:'#b5d59d',soccer:'#98c784',cricket:'#9cca94',wall:'#d5bba1',tennis:'#8fbeaa',basketball:'#dcaa81',plant:'#bec8bf',fountain:'#82a356'} as Record<string,string>)[a.type]||'#b4ca94'
    c.fill()
  }
  for(const r of data.roads)line(c,r.p,r.width+2.4,r.foot?'#d8d8bc':'#c1c5b1')
  for(const r of data.roads){
    line(c,r.p,r.width,r.foot?'#fff8df':'#fffefa')
    if(r.covered){c.setLineDash([2.3,3]);line(c,r.p,.93,'#ac825f');c.setLineDash([])}
  }
  for(const b of data.buildings){
    if(isRoofDetail(b.id))continue
    c.beginPath()
    for(const block of b.ground?.walls||[b]){path(c,block.p);for(const hole of block.holes)path(c,hole)}
    c.fillStyle=/^[ACD]H-/.test(b.name)?'#cba28f':b.id===360813921?'#d58962':'#d6ac87'
    c.fill('evenodd');c.strokeStyle='#b1876f';c.lineWidth=zoom?Math.max(.13,1.25/zoom):.93;c.stroke()
  }
  dot(c,[-2,0],10,'#f8e2b0')
}
function marker(c:CanvasRenderingContext2D,x:number,y:number,angle:number,r:number){
  c.save();c.translate(x,y);c.rotate(angle);c.beginPath()
  c.moveTo(0,-r*1.24);c.lineTo(.79*r,r);c.lineTo(0,.66*r);c.lineTo(-.79*r,r);c.closePath()
  c.shadowBlur=5;c.shadowColor='#1a342e70';c.fillStyle='#2457c5';c.lineWidth=2.6;c.strokeStyle='white'
  c.stroke();c.fill();c.restore()
}
function fit(canvas:HTMLCanvasElement,w:number,h:number){
  const dpr=Math.min(devicePixelRatio,2)
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=w*dpr;canvas.height=h*dpr
  }
  const c=canvas.getContext('2d')!
  c.setTransform(dpr,0,0,dpr,0,0)
  return c
}
export class Maps{
  decks=galleries()
  flights=flights()
  tiles:HTMLCanvasElement
  data:Campus
  places:Place[]
  selected:Place
  center:Point=[-194,142]
  zoom=1
  category=''
  query=''
  pins:{p:Point;place:Place}[]=[]
  shell:Shell
  state:()=>MapState
  labelBoxes:{p:Point;w:number;place:Place}[]=[]
  context?:AbortController
  scale=1
  constructor(data:Campus,places:Place[],shell:Shell,state:()=>MapState){
    this.data=data;this.places=places;this.selected=places[0]
    this.shell=shell;this.state=state
    this.tiles=document.createElement('canvas')
    this.tiles.width=3280;this.tiles.height=2440
    const ctx=this.tiles.getContext('2d')!
    ctx.scale(2,2);ctx.translate(1060,420)
    baseMap(ctx,data)
  }
  preview?:Preview
  inspectFloor?:number
  lastView?:{center:Point,zoom:number}
  mapOrigin(){
    // Directions from the landing screen enter at B-Dome. In game,
    // Directions starts exactly where the player paused to open the map.
    const p=this.state().player
    return document.getElementById('home')?.hidden===false?{p:this.places[0].at,level:'ground' as Floor}:p
  }
  resetWalk(){
    this.preview=undefined
    this.inspectFloor=undefined
    this.lastView=undefined
    const btn=document.getElementById('preview-walk')
    if(btn){
      btn.setAttribute('aria-pressed','false')
      btn.innerHTML=icon('Route',16)+'Preview walk'
    }
  }
  showWalk(){
    const start=this.mapOrigin(),land=this.state().player.land
    const ctrl=el('preview-walk')
    if(this.preview){
      if(this.lastView){this.zoom=this.lastView.zoom;this.center=this.lastView.center}
      this.resetWalk()
    }else if(land){
      this.preview=previewWalk(land,start.p,start.level,this.selected)
      if(!this.preview){
        this.shell.notify('Move to an open path to preview this walk.','Info')
        return
      }
      const canvas=el('chart')
      this.lastView={center:[...this.center],zoom:this.zoom}
      const view=frameWalk(this.preview,canvas.clientWidth||720,canvas.clientHeight||480)
      this.zoom=view.zoom;this.center=view.center;this.inspectFloor=undefined
      ctrl.setAttribute('aria-pressed','true')
      ctrl.innerHTML=icon('X',16)+'Close preview'
    }
    this.detail();this.draw()
  }
  // Floors are grouped by height. At first-floor zoom a user can pan
  // between the library, the atrium and the first-floor NAB walks.
  floorTools(k:number,w:number,h:number){
    const selector=el('map-floors')
    const focus=storey(this.selected.level)
    const available=new Set<number>([0])
    if(k>2.7)for(const deck of this.decks){
      if(deck.lines.some(points=>points.some(([x,z])=>Math.abs(x-this.center[0])*k<w*.54+12&&Math.abs(z-this.center[1])*k<h*.54+12)))available.add(storey(deck.id))
    }
    selector.hidden=available.size<2
    if(selector.hidden){this.inspectFloor=undefined;return}
    if(this.inspectFloor!==undefined&&this.inspectFloor>=0&&!available.has(this.inspectFloor))this.inspectFloor=undefined
    const on=this.inspectFloor??(this.preview?undefined:available.has(focus)?focus:0)
    for(const button of selector.querySelectorAll('button')){
      const f=Number(button.dataset.floor)
      button.hidden=f>=0&&!available.has(f)
      button.setAttribute('aria-pressed',String((on??-1)===f))
    }
    return on
  }
  drawPlan(c:CanvasRenderingContext2D,k:number,focus:Place|undefined,level:Floor,view:number=storey(level)){
    if(k<1.32)return
    const active=focus?.room
    c.save()
    if(view>0)c.globalAlpha=.25
    for(const r of this.data.rooms??[]){
      const selected=r.id===active
      // Walls are clipped from the actual room and doorway polygons. Show
      // the fitted rooms when the visitor zooms into a single building.
      c.beginPath();path(c,r.p)
      c.fillStyle=selected?'#f9db9d':'#fff8e9'
      c.fill()
      c.strokeStyle=selected?'#bd7842':'#ab8b78'
      c.lineWidth=selected?1.9/k:1.1/k;c.stroke()
      for(const d of r.doors){
        c.beginPath();path(c,d);c.fillStyle=selected?'#ffefd0':'#fff9e8';c.fill()
      }
    }
    c.restore()
    if(view!==0){
      for(const gallery of this.decks)if(view<0||storey(gallery.id)===view){
        for(const p of gallery.lines)line(c,p,gallery.width+1.3/k,'#66928a')
        for(const p of gallery.lines)line(c,p,gallery.width,'#e5f4eb')
      }
    }
    if(k<2.72)return
    for(const stair of this.flights){
      if(view>=0&&storey(stair.from)!==view&&storey(stair.to)!==view)continue
      const angle=Math.atan2(stair.b[1]-stair.a[1],stair.b[0]-stair.a[0])
      line(c,[stair.a,stair.b],2.58,'#eff4e6')
      for(let i=0;i<=8;i++){
        const p=lerp(stair.a,stair.b,i/8)
        line(c,[offset(p,angle,0,-1.1),offset(p,angle,0,1.1)],.68/k,'#80988b')
      }
    }
  }
  drawBase(c:CanvasRenderingContext2D,k:number,state:MapState,chosen?:Place,view?:number){
    if(k>1.52&&chosen)baseMap(c,this.data,k)
    else c.drawImage(this.tiles,-1060,-420,1640,1220)
    this.drawPlan(c,k,chosen,chosen?chosen.level||'ground':state.player.level,view??(chosen&&this.preview?-1:undefined))
    if(this.preview&&chosen)paintWalk(c,this.preview,k,view===-1?undefined:view)
    else if(state.route.length){
      line(c,state.route,7/k,'#fef8e8')
      line(c,state.route,4/k,'#1865bc')
    }
    for(const p of state.peers){dot(c,p,5.3/k,'white');dot(c,p,3.6/k,'#9950bb')}
  }
  minimap(yaw:number){
    const canvas=el<HTMLCanvasElement>('mini'),w=canvas.clientWidth
    if(!w)return
    const c=fit(canvas,w,w)
    const m=this.state(),{p}=m.player,inside=m.player.level!=='ground'||Math.hypot(p[0]+1.97,p[1]+.15)<10.5||this.data.rooms?.some(r=>within(...p,r.p)),k=w/(inside?61:211),rot=m.north?0:-yaw
    c.fillStyle='#dce6c9';c.fillRect(0,0,w,w)
    c.save();c.translate(w/2,w/2);c.rotate(rot);c.scale(k,k);c.translate(-p[0],-p[1])
    this.drawBase(c,k,m)
    const occupied:Point[]=[]
    for(const place of this.places){
      if(distance(p,place.at)>w*.48/k||place.level&&m.player.level!==place.level||!inside&&interior(place))continue
      if(occupied.some(q=>distance(q,place.at)<10/k))continue
      occupied.push(place.at)
      dot(c,place.at,4.2/k,'white');dot(c,place.at,3.1/k,colors[place.kind])
    }
    c.restore()
    marker(c,w/2,w/2,yaw+rot,8.3)
    const pt:Point=[w/2+Math.sin(rot)*(w/2-14),w/2-Math.cos(rot)*(w/2-14)]
    dot(c,pt,9,'#143e3c')
    c.fillStyle='white';c.textAlign='center';c.font='bold 10px DM, sans-serif';c.fillText('N',pt[0],pt[1]+3.4)
  }
  open(initial:Place,highlight=false){
    this.resetWalk()
    this.selected=initial
    this.zoom=highlight?(interior(initial)?12:2.7):1
    this.center=highlight?[...initial.at]:[-185,155]
    this.category='';this.query=''
    this.shell.modal('map','Campus map',`<div class="mapview"><aside class="map-aside">
      <label class="search">${icon('Search',18)}<input id="search" type="search" placeholder="Search places or hostels" aria-label="Search places or hostels" autocomplete="off"></label>
      <div class="categories" id="map-filter">${['All','Indoors',...categories].map((cat,i)=>`<button data-do="filter" data-id="${i===0?'':cat}" aria-pressed="${i===0}">${cat}</button>`).join('')}</div>
      <div id="places"></div></aside>
      <div class="map-surface"><canvas id="chart" aria-label="Campus map. Drag to pan, scroll or pinch to zoom."></canvas>
        <div class="map-compass">${icon('Navigation2',17)} N</div>
        <button type="button" id="preview-walk" aria-pressed="false">${icon('Route',16)}Preview walk</button>
        <div id="map-floors" role="group" aria-label="View floor" hidden>
          <button type="button" data-floor="-1" title="All floors">All</button>
          <button type="button" data-floor="0" title="Ground floor" aria-label="Ground floor">G</button>
          <button type="button" data-floor="1" title="First floor" aria-label="First floor">1</button>
          <button type="button" data-floor="2" title="Second floor" aria-label="Second floor">2</button>
        </div>
        <div class="map-zoom">${round('in','Zoom in','ZoomIn')}${round('out','Zoom out','ZoomOut')}${round('locate','Locate me','LocateFixed')}${round('fit','Fit campus','Scan')}</div>
        ${credit}
      </div></div><div id="map-detail"></div>`,'map-panel','K K Birla Goa Campus')
    this.context?.abort()
    const ac=this.context=new AbortController()
    const {signal}=ac
    el('preview-walk').addEventListener('click',()=>this.showWalk(),{signal})
    el('map-floors').addEventListener('click',e=>{
      const button=(e.target as HTMLElement).closest<HTMLButtonElement>('button[data-floor]')
      if(!button)return
      this.inspectFloor=Number(button.dataset.floor)
      this.draw()
    },{signal})
    const field=el<HTMLInputElement>('search')
    field.addEventListener('input',()=>{
      this.resetWalk()
      this.query=field.value
      const results=this.list()
      el('map-detail').hidden=!results.length
      if(results.length&&this.query)this.select(results[0],false)
      else if(!this.query)this.fit()
      if(!this.query)this.detail()
      this.draw()
    },{signal})
    field.addEventListener('keydown',e=>{
      if(e.key==='Enter'){
        const result=searchPlaces(this.places,this.query,this.category)[0]
        if(result){this.select(result);field.blur()}
      }
    },{signal})
    const chart=el<HTMLCanvasElement>('chart')
    let drag:Point|null=null,moved=false,span=0
    const points=new Map<number,Point>()
    const pinch=()=>{const [a,b]=points.values();return distance(a,b)}
    chart.addEventListener('pointerdown',e=>{
      chart.setPointerCapture(e.pointerId)
      drag=[e.clientX,e.clientY];points.set(e.pointerId,drag)
      moved=points.size>1
      if(points.size===2)span=pinch()
    },{signal})
    chart.addEventListener('pointermove',e=>{
      if(!drag||!points.has(e.pointerId))return
      const cur:Point=[e.clientX,e.clientY]
      points.set(e.pointerId,cur)
      if(points.size===2){
        const s=pinch()
        this.zoomBy(s/(span||s||1));span=s
        moved=true;return
      }
      if(!moved&&distance(cur,drag)<3)return
      moved=true
      this.center[0]-=(cur[0]-drag[0])/this.scale
      this.center[1]-=(cur[1]-drag[1])/this.scale
      drag=cur;this.draw()
    },{signal})
    const release=(e:PointerEvent)=>{
      points.delete(e.pointerId)
      if(!moved&&drag&&e.type==='pointerup'){
        const box=chart.getBoundingClientRect()
        const p:Point=[e.clientX-box.left,e.clientY-box.top]
        const pin=this.pins.reduce<(typeof this.pins)[number]|undefined>((best,item)=>!best||distance(item.p,p)<distance(best.p,p)?item:best,undefined)
        const label=this.labelBoxes.find(b=>Math.abs(b.p[0]-p[0])<=b.w/2+1&&Math.abs(b.p[1]-p[1])<=12)
        if(label)this.select(label.place)
        else if(pin&&distance(pin.p,p)<24)this.select(pin.place)
      }
      drag=[...points.values()][0]||null
    }
    chart.addEventListener('pointerup',release,{signal})
    chart.addEventListener('pointercancel',release,{signal})
    chart.addEventListener('wheel',e=>{
      e.preventDefault()
      this.zoomBy(Math.exp(-clamp(e.deltaY,-150,150)*.0028),[e.offsetX-chart.clientWidth/2,e.offsetY-chart.clientHeight/2])
    },{signal,passive:false})
    window.addEventListener('resize',()=>this.draw(),{signal})
    this.list();this.detail();this.draw()
    if(innerWidth>850)field.focus({preventScroll:true})
  }
  list(){
    const places=searchPlaces(this.places,this.query,this.category),state=this.state(),origin=this.mapOrigin()
    el('places').innerHTML=places.map(p=>`<button class="map-item" data-do="select" data-id="${p.id}" aria-pressed="${this.selected.id===p.id}">
      <span style="--tone:${colors[p.kind]}">${icon(kindIcon[p.kind],16)}</span><b>${esc(p.name)}${interior(p)?'<em>'+floorLabel(p)+'</em>':''}</b>
      ${state.visited.has(p.id)?icon('Check',14):''}<small>${metre(distance(p.at,origin.p))}</small>
      </button>`).join('')||'<p class="empty">No matching places. Try “B-Dome” or a hostel number.</p>'
    return places
  }
  detail(){
    const p=this.selected,start=this.mapOrigin()
    const direct=distance(p.at,start.p)
    const info=this.preview
        ?metre(this.preview.length)+' walk'+(this.preview.stairs?' · '+this.preview.stairs+(this.preview.stairs===1?' flight':' flights'):'')
        :metre(direct)+' direct'
    el('preview-walk').hidden=(!this.state().player.land||direct<.8&&(p.level||'ground')===start.level)
    el('map-detail').innerHTML=`<div><div class="kicker">${interior(p)?floorLabel(p):p.kind} · ${info}</div><h3>${esc(p.name)}</h3></div>
      <div class="bar"><button class="secondary" data-do="route">${icon('Route',18)} Directions</button>
      <button class="primary" data-do="travel">Fast travel ${icon('ArrowRight',18)}</button></div>`
  }
  filter(name:string){
    this.resetWalk()
    this.category=name
    for(const btn of el('map-filter').querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.dataset.id===name))
    const list=this.list()
    el('map-detail').hidden=!list.length
    if(list.length&&!list.includes(this.selected)){this.selected=list[0];this.detail();this.list()}
    this.detail();this.fit()
  }
  select(p:Place,focus=true){
    this.resetWalk()
    this.selected=p
    if(focus||this.query){this.zoom=interior(p)?Math.max(innerWidth<780?19:10,this.zoom):clamp(this.zoom,2.15,5.6);this.center=[...p.at]}
    for(const btn of el('places').querySelectorAll('button')){
      btn.setAttribute('aria-pressed',String(btn.dataset.id===p.id))
      if(focus&&btn.dataset.id===p.id)btn.scrollIntoView({block:'nearest',inline:'nearest'})
    }
    this.detail();this.draw()
  }
  zoomBy(f:number,from:Point=[0,0]){
    const next=clamp(this.zoom*f,.64,52)
    for(const i of [0,1])this.center[i]+=(from[i]/this.scale)*(1-this.zoom/next)
    this.zoom=next;this.draw()
  }
  fit(){this.inspectFloor=undefined;this.center=[-254,173];this.zoom=.83;this.draw()}
  locate(){const player=this.mapOrigin();this.inspectFloor=storey(player.level);this.zoom=player.level!=='ground'||interior(this.selected)?12:3.7;this.center=[...player.p];this.draw()}
  draw(){
    const canvas=el<HTMLCanvasElement>('chart')
    if(!canvas)return
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const c=fit(canvas,w,h),state=this.state()
    const k=this.scale=Math.min((w-38)/1260,(h-36)/904)*this.zoom
    this.center=[clamp(this.center[0],-996,485),clamp(this.center[1],-336,688)]
    const view=this.floorTools(k,w,h)
    const previewButton=el('preview-walk')
    if(el('map-detail').hidden)previewButton.hidden=true
    c.fillStyle='#d6e3c9';c.fillRect(0,0,w,h)
    c.lineCap=c.lineJoin='round'
    c.save();c.translate(w/2,h/2);c.scale(k,k);c.translate(-this.center[0],-this.center[1])
    this.drawBase(c,k,state,this.selected,view)
    c.restore()
    const pt=([x,z]:Point):Point=>[(x-this.center[0])*k+w/2,(z-this.center[1])*k+h/2]
    const points=searchPlaces(this.places,this.query,this.category)
    const origin=this.mapOrigin()
    const [mx,mz]=pt(origin.p)
    const busy:[number,number,number,number][]=[[mx-13,mz-13,mz+13,mx+13],[0,h-35,h,86]]
    if(!previewButton.hidden)busy.push([45,0,57,209])
    if(!el('map-floors').hidden)busy.push([2,47,93,165])
    busy.push([w-61,0,202,w])
    if(this.preview){
      // A route name over a turn can hide the last part of a short walk.
      // Reserve the path in screen coordinates before placing the label.
      for(const leg of this.preview.legs){
        const route=leg.change?[...leg.path,leg.change.exit]:leg.path
        eachStep(route,6/k,p=>{
          const [x,z]=pt(p)
          if(x>=0&&x<=w&&z>=0&&z<=h)busy.push([x-5,z-5,z+5,x+5])
        })
      }
    }
    this.labelBoxes=[]
    // Draw a legible subset at each zoom, keeping all locations accessible
    // in the list and always showing the chosen destination first.
    const names=points.map(place=>({place,p:pt(place.at)})).sort((a,b)=>Number(b.place===this.selected)-Number(a.place===this.selected))
    const shown:typeof this.pins=[]
    const sparse=!this.category&&!this.query
    for(const item of names){
      const {place,p}=item
      if(p[0]<-1||p[0]>w+1||p[1]<-1||p[1]>h+1)continue
      if(sparse&&place!==this.selected&&k<1.29&&interior(place))continue
      if(this.preview&&place!==this.selected)continue
      if(view!==undefined&&view>=0&&storey(place.level)!==view)continue
      if(shown.some(o=>distance(o.p,p)<(k>1.5?13:15)))continue
      shown.push(item)
      dot(c,p,5,'#fffefa');dot(c,p,3.63,colors[place.kind])
    }
    this.pins=[...shown]
    for(const {p:[x,z],place} of shown){
      if(x<5||x>w-5||z<8||z>h-3)continue
      const active=place===this.selected
      c.font=(active?'bold 13px':'600 11px')+' DM, Arial, sans-serif'
      const width=Math.min(c.measureText(place.name).width+16,Math.max(36,w-12))
      if(!active&&this.zoom<1.45&&!this.category&&!this.query&&this.places.indexOf(place)>13)continue
      const center=clamp(x-width/2,5,w-width-5)
      const dy=active?17:10
      const spots=[[center,z-dy-23],[center,z+dy],[x+dy,z-12],[x-width-dy,z-12]]
      if(this.preview)for(const gap of [22,37]){
        for(const u of [clamp(x-width+7,5,w-width-5),clamp(x-7,5,w-width-5)]){
          spots.push([u,z-gap-23],[u,z+gap])
        }
      }
      const free=spots.find(([u,v])=>u>=4&&v>=4&&u+width<w-3&&v+23<h-4&&
        !busy.some(([l,t,b,r])=>u<r+3&&u+width>l-3&&v<b+3&&v+23>t-3))
      if(!free&&!active)continue
      const [left,top]=free??[center,z<40?z+17:z-40]
      busy.push([left,top,top+23,left+width])
      c.fillStyle=active?'#0f564b':'#fffdf1ef';c.beginPath();c.roundRect(left,top,width,23,8);c.fill()
      c.fillStyle=active?'white':'#213e39';c.textAlign='left';c.fillText(place.name,left+8,top+15.8,width-15)
      if(active){dot(c,[x,z],10,'#164f482f');dot(c,[x,z],6.3,'#155f53');dot(c,[x,z],3.6,'#ffcd69')}
      this.labelBoxes.push({place,p:[left+width/2,top+11],w:width})
    }
    c.save()
    if(view!==undefined&&view>=0&&storey(origin.level)!==view)c.globalAlpha=.31
    marker(c,mx,mz,state.player.heading,8.4)
    c.restore()
    const scale=[2,5,10,20,50,100,200].find(n=>n*k>=36)||200
    c.font='600 10px DM, sans-serif';c.fillStyle='#244a42';c.fillText(scale+' m',14,h-21)
    line(c,[[14,h-17],[14,h-13],[14+scale*k,h-13],[14+scale*k,h-17]],2,'#244a42')
  }
}
