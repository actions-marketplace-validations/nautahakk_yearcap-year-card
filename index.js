// Yearcap Year Card: fetches your yearcap.co/github story and writes its card into your README,
// between <!-- yearcap:start --> and <!-- yearcap:end -->. No dependencies: Node 20's fetch + git.
const fs = require('node:fs')
const { execFileSync } = require('node:child_process')

const API = process.env.YEARCAP_API || 'https://yearcap.co/api/github-card'
const START = '<!-- yearcap:start -->'
const END = '<!-- yearcap:end -->'

const input = (name, fallback = '') => (process.env[`INPUT_${name.toUpperCase()}`] || fallback).trim()
const setOutput = (name, value) => {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`)
}
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()

// Pure: put the card between the markers, or add it (with markers) at the end if they are missing.
function withCard(readme, card) {
  const block = `${START}\n${card}\n${END}`
  const a = readme.indexOf(START)
  const b = readme.indexOf(END)
  if (a !== -1 && b > a) return readme.slice(0, a) + block + readme.slice(b + END.length)
  return `${readme.replace(/\s*$/, '')}\n\n${block}\n`
}

function cardHtml({ story, image, year }, width, version) {
  // GitHub caches README images, so a new ?v= each run makes the latest numbers show up.
  const src = `${image}${image.includes('?') ? '&' : '?'}v=${version}`
  return `<a href="${story}"><img src="${src}" width="${width}" alt="My ${year} GitHub year, made with Yearcap"></a>`
}

async function main() {
  const username = input('username', process.env.GITHUB_REPOSITORY_OWNER)
  const path = input('readme', 'README.md')
  const width = input('width', '600')
  const message = input('commit_message', 'Update Yearcap year card')
  if (!username) throw new Error('No username given and no repository owner found.')
  if (!/^\d{2,4}$/.test(width)) throw new Error('width must be a number of pixels, like 600.')

  const res = await fetch(`${API}?u=${encodeURIComponent(username)}`, { headers: { 'user-agent': 'yearcap-year-card' } })
  const data = await res.json().catch(() => ({ ok: false, error: `Yearcap answered ${res.status}.` }))
  if (!data.ok) throw new Error(data.error || 'Yearcap could not make the card.')
  setOutput('story', data.story)
  setOutput('image', data.image)

  const before = fs.existsSync(path) ? fs.readFileSync(path, 'utf8') : ''
  const version = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const after = withCard(before, cardHtml(data, width, version))
  // Reruns on the same day leave the README as it is (the version is the date).
  if (after === before) {
    console.log(`Card for ${username} is already up to date: ${data.story}`)
    setOutput('changed', 'false')
    return
  }
  fs.writeFileSync(path, after)
  setOutput('changed', 'true')
  console.log(`Wrote the card for ${username} into ${path}: ${data.story}`)

  if (process.env.YEARCAP_NO_COMMIT) return
  git('config', 'user.name', 'github-actions[bot]')
  git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com')
  git('add', path)
  git('commit', '-m', message)
  git('push')
}

if (require.main === module) {
  main().catch((e) => {
    console.log(`::error::${e.message}`)
    process.exitCode = 1
  })
}

module.exports = { withCard, cardHtml }
