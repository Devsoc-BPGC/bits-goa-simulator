// Package the built application as a single local file for offline solo play.
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {basename} from 'node:path'
import {strict as assert} from 'node:assert'
const base='dist/'
let html=read(base+'index.html','utf8')
const embedded=path=>read(base+path).toString('base64')
const svg='data:image/svg+xml;base64,'+embedded('dome.svg')
html=html.replaceAll('./dome.svg',svg)
html=html.replaceAll('./bits-goa.png','data:image/png;base64,'+embedded('bits-goa.png'))
html=html.replace(/<link\b[^>]*href="\.\/assets\/([^"]+\.css)"[^>]*>/g,(_,path)=>{
  const source=read(base+'assets/'+path,'utf8').replace(/url\((?:["'])?([^"')]+\.woff2)(?:["'])?\)/g,(_,font)=>{
    return 'url("data:font/woff2;base64,'+embedded('assets/'+basename(font))+'")'
  })
  return '<style>'+source+'</style>'
})
const javascript=[]
html=html.replace(/<script\b[^>]*src="\.\/assets\/([^"]+\.js)"[^>]*><\/script>/g,(_,path)=>{
  const js=read(base+'assets/'+path,'utf8')
  javascript.push(js.replace(/<\/script/gi,'<\\/script'))
  return ''
})
assert.equal(javascript.length,1,'Bundle should have one module entry')
assert.doesNotMatch(javascript[0],/\b(?:import|from)\s*["']\.{1,2}\//)
const data=JSON.stringify(JSON.parse(read(base+'data/goa.json','utf8'))).replaceAll('<','\\u003c')
const legal=read(base+'third-party.txt','utf8').replace(/<\/script/gi,'<\\/script')
const tags=[
  '<script type="application/json" id="campus-data">'+data+'</script>',
  '<script type="text/plain" id="credits-data">'+legal+'</script>',
  '<script type="module">'+javascript[0]+'</script>'
]
html=html.replace('</body>',()=>tags.join('\n')+'\n</body>')
assert.doesNotMatch(html,/<(?:link|script|img)\b[^>]*(?:src|href)="\.\/(?:assets|dome)/)
assert.equal((html.match(/data:font\/woff2;/g)||[]).length,5)
assert.ok(html.includes('id="campus-data"')&&html.includes('id="credits-data"'))
mkdirSync('release',{recursive:true})
write('release/BITS Goa Simulator.html',html)
console.log('Packed offline version · '+(Buffer.byteLength(html)/1e6).toFixed(2)+' MB')
