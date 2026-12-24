import type {Floor} from './levels.ts'
import * as T from 'three'
import {Avatar,release,type Pose,type Outfit} from './avatar.ts'
import {angleDelta,approach,distance,lerp,type Point} from './geo.ts'
import {el,esc} from './view.ts'
export interface Profile{name:string;batch:string;outfit:Outfit}
export interface Message{id:string;name:string;text:string}
export interface Score{id:string;name:string;seconds:number;trail:string}
interface Visitor extends Profile,Pose {id:string;level:Floor}
interface Peer {state:Visitor;target:Visitor;avatar:Avatar;tag:HTMLElement;tagSpan:HTMLSpanElement;speaking?:number}
const tagVec=new T.Vector3()
export function campusEndpoint(page:string,room:string){
  const url=new URL('/campus',page)
  if(!['http:','https:'].includes(url.protocol))throw Error('Offline campus')
  url.protocol=url.protocol==='https:'?'wss:':'ws:'
  url.searchParams.set('room',room)
  return url.href
}
const round=(n:number)=>Math.round(n*100)/100
function sendPose(v:Pose & {level?:Floor}){
  return {level:v.level??'ground',p:v.p.map(round),heading:round(Math.atan2(Math.sin(v.heading),Math.cos(v.heading))),h:round(v.h),phase:round(v.phase%(Math.PI*2)),speed:round(v.speed),bike:v.bike,air:round(v.air),wave:round(v.wave)}
}
export class Shared {
  peers=new Map<string,Peer>()
  messages:Message[]=[]
  notes:Message[]=[]
  scores:Score[]=[]
  id=''
  room='campus'
  ws:WebSocket|null=null
  status:'solo'|'connecting'|'connected'='solo'
  scene:T.Scene
  sync:(change:string)=>void
  next=0
  profile:Profile
  player:Pose
  lastChat=0
  lastData=''
  private retry=0
  private retryTimer=0
  private heartbeat=0
  private deadline=0
  private dropped=false
  muted=new Set<string>()
  constructor(scene:T.Scene,profile:Profile,player:Pose,sync:(change:string)=>void){
    this.scene=scene;this.sync=sync;this.profile=profile;this.player=player
    const hint=new URLSearchParams(location.search).get('room')?.toLowerCase()
    if(hint&&/^[a-z0-9-]{1,30}$/.test(hint))this.room=hint
    if(typeof window!=='undefined')window.addEventListener('online',()=>{if(this.dropped&&this.status==='solo')this.join(this.room)})
  }
  get count(){return this.peers.size+1}
  get online(){return this.status==='connected'}
  get supported(){return location.protocol==='http:'||location.protocol==='https:'}
  join(name:string){
    if(!this.supported||this.status!=='solo')return
    this.room=name.toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,30)||'campus'
    this.retry=0
    this.open()
  }
  private open(){
    this.status='connecting';this.sync('status')
    let sock:WebSocket
    try{sock=new WebSocket(campusEndpoint(location.href,this.room))}
    catch{this.status='solo';this.sync('offline');return}
    this.ws=sock
    this.deadline=window.setTimeout(()=>{if(this.ws===sock&&!this.online)sock.close()},9500)
    sock.onopen=()=>{if(this.ws===sock)this.send({type:'join',...this.profile,room:this.room,...sendPose(this.player)})}
    sock.onmessage=e=>{
      if(this.ws!==sock)return
      if(e.data==='pong'){window.clearTimeout(this.deadline);return}
      const data=JSON.parse(e.data)
      if(data.type==='hello'){
        window.clearTimeout(this.deadline)
        this.retry=0;this.next=0;this.lastData=''
        this.heartbeat=window.setInterval(()=>{
          if(this.ws!==sock||sock.readyState!==WebSocket.OPEN)return
          sock.send('ping')
          this.deadline=window.setTimeout(()=>{if(this.ws===sock)sock.close()},12300)
        },25000)
        this.id=data.id;this.room=data.room
        this.status='connected';this.dropped=false
        this.scores=data.scores;this.notes=data.notes
        data.peers.forEach((p:Visitor)=>this.add(p))
        this.sync('welcome')
      }else if(data.type==='move'){
        const peer=this.peers.get(data.id)
        if(peer)Object.assign(peer.target,data)
      }else if(data.type==='arrive'){
        this.add(data.peer);this.sync('roster')
      }else if(data.type==='leave'){
        this.remove(data.id);this.sync('roster')
      }else if(data.type==='chat'&&!this.muted.has(data.id)){
        this.messages.push(data);this.messages=this.messages.slice(-75)
        const p=this.peers.get(data.id)
        if(p){p.tagSpan.textContent=data.text;p.speaking=performance.now()+5600}
        this.sync('chat')
      }else if(data.type==='notes'){this.notes=data.notes.filter((m:Message)=>!this.muted.has(m.id));this.sync('notes')}
      else if(data.type==='scores'){this.scores=data.scores;this.sync('scores')}
    }
    sock.onclose=event=>{
      if(this.ws!==sock)return
      this.clearTimers()
      const recover=this.online||this.retry>0
      this.ws=null
      this.id=''
      for(const id of this.peers.keys())this.remove(id)
      if(recover&&this.retry<5&&![1008,1013].includes(event.code)){
        const delay=Math.min(8000,550*2**this.retry++)+Math.random()*320
        this.status='connecting'
        this.retryTimer=window.setTimeout(()=>this.open(),delay)
        this.sync('status')
      }else{this.disconnect();this.dropped=recover;this.sync('offline')}
    }
  }
  add(v:Visitor){
    this.remove(v.id)
    const tag=document.createElement('div')
    tag.className='nametag'
    tag.innerHTML=`<span></span><b>${esc(v.name)}${v.batch?' · '+esc(v.batch):''}</b>`
    el('overlay-labels').append(tag)
    const tagSpan=tag.querySelector('span')!
    this.peers.set(v.id,{state:{...v},target:v,avatar:new Avatar(this.scene,v.outfit),tag,tagSpan})
  }
  remove(id:string){
    const p=this.peers.get(id)
    if(!p)return
    release(p.avatar.root);p.tag.remove();this.peers.delete(id)
  }
  updateProfile(p:Profile){this.profile=p;this.send({type:'profile',...p})}
  send(msg:object){
    if(this.ws?.readyState===WebSocket.OPEN)this.ws.send(JSON.stringify(msg))
  }
  chat(text:string,note=false){
    const now=Date.now()
    if(!this.online||!text.trim()||now-this.lastChat<710)return false
    this.send({type:note?'note':'chat',text:text.trim().slice(0,180)})
    this.lastChat=now
    return true
  }
  private clearTimers(){
    window.clearTimeout(this.retryTimer)
    window.clearInterval(this.heartbeat)
    window.clearTimeout(this.deadline)
  }
  disconnect(){
    this.clearTimers()
    this.retry=0;this.dropped=false
    const socket=this.ws
    this.ws=null;this.id='';this.status='solo'
    if(socket)socket.close()
    for(const id of this.peers.keys())this.remove(id)
    this.messages=[];this.notes=[];this.scores=[];this.muted.clear()
    this.sync('status')
  }
  toggleMute(id:string){
    if(this.muted.has(id))this.muted.delete(id)
    else{
      this.muted.add(id)
      this.messages=this.messages.filter(m=>m.id!==id)
      this.notes=this.notes.filter(n=>n.id!==id)
      const peer=this.peers.get(id)
      if(peer)peer.tagSpan.textContent=''
    }
    this.sync('roster')
  }
  update(t:number,dt:number,cam:T.PerspectiveCamera){
    if(!this.online)return
    if(t>=this.next){
      const data=JSON.stringify({type:'move',...sendPose(this.player)})
      if(data!==this.lastData&&this.ws?.readyState===WebSocket.OPEN){
        this.ws.send(data);this.lastData=data
      }
      this.next=t+.071
    }
    for(const {state:s,target:q,avatar,tag,tagSpan,speaking} of this.peers.values()){
      const k=distance(s.p,q.p)>13?1:1-Math.exp(-dt*15)
      s.p=lerp(s.p,q.p,k)
      s.h=approach(s.h,q.h,15,dt)
      s.level=q.level;s.air=q.air;s.bike=q.bike;s.speed=q.speed;s.wave=q.wave
      s.heading+=angleDelta(s.heading,q.heading)*k
      s.phase+=angleDelta(s.phase,q.phase)*k
      const d=distance([cam.position.x,cam.position.z],s.p)
      avatar.root.visible=d<220
      if(avatar.root.visible)avatar.animate(s,t)
      const pt=tagVec.set(s.p[0],s.h+2.42,s.p[1]).project(cam)
      tag.hidden=d>58||pt.z>=1||pt.z<0||Math.abs(pt.x)>1||Math.abs(pt.y)>1
      if(!tag.hidden)tag.style.transform=`translate(${(pt.x+1)*innerWidth*.5}px,${(1-pt.y)*innerHeight*.5}px) translate(-50%,-100%)`
      if(speaking&&performance.now()>speaking)tagSpan.textContent=''
    }
  }
}
