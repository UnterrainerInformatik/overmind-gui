// Every icon or fab button carries a name (openspec change
// `accessible-controls-and-locale`): `aria-label` or `title`, bound or plain.
// Reads the templates of all single-file components below src/.
const assert = require('assert')
const fs = require('fs')
const path = require('path')

const SRC = path.join(__dirname, '..', '..', 'src')

function vueFiles (dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      return vueFiles(full)
    }
    return entry.name.endsWith('.vue') ? [full] : []
  })
}

// The attribute text of every opening `<v-btn` tag; a `>` inside a quoted
// attribute value does not end the tag.
function buttonTags (template) {
  const tags = []
  const re = /<v-btn\b/g
  let m
  while ((m = re.exec(template)) !== null) {
    let i = m.index + m[0].length
    let quote = null
    for (; i < template.length; i++) {
      const c = template[i]
      if (quote) {
        if (c === quote) {
          quote = null
        }
      } else if (c === '"' || c === "'") {
        quote = c
      } else if (c === '>') {
        break
      }
    }
    const close = template.indexOf('</v-btn>', i)
    const body = close < 0 ? '' : template.slice(i + 1, close)
    tags.push({ attrs: template.slice(m.index + m[0].length, i), body, line: template.slice(0, m.index).split('\n').length })
  }
  return tags
}

// Nothing but an icon between the tags: no visible text to name the button.
function iconOnly (body) {
  return body.replace(/<v-icon[^>]*>[\s\S]*?<\/v-icon>/g, '').replace(/<[^>]+>/g, '').trim() === '' && /<v-icon/.test(body)
}

const ICON = /(^|\s)(:?icon|fab)(\s|=|$)/
const NAMED = /(^|\s)(:|v-bind:)?(aria-label|title)=/

test('every icon, fab and icon-only button has aria-label or title', () => {
  const unnamed = []
  for (const file of vueFiles(SRC)) {
    const template = fs.readFileSync(file, 'utf8').split('<script')[0]
    for (const tag of buttonTags(template)) {
      if ((ICON.test(tag.attrs) || iconOnly(tag.body)) && !NAMED.test(tag.attrs)) {
        unnamed.push(path.relative(SRC, file) + ':' + tag.line)
      }
    }
  }
  assert.deepStrictEqual(unnamed, [])
})
