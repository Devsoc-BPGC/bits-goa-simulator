// Exercise the real simulator client over independent sockets and Three.js
// scenes. Run directly for Node, or through cloudflare/test.mjs for workerd.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import {setTimeout as delay} from 'node:timers/promises'
import {WebSocket as Socket} from 'ws'
import {Window} from 'happy-dom'
import {createCanvas} from '@napi-rs/canvas'
import {PerspectiveCamera,Scene} from 'three'
import {campusEndpoint,Shared} from '../src/shared.ts'
import {Simulator} from '../src/app.ts'
import {createCampusServer} from '../server/index.mjs'

async function until(description,ok,timeout=7500){
  const before=Date.now()
  while(!ok()){
    if(Date.now()-before>timeout)throw Error('Timed out waiting for '+description)
    await delay(24)
  }
}

export async function testClients(base){
  const origin=new URL(base).origin
  const win=new Window({url:origin+'/?room=goa-test',settings:{disableJavaScriptEvaluation:true,disableCSSFileLoading:true}})
  const doc=win.document
  doc.body.innerHTML='<div id="overlay-labels"></div>'
  const create=doc.createElement.bind(doc)
  doc.createElement=(name,...args)=>name==='canvas'?createCanvas(64,64):create(name,...args)
  const sockets=[],clients=[],errors=[]
  class BrowserSocket extends Socket{
    constructor(url){
      super(url,{origin})
      sockets.push(this)
      this.on('error',err=>errors.push(err.message))
    }
  }
  const previous=new Map()
  const set=(key,value)=>{
    if(!previous.has(key))previous.set(key,Object.getOwnPropertyDescriptor(globalThis,key))
    Object.defineProperty(globalThis,key,{value,configurable:true,writable:true})
  }
  for(const [k,v] of Object.entries({window:win,document:doc,location:win.location,WebSocket:BrowserSocket,innerWidth:1100,innerHeight:630,navigator:{}}))set(k,v)
  const cam=new PerspectiveCamera(66,1.72,.1,1000)
  cam.position.set(0,2,8);cam.updateMatrixWorld()
  const make=(name,shirt)=>{
    const player={p:[0,0],level:'ground',heading:0,h:0,speed:0,phase:0,bike:false,wave:0,air:0}
    const person=new Shared(new Scene(),{name,batch:'2026',outfit:{shirt,tone:1,hair:2,bag:1}},player,()=>{})
    clients.push(person)
    return person
  }
  try{
    const live='https://bits-goa-simulator.example.workers.dev'
    assert.equal(campusEndpoint(live+'/?room=goa-test','goa-test'),'wss://bits-goa-simulator.example.workers.dev/campus?room=goa-test')
    assert.throws(()=>campusEndpoint('file:///C:/Simulator.html','goa-test'))
    set('location',new URL(live+'/?place=library'))
    let link
    Simulator.prototype.action.call({shared:{room:'goa-test'},linkDialog:url=>{link=url}},'invite')
    assert.equal(link,live+'/?room=goa-test')
    set('location',win.location)
    console.log('PASS HTTPS invite and same-origin WSS endpoint, offline file stays solo')
    const a=make('Goa One',1),b=make('Goa Two',2),c=make('Other',4)
    a.join(a.room)
    await until('first hello',()=>a.online)
    b.join('Goa-Test')
    c.join('private-check')
    await until('three handshakes',()=>b.online&&c.online&&a.peers.size===1&&b.peers.size===1)
    assert.ok(a.id!==b.id&&a.ws!==b.ws)
    assert.equal(c.peers.size,0)
    const peer=a.peers.get(b.id)
    assert.equal(peer.state.name,'Goa Two')
    assert.equal(peer.state.outfit.shirt,2)
    assert.equal(peer.avatar.root.parent,a.scene)
    assert.equal(b.peers.get(a.id).avatar.root.parent,b.scene)
    console.log('PASS independent sockets, both avatars created in the other scene, third room isolated')
    Object.assign(a.player,{p:[32,10],h:4.06,bike:false,level:'rotunda'})
    Object.assign(b.player,{p:[28,-19],bike:true,speed:6.1})
    a.update(1,.05,cam);b.update(1,.05,cam)
    await until('movement in both directions',()=>peer.target.p[0]===28&&b.peers.get(a.id).target.p[0]===32)
    a.update(2,.08,cam);b.update(2,.08,cam)
    assert.ok(peer.avatar.cycle.root.visible)
    assert.ok(peer.avatar.root.visible)
    assert.equal(peer.avatar.root.position.x,28)
    assert.equal(b.peers.get(a.id).state.level,'rotunda')
    assert.equal(b.peers.get(a.id).avatar.root.position.x,32)
    assert.ok(b.chat('Meet at D Spine'))
    await until('chat',()=>a.messages.some(m=>m.text==='Meet at D Spine'))
    assert.ok(a.chat('See you there',true))
    b.send({type:'score',trail:'green',seconds:70})
    await until('notice and time',()=>b.notes[0]?.text==='See you there'&&a.scores.length===1)
    assert.equal(c.messages.length+c.peers.size+c.notes.length+c.scores.length,0)
    console.log('PASS movement, cycling, gallery level, chat, notes and scores')
    const oldId=b.id
    b.ws.terminate()
    await until('network interruption',()=>!a.peers.has(oldId))
    await until('automatic reconnect',()=>b.online&&b.id!==oldId&&a.peers.has(b.id))
    assert.equal(a.peers.size,1)
    assert.equal(b.peers.size,1)
    assert.equal(b.peers.get(a.id).state.level,'rotunda')
    assert.equal(a.peers.get(b.id).state.p[0],28)
    assert.equal(b.notes.length,1)
    assert.equal(b.scores.length,1)
    b.disconnect()
    await until('intentional leave',()=>a.peers.size===0)
    b.join('goa-test')
    await until('manual rejoin',()=>b.online&&a.peers.size===1)
    assert.equal(c.peers.size,0)
    assert.equal(c.messages.length,0)
    console.log('PASS dropped connection, auto reconnect, avatar restoration, leave and manual rejoin')
    b.disconnect();a.disconnect()
    await delay(250)
    a.join('goa-test')
    await until('new session',()=>a.online)
    assert.equal(a.notes.length+a.scores.length+a.peers.size,0)
    console.log('PASS empty room cleared')
  }finally{
    for(const c of clients)c.disconnect()
    for(const s of sockets)if(s.readyState<2)s.terminate()
    if(errors.length)console.warn(errors)
    await delay(75)
    win.close()
    for(const [key,descriptor] of previous)if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key]
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const server=createCampusServer()
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  try{await testClients('http://127.0.0.1:'+server.address().port)}
  finally{server.close();server.closeAllConnections()}
}
