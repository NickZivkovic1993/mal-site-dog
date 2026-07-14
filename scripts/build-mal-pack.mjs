// Compiles Mal's knowledge pack: the six English case studies (frontmatter + body, markdown
// stripped) plus the hand-curated bio and repo notes, into api/src/mal/pack.json — the only
// source of facts the chatbot is allowed to state.
//
//   node scripts/build-mal-pack.mjs

import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const projectsDir = join(root, 'src', 'content', 'projects')
const malDir = join(root, 'api', 'src', 'mal')

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) return { meta: {}, body: raw }
  const meta = {}
  let currentKey = null
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/)
    if (kv) {
      currentKey = kv[1]
      const value = kv[2].trim().replace(/^['"]|['"]$/g, '')
      meta[currentKey] = value === '' ? [] : value
    } else if (currentKey && /^\s+-\s+/.test(line)) {
      if (!Array.isArray(meta[currentKey])) meta[currentKey] = []
      meta[currentKey].push(line.replace(/^\s+-\s+/, '').trim())
    }
  }
  return { meta, body: match[2] }
}

function stripMarkdown(text) {
  return text
    .replace(/```[\s\S]*?```/g, '')          // code blocks
    .replace(/^#{1,6}\s+/gm, '')             // heading markers
    .replace(/\*\*([^*]+)\*\*/g, '$1')       // bold
    .replace(/\*([^*]+)\*/g, '$1')           // italics
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links → text
    .replace(/^\s*-\s+/gm, '- ')             // normalise bullets
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const projects = readdirSync(projectsDir)
  .filter((f) => f.endsWith('.mdx') && !f.endsWith('.sr.mdx'))
  .map((file) => {
    const { meta, body } = parseFrontmatter(readFileSync(join(projectsDir, file), 'utf-8'))
    return {
      slug: file.replace(/\.mdx$/, ''),
      title: meta.title ?? file,
      client: meta.client ?? '',
      year: meta.year ?? '',
      outcome: meta.outcome ?? '',
      stack: Array.isArray(meta.stack) ? meta.stack : [],
      repo: meta.repo ?? null,
      text: stripMarkdown(body),
    }
  })

const pack = {
  builtAt: new Date().toISOString(),
  bio: readFileSync(join(malDir, 'bio.md'), 'utf-8').replace(/<!--[\s\S]*?-->/g, '').trim(),
  repos: readFileSync(join(malDir, 'repos.md'), 'utf-8').replace(/<!--[\s\S]*?-->/g, '').trim(),
  projects,
}

const out = join(malDir, 'pack.json')
writeFileSync(out, JSON.stringify(pack, null, 2))

const size = (JSON.stringify(pack).length / 1024).toFixed(1)
console.log(`Wrote ${projects.length} case studies + bio + repos to ${out} (${size} KB)`)
