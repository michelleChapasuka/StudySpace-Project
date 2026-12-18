import {existsSync, readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const folder = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(path.join(folder, 'package.json'), 'utf8'))
const lock = JSON.parse(readFileSync(path.join(folder, 'package-lock.json'), 'utf8'))
const names = Object.keys({...manifest.dependencies, ...manifest.devDependencies})
const stale = names.filter(name => {
  const filename = path.join(folder, 'node_modules', name, 'package.json')
  if (!existsSync(filename)) return true
  try { return JSON.parse(readFileSync(filename, 'utf8')).version !== lock.packages[`node_modules/${name}`]?.version }
  catch { return true }
})

if (stale.length) {
  console.log(`Installing StudySpace packages needed by this update: ${stale.join(', ')}`)
  const npmCli = process.env.npm_execpath
  if (!npmCli) {
    console.error('Run npm ci in this folder, then start StudySpace again.')
    process.exitCode = 1
  } else {
    const result = spawnSync(process.execPath, [npmCli, 'ci', '--no-audit', '--no-fund'], {cwd: folder, stdio: 'inherit'})
    if (result.error || result.status !== 0) {
      console.error('Could not install StudySpace packages. Run npm ci in this folder and try again.')
      process.exitCode = 1
    }
  }
}
