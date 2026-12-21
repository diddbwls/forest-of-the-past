import { readFile, writeFile, mkdir, copyFile, rm, readdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { projectPath, readPeople, readCards } from './catalog.mjs'

const { personas, relations } = await readPeople()
const cards = await readCards()
const ids = new Set(personas.map((p) => p.id))
for (const r of relations) {
  assert(
    ids.has(r.from) &&
      ids.has(r.to) &&
      r.from !== r.to &&
      r.label &&
      r.detail &&
      r.title &&
      /^https?:/.test(r.url),
    r.from + ' to ' + r.to,
  )
}
for (const list of [personas, cards]) {
  assert(
    list.length &&
      list.every((x) => /^[a-z0-9-]+$/i.test(x.id ?? '')) &&
      new Set(list.map((x) => x.id)).size === list.length,
    'Invalid or duplicate ids',
  )
}
for (const p of personas) {
  assert(
    Number.isInteger(p.year) &&
      p.years &&
      p.region &&
      p.name &&
      p.personality &&
      p.voice &&
      p.greeting &&
      p.invitation &&
      p.topics.length &&
      p.evidence.length,
    p.id,
  )
  for (const e of p.evidence) assert(e.title && e.detail && /^https?:\/\//.test(e.url), p.id)
}
for (const c of cards)
  assert(
    c.region &&
      c.witness &&
      c.location &&
      c.edition &&
      c.language &&
      c.credit &&
      c.work &&
      c.text &&
      c.interpretation &&
      c.original &&
      /^https?:\/\//.test(c.source),
    c.id,
  )

const dist = (...path) => projectPath('dist', ...path)
async function copyPublicFiles(folder, pattern) {
  const source = projectPath('src/web', folder)
  await mkdir(dist(folder), { recursive: true })
  for (const file of await readdir(source, { withFileTypes: true })) {
    if (file.isFile() && pattern.test(file.name)) {
      await copyFile(projectPath(source, file.name), dist(folder, file.name))
    }
  }
}

async function copyFonts() {
  await mkdir(dist('files'))
  const styles = []
  for (const family of ['noto-serif-kr', 'noto-sans-egyptian-hieroglyphs']) {
    const font = projectPath('node_modules/@fontsource', family)
    await copyFile(projectPath(font, 'LICENSE'), dist('files', family + '-LICENSE.txt'))
    const css = (await readFile(projectPath(font, '400.css'), 'utf8')).replace(
      /, url\(.+?\.woff\) format\('woff'\)/g,
      '',
    )
    for (const [, file] of css.matchAll(/url\(\.\/(files\/[\w.-]+\.woff2)\)/g)) {
      await copyFile(projectPath(font, file), dist(file))
    }
    styles.push(css)
  }
  await writeFile(dist('fonts.css'), styles.join('\n') + '\n')
}

// Only publish browser modules, styles, the entry page, headers and artwork.
await rm(dist(), { recursive: true, force: true })
await copyPublicFiles('', /^(?:index\.html|_headers|[\w-]+\.(?:js|css))$/)
await copyPublicFiles('assets', /^[\w-]+\.(?:svg|webp|mp3)$/)
// Keep local runs and preview deployments out of the production visitor count.
if (process.env.VERCEL_ENV === 'production') {
  await copyFile(new URL(import.meta.resolve('@vercel/analytics')), dist('vercel-analytics.js'))
  await copyFile(
    projectPath('node_modules/@vercel/analytics/LICENSE'),
    dist('vercel-analytics-LICENSE.txt'),
  )
  await copyFile(projectPath('src/visits.js'), dist('visits.js'))
  const html = await readFile(dist('index.html'), 'utf8')
  await writeFile(
    dist('index.html'),
    html.replace('</head>', '<script type="module" src="/visits.js"></script>\n  </head>'),
  )
}
await mkdir(dist('data'))
for (const [name, rows] of Object.entries({ cards, personas, relations })) {
  await writeFile(dist('data', name + '.json'), JSON.stringify(rows))
}
await copyFonts()
console.log(personas.length, 'personas,', cards.length, 'readings')
