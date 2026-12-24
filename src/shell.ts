import {credit,el,esc,icon,key,portrait,round,weatherIcon, type Icon} from './view.ts'
import {displayHour,type Weather} from './sky.ts'
import {landing,showScene} from './landing.ts'
import type {Outfit} from './avatar.ts'

export class Shell{
  node:HTMLElement
  active=''
  returnFocus:HTMLElement|null=null
  timer=0
  constructor(host:HTMLElement){
    this.node=host
    host.innerHTML=`
      ${landing()}
      <div id="hud" hidden>
        <div id="overlay-labels"></div>
        <div class="hud-top">
          <button id="place" data-do="place"><span class="pin">${icon('MapPin',19)}</span>
            <span><strong id="nearby"></strong><small id="local"></small></span>${icon('ChevronRight',15)}</button>
          <div class="bar dark-buttons">
            <button class="pill live" data-do="people" title="Visitors" aria-label="Visitors"><i id="signal"></i>${icon('Users',17)}<span id="online-count">1</span></button>
            ${round('chat','Campus chat (Enter)','MessageCircle','hide-touch')}
            ${round('journal','Passport and trails (J)','Trophy','journal')}
            ${round('photo','Photo mode (P)','Camera','hide-touch')}
            ${round('time','Time and weather (T)','Sun','hide-small weather')}
            ${round('settings','Menu (Esc)','Menu')}
          </div>
        </div>
        <div id="mission" hidden></div>
        <div id="route-pin" hidden></div>
        <div id="say" aria-live="polite"></div>
        <button id="radar" data-do="map" title="Open campus map (M)" aria-label="Open campus map"><canvas id="mini"></canvas>
        <span>${icon('Map',15)} Map ${key('M')}</span></button>
        <div id="prompt" class="desktop" hidden></div>
        <div id="guide" class="desktop">
          <span>${key('WASD')} Move</span><span>Drag to look</span><span>${key('Shift')} Run</span><span>${key('Space')} Jump</span>
        </div>
        <div class="actionset dark-buttons">
          <div id="dogs" hidden>${round('pet','Pet dog (R)','PawPrint')}${round('biscuit','Toss biscuit (V)','Cookie')}</div>
          <button id="ride" class="pill" data-do="bike">${icon('Bike',21)}<span>Cycle</span>${key('F')}</button>
          ${round('view','Switch camera (C)','Eye','hide-touch')}
          ${round('wave','Wave (G)','Hand','hide-touch')}
          ${round('jump','Jump','CircleArrowUp','touch-only jump')}
          ${round('run','Toggle running','PersonStanding','touch-only run')}
        </div>
        <div id="stick" class="touch-only" aria-label="Drag to move"><i id="thumb"></i></div>
      </div>
      <div id="photo-ui" hidden>
        <div class="photo-top bar dark-buttons"><span>${icon('Camera',19)} Photo mode</span>${round('photo','Exit photo mode','X')}</div>
        <div class="shutter"><div>${round('descend','Fly down','ChevronLeft','touch-only down') }
          <button class="capture" data-do="snap" title="Save a photo (Space)" aria-label="Save a photo"></button>
          ${round('ascend','Fly up','ChevronRight','touch-only up')}</div>
          <span class="desktop">WASD to fly · Q / E down &amp; up · Scroll to zoom · Space to save</span></div>
        <div id="fly-stick" class="touch-only" aria-label="Drag to fly"><i></i></div>
      </div>
      <div id="corner-credit">${credit}</div>
      <div id="stats" hidden></div>
      <div id="fade"></div>
      <div id="backdrop" hidden>
        <section id="panel" role="dialog" aria-modal="true" aria-labelledby="panel-title" tabindex="-1"></section>
      </div>
      <div id="toast" role="status" hidden></div>
      <button id="unhide" hidden class="round" data-do="hide" aria-label="Show controls">${icon('Eye')}</button>`
    this.tour(0)
  }
  tour(index:number){
    showScene(index)
  }
  profile(o:Outfit,name:string){
    el('custom').innerHTML=portrait(o)+`<span>${name?esc(name):'Customise avatar'}</span>${icon(name?'Pencil':'ChevronRight',16)}`
  }
  time(h:number,w:Weather){
    const symbol=weatherIcon(h,w)
    el('time-btn').innerHTML=`${icon(symbol,19)} ${displayHour(h)} <i></i> <span>${w}</span>`
    this.node.querySelector('.weather')!.innerHTML=icon(symbol)
    el('local').textContent=displayHour(h)+'  ·  '+w
  }
  modal(name:string,title:string,body:string,cls='',stamp='BITS Goa'){
    if(!this.active)this.returnFocus=document.activeElement as HTMLElement
    this.active=name
    const panel=el('panel')
    panel.className=cls
    panel.innerHTML=`<header class="modal-header"><div><small class="kicker">${esc(stamp)}</small><h2 id="panel-title">${esc(title)}</h2></div>
      ${round('close','Close (Esc)','X','soft')}</header><div class="panel-body">${body}</div>`
    el('backdrop').hidden=false
    panel.focus({preventScroll:true})
    el('home').inert=el('hud').inert=true
  }
  close(){
    if(!this.active)return
    this.active=''
    el('backdrop').hidden=true
    el('panel').innerHTML=''
    el('home').inert=el('hud').inert=false
    if(this.returnFocus?.isConnected)this.returnFocus.focus({preventScroll:true})
    this.returnFocus=null
  }
  notify(msg:string,symbol:Icon='Check',duration=2600){
    const toast=el('toast')
    window.clearTimeout(this.timer)
    toast.innerHTML=icon(symbol,19)+`<span>${esc(msg)}</span>`
    toast.hidden=false
    this.timer=window.setTimeout(()=>{toast.hidden=true},duration)
  }
  transition(){
    if(!el('fade').animate)return
    el('fade').animate([{opacity:.8},{opacity:0}],{duration:370,easing:'ease-out'})
  }
}
