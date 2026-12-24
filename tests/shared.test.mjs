import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {WebSocket} from 'ws'
import {attachCampus} from '../server/campus.mjs'

test('two visitors meet, chat, share a score and leave while another room stays separate',async t=>{
  const server=createServer()
  const {rooms}=attachCampus(server)
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const home='127.0.0.1:'+server.address().port
  const sockets=[]
  t.after(()=>{for(const s of sockets)s.terminate();server.close()})
  const wait=(s,type)=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error(type+' timed out')),3000)
    function onData(data){
      const packet=JSON.parse(data.toString())
      if(packet.type!==type)return
      clearTimeout(timer);s.off('message',onData);resolve(packet)
    }
    s.on('message',onData)
  })
  const connect=async(name,room='campus')=>{
    const s=new WebSocket('ws://'+home+'/campus',{origin:'http://'+home})
    sockets.push(s)
    await once(s,'open')
    const hello=wait(s,'hello')
    s.send(JSON.stringify({type:'join',p:[1,2],name,room,batch:'2024',outfit:{tone:546}}))
    return [s,await hello]
  }
  const [a,first]=await connect('Riya')
  const arrival=wait(a,'arrive')
  const [b,second]=await connect('Dev')
  assert.equal(first.peers.length,0)
  assert.equal((await arrival).peer.name,'Dev')
  assert.equal(second.peers[0].outfit.tone,4)
  const [,other]=await connect('Yash','quiet')
  assert.equal(other.peers.length,0)
  const next=wait(b,'move')
  a.send(JSON.stringify({type:'move',p:[35,-18],heading:0.5,bike:true,h:8.06,level:'physics'}))
  const move=await next
  assert.deepEqual(move.p,[35,-18]);assert.ok(move.bike);assert.equal(move.h,8.06);assert.equal(move.level,'physics')
  const chat=wait(a,'chat')
  b.send(JSON.stringify({type:'chat',text:'Meet at SAC!'}))
  assert.equal((await chat).text,'Meet at SAC!')
  const scores=wait(b,'scores')
  a.send(JSON.stringify({type:'score',trail:'green',seconds:68.36}))
  assert.equal((await scores).scores[0].seconds,68.4)
  const notes=wait(b,'notes')
  a.send(JSON.stringify({type:'note',text:'Ride at 5'}))
  assert.equal((await notes).notes[0].text,'Ride at 5')
  const gone=wait(a,'leave')
  b.close()
  assert.equal((await gone).id,second.id)
  assert.equal(rooms.get('campus').clients.size,1)
  assert.equal(rooms.get('quiet').notes.length,0)
  assert.equal(rooms.get('quiet').scores.length,0)
})
test('room handles heartbeat, profile updates, best scores, note replacement and oversized messages',async t=>{
  const server=createServer()
  const {rooms}=attachCampus(server)
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const home='127.0.0.1:'+server.address().port
  const sockets=[]
  t.after(()=>{for(const s of sockets)s.terminate();server.close()})
  const wait=(s,type)=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error(type+' timed out')),3000)
    function onData(data){
      const raw=data.toString()
      if(type==='pong'&&raw==='pong'){clearTimeout(timer);s.off('message',onData);resolve('pong');return}
      if(raw==='pong')return
      const packet=JSON.parse(raw)
      if(packet.type!==type)return
      clearTimeout(timer);s.off('message',onData);resolve(packet)
    }
    s.on('message',onData)
  })
  const connect=async(name)=>{
    const s=new WebSocket('ws://'+home+'/campus',{origin:'http://'+home})
    sockets.push(s)
    await once(s,'open')
    const hello=wait(s,'hello')
    s.send(JSON.stringify({type:'join',p:[0,0],name,room:'edge-test'}))
    return [s,await hello]
  }
  const [a,first]=await connect('Asha')
  const [b]=await connect('Kabir')
  const pong=wait(a,'pong')
  a.send('ping')
  assert.equal(await pong,'pong')
  const profilePush=wait(b,'arrive')
  a.send(JSON.stringify({type:'profile',name:'Asha K',batch:'2025',outfit:{tone:2,shirt:3,hair:1,bag:2}}))
  assert.equal((await profilePush).peer.name,'Asha K')
  const firstScore=wait(b,'scores')
  a.send(JSON.stringify({type:'score',trail:'sprint',seconds:45.2}))
  assert.equal((await firstScore).scores[0].seconds,45.2)
  a.send(JSON.stringify({type:'score',trail:'sprint',seconds:59.9}))
  const firstNote=wait(b,'notes')
  a.send(JSON.stringify({type:'note',text:'First note'}))
  assert.equal((await firstNote).notes.length,1)
  await new Promise(r=>setTimeout(r,680))
  const secondNote=wait(b,'notes')
  a.send(JSON.stringify({type:'note',text:'Updated note'}))
  const updated=(await secondNote).notes
  assert.equal(updated.length,1)
  assert.equal(updated[0].text,'Updated note')
  assert.equal(rooms.get('edge-test').scores.length,1)
  assert.equal(rooms.get('edge-test').scores[0].seconds,45.2)
  const closed=once(a,'close')
  a.send('x'.repeat(2100))
  const [code]=await closed
  assert.ok(code===1008||code===1009)
  assert.equal(first.room,'edge-test')
})
