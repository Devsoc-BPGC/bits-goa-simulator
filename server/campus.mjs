import {WebSocketServer} from 'ws'
import {randomUUID} from 'node:crypto'
import {makeRoom,makeSession,roomCode,readMessage,handle,leave} from './room.mjs'

export function attachCampus(http){
  const wss=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:false})
  const rooms=new Map()
  const onUpgrade=(req,socket,head)=>{
    if(req.url?.split('?')[0]!=='/campus')return
    const origin=req.headers.origin
    if(origin!==('https://'+req.headers.host)&&origin!==('http://'+req.headers.host)){
      socket.end('HTTP/1.1 403 Forbidden\r\n\r\n');return
    }
    if(wss.clients.size>=192){socket.end('HTTP/1.1 503 Service Unavailable\r\n\r\n');return}
    const requested=new URL(req.url,'http://local').searchParams.get('room')
    wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,requested))
  }
  http.on('upgrade',onUpgrade)
  wss.on('connection',(ws,requested)=>{
    const client=makeSession(randomUUID().slice(0,12),requested===null?null:roomCode(requested))
    let room
    ws.alive=true
    ws.on('pong',()=>{ws.alive=true})
    ws.on('error',()=>ws.terminate())
    const joinTimeout=setTimeout(()=>ws.close(1008,'Join timeout'),12000)
    ws.on('message',(raw,binary)=>{
      const msg=readMessage(client,binary?null:raw.toString(),ws)
      if(!msg)return
      if(!room){
        // Older local clients supply the code only in the join message.
        client.room??=roomCode(msg.room)
        room=rooms.get(client.room)??makeRoom()
      }
      if(handle(room,ws,client,msg)==='join'){
        clearTimeout(joinTimeout)
        rooms.set(client.room,room)
      }
    })
    ws.on('close',()=>{
      clearTimeout(joinTimeout)
      if(!room||!client.profile)return
      leave(room,client.id)
      if(!room.clients.size)rooms.delete(client.room)
    })
  })
  const heartbeat=setInterval(()=>{
    for(const ws of wss.clients){
      if(!ws.alive){ws.terminate();continue}
      ws.alive=false;ws.ping()
    }
  },25000)
  heartbeat.unref()
  function dispose(){
    clearInterval(heartbeat);http.off('upgrade',onUpgrade)
    for(const s of wss.clients)s.terminate()
    wss.close()
  }
  http.once('close',dispose)
  return {wss,rooms,dispose}
}
