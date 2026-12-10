import {mkdir, readFile, writeFile, readdir} from 'fs/promises'
import {fileURLToPath} from 'url'
import {dirname, join} from 'path'

const DIST_DIR = dirname(fileURLToPath(import.meta.url))

/**
 * Template files that npm would leave out of the package, stored without
 * their leading dot.
 */
const DOTFILES = new Set(['gitignore'])

export async function create(
  name: string,
  options: {framework: string; templates?: string},
) {
  const appPath = join(process.cwd(), name)
  const templatePath = join(
    options.templates ?? join(DIST_DIR, 'frameworks'),
    options.framework,
  )
  await copyTemplate(templatePath, appPath, name)

  console.info(
    `Created new TeaUI application: ${name} with framework: ${options.framework}`,
  )
}

async function copyTemplate(from: string, to: string, name: string) {
  await mkdir(to, {recursive: true})
  for (const entry of await readdir(from, {withFileTypes: true})) {
    const source = join(from, entry.name)
    const target = join(
      to,
      DOTFILES.has(entry.name) ? `.${entry.name}` : entry.name,
    )
    if (entry.isDirectory()) {
      await copyTemplate(source, target, name)
    } else {
      const content = await readFile(source, 'utf-8')
      await writeFile(target, content.replace(/\{\{name\}\}/g, name))
    }
  }
}
