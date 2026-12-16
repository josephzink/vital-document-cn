// Also produce a portable HTML edition for readers without a web server.
import { readFile, writeFile } from 'node:fs/promises'
const html = await readFile('dist/index.html', 'utf8')
const inline = await Promise.all(
  [
    ...html.matchAll(
      /<(script|link) [^>]*(?:src|href)="\.\/(assets\/[^"]+)"[^>]*>(?:<\/script>)?/g,
    ),
  ].map(async ([tag, type, path]) => {
    const body = await readFile('dist/' + path, 'utf8')
    return [
      tag,
      type === 'link'
        ? '<style>' + body + '</style>'
        : '<script type="module">' +
          body.replaceAll('</script', '<\\/script') +
          '</script>',
    ]
  }),
)
await writeFile(
  'dist/Vital-中文用户手册.html',
  inline.reduce((s, [tag, body]) => s.replace(tag, () => body), html),
)
