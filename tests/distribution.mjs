import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {once} from 'node:events'
import {readFileSync as read,readdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {createCampusServer} from '../server/index.mjs'

// Run via npm run verify. These tests depend on the freshly built /dist tree.
const map=JSON.parse(read('public/data/goa.json','utf8'))
const legal=read('public/third-party.txt','utf8')
const html=read('dist/index.html','utf8')
test('the production service serves every referenced resource and the expected campus data',async t=>{
  const server=createCampusServer()
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections()}))
  const base='http://127.0.0.1:'+server.address().port+'/'
  const get=(path='',method='GET')=>fetch(new URL(path,base),{method})
  const home=await get('?place=atrium')
  assert.equal(home.status,200)
  assert.equal(await home.text(),html)
  const paths=Array.from(html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g),m=>m[1])
  assert.ok(paths.length>=3)
  for(const name of paths){
    const response=await get(name)
    assert.equal(response.status,200,name)
    const bytes=Buffer.from(await response.arrayBuffer())
    assert.deepEqual(bytes,read('dist/'+name))
    if(!name.endsWith('.css'))continue
    const css=bytes.toString()
    const fonts=Array.from(css.matchAll(/url\(["']?([^)'" ]+\.woff2)["']?\)/g),m=>m[1])
    assert.equal(fonts.length,5)
    for(const font of fonts){
      const res=await fetch(new URL(font,new URL(name,base)),{method:'HEAD'})
      assert.equal(res.status,200)
      assert.equal(res.headers.get('content-type'),'font/woff2')
      assert.ok(Number(res.headers.get('content-length'))>1000)
    }
  }
  assert.deepEqual(await (await get('data/goa.json')).json(),map)
  assert.equal(await (await get('third-party.txt')).text(),legal)
  assert.equal((await get('missing.png')).status,404)
  assert.equal((await get('index.html','POST')).status,405)
  assert.equal((await get('.scratch/reference/sample.jpg')).status,404)
})
test('the portable HTML has one complete module, local fonts, notices and map',()=>{
  const offline=read('release/BITS Goa Simulator.html','utf8')
  const tag=(name)=>offline.match(new RegExp('id="'+name+'">([\\s\\S]*?)<\\/script>'))?.[1]
  assert.deepEqual(JSON.parse(tag('campus-data')),map)
  assert.equal(tag('credits-data').replaceAll('<\\/script','</script'),legal)
  assert.match(legal,/OpenStreetMap/)
  assert.match(legal,/bits-goa-campus/)
  const scripts=[...offline.matchAll(/<script type="module">([\s\S]*?)<\/script>/gi)]
  assert.equal(scripts.length,1)
  const code=scripts[0][1]
  assert.ok(code.includes('B-Dome'))
  assert.ok(code.includes('TELEPRESENCE'))
  const syntax=spawnSync(process.execPath,['--check','--input-type=module'],{input:code,encoding:'utf8',windowsHide:true})
  assert.equal(syntax.status,0,syntax.stderr)
  assert.doesNotMatch(offline,/<(?:link|script|img)\b[^>]*(?:src|href)="(?!data:)/i)
  assert.equal([...offline.matchAll(/data:font\/woff2;base64,/g)].length,5)
  assert.doesNotMatch(offline,/data:image\/(?:jpeg|webp);base64|\.scratch[\\/]/i)
  const files=readdirSync('dist',{recursive:true})
  for(const f of files)assert.doesNotMatch(f,/\.(jpg|jpeg|webp|heic|ts|map)$|[\\/]\.scratch/i)
})
