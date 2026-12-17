import { readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
export const projectPath = (...parts) => resolve(root, ...parts)

async function readJSON(...path) {
  return JSON.parse(await readFile(projectPath('data', ...path), 'utf8'))
}

// Keep filenames for the EDA tables. Stable file order also breaks ties in the timeline.
async function groups(folder) {
  const files = await readdir(projectPath('data', folder))
  return Promise.all(
    files
      .filter((file) => file.endsWith('.json'))
      .sort()
      .map(async (file) => [file, await readJSON(folder, file)]),
  )
}

export async function readPeople() {
  const [sources, links] = await Promise.all([groups('persona'), groups('relations')])
  const personas = sources.flatMap(([, rows]) => rows).sort((a, b) => a.year - b.year)
  const relations = links.flatMap(([, rows]) => rows)
  return { sources, links, personas, relations }
}

export const readCards = () => readJSON('wisdom', 'cards.json')
