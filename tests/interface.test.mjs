import {Window} from 'happy-dom'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {makeScene} from '../scripts/scene.mjs'
import {Simulator} from '../src/app.ts'
import {Preferences} from '../src/profile.ts'
import {World} from '../src/world.ts'
import {distance} from '../src/geo.ts'

test('menu, keyboard, touch, maps, weather, settings, passport and camera operate together',async t=>{
  const setup=makeScene()
  const win=new Window({url:'file:///offline.html',settings:{disableJavaScriptEvaluation:true,disableCSSFileLoading:true}})
  const {document}=win
  const globals={document,window:win,location:win.location,localStorage:win.localStorage,innerWidth:1240,innerHeight:755,devicePixelRatio:1,matchMedia:win.matchMedia.bind(win),requestAnimationFrame:()=>0}
  Object.assign(globalThis,globals)
  t.after(()=>{win.close();for(const k of Object.keys(globals))delete globalThis[k]})
  document.body.innerHTML='<canvas id="world"></canvas><div id="ui"></div>'
  const el=id=>document.getElementById(id)
  const original=document.createElement.bind(document)
  document.createElement=(name,...args)=>name==='canvas'?createCanvas(1,1):original(name,...args)
  const canvas=el('world')
  const renderer={domElement:canvas,info:{render:{calls:100,triangles:126000}},shadowMap:{},setPixelRatio(){},setSize(){},render(scene,cam){scene.updateMatrixWorld(true);cam.updateMatrixWorld(true)}}
  const w=Object.assign(Object.create(World.prototype),setup,{renderer,clips:[],animateDetails:setup.animate,dataSource:setup.data})
  const sim=new Simulator(w)
  document.createElement=original
  let now=1
  const step=(frames=1)=>{for(let i=0;i<frames;i++)sim.frame(now+=31)}
  const button=(id,name='',host=sim.shell.active?'#panel':sim.home?'#home':'#ui')=>document.querySelector(host+' [data-do="'+id+'"]'+(name?'[data-id="'+name+'"]':''))
  const click=(...args)=>{const b=button(...args);assert.ok(b,'button '+args);b.click()}
  const key=(code,event='keydown')=>win.dispatchEvent(new win.KeyboardEvent(event,{key:code,code,bubbles:true,cancelable:true}))
  step()
  assert.equal(el('home').hidden,false)
  click('scene','2')
  assert.equal(sim.stage,2)
  assert.equal(button('scene','2').getAttribute('aria-pressed'),'true')
  click('pin-start')
  assert.equal(win.localStorage.getItem('goa.home.start'),'2')
  click('pin-start')
  assert.equal(win.localStorage.getItem('goa.home.start'),null)
  click('surprise')
  assert.equal(sim.shell.active,'place')
  assert.ok(button('travel'))
  assert.ok(!sim.user.visited.has(sim.map.selected.id))
  click('close')
  click('scene','0')
  for(let i=0;i<5;i++){click('next');step();assert.equal(sim.stage,(i+1)%5)}
  click('profile')
  el('name').value='Goa Explorer';el('batch').value='2025'
  click('swatch','shirt-1')
  el('edit-form').dispatchEvent(new win.Event('submit',{bubbles:true,cancelable:true}))
  assert.equal(new Preferences().name,'Goa Explorer')
  assert.equal(new Preferences().outfit.shirt,1)
  click('time')
  click('weather','Monsoon')
  assert.equal(sim.world.sky.rain.visible,true)
  el('hours').value='20'
  el('hours').dispatchEvent(new win.Event('input',{bubbles:true}))
  assert.equal(new Preferences().hour,20)
  click('close')
  click('map')
  const map=el('chart')
  for(const [width,height] of [[790,570],[365,380]]){
    const bitmap=createCanvas(width,height)
    map.getContext=()=>bitmap.getContext('2d')
    Object.defineProperties(map,{clientWidth:{value:width,configurable:true},clientHeight:{value:height,configurable:true}})
    sim.map.draw()
    assert.ok(sim.map.pins.length>17&&sim.map.pins.length<sim.places.length)
    assert.ok(sim.map.pins.some(pin=>pin.place===sim.map.selected))
    assert.equal(bitmap.getContext('2d').getImageData(10,10,1,1).data[3],255)
  }
  click('filter','Indoors')
  assert.ok(el('places').children.length>40)
  click('select','lib-upper')
  assert.ok(sim.map.zoom>=10)
  assert.match(el('map-detail').textContent,/First floor/)
  click('filter','')
  el('search').value='C Side Laundry'
  el('search').dispatchEvent(new win.Event('input',{bubbles:true}))
  assert.equal(sim.map.selected.id,'c-laundry')
  click('close')
  click('enter')
  step(7)
  assert.equal(el('hud').hidden,false)
  const start=[...sim.player.p]
  key('KeyW');step(15);key('KeyW','keyup')
  assert.ok(distance(start,sim.player.p)>1)
  key('KeyF');step()
  assert.equal(sim.player.bike,true)
  key('KeyF');step()
  key('Space');step(2)
  assert.ok(sim.player.air>0)
  step(30)
  assert.equal(sim.player.air,0)
  key('KeyC');step()
  assert.equal(sim.player.zoom,0)
  key('KeyP');step()
  assert.equal(sim.player.flight,true)
  const old=sim.player.drone.y
  key('KeyE');step(8);key('KeyE','keyup')
  assert.ok(sim.player.drone.y>old+1)
  key('Escape');step()
  assert.equal(sim.player.flight,false)
  key('KeyJ');assert.equal(sim.shell.active,'journal')
  click('book','Trails')
  click('start-trail','green')
  assert.equal(sim.guide.goal.id,'central')
  key('KeyX')
  assert.equal(sim.guide.active,undefined)
  step()
  key('KeyM')
  click('select','phy-top');click('route')
  assert.equal(sim.guide.goal.id,'phy-top')
  assert.ok(sim.guide.pending)
  step(5)
  key('KeyM');click('select','atrium');click('travel');step()
  assert.equal(sim.near().place.id,'atrium')
  key('KeyE')
  click('walk-to','auditorium')
  assert.equal(sim.guide.goal.id,'auditorium')
  assert.equal(sim.guide.noRoute,false)
  key('KeyM');click('select','lib-upper');click('travel');step(3)
  key('KeyE')
  click('walk-to','library')
  assert.equal(sim.guide.goal.id,'library')
  assert.ok(sim.guide.pending)
  key('KeyM');click('select','atrium');click('travel');step(3)
  key('Escape')
  click('quality','High')
  assert.equal(w.quality,'High')
  click('close')
  const stick=el('stick')
  stick.getBoundingClientRect=()=>({width:120,height:120,left:0,top:0})
  stick.setPointerCapture=()=>{}
  stick.dispatchEvent(new win.PointerEvent('pointerdown',{pointerId:3,pointerType:'touch',clientX:60,clientY:8}))
  assert.equal(sim.controls.read().z,1)
  stick.dispatchEvent(new win.PointerEvent('lostpointercapture',{pointerId:3,pointerType:'touch'}))
  assert.equal(sim.controls.read().z,0)
  step()
  assert.ok(sim.user.visited.has('atrium'))
  sim.action('title')
  assert.equal(el('home').hidden,false)
  assert.equal(sim.home,true)
})
