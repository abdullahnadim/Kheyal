import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const webDir = path.join(root, 'web')
const assetsDir = path.join(root, 'internal/web/dist/assets')

const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm'
execFileSync(npmBin, ['run', 'build'], {
  cwd: webDir,
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, VITE_KHEYAL_PREVIEW: '1' },
})

// compress-dist.mjs leaves only .gz files for the Go binary; restore raw files for Vercel CDN.
let unpacked = 0
for (const name of readdirSync(assetsDir)) {
  if (!name.endsWith('.gz')) continue
  const file = path.join(assetsDir, name)
  writeFileSync(file.slice(0, -3), gunzipSync(readFileSync(file)))
  unlinkSync(file)
  unpacked++
}
console.log(`vercel-build: unpacked ${unpacked} gzipped assets for static serving`)
