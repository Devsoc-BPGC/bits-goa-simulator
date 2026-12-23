// One protocol for both the local Node service and Cloudflare rooms.
// Keep socket handles separate from the serializable session data.
const clean=(text,max)=>typeof text==='string'?text.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/gu,' ').trim().slice(0,max):''
const scalar=(v,lo,hi)=>Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):lo
function identity(msg){
  const input=msg.outfit||{}
  return {
    name:clean(msg.name,24)||'Visitor',batch:/^\d{4}$/.test(msg.batch)?String(msg.batch):'',
    outfit:{tone:scalar(input.tone,0,4)|0,shirt:scalar(input.shirt,0,7)|0,hair:scalar(input.hair,0,3)|0,bag:scalar(input.bag,0,3)|0}
  }
}
function pose(msg){
  if(!Array.isArray(msg.p)||!msg.p.every(Number.isFinite)||msg.p.length!==2)return
  return {p:[scalar(msg.p[0],-1030,530),scalar(msg.p[1],-380,720)],level:['cs','physics','classrooms','library','rotunda'].includes(msg.level)?msg.level:'ground',h:scalar(msg.h,0,12),bike:msg.bike===true,
    heading:scalar(msg.heading,-Math.PI,Math.PI),phase:scalar(msg.phase,-7,7),wave:scalar(msg.wave,0,2),air:scalar(msg.air,0,2),speed:scalar(msg.speed,0,16)}
}


export const roomCode=name=>typeof name==='string'&&/^[a-z0-9-]{1,30}$/.test(name)?name:'campus'
export const makeRoom=()=>({clients:new Map(),scores:[],notes:[]})
export const makeSession=(id,room)=>({id,room,count:0,start:Date.now(),lastState:0,lastChat:0,profile:null})
export function readMessage(client,raw,ws){
  const now=Date.now()
  if(now-client.start>=1000){client.count=0;client.start=now}
  if(typeof raw!=='string'||raw.length>2048||++client.count>45){ws.close(1008,'Message limit');return}
  if(raw==='ping'){ws.send('pong');return}
  let msg
  try{msg=JSON.parse(raw)}catch{return}
  if(!msg||typeof msg!=='object')return
  if(!client.profile&&(msg.type!=='join'||!pose(msg)))return
  return msg
}
function send(ws,msg){
  if(ws.readyState===1&&(ws.bufferedAmount??0)<160000){
    try{ws.send(JSON.stringify(msg))}catch{/* A close event will remove this socket. */}
  }
}
export function leave(room,id){
  if(!room.clients.delete(id))return
  for(const peer of room.clients.values())send(peer.ws,{type:'leave',id})
}
export function handle(room,ws,client,msg){
  const {id}=client
  const now=Date.now()
  function broadcast(obj,include=false){
    for(const [other,peer] of room.clients)if(include||other!==id)send(peer.ws,obj)
  }
  if(!client.profile){
    if(roomCode(msg.room)!==client.room){ws.close(1008,'Room mismatch');return}
    if(room.clients.size>=24){ws.close(1013,'Room full');return}
    const profile=client.profile={id,...identity(msg),...pose(msg)}
    send(ws,{type:'hello',id,room:client.room,peers:[...room.clients.values()].map(c=>c.profile),scores:room.scores,notes:room.notes})
    room.clients.set(id,{ws,profile})
    broadcast({type:'arrive',peer:profile})
    return 'join'
  }
  const profile=client.profile
      if(msg.type==='move'&&now-client.lastState>=45){
        const value=pose(msg);if(!value)return
        client.lastState=now;Object.assign(profile,value)
        broadcast({type:'move',id,...value})
      }else if(msg.type==='profile'){
        Object.assign(profile,identity(msg))
        broadcast({type:'arrive',peer:profile})
      }else if((msg.type==='chat'||msg.type==='note')&&now-client.lastChat>=650){
        const text=clean(msg.text,180);if(!text)return
        client.lastChat=now
        const value={type:msg.type,id,text,name:profile.name}
        if(msg.type==='note'){
          room.notes=room.notes.filter(n=>n.id!==id)
          room.notes.push(value);room.notes=room.notes.slice(-16)
          broadcast({type:'notes',notes:room.notes},true)
          return 'board'
        }else broadcast(value,true)
      }else if(msg.type==='score'&&['sprint','green','spines'].includes(msg.trail)&&Number.isFinite(msg.seconds)&&msg.seconds>4&&msg.seconds<7200){
        const previous=room.scores.find(s=>s.id===id&&s.trail===msg.trail)
        if(previous&&previous.seconds<=msg.seconds)return
        room.scores=room.scores.filter(s=>s!==previous)
        room.scores.push({id,trail:msg.trail,seconds:Math.round(msg.seconds*10)/10,name:profile.name})
        room.scores.sort((a,b)=>a.seconds-b.seconds)
        room.scores=room.scores.slice(0,75)
        broadcast({type:'scores',scores:room.scores},true)
        return 'board'
      }

}
