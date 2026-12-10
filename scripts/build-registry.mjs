import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { basename, join, relative } from 'node:path'

const root = process.cwd()
const modsDir = join(root, 'mods')
const distDir = join(root, 'dist')

if (!existsSync(modsDir)) {
  console.log('No mods/ directory - writing empty registry.')
}

rmSync(distDir, { recursive: true, force: true })

const entries = []
const ids = existsSync(modsDir) ? readdirSync(modsDir) : []

for (const folder of ids) {
  const dir = join(modsDir, folder)
  const manifestPath = join(dir, 'mod.json')
  if (!existsSync(manifestPath)) continue

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  for (const key of ['id', 'name', 'gameId', 'version']) {
    if (!manifest[key]) throw new Error(`${manifestPath}: missing "${key}"`)
  }

  if (manifest.project) {
    const project = join(dir, manifest.project)
    if (!existsSync(project)) throw new Error(`Project not found: ${project}`)
    console.log(`Building ${manifest.id} (${project})`)
    execFileSync('dotnet', ['build', project, '-c', 'Release'], { stdio: 'inherit' })
  }

  const outDir = join(distDir, manifest.id, manifest.version)
  mkdirSync(outDir, { recursive: true })

  const files = []
  for (const file of manifest.files ?? []) {
    if (!file.source || !file.target) throw new Error(`${manifestPath}: files need source + target`)
    const src = join(dir, file.source)
    if (!existsSync(src)) throw new Error(`Missing file: ${src}`)

    const dest = join(outDir, basename(file.target))
    copyFileSync(src, dest)
    const bytes = readFileSync(dest)
    files.push({
      source: relative(root, dest).replace(/\\/g, '/'),
      target: file.target.replace(/\\/g, '/'),
      sha256: createHash('sha256').update(bytes).digest('hex'),
      size: bytes.length,
    })
  }

  if (files.length === 0) throw new Error(`${manifestPath}: no files`)

  entries.push({
    id: manifest.id,
    name: manifest.name,
    gameId: manifest.gameId,
    version: manifest.version,
    author: manifest.author,
    description: manifest.description,
    iconUrl: manifest.iconUrl,
    files,
  })
}

entries.sort((a, b) => a.id.localeCompare(b.id))
const registry = { schema: 1, updatedAt: new Date().toISOString(), mods: entries }
writeFileSync(join(root, 'registry.json'), JSON.stringify(registry, null, 2) + '\n')
console.log(`Registry updated: ${entries.length} mod(s).`)
