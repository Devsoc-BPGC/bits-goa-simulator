import { readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

const files = ['vite.config.mjs']
for (const dir of ['server', 'scripts', 'tests', 'cloudflare']) {
  for (const name of readdirSync(dir)) {
    if (name.endsWith('.mjs')) files.push(join(dir, name))
  }
}

for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' })
}
