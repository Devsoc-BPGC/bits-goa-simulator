import type {Weather} from './sky.ts'
import type {Pose} from './avatar.ts'

// All sounds are synthesized locally after a user gesture.
export class Soundscape {
  ctx?:AudioContext
  master?:GainNode
  air?:GainNode
  wind?:BiquadFilterNode
  noise?:AudioBuffer
  enabled=false
  volume=.53
  nextBird=0
  step=0
  set(enabled:boolean){
    if(enabled&&!this.ctx){
      if(!window.AudioContext)return false
      const ac=this.ctx=new AudioContext()
      this.master=ac.createGain()
      this.master.gain.value=0;this.master.connect(ac.destination)
      this.air=ac.createGain();this.air.gain.value=.13;this.air.connect(this.master)
      this.wind=ac.createBiquadFilter();this.wind.type='lowpass'
      this.wind.frequency.value=660;this.wind.Q.value=.3;this.wind.connect(this.air)
      const buf=this.noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
      const data=buf.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
      const loop=ac.createBufferSource()
      loop.buffer=buf;loop.loop=true;loop.connect(this.wind);loop.start()
    }
    this.enabled=enabled
    if(enabled)this.ctx?.resume().catch(()=>{})
    this.gain()
    if(enabled)this.chime()
    return true
  }
  gain(){this.master?.gain.setTargetAtTime(this.enabled?this.volume*.42:0,this.ctx!.currentTime,.04)}
  note(freq:number,end:number,sec:number,level:number,delay=0){
    if(!this.ctx||!this.enabled)return
    const ac=this.ctx,t=ac.currentTime+delay
    const o=ac.createOscillator(),g=ac.createGain()
    o.type='sine';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+sec*.86)
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+.012)
    g.gain.exponentialRampToValueAtTime(.0001,t+sec)
    o.connect(g);g.connect(this.master!);o.start(t);o.stop(t+sec+.035)
  }
  chime(){this.note(523,524,.41,.18);this.note(784,785,.58,.14,.093)}
  bell(){this.note(1280,1273,.54,.22);this.note(1918,1912,.64,.13,.06)}
  bark(){this.note(360,240,.08,.18);this.note(420,270,.09,.15,.11)}
  update(t:number,w:Weather,night:number,pose:Pose,indoor=false,sheltered=false){
    if(!this.ctx||!this.enabled)return
    const ac=this.ctx
    const freq=indoor?280:w==='Monsoon'?(sheltered?1150:5900):555+pose.speed*60+Math.sin(t*.39)*137
    const air=indoor?.04:w==='Monsoon'?(sheltered?.16:.24):.106+.035*Math.cos(.6*t)+.006*pose.speed
    this.wind!.frequency.setTargetAtTime(freq,ac.currentTime,.38)
    this.air!.gain.setTargetAtTime(air,ac.currentTime,.3)
    if(!indoor&&t>this.nextBird){
      const freq=night>.75?4300:2220+Math.random()*804
      this.note(freq,freq*1.31,.16,.046)
      this.note(freq*1.21,freq*.92,.21,.034,.15)
      this.nextBird=t+2+Math.random()*6
    }
    if(pose.speed>.35&&pose.air===0&&this.step!==Math.floor(pose.phase/Math.PI)){
      this.step=Math.floor(pose.phase/Math.PI)
      const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain()
      src.buffer=this.noise!;filter.type='lowpass';filter.frequency.value=pose.bike?2450:indoor?920:640
      g.gain.setValueAtTime(pose.bike?.104:indoor?.42:.56,ac.currentTime)
      g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+(pose.bike?.043:indoor?.11:.16))
      src.connect(filter);filter.connect(g);g.connect(this.master!);src.start(0,Math.random());src.stop(ac.currentTime+.2)
    }
  }
}
