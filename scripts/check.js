import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const source = readFileSync('src/manual.txt', 'utf8')
const entries = [...source.matchAll(/^#([0-9a-z.]+) (.+?)\|(.+?)\|(\d+)$/gm)]
// Printed page starts in the supplied PDF, including corrections to its TOC.
const pages = [
  [2],
  [3, 3, 3, 3, 4],
  [5, 6, 6, 7, 7, 8, 8, 9, 10, 11, 11, 12, 12, 13],
  [16, 17, 18, 21, 22, 23, 23],
  [24, 24, 25],
  [27, 27, 28, 30, 31, 33, 34, 35, 36, 37],
  [39],
  [40, 40, 42],
]
assert.deepEqual(
  entries.map((m) => Number(m[4])),
  pages.flat(),
)
const ids = entries.map((m) => m[1])
assert.equal(new Set(ids).size, 44)
assert.deepEqual(
  ids.filter((id) => id.endsWith('.0')),
  pages.map((_, i) => i + '.0'),
)
const figures = [...source.matchAll(/^@([\d,]+)\|(.+)$/gm)].flatMap((m) =>
  m[1].split(',').map(Number),
)
assert.deepEqual(
  figures.sort((a, b) => a - b),
  Array.from({ length: 50 }, (_, i) => i),
)
for (const n of figures)
  assert.ok(existsSync('src/fig/v-' + String(n).padStart(3, '0') + '.png'))
const html = readFileSync('dist/Vital-中文用户手册.html', 'utf8')
assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+stylesheet/)
assert.ok(html.includes(readFileSync('vital_user_manual.pdf', 'base64')))
for (const n of figures)
  assert.ok(
    html.includes(
      readFileSync(
        'src/fig/v-' + String(n).padStart(3, '0') + '.png',
        'base64',
      ),
    ),
  )
console.log('已核对 44 个目录条目及起始页、50 处插图和离线版内嵌的原始 PDF。')
