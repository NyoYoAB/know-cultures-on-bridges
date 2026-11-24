#!/usr/bin/env node
// Release check (S-38): fail while a legal page still has a TODO(owner) marker or a {{placeholder}}.
// Usage: node scripts/check-legal.mjs [dir]   (default: docs/legal)
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.argv[2] ?? 'docs/legal'
const pattern = /TODO\(owner\)|\{\{[^}]*\}\}/g
let open = 0
for (const name of readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md').sort()) {
  const lines = readFileSync(join(dir, name), 'utf8').split(/\r?\n/)
  lines.forEach((line, i) => {
    const hits = line.match(pattern)
    if (hits) {
      open += hits.length
      console.log(`${join(dir, name)}:${i + 1}: ${line.trim().slice(0, 140)}`)
    }
  })
}
if (open) {
  console.error(`\nlegal:check failed: ${open} open owner fact(s). See docs/legal/README.md.`)
  process.exit(1)
}
console.log('legal:check passed: no open owner facts.')
