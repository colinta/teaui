import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const workspaceRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const rootPackage = readPackage(workspaceRoot)

for (const workspaceDir of expandWorkspaces(rootPackage.workspaces || [])) {
  const packageJson = readPackage(workspaceDir)
  if (packageJson.private) {
    continue
  }

  console.info(`\nPublishing ${packageJson.name}@${packageJson.version}`)
  execFileSync('npm', ['publish', ...process.argv.slice(2)], {
    cwd: workspaceDir,
    stdio: 'inherit',
  })
}

function expandWorkspaces(patterns) {
  return patterns.flatMap(pattern => {
    if (!pattern.endsWith('/*')) {
      return [path.join(workspaceRoot, pattern)]
    }

    const parentDir = path.join(workspaceRoot, pattern.slice(0, -2))
    return fs
      .readdirSync(parentDir, {withFileTypes: true})
      .filter(entry => entry.isDirectory())
      .map(entry => path.join(parentDir, entry.name))
      .filter(dir => fs.existsSync(path.join(dir, 'package.json')))
  })
}

function readPackage(dir) {
  return JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
}
