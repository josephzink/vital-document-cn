import source from './manual.txt?raw'
import pdf from '../vital_user_manual.pdf?inline'

export const figures = import.meta.glob('./fig/*.png', {
  eager: true,
  query: '?inline',
  import: 'default',
})
export const getFigure = (id) =>
  figures['./fig/v-' + id.padStart(3, '0') + '.png']

// The desktop edition embeds the original, so its page links also work offline.
export const original = pdf.startsWith('data:')
  ? URL.createObjectURL(
      new Blob(
        [Uint8Array.from(atob(pdf.split(',')[1]), (c) => c.charCodeAt(0))],
        { type: 'application/pdf' },
      ),
    )
  : pdf

export const sections = source
  .trim()
  .split(/^#(?=\d)/m)
  .filter(Boolean)
  .map((part) => {
    const [head, ...lines] = part.trim().split('\n')
    const [label, en, page] = head.split('|')
    const [id, title] = label.split(' ')
    const blocks = []
    lines.forEach((line) => {
      const fields = line.split('|')
      if (line.startsWith('@')) {
        blocks.push({
          type: 'image',
          ids: fields[0].slice(1).split(','),
          title: fields[1],
          keys: fields[2]?.split('、'),
        })
      } else if (line.startsWith('+')) {
        const space = line.lastIndexOf(' ')
        blocks.push({
          type: 'link',
          text: line.slice(1, space),
          url: line.slice(space + 1),
        })
      } else if (line.startsWith('##'))
        blocks.push({ type: 'heading', text: line.slice(2) })
      else if (line.startsWith('>'))
        blocks.push({ type: 'note', text: line.slice(1) })
      else if (line.startsWith('='))
        blocks.push({ type: 'code', text: line.slice(1) })
      else if (fields.length > 1) {
        if (blocks.at(-1)?.type !== 'list')
          blocks.push({ type: 'list', rows: [] })
        blocks.at(-1).rows.push(fields)
      } else if (line) blocks.push({ type: 'text', text: line })
    })
    return {
      id,
      title,
      en,
      page,
      blocks,
      chapter: Number(id[0]),
      body: lines.join(' ').replace(/https?:\S+|@\d+(,\d+)*|[>#|=+]/g, ' '),
    }
  })
export const chapters = sections
  .filter((s) => s.id.endsWith('.0'))
  .map((ch) => ({
    ...ch,
    children: sections.filter((s) => s.chapter === ch.chapter && s !== ch),
  }))
export const findSection = (hash) =>
  sections.find((s) => '#' + s.id === hash) || chapters[1]
