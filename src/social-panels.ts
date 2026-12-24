import type {Shell} from './shell.ts'
import type {Shared} from './shared.ts'
import {el,esc,icon,portrait,round} from './view.ts'
import {metre} from './map.ts'
import {distance} from './geo.ts'

export function people(shell:Shell,net:Shared){
  if(!net.supported){
    shell.modal('people','Solo visit',`<p>This file works offline. Chat, shared trails and the notice board are available when you open the simulator on its multiplayer server.</p>
      <div class="button-row"><button data-do="close" class="primary">Continue exploring</button></div>`)
  }else if(!net.online){
    const busy=net.status==='connecting'
    shell.modal('people','Shared campus',`<p>Meet friends on this server. Use the same room name to play together.</p>
      <div class="roster"><div>${portrait(net.profile.outfit)}<b>${esc(net.profile.name)}</b><button class="secondary" data-do="profile">Edit avatar</button></div></div>
      <form id="join-form">
      <label class="room-name">Room name<input type="text" id="room" value="${esc(net.room)}" maxlength="30" pattern="[a-zA-Z0-9\\-]{1,30}" title="Use letters, numbers or hyphens" autocomplete="off"></label>
      <p class="fine">Everyone in this room can see your name, batch, avatar, game position, scores, chat and notices. Anyone with the room name can join. The room clears when it is empty.</p>
      <div class="button-row"><button type="button" class="secondary" data-do="leave">Stay solo</button><button type="submit" class="primary" ${busy?'disabled':''}>${busy?'Connecting…':'Join room'} ${icon('Users',18)}</button></div></form>`)
  }else{
    shell.modal('people',net.room,`
      <button class="copy-link" data-do="invite">${icon('Copy',16)} Copy invite link</button>
      <div class="roster">
        <div>${portrait(net.profile.outfit)}<b>${esc(net.profile.name)} (you)</b>${round('profile','Edit avatar','Pencil','soft')}</div>
        ${[...net.peers.entries()].map(([id,{state}])=>`<div>${portrait(state.outfit)}<div><b>${esc(state.name)}</b><small>${state.batch?esc(state.batch)+' · ':''}${metre(distance(net.player.p,state.p))} away</small></div>
        <button data-do="mute" data-id="${esc(id)}">${net.muted.has(id)?'Unmute':'Mute'}</button>
        <button class="secondary" data-do="meet" data-id="${esc(id)}">Meet</button></div>`).join('')}
      </div>
      <div class="button-row"><button class="secondary" data-do="notes">Notice board</button><button class="primary" data-do="chat">${icon('MessageCircle',16)} Chat</button></div>
      <button data-do="leave" class="leave">Leave room</button>`,'','Shared campus · '+net.count+'/24 online')
  }
}
export function conversations(shell:Shell,net:Shared,notes:boolean){
  if(!net.online){people(shell,net);return}
  shell.modal(notes?'notes':'chat',notes?'Notice board':'Campus chat',`<p class="fine">${notes?'Leave one note for this room. A new note replaces yours.':'Messages are visible to everyone in this room.'}</p>
    <div id="messages" aria-live="polite"></div>
    <form id="compose"><input id="message" type="text" aria-label="${notes?'Notice':'Message'}" maxlength="180" required placeholder="${notes?'Write a notice':'Say hello…'}" autocomplete="off"><button type="submit" title="Send" aria-label="Send" class="primary">${icon('Send',18)}</button></form>
    <button data-do="people" class="copy-link">${icon('Users',16)} Visitors and room settings</button>`,'chat-panel',net.room+' · '+net.count+' online')
  messages(net,notes)
  el('message').focus()
}
export function messages(net:Shared,notes:boolean){
  const area=el('messages')
  const list=notes?net.notes:net.messages
  if(!area)return
  area.innerHTML=list.map(m=>`<div class="message ${net.id===m.id?'mine':''}"><b>${esc(m.name)}</b><p>${esc(m.text)}</p></div>`).join('')||
    `<p class="empty">${notes?'No notices yet.':'No messages yet.'}</p>`
  area.scrollTop=area.scrollHeight
}
