#!/usr/bin/env node
// Guards the design tokens (openspec change `design-tokens-and-readability`,
// design D11). Counts per file under src/:
//   colour   hex, rgb(a)() and hsl(a)() literals
//   font     font sizes off the scale (12, 14, 16, 20, 24, 28 px or var(--fs-*));
//            48 px (var(--fs-48)) only in the files of FS_48_FILES: the chosen
//            digits of a time entry (openspec change `kiosk-wake-alarm`) and the
//            number pad of the intrusion alarm (change
//            `kiosk-intrusion-alarm-vacation-and-pin`, D8)
//   layer    z-index numbers of 10 and above
//   theme    `theme.dark` branches
// and compares them with scripts/check-tokens.baseline.json. It fails when a
// count rises above the baseline. Since the roll-out the baseline is empty:
// every hit fails. Part of `npm run lint`. `--list` prints every hit;
// `--update` writes the current counts as the baseline.
//
// Not counted: the allow-listed files below (token files, the theme, data
// colours) and lines that carry the marker `tokens-allow` (a data colour or a
// value a library needs inside an otherwise token-clean file).

const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const SRC = path.join(ROOT, 'src')
const BASELINE = path.join(__dirname, 'check-tokens.baseline.json')

// Files that may hold literals: the tokens themselves, the theme that feeds
// them, and data colours (design D2: temperature scale, colour picker,
// placeholder covers, player/group colours, computed power-bar tints).
const ALLOW = [
  'src/styles/tokens/',
  'src/plugins/vuetify.ts',
  'src/utils/tokens.ts',
  'src/utils/audiobooks.ts',
  'src/utils/webservices/audioService.ts',
  'src/utils/powerBar.ts',
  'src/components/input/DebouncedRgbwPicker.vue'
]

const FS_OK = new Set(['12px', '14px', '16px', '20px', '24px', '28px', 'inherit', 'initial', 'unset', '0'])
const FS_TOKENS = new Set(['12', '14', '16', '20', '24', '28'])
// The step of 48 px is for the chosen digits of a time entry and the number pad only.
const FS_48_FILES = ['src/components/alarm/AlarmTimeWheel.vue', 'src/components/KioskAlarmPin.vue']

const RULES = {
  colour: line => {
    const hits = []
    const hex = /(^|[^\w&#])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g
    let m
    while ((m = hex.exec(line))) {
      hits.push('#' + m[2])
    }
    const fn = /\b(rgba?|hsla?)\(/g
    while ((m = fn.exec(line))) {
      hits.push(m[1] + '(')
    }
    return hits
  },
  font: (line, rel) => {
    const hits = []
    const re = /(font-size\s*:|fontSize\s*:)\s*['"`]?([^;'"`}\n,]+)/g
    let m
    while ((m = re.exec(line))) {
      const v = m[2].trim().replace(/\s*!important$/, '')
      const tokenStep = (/^var\(--fs-(\d+)\)$/.exec(v) || [])[1]
      if (FS_OK.has(v) || FS_TOKENS.has(tokenStep)) {
        continue
      }
      if ((tokenStep === '48' || v === '48px') && FS_48_FILES.includes(rel)) {
        continue
      }
      if (tokenStep !== undefined) {
        hits.push(v)
        continue
      }
      // Only literals and template strings; an expression (a token read at
      // run time) is not counted.
      if (/^[\d.]+(px|rem|em|pt|%)$/.test(v) || /^(xx?-small|small|medium|x?x?-large|large|smaller|larger)$/.test(v) || v.includes('${')) {
        hits.push(v)
      }
    }
    return hits
  },
  layer: line => {
    const hits = []
    const re = /(z-index\s*[:=]\s*["']?|zIndex\s*:\s*["']?|:z-index=["'])\s*(-?\d+)/g
    let m
    while ((m = re.exec(line))) {
      if (Math.abs(parseInt(m[2], 10)) >= 10) {
        hits.push(m[2])
      }
    }
    return hits
  },
  theme: line => (line.match(/theme\.dark\b/g) || [])
}

function walk (dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) {
      walk(p, out)
    } else if (/\.(vue|ts|js|scss|css)$/.test(e.name)) {
      out.push(p)
    }
  }
  return out
}

function isComment (line) {
  const t = line.trim()
  return t.startsWith('//') || t.startsWith('*') || t.startsWith('/*') || t.startsWith('<!--')
}

function count () {
  const result = {}
  const listing = []
  for (const file of walk(SRC, [])) {
    const rel = path.relative(ROOT, file).split(path.sep).join('/')
    if (ALLOW.some(a => rel.startsWith(a))) {
      continue
    }
    const lines = fs.readFileSync(file, 'utf8').split('\n')
    lines.forEach((line, i) => {
      if (isComment(line) || line.includes('tokens-allow')) {
        return
      }
      for (const [rule, fn] of Object.entries(RULES)) {
        const hits = fn(line, rel)
        if (hits.length) {
          result[rel] = result[rel] || {}
          result[rel][rule] = (result[rel][rule] || 0) + hits.length
          listing.push(`${rel}:${i + 1} ${rule} ${hits.join(' ')}`)
        }
      }
    })
  }
  return { result, listing }
}

function totals (counts) {
  const t = { colour: 0, font: 0, layer: 0, theme: 0 }
  for (const c of Object.values(counts)) {
    for (const k of Object.keys(t)) {
      t[k] += c[k] || 0
    }
  }
  return t
}

const { result, listing } = count()
const args = process.argv.slice(2)

if (args.includes('--list')) {
  console.log(listing.join('\n'))
}

if (args.includes('--update')) {
  fs.writeFileSync(BASELINE, JSON.stringify(result, null, 2) + '\n')
  console.log('check-tokens: baseline written', totals(result))
  process.exit(0)
}

const baseline = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')) : {}
const rises = []
for (const [file, c] of Object.entries(result)) {
  for (const [rule, n] of Object.entries(c)) {
    const was = (baseline[file] && baseline[file][rule]) || 0
    if (n > was) {
      rises.push(`${file}: ${rule} ${was} -> ${n}`)
    }
  }
}

console.log('check-tokens:', totals(result), 'baseline:', totals(baseline))
if (rises.length) {
  console.error('check-tokens: counts rose above the baseline (use tokens, see src/styles/tokens/):\n  ' + rises.join('\n  '))
  process.exit(1)
}
