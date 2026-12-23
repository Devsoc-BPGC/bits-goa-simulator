import { DurableObject } from 'cloudflare:workers'
import {makeRoom,makeSession,roomCode,readMessage,handle,leave} from '../server/room.mjs'

export default {
  async fetch(request,env) {
    const url=new URL(request.url)
    if(url.pathname!=='/campus')return env.ASSETS.fetch(request)
    if(request.method!=='GET'||request.headers.get('Upgrade')?.toLowerCase()!=='websocket'){
      return new Response('Connect using the shared campus panel.',{status:426,headers:{Upgrade:'websocket'}})
    }
    if(request.headers.get('Origin')!==url.origin)return new Response('Same-origin clients only',{status:403})
    const code=url.searchParams.get('room')??'campus'
    if(roomCode(code)!==code)return new Response('Invalid room',{status:400})
    // Every visitor to a named room is routed to the same object, regardless
    // of device, IP address or which Cloudflare edge received the upgrade.
    return env.ROOMS.getByName(code).fetch(request)
  }
}

const joinWindow=12000
export class CampusRoom extends DurableObject {
  constructor(ctx,env){
    super(ctx,env)
    this.room=makeRoom()
    this.sessions=new Map()
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))
    for(const ws of ctx.getWebSockets()){
      const data=ws.deserializeAttachment()
      if(!data||ws.readyState!==1)continue
      this.sessions.set(ws,data)
      if(data.profile)this.room.clients.set(data.id,{ws,profile:data.profile})
    }
    // Keep just the temporary board in storage. Avatar transforms live on
    // their socket attachment, so hibernation needs no per-move DB writes.
    ctx.blockConcurrencyWhile(async()=>{
      if(!this.room.clients.size){await ctx.storage.delete('board');return}
      const board=await ctx.storage.get('board')
      if(board)Object.assign(this.room,board)
    })
  }
  async fetch(request){
    if(this.sessions.size>=24)return new Response('Room full',{status:503})
    const code=roomCode(new URL(request.url).searchParams.get('room'))
    const pair=new WebSocketPair()
    const browser=pair[0],server=pair[1]
    const data=makeSession(crypto.randomUUID().slice(0,12),code)
    data.expires=Date.now()+joinWindow
    this.ctx.acceptWebSocket(server)
    server.serializeAttachment(data)
    this.sessions.set(server,data)
    if((await this.ctx.storage.getAlarm())===null)await this.ctx.storage.setAlarm(data.expires)
    return new Response(null,{status:101,webSocket:browser})
  }
  async webSocketMessage(ws,raw){
    const session=this.sessions.get(ws)
    if(!session){ws.close(1008,'Session ended');return}
    const msg=readMessage(session,raw,ws)
    if(!msg)return
    const changed=handle(this.room,ws,session,msg)
    if(ws.readyState===1)ws.serializeAttachment(session)
    if(changed==='board')await this.ctx.storage.put('board',{notes:this.room.notes,scores:this.room.scores})
  }
  async remove(ws){
    const session=this.sessions.get(ws)
    if(!session)return
    this.sessions.delete(ws)
    leave(this.room,session.id)
    if(!this.room.clients.size){
      this.room.scores=[]
      this.room.notes=[]
      await this.ctx.storage.delete('board')
    }
  }
  async webSocketClose(ws,code){
    if(code===1000||code>=3000&&code<=4999)ws.close(code)
    else ws.close()
    await this.remove(ws)
  }
  async webSocketError(ws){await this.remove(ws)}
  async alarm(){
    let next=Infinity
    for(const [ws,session] of this.sessions){
      if(session.profile)continue
      if(session.expires<=Date.now()){
        ws.close(1008,'Join timeout')
        await this.remove(ws)
      }else next=Math.min(next,session.expires)
    }
    if(Number.isFinite(next))await this.ctx.storage.setAlarm(next)
  }
}
