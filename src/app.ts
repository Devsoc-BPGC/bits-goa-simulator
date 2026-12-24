import {placeLink} from './connections.ts'
import { World,stages,type Quality } from './world.ts'
import { Motion } from './motion.ts'
import { Avatar,release,type Outfit } from './avatar.ts'
import { Guide } from './navigation.ts'
import { Life } from './life.ts'
import { Maps } from './map.ts'
import { Controls } from './controls.ts'
import { Soundscape } from './audio.ts'
import { Shared } from './shared.ts'
import { Preferences,trails,duration } from './profile.ts'
import { arrived,destinations,nearestPlace,type Place } from './places.ts'
import { pinned,startKey } from './landing.ts'
import { Shell } from './shell.ts'
import { el,icon,key,esc,weatherIcon } from './view.ts'
import { displayHour,type Weather } from './sky.ts'
import { clamp,front,distance } from './geo.ts'
import * as panels from './panels.ts'
import { conversations,messages,people } from './social-panels.ts'

const homePlaces=['dome','central','nab','cricket','spine-a']
const download=(data:Blob,name:string)=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(data);link.download=name
  document.body.append(link);link.click();link.remove()
  window.setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
export class Simulator{
  world:World
  user=new Preferences()
  sound=new Soundscape()
  player:Motion
  avatar:Avatar
  life:Life
  shell:Shell
  shared:Shared
  guide:Guide
  controls:Controls
  places:Place[]
  map:Maps
  draft:Outfit
  stage=0
  home=true
  hidden=false
  t=0
  last=0
  lastUI=-1
  lastModal=-1
  lastSave=0
  lastPrompt=''
  raf=0
  fpsStart=0
  ticks=0
  hintTime=0
  minute=-1
  tab='Passport'
  reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  constructor(world:World){
    this.world=world
    const {scene,land}=world
    const s=this.shell=new Shell(el('ui'))
    const p=this.user
    this.sound.volume=p.volume
    this.places=destinations(land)
    this.player=new Motion(land)
    this.player.travel(this.places[0])
    this.draft={...p.outfit}
    this.avatar=new Avatar(scene,p.outfit)
    this.avatar.root.visible=false
    this.life=new Life(scene,land,this.places)
    this.shared=new Shared(scene,p.profile,this.player,event=>this.onSocial(event))
    this.guide=new Guide(scene,this.player,this.places,(place,finish)=>{
      this.discover(place,false)
      this.sound.chime()
      if(finish){
        const {trail,time}=finish
        if(!(p.records[trail.id]<=time))p.records[trail.id]=time
        this.shared.send({type:'score',trail:trail.id,seconds:time})
        p.save()
        s.modal('finished','Trail complete',`<div class="progress-card"><strong>${duration(time)}</strong><div>${trail.name} · Best ${duration(p.records[trail.id])}</div></div>
          <div class="button-row"><button class="secondary" data-do="scores">Scores</button><button class="primary" data-do="close">Keep exploring</button></div>`)
        this.controls.reset()
      }else s.notify('Reached '+place.name,'MapPin')
    })
    this.map=new Maps(world.data,this.places,s,()=>({player:this.player,peers:[...this.shared.peers.values()].map(a=>a.state.p),route:this.guide.path,visited:p.visited,north:p.north}))
    this.controls=new Controls(world.renderer.domElement,{
      mode:()=>s.active?'modal':this.home?'home':this.player.flight?'photo':'play',
      action:(id,btn)=>this.action(id,btn),
      turn:(dx,dy)=>this.player.look(dx*.0052*p.sensitivity,dy*.0041*p.sensitivity*(p.invert?-1:1)),
      zoom:delta=>this.player.wheel(delta),
      blur:()=>{p.save();this.last=0}
    })
    s.node.addEventListener('input',e=>this.input(e.target as HTMLInputElement))
    s.node.addEventListener('submit',e=>{e.preventDefault();this.submit((e.target as HTMLFormElement).id)})
    const saved=Number(pinned())
    if(Number.isInteger(saved)&&stages[saved]){this.stage=saved;s.tour(saved)}
    s.profile(p.outfit,p.name)
    world.setQuality(p.quality)
    this.sky()
    this.show()
    window.addEventListener('resize',()=>{world.resize();this.lastUI=-1})
    window.addEventListener('pagehide',()=>{p.save();this.shared.disconnect()})
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){cancelAnimationFrame(this.raf);this.raf=0;this.last=0}
      else if(!this.raf)this.raf=requestAnimationFrame(this.frame)
    })
    this.frame=this.frame.bind(this)
    const landing=new URLSearchParams(location.search).get('place')
    const start=this.places.find(q=>q.id===landing)
    if(start)this.enter(start)
  }
  onSocial(event:string){
    const n=this.shared,s=this.shell
    el('online-count').textContent=String(n.count)
    el('signal').classList.toggle('on',n.online)
    const roster=document.querySelector<HTMLElement>('.live')!
    roster.title=n.online?n.count+' in '+n.room:'Solo · Join a shared campus'
    if(event==='offline')s.notify('Room unavailable. You can keep exploring solo.','Info',4000)
    if(event==='welcome')s.notify('Joined '+n.room,'Users')
    if(s.active==='people'&&['welcome','status','roster','offline'].includes(event))people(s,n)
    if(!n.online&&['chat','notes'].includes(s.active))this.close()
    if(event==='chat'||event==='notes'){
      if(['chat','notes'].includes(s.active))messages(n,s.active==='notes')
      else if(event==='chat'){
        const m=n.messages.at(-1)
        if(!m)return
        const bubble=document.createElement('button')
        bubble.dataset.do='chat';bubble.textContent=m.name+' · '+m.text.slice(0,85)
        const area=el('say');area.append(bubble)
        if(area.childElementCount>3)area.firstChild?.remove()
        setTimeout(()=>bubble.remove(),6200)
      }
    }
    if(event==='scores'&&s.active==='journal'&&this.tab==='Scores')this.action('scores')
  }
  sky(){
    const t=this.user.time,w=this.user.weather
    this.minute=Math.floor(t*60)
    this.world.sky.set(t,w);this.shell.time(t,w)
    if(this.shell.active==='time'){
      el('clock-face').innerHTML=icon(weatherIcon(t,w),38)+'<b>'+displayHour(t)+'</b>'
      const slider=el<HTMLInputElement>('hours')
      if(this.user.liveTime)slider.value=String(t)
    }
  }
  show(){
    const flight=this.player.flight
    el('home').hidden=!this.home
    el('hud').hidden=this.home||flight||this.hidden
    el('photo-ui').hidden=!flight||this.hidden
    el('corner-credit').hidden=this.hidden
    el('unhide').hidden=!this.hidden
    el('stats').hidden=!this.user.counter||this.hidden
    el('world').style.cursor=this.home?'default':'grab'
    this.avatar.root.visible=!this.home&&(flight||this.player.actualZoom>.75)
    this.guide.marks.visible=!flight&&!this.home&&!!this.guide.goal&&!this.hidden
    el('ride').innerHTML=icon(this.player.bike?'Footprints':'Bike',21)+'<span>'+(this.player.bike?'Walk':'Cycle')+'</span>'+key('F')
    el('ride').setAttribute('aria-label',this.player.bike?'Get off bicycle':'Get on bicycle')
    el('ride').setAttribute('aria-pressed',String(this.player.bike))
    document.querySelector('[data-do="view"]')?.setAttribute('aria-pressed',String(this.player.zoom===0))
    const sound=document.querySelector('.sound')!
    sound.innerHTML=icon(this.sound.enabled?'Volume2':'VolumeX')
    sound.setAttribute('aria-pressed',String(this.sound.enabled))
    this.shell.profile(this.user.outfit,this.user.name)
  }
  close(){
    this.map.context?.abort()
    this.shell.close();this.controls.reset()
    if(!this.home)el('world').focus({preventScroll:true})
    this.show()
    this.lastUI=-1;this.lastModal=-1
  }
  enter(place=this.places[0],panorama=false){
    const fresh=this.home
    this.home=false;this.hidden=false
    this.player.photo(this.world.camera,false)
    this.guide.clear()
    if(place.level||place.room)this.player.bike=false
    this.player.travel(panorama&&place.id==='dome'?{at:front(-3.7,64),look:front(-3.5,15)}:place)
    if(place.id==='dome')this.player.pitch=panorama?.06:-.073
    this.close()
    this.discover(place,false)
    this.shell.transition()
    this.world.sky.span=0
    this.hintTime=fresh?this.t+11:this.t+3
    if(fresh&&document.body.classList.contains('touch'))this.shell.notify('Move with the stick. Drag to look around.','Hand',4000)
    if(fresh&&new URLSearchParams(location.search).has('room'))people(this.shell,this.shared)
  }
  discover(place:Place,notify=true){
    if(this.user.visited.has(place.id))return
    this.user.visited.add(place.id)
    this.user.save()
    if(notify)this.shell.notify('Discovered '+place.name,'Star',1750)
  }
  near(){return nearestPlace(this.places,this.player.p,this.player.level,this.world.land)}
  input(target:HTMLInputElement){
    const p=this.user
    const n=Number(target.value)
    if(!Number.isFinite(n))return
    if(target.id==='hours'){
      p.liveTime=false;p.hour=n;this.sky()
      document.querySelector('[data-do="live-time"]')?.setAttribute('aria-checked','false')
      document.querySelectorAll('[data-do="preset"]').forEach(b=>b.setAttribute('aria-pressed','false'))
    }else if(target.id==='volume'){
      p.volume=this.sound.volume=n;this.sound.gain()
      el('volume-value').innerText=Math.round(n*100)+'%'
    }else if(target.id==='sensitivity'){
      p.sensitivity=n;el('sensitivity-value').innerText=n.toFixed(2)+'×'
    }else return
    p.save()
  }
  submit(form:string){
    const p=this.user
    if(form==='edit-form'){
      const value=el<HTMLInputElement>('batch').value
      if(value&&!/^\d{4}$/.test(value)){this.shell.notify('Enter a four-digit year or leave batch blank.','Info');return}
      p.name=el<HTMLInputElement>('name').value.trim().slice(0,24);p.batch=value
      p.outfit={...this.draft}
      const saved=p.save()
      release(this.avatar.root)
      this.avatar=new Avatar(this.world.scene,p.outfit)
      this.shared.updateProfile(p.profile)
      this.close()
      this.shell.notify(saved?'Avatar saved':'Avatar updated for this visit','UserRound')
    }else if(form==='join-form'){
      const value=el<HTMLInputElement>('room').value
      this.shared.join(value)
    }else if(form==='compose'){
      const field=el<HTMLInputElement>('message')
      if(this.shared.chat(field.value,this.shell.active==='notes'))field.value=''
      else this.shell.notify('Wait a moment before sending another message.','Info')
      field.focus()
    }
  }

  action(op:string,btn?:HTMLElement){
    const s=this.shell,p=this.user,m=this.player,n=this.shared,id=btn?.dataset.id||''
    if(['map','settings','profile','time','about','credits','controls','journal','trails','scores','place','people','notes','chat'].includes(op)){
      this.controls.reset()
      m.speed=0;m.vel=[0,0]
    }
    switch(op){
      case 'enter':this.enter(this.guide.destination(homePlaces[this.stage]),true);break
      case 'pin-start':{
        if(!this.home)return
        const remove=pinned()===String(this.stage)
        try{
          if(remove)localStorage.removeItem(startKey)
          else localStorage.setItem(startKey,String(this.stage))
          s.tour(this.stage)
          s.notify(remove?'Default cleared':'Next visit starts at '+stages[this.stage].name,'Star')
        }catch{s.notify('This browser cannot save a starting point','Info')}
        break
      }
      case 'surprise':{
        if(!this.home)return
        const fresh=this.places.filter(q=>!p.visited.has(q.id))
        const pool=fresh.length?fresh:this.places
        const pick=pool[Math.floor(Math.random()*pool.length)]
        this.map.selected=pick
        panels.placePanel(s,pick,p.visited.has(pick.id),true,this.places)
        break
      }
      case 'scene':case 'prev':case 'next':{
        this.stage=op==='scene'?Number(id):(this.stage+stages.length+(op==='prev'?-1:1))%stages.length
        s.tour(this.stage);s.transition();this.world.sky.span=0;break
      }
      case 'title':
        this.home=true;this.hidden=false;n.disconnect();m.photo(this.world.camera,false);this.guide.clear()
        this.controls.running=false;document.querySelector('.run')?.classList.remove('active')
        m.bike=false;m.zoom=4.5;m.travel(this.places[0]);this.close();s.transition();break
      case 'settings':panels.settings(s,p,this.sound,!this.home);break
      case 'about':panels.aboutPanel(s);break
      case 'controls':panels.controlsPanel(s);break
      case 'credits':panels.creditsPanel(s,!this.home);break
      case 'licenses':this.licenses();break
      case 'extract':download(new Blob([JSON.stringify(this.world.dataSource)],{type:'application/json'}),'goa-osm.json');break
      case 'close':this.close();break
      case 'hide':this.hidden=!this.hidden;this.show();break
      case 'quality':
        p.quality=id as Quality;this.world.setQuality(p.quality)
        document.querySelectorAll<HTMLElement>('[data-do="quality"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===id)))
        p.save();break
      case 'north':case 'people-toggle':case 'stats':case 'invert':{
        const k=op==='stats'?'counter':op==='people-toggle'?'people':op
        p[k]=!p[k];btn?.setAttribute('aria-checked',String(p[k]))
        p.save();this.show()
        if(!btn&&op==='north')s.notify(p.north?'Minimap faces north':'Minimap follows your heading','Compass')
        break
      }
      case 'time':panels.timePanel(s,p);break
      case 'preset':case 'weather':case 'live-time':
        if(op==='live-time')p.liveTime=!p.liveTime
        else if(op==='weather')p.weather=id as Weather
        else{p.hour=Number(id);p.liveTime=false}
        this.sky();p.save();panels.timePanel(s,p);break
      case 'fullscreen':
        (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).then(()=>this.close()).catch(()=>s.notify('Fullscreen is unavailable in this view.','Info'));break
      case 'audio':
        if(!this.sound.set(!this.sound.enabled))s.notify('Sound is unavailable on this device.','Info')
        btn?.setAttribute('aria-checked',String(this.sound.enabled));this.show();break
      case 'profile':this.draft={...p.outfit};panels.chooseOutfit(s,p,this.draft,n.online);break
      case 'swatch':{
        const [k,i]=id.split('-')
        this.draft[k as keyof Outfit]=Number(i);panels.updateOutfit(this.draft);break
      }
      case 'random':
        for(const [k,v] of Object.entries({tone:5,hair:4,shirt:8,bag:4}))this.draft[k as keyof Outfit]=Math.floor(Math.random()*v)
        panels.updateOutfit(this.draft);break
      case 'map':this.map.open(this.home?this.guide.destination(homePlaces[this.stage]):this.guide.goal||this.near().place);break
      case 'filter':this.map.filter(id);break
      case 'select':this.map.select(this.guide.destination(id));break
      case 'fit':this.map.fit();break
      case 'in':case 'out':this.map.zoomBy(op==='in'?1.48:1/1.48);break
      case 'locate':this.map.locate();break
      case 'travel':this.enter(this.map.selected);break
      case 'walk-to':case 'route':{
        const target=op==='walk-to'?this.guide.destination(id):this.map.selected
        if(this.home)this.enter()
        this.close();this.guide.clear()
        this.guide.setGoal(target)
        if(this.guide.noRoute)s.notify('Showing the direct bearing. Move into an open area for a path.','Info')
        break
      }
      case 'place':case 'stage-place':case 'stamp':{
        const place=op==='stamp'?this.guide.destination(id):this.home?this.guide.destination(homePlaces[this.stage]):this.near().place
        this.map.selected=place
        panels.placePanel(s,place,p.visited.has(place.id),this.home,this.places);break
      }
      case 'show-map':this.map.open(this.map.selected,true);break
      case 'journal':case 'trails':case 'scores':case 'book':
        this.tab=op==='book'?id:op==='trails'?'Trails':op==='scores'?'Scores':'Passport'
        panels.book(s,p,this.places,this.tab,n,!!this.guide.active);break
      case 'start-trail':
        this.close();this.guide.start(trails.find(t=>t.id===id)!);s.transition();this.world.sky.span=0;this.sound.bell()
        this.discover(this.guide.destination(this.guide.active!.trail.start),false);break
      case 'cancel':
        if(this.guide.goal){
          const trail=this.guide.active
          this.guide.clear();if(s.active)this.close()
          s.notify(trail?'Trail stopped':'Directions cleared','Map')
        }
        break
      case 'run':this.controls.running=!this.controls.running;btn?.classList.toggle('active',this.controls.running);break
      case 'bike':if(m.stair||m.level!=='ground'){s.notify('Finish the stairs on foot.','Footprints');break}m.cycle();this.sound.bell();this.show()
        s.notify(m.bike?'Cycling · Steer left or right':'On foot',m.bike?'Bike':'Footprints',1350);break
      case 'jump':m.jump();break
      case 'wave':
        if(m.bike){this.sound.bell();s.notify('Ring ring!','Bike',990)}
        else m.gesture()
        break
      case 'biscuit':{
        const count=this.life.toss(m.p,m.yaw,this.t)
        if(count)this.sound.bark()
        s.notify(count?'Here they come!':'No dogs close by','Cookie',1700);break
      }
      case 'pet':{
        const {dog,d}=this.life.nearest(m.p)
        if(d>3.45)s.notify('Move closer or toss a biscuit with V.','PawPrint')
        else{dog.happy=this.t+3.3;m.gesture();this.sound.bark();p.dogs.add(dog.name);p.save();s.notify(dog.name+' says hello!','Heart')}
        break
      }
      case 'view':m.zoom=m.zoom===0?4.5:0;this.show();break
      case 'photo':
        this.close();m.photo(this.world.camera,!m.flight);this.hidden=false;this.show()
        this.world.sky.span=0;break
      case 'snap':this.photo();break
      case 'people':people(s,n);break
      case 'notes':case 'chat':conversations(s,n,op==='notes');break
      case 'leave':n.disconnect();this.close();s.notify('Exploring solo','UserRound');break
      case 'place-link':{
        const url=placeLink(location.href,this.map.selected.id)
        if(!url)break
        const copy=navigator.clipboard?.writeText?.(url)
        if(copy)copy.then(()=>s.notify('Place link copied. It opens on this server.','Copy',3000)).catch(()=>this.linkDialog(url,true))
        else this.linkDialog(url,true)
        break
      }
      case 'invite':{
        const url=new URL(location.href);url.searchParams.delete('place');url.searchParams.set('room',n.room)
        const copy=navigator.clipboard?.writeText?.(url.href)
        if(copy)copy.then(()=>s.notify('Link copied. Friends need access to this server.','Copy',3900)).catch(()=>this.linkDialog(url.href))
        else this.linkDialog(url.href)
        break
      }
      case 'mute':n.toggleMute(id);break
      case 'meet':{
        const peer=n.peers.get(id)
        if(!peer)return
        const {level,p:pos}=peer.state,land=this.world.land
        const q=level==='ground'?land.clearPoint([pos[0]-1.84,pos[1]+2.75],1.15)
          :land.gallery(level).lines.flat().filter(p=>distance(p,pos)>.86).sort((a,b)=>distance(a,pos)-distance(b,pos))[0]
        if(!q||!land.deckClear(level,q,.45)){s.notify('Try meeting at a nearby landmark.','MapPin');break}
        if(level!=='ground')m.bike=false
        m.travel({at:q,look:pos,level});this.guide.clear();this.close();s.transition();break
      }
    }
  }
  linkDialog(url:string,place=false){
    this.shell.modal('link',place?'Place link':'Room link',`<p>Friends need access to the same server.</p><input type="text" readonly id="invite-url" value="${esc(url)}">`)
    el<HTMLInputElement>('invite-url').select()
  }
  async licenses(){
    const embedded=el('credits-data')?.textContent
    let text=embedded
    if(!text){
      try{text=await (await fetch('./third-party.txt')).text()}catch{text='See third-party.txt in the project package.'}
    }
    this.shell.modal('licenses','Licences','<pre>'+esc(text)+'</pre>','licenses')
  }
  photo(){
    if(!this.player.flight)return
    const w=this.world
    w.render([w.camera.position.x,w.camera.position.z],120,this.t,0)
    this.sound.note(1144,382,.091,.28)
    w.renderer.domElement.toBlob(blob=>{
      if(!blob){this.shell.notify('Photo could not be saved.','Info');return}
      download(blob,'BITS-Goa-'+Date.now()+'.png');this.user.photos++;this.user.save()
      this.shell.notify('Photo ready','Camera')
    },'image/png')
  }

  hud(){
    const m=this.player,{place,d}=this.near()
    const label=m.stair?m.stair.flight.name:d<place.radius*2.25?place.name:'Near '+place.name
    if(el('nearby').textContent!==label)el('nearby').textContent=label
    if(d<place.radius&&!this.shell.active&&!m.flight&&!m.stair&&arrived(m.land,m.p,m.level,place))this.discover(place)
    const nearDog=m.level==='ground'&&!m.stair?this.life.nearest(m.p):null
    el('dogs').hidden=!nearDog||nearDog.d>32
    const prompt=el('prompt')
    let nextPrompt=''
    if(nearDog&&nearDog.d<3.45)nextPrompt=key('R')+' Pet '+esc(nearDog.dog.name)
    else if(d<place.radius&&!m.stair&&arrived(m.land,m.p,m.level,place))nextPrompt=key('E')+' '+esc(place.name)+' info'
    if(nextPrompt!==this.lastPrompt){this.lastPrompt=nextPrompt;prompt.innerHTML=nextPrompt}
    prompt.hidden=!nextPrompt
    el('guide').style.opacity=this.t<this.hintTime&&!this.guide.goal?'1':'0'
    if(!this.hidden){
      this.guide.hud(this.world.camera)
      this.map.minimap(m.yaw)
    }
  }
  frame(now:number){
    if(document.hidden){this.raf=0;return}
    const w=this.world,m=this.player,cam=w.camera,p=this.user
    const dt=this.last?clamp((now-this.last)/1000,0,.1):0
    this.last=now;this.t+=dt
    if(p.liveTime&&Math.floor(p.time*60)!==this.minute)this.sky()
    if(this.home){
      const target=w.lobby(this.stage,this.reduced?0:this.t)
      this.life.update(dt,this.t,m.p,cam,p.people)
      w.render(target,158,this.t,dt)
    }else{
      const modal=!!this.shell.active
      if(!modal){
        const before=m.distance
        const riding=m.bike
        m.step(dt,this.controls.read())
        if(riding!==m.bike)this.show()
        if(!m.flight){
          p.total+=m.distance-before
          if(m.bike)p.cycled+=m.distance-before
          this.guide.tick(dt)
        }
      }
      m.camera(cam,dt)
      this.avatar.root.visible=m.flight||m.actualZoom>.75
      if(this.avatar.root.visible)this.avatar.animate(m,this.t)
      this.guide.marks.visible=!m.flight&&!this.hidden&&this.guide.path.length>1&&!m.stair
      this.shared.update(this.t,dt,cam)
      if(!modal||this.t-this.lastModal>=.066){
        if(modal)this.lastModal=this.t
        else this.life.update(dt,this.t,m.p,cam,p.people)
        w.render(m.flight?[cam.position.x,cam.position.z]:m.p,m.flight?140:65,this.t,dt)
      }
      if(!modal&&this.t-this.lastUI>.08&&!m.flight){this.hud();this.lastUI=this.t}
      if(this.t-this.lastSave>12){p.save();this.lastSave=this.t}
    }
    const {x:ex,y:ey,z:ez}=cam.position
    this.sound.update(this.t,p.weather,w.sky.night,m,w.land.insideBuilding(ex,ey,ez),w.land.sheltered(ex,ey,ez))
    if(!this.fpsStart)this.fpsStart=now
    this.ticks++
    if(now-this.fpsStart>=1000){
      if(p.counter){
        const info=w.renderer.info.render
        el('stats').textContent=`${Math.round(this.ticks*1000/(now-this.fpsStart))} fps · ${info.calls} draws · ${Math.round(info.triangles/1000)}k triangles`
      }
      this.fpsStart=now;this.ticks=0
    }
    this.raf=requestAnimationFrame(this.frame)
  }
}
