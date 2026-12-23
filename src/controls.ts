import type {Axes} from './motion.ts'
import {distance,clamp,type Point} from './geo.ts'
import {el} from './view.ts'

const shortcuts:Record<string,string>={
  KeyM:'map',KeyC:'view',KeyP:'photo',KeyT:'time',KeyE:'place',KeyF:'bike',KeyB:'bike',
  KeyH:'hide',KeyO:'people',KeyR:'pet',KeyV:'biscuit',KeyG:'wave',KeyL:'scores',
  KeyJ:'journal',KeyY:'north',KeyN:'notes',KeyX:'cancel',KeyZ:'trails',Backquote:'stats',
  Slash:'controls',Space:'jump',Enter:'chat',Escape:'settings'
}
export type Mode='home'|'play'|'photo'|'modal'
interface Handler{
  mode:()=>Mode
  action:(name:string,node?:HTMLElement)=>void
  turn:(dx:number,dy:number)=>void
  zoom:(delta:number)=>void
  blur:()=>void
}
export class Controls{
  keys=new Set<string>()
  drag=new Map<number,Point>()
  running=false
  move:Point=[0,0]
  touchRise=0
  sticks:HTMLElement[]
  constructor(canvas:HTMLCanvasElement,listener:Handler){
    const {action,mode,zoom,turn}=listener
    this.sticks=[el('stick'),el('fly-stick')]
    const keyboard=(e:KeyboardEvent)=>{
      if(e.key==='Tab'&&mode()==='modal'){
        const items=Array.from(el('panel').querySelectorAll<HTMLElement>('button:not(:disabled),input,textarea,a,select,[tabindex="0"]')).filter(n=>n.offsetWidth>0&&!n.hasAttribute('hidden'))
        if(!items.length)return
        const first=items[0],last=items[items.length-1]
        if(e.shiftKey&&[first,el('panel')].includes(document.activeElement as HTMLElement)){last.focus();e.preventDefault()}
        else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault()}
        return
      }
      if(e.code==='Escape'){
        e.preventDefault()
        if(!e.repeat&&mode()!=='home')action(mode()==='modal'?'close':mode()==='photo'?'photo':'settings')
        return
      }
      if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||mode()==='modal')return
      const target=e.target as HTMLElement
      if(target?.matches?.('textarea,select,input,[contenteditable="true"]'))return
      if(target?.closest?.('button,a')&&['Enter','Space'].includes(e.code))return
      if(mode()==='home'){
        const home:Record<string,string>={Enter:'enter',Space:'enter',ArrowRight:'next',ArrowLeft:'prev',KeyM:'map',KeyT:'time',Slash:'controls'}
        if(home[e.code]){e.preventDefault();if(!e.repeat)action(home[e.code])}
        return
      }
      if(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyQ','ShiftLeft','ShiftRight','KeyE'].includes(e.code)){
        e.preventDefault()
        if(e.code!=='KeyE'||mode()==='photo'){this.keys.add(e.code);return}
      }
      const op=mode()==='photo'?({KeyP:'photo',Space:'snap',KeyH:'hide'} as Record<string,string>)[e.code]:shortcuts[e.code]
      if(op){e.preventDefault();if(!e.repeat)action(op)}
    }
    window.addEventListener('keydown',keyboard)
    window.addEventListener('keyup',e=>this.keys.delete(e.code))
    window.addEventListener('blur',()=>{this.reset();listener.blur()})
    document.addEventListener('visibilitychange',()=>{if(document.hidden){this.reset();listener.blur()}})
    el('ui').addEventListener('click',e=>{
      const target=e.target as HTMLElement
      if(target===el('backdrop')){action('close');return}
      const button=target.closest<HTMLElement>('[data-do]')
      if(!button||button.matches(':disabled'))return
      if(button.matches('button')&&e.detail>0)button.blur()
      action(button.dataset.do!,button)
    })
    const playing=()=>mode()==='play'||mode()==='photo'
    canvas.addEventListener('wheel',e=>{
      if(!playing())return
      e.preventDefault()
      zoom(Math.sign(e.deltaY)*clamp(Math.abs(e.deltaY)*.014,.3,1.55))
    },{passive:false})
    canvas.addEventListener('contextmenu',e=>e.preventDefault())
    canvas.addEventListener('pointerdown',e=>{
      if(!playing())return
      canvas.focus({preventScroll:true})
      if(e.pointerType==='touch')document.body.classList.add('touch')
      canvas.setPointerCapture(e.pointerId)
      this.drag.set(e.pointerId,[e.clientX,e.clientY])
    })
    canvas.addEventListener('pointermove',e=>{
      if(!this.drag.has(e.pointerId)||!playing())return
      const p=this.drag.get(e.pointerId)!,q:Point=[e.clientX,e.clientY]
      if(this.drag.size===2){
        const other=[...this.drag.entries()].find(([id])=>id!==e.pointerId)![1]
        zoom((distance(other,p)-distance(other,q))*.022)
      }else turn(q[0]-p[0],q[1]-p[1])
      this.drag.set(e.pointerId,q)
    })
    for(const type of ['pointerup','pointercancel','lostpointercapture'] as const)canvas.addEventListener(type,e=>this.drag.delete(e.pointerId))
    for(const stick of this.sticks){
      let id=-1
      const move=(e:PointerEvent)=>{
        if(e.pointerId!==id)return
        const r=stick.getBoundingClientRect(),radius=r.width*.335
        let x=e.clientX-r.left-r.width/2,z=r.top+r.height/2-e.clientY
        const f=Math.max(radius,Math.hypot(x,z))
        x=x/f;z=z/f
        stick.firstElementChild!.setAttribute('style',`transform:translate(${x*radius}px,${-z*radius}px)`)
        this.move=[Math.abs(x)>.09?x:0,Math.abs(z)>.09?z:0]
      }
      stick.addEventListener('pointerdown',e=>{id=e.pointerId;stick.setPointerCapture(id);move(e)})
      stick.addEventListener('pointermove',move)
      stick.addEventListener('lostpointercapture',e=>{
        if(id===e.pointerId){id=-1;this.move=[0,0];stick.firstElementChild!.removeAttribute('style')}
      })
    }
    for(const op of ['ascend','descend']){
      const target=document.querySelector<HTMLElement>('[data-do="'+op+'"]')!
      target.addEventListener('pointerdown',e=>{target.setPointerCapture(e.pointerId);this.touchRise=op==='ascend'?1:-1})
      target.addEventListener('lostpointercapture',()=>{this.touchRise=0})
    }
    if(navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches)document.body.classList.add('touch')
  }
  read():Axes{
    const held=(...codes:string[])=>Number(codes.some(c=>this.keys.has(c)))
    return {
      x:clamp(this.move[0]+held('KeyD')-held('KeyA'),-1,1),
      z:clamp(this.move[1]+held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),-1,1),
      turn:held('ArrowRight')-held('ArrowLeft'),
      rise:clamp(this.touchRise+held('KeyE')-held('KeyQ'),-1,1),
      fast:this.running||!!held('ShiftLeft','ShiftRight')
    }
  }
  reset(){
    this.keys.clear();this.move=[0,0];this.touchRise=0;this.drag.clear()
    for(const s of this.sticks)s.firstElementChild!.removeAttribute('style')
  }
}
