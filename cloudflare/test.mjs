import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {testClients} from '../tests/multiplayer-client.mjs'
process.env.WRANGLER_SEND_METRICS='false'
process.env.WRANGLER_HIDE_BANNER='true'
const {unstable_dev}=await import('wrangler')
const root=fileURLToPath(new URL('../',import.meta.url))
process.chdir(root)
const worker=await unstable_dev('cloudflare/worker.mjs',{
  ip:'127.0.0.1',config:'wrangler.jsonc',port:0,local:true,persist:false,inspect:false,
  logLevel:'warn',
  experimental:{disableExperimentalWarning:true,disableDevRegistry:true,watch:false,liveReload:false,enableContainers:false}
})
try{
  const base='http://127.0.0.1:'+worker.port
  const home=await fetch(base+'/?room=goa-test')
  assert.equal(home.status,200)
  const html=await home.text()
  assert.match(html,/BITS Goa Simulator/)
  assert.match(html,/DevSoc/)
  for(const file of ['data/goa.json','bits-goa.png','third-party.txt']){
    const res=await fetch(base+'/'+file)
    assert.equal(res.status,200)
    assert.deepEqual(Buffer.from(await res.arrayBuffer()),readFileSync('dist/'+file))
  }
  assert.equal((await fetch(base+'/campus')).status,426)
  console.log('PASS local Worker static assets, room query and WebSocket-only route')
  await testClients(base)
}finally{await worker.stop()}
