import React, { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUpRight,
  BookOpen,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  Info,
  SlidersHorizontal,
  AudioWaveform,
  Grid2X2,
  Waves,
  Settings,
  Layers3,
  PanelLeftClose,
  PanelLeftOpen,
  Link2,
  Check,
  ZoomIn,
  CornerDownLeft,
  BookMarked,
  ArrowRight,
  ArrowLeft,
  Command,
} from 'lucide-react'
import { sections, chapters, findSection, getFigure, original } from './book'
import Wave from './Wave'
import './style.css'

const icons = [
  Info,
  BookOpen,
  AudioWaveform,
  Waves,
  Grid2X2,
  Layers3,
  Settings,
  SlidersHorizontal,
]
const number = (n) => String(n).padStart(2, '0')
const isMac = /Mac|iPhone|iPad/.test(navigator.platform)
function usePreference(key, initial) {
  const [state, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {}
  }, [key, state])
  return [state, set]
}

function Logo() {
  return (
    <a
      className="brand flex items-center"
      href="#1.0"
      aria-label="Vital 中文用户手册首页"
    >
      <svg width="39" height="38" viewBox="0 0 40 40" fill="none" aria-hidden>
        <circle cx="20" cy="19" r="15" stroke="#ab85ff" strokeWidth="2.7" />
        <path
          d="M1 7L15 9L20 17L25 9L39 7L20 38Z"
          fill="var(--bar)"
          stroke="var(--bar)"
          strokeWidth="3.5"
        />
        <path d="M1 7L14 9L20 18L26 9L39 7L20 38Z" fill="currentColor" />
      </svg>
      <b>Vital</b>
      <span>中文用户手册</span>
    </a>
  )
}

function Sidebar({ current, active, showBookmarks, bookmarks, toggle, close }) {
  const [open, setOpen] = useState(current)
  useLayoutEffect(() => setOpen(current), [current])
  const nav = useRef()
  useEffect(() => {
    const link = nav.current.querySelector('[aria-current="page"]')
    if (
      link &&
      (link.offsetTop < nav.current.scrollTop ||
        link.offsetTop + 52 > nav.current.scrollTop + nav.current.clientHeight)
    )
      nav.current.scrollTop = link.offsetTop - 16
  }, [current, open])
  return (
    <aside aria-label="章节导航">
      <div className="side-title flex items-center justify-between">
        手册目录
        <button className="icon desktop" onClick={toggle} title="收起目录">
          <PanelLeftClose size={17} />
        </button>
        <button className="icon mobile" onClick={close} title="关闭目录">
          <X />
        </button>
      </div>
      <nav ref={nav}>
        {chapters.slice(1).map(({ title, id, children, chapter: n }) => {
          const Icon = icons[n],
            expanded = open === n
          return (
            <div key={id} className="navgroup">
              <div
                className={
                  'navrow flex items-center ' +
                  (current === n ? 'selected' : '')
                }
              >
                <a
                  className="flex items-center flex-1"
                  aria-current={current === n ? 'page' : undefined}
                  href={'#' + id}
                  onClick={() => setOpen(n)}
                >
                  <Icon size={19} />
                  {title}
                </a>
                {!!children.length && (
                  <button
                    aria-expanded={expanded}
                    aria-label={(expanded ? '收起' : '展开') + title}
                    onClick={() => setOpen(expanded ? null : n)}
                  >
                    {expanded ? <ChevronDown /> : <ChevronRight />}
                  </button>
                )}
              </div>
              {!!children.length && expanded && (
                <div className="subnav">
                  {children
                    .filter((s) => s.id.split('.').length === 2)
                    .map((s) => (
                      <React.Fragment key={s.id}>
                        <a
                          className={
                            active === s.id || active.startsWith(s.id + '.')
                              ? 'here'
                              : ''
                          }
                          href={'#' + s.id}
                        >
                          <span>{s.id}</span>
                          {s.title}
                        </a>
                        {(active === s.id || active.startsWith(s.id + '.')) &&
                          children
                            .filter((sub) => sub.id.startsWith(s.id + '.'))
                            .map((sub) => (
                              <a
                                key={sub.id}
                                className={
                                  'nested ' + (active === sub.id ? 'here' : '')
                                }
                                href={'#' + sub.id}
                              >
                                {sub.title}
                              </a>
                            ))}
                      </React.Fragment>
                    ))}
                </div>
              )}
            </div>
          )
        })}
        <div className="more">
          <button
            className="navrow flex items-center w-full"
            onClick={showBookmarks}
          >
            <BookMarked size={18} />
            我的书签
            {!!bookmarks.length && (
              <small className="ml-auto">{bookmarks.length}</small>
            )}
          </button>
          <a
            href="#0.0"
            className={
              'navrow flex items-center ' + (!current ? 'selected' : '')
            }
          >
            <Info size={18} />
            关于手册
          </a>
        </div>
      </nav>
      <div className="side-bottom">
        <div className="flex justify-between items-center">
          <span>本章阅读进度</span>
          <span id="percentage" />
        </div>
        <div className="meter">
          <div id="progress" />
        </div>
      </div>
    </aside>
  )
}

function Figure({ block, preview }) {
  return (
    <figure className={'fig fig' + block.ids[0]}>
      <div className="flex items-center justify-center gap-3 flex-wrap">
        {block.ids.map((id) => (
          <button
            key={id}
            title={'放大查看' + block.title}
            onClick={() => preview(id, block.title)}
          >
            <img src={getFigure(id)} alt={block.title} />
            <ZoomIn size={16} />
          </button>
        ))}
      </div>
      {block.keys && (
        <figcaption>
          {block.keys.map((key, i) => (
            <span key={i}>
              <b>{i + 1}</b>
              {key}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  )
}

function Block({ block: b, preview, id }) {
  switch (b.type) {
    case 'heading':
      return <h3>{b.text}</h3>
    case 'link':
      return (
        <a className="external" href={b.url} target="_blank" rel="noreferrer">
          {b.text}
          <ArrowUpRight size={15} />
        </a>
      )
    case 'note':
      return (
        <div className="note flex gap-3">
          <Info className="shrink-0 mt-1" size={18} />
          {b.text}
        </div>
      )
    case 'code':
      return <pre>{b.text}</pre>
    case 'image':
      return <Figure block={b} preview={preview} />
    case 'list':
      return (
        <dl>
          {b.rows.map(([term, desc], index) => {
            const target = id === '1.2' ? [2, 5, 4, 7][index] : null
            return (
              <div key={term}>
                <dt>
                  {target ? (
                    <a href={'#' + target + '.0'}>
                      {term}
                      <ArrowRight size={15} />
                    </a>
                  ) : (
                    term
                  )}
                </dt>
                <dd>{desc}</dd>
              </div>
            )
          })}
        </dl>
      )
    default:
      return <p>{b.text}</p>
  }
}

function Section({ section: s, preview, saved, mark }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(
        location.href.split('#')[0] + '#' + s.id,
      )
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      location.hash = s.id
    }
  }
  const intro = s.id.endsWith('.0')
  return (
    <section
      id={s.id}
      className={intro ? 'intro' : s.id.split('.').length > 2 ? 'minor' : ''}
    >
      {!intro && (
        <div className="heading flex items-center">
          <h2>
            <span>{s.id}</span>
            {s.title}
            <small>{s.en}</small>
          </h2>
          <div className="tools ml-auto flex">
            <button className="icon" title="复制小节链接" onClick={copy}>
              {copied ? <Check /> : <Link2 />}
            </button>
            <button
              className={'icon ' + (saved ? 'saved' : '')}
              title={saved ? '移除书签' : '添加书签'}
              onClick={() => mark(s.id)}
            >
              <Bookmark fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      )}
      <div className={s.id === '1.1' ? 'sizing' : ''}>
        {s.blocks.map((b, i) => (
          <Block key={i} block={b} preview={preview} id={s.id} />
        ))}
      </div>
    </section>
  )
}

function Modal({ children, close, label, kind }) {
  const ref = useRef()
  useEffect(() => {
    ref.current.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      aria-label={label}
      ref={ref}
      className={kind}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div>{children}</div>
    </dialog>
  )
}

function Viewer({ image, close }) {
  const [zoomed, zoom] = useState(false)
  return (
    <Modal kind="viewer" label={image.title} close={close}>
      <button className="icon" title="关闭图片" onClick={close}>
        <X />
      </button>
      <div className="picture">
        <button
          className={zoomed ? 'zoomed' : ''}
          title={zoomed ? '适应窗口' : '进一步放大'}
          onClick={() => zoom(!zoomed)}
        >
          <img
            src={getFigure(image.id)}
            alt={image.title}
            onLoad={(e) => {
              const img = e.currentTarget
              img.style.setProperty('--wide', img.naturalWidth * 2 + 'px')
            }}
          />
        </button>
      </div>
      <div>{image.title}</div>
    </Modal>
  )
}

function Finder({ saved, mark, close }) {
  const [query, change] = useState('')
  const [selected, select] = useState(0)
  const key = query.trim().toLowerCase()
  const results = saved
    ? sections.filter((s) => saved.includes(s.id))
    : !key
      ? chapters.slice(1)
      : sections
          .map((s) => {
            const i = s.body.toLowerCase().indexOf(key)
            const title = (s.id + ' ' + s.title + ' ' + s.en)
              .toLowerCase()
              .includes(key)
            return {
              ...s,
              score: title ? 2 : i >= 0 ? 1 : 0,
              excerpt:
                i < 0
                  ? ''
                  : (i > 15 ? '…' : '') +
                    s.body.slice(Math.max(i - 15, 0), i + 45) +
                    '…',
            }
          })
          .filter((s) => s.score)
          .sort((a, b) => b.score - a.score)
  function move(e) {
    if (e.isComposing || e.nativeEvent.isComposing || !results.length) return
    if (e.key === 'Enter') {
      location.hash = results[selected].id
      close()
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const i =
        (selected + (e.key === 'ArrowDown' ? 1 : -1) + results.length) %
        results.length
      select(i)
      document
        .getElementById('result-' + i)
        ?.scrollIntoView({ block: 'nearest' })
    }
  }
  return (
    <Modal kind="finder" label={saved ? '我的书签' : '搜索手册'} close={close}>
      <div className="flex items-center gap-3 field">
        {saved ? (
          <>
            <BookMarked />
            <b className="flex-1">我的书签</b>
          </>
        ) : (
          <>
            <Search />
            <input
              autoFocus
              placeholder="搜索章节、参数或英文术语…"
              aria-label="搜索手册"
              value={query}
              onChange={(e) => {
                change(e.target.value)
                select(0)
              }}
              onKeyDown={move}
            />
          </>
        )}
        <button className="icon" onClick={close} title="关闭">
          <X />
        </button>
      </div>
      <div className="results">
        {!saved && (
          <small>{key ? results.length + ' 个搜索结果' : '快速跳转'}</small>
        )}
        {!results.length && (
          <p>
            {saved
              ? '还没有书签。点击章节或小节标题旁的书签图标即可收藏。'
              : '没有匹配的内容，请尝试其他中英文关键词。'}
          </p>
        )}
        {results.map((s, i) => (
          <div
            key={s.id}
            id={'result-' + i}
            className={
              'result flex items-center ' +
              (!saved && i === selected ? 'chosen' : '')
            }
            onMouseMove={() => select(i)}
          >
            <a href={'#' + s.id} className="flex-1" onClick={close}>
              <span>
                {s.id}　{s.title}
              </span>{' '}
              <small>{s.en}</small>
              {s.excerpt && <p>{s.excerpt}</p>}
            </a>
            {saved ? (
              <button
                title="移除书签"
                className="icon saved"
                onClick={() => mark(s.id)}
              >
                <Bookmark fill="currentColor" />
              </button>
            ) : (
              i === selected && <CornerDownLeft size={16} />
            )}
          </div>
        ))}
      </div>
    </Modal>
  )
}

function App() {
  const [current, setCurrent] = useState(
    () => findSection(location.hash).chapter,
  )
  const [active, setActive] = useState(() => findSection(location.hash).id)
  const [modal, setModal] = useState(null)
  const [mobile, setMobile] = useState(false)
  useEffect(() => {
    if (!mobile) return
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [mobile])
  const [collapsed, collapse] = useState(false)
  const [light, setLight] = usePreference('vital.light', false)
  const [saved, setSaved] = usePreference('vital.saved', [])
  const mark = (id) =>
    setSaved((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
    )
  const close = () => setModal(null)
  const chapter = chapters[current]
  const prev = chapters[current - 1],
    next = chapters[current + 1]
  const preview = (id, title) => setModal({ id, title })
  const activeSection = sections.find((s) => s.id === active)
  function go() {
    const dest = findSection(location.hash)
    setCurrent(dest.chapter)
    setActive(dest.id)
    setMobile(false)
    close()
    requestAnimationFrame(() => {
      if (dest.id.endsWith('.0')) window.scrollTo(0, 0)
      else document.getElementById(dest.id)?.scrollIntoView()
    })
  }
  useLayoutEffect(() => {
    go()
    const click = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (a && !e.metaKey && !e.ctrlKey) {
        setMobile(false)
        if (a.hash === location.hash) {
          e.preventDefault()
          go()
        }
      }
    }
    const keys = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setModal('search')
        setMobile(false)
      }
      if (e.key === 'Escape') setMobile(false)
    }
    window.addEventListener('hashchange', go)
    document.addEventListener('click', click)
    document.addEventListener('keydown', keys)
    return () => {
      window.removeEventListener('hashchange', go)
      document.removeEventListener('click', click)
      document.removeEventListener('keydown', keys)
    }
  }, [])
  useLayoutEffect(() => {
    document.title = chapter.title + ' · Vital 中文用户手册'
    const nodes = [...document.querySelectorAll('article section')]
    const track = () => {
      const end = document.documentElement.scrollHeight - innerHeight
      const progress =
        end > 0 ? Math.min(100, Math.round((100 * scrollY) / end)) : 100
      document.getElementById('progress').style.width = progress + '%'
      document.getElementById('percentage').textContent = progress + '%'
      const visible = nodes.filter(
        (el) => el.getBoundingClientRect().top <= 130,
      )
      setActive(
        (scrollY > 0 && scrollY >= end - 1 ? nodes.at(-1) : visible.at(-1))
          ?.id || chapter.id,
      )
    }
    const observer = new ResizeObserver(track)
    observer.observe(document.querySelector('article'))
    window.addEventListener('scroll', track, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', track)
    }
  }, [current])
  return (
    <div
      className={
        'app ' +
        (light ? 'light ' : '') +
        (mobile ? 'opened ' : '') +
        (collapsed ? 'collapsed' : '')
      }
    >
      <header className="flex items-center justify-between">
        <button
          title="打开目录"
          onClick={() => setMobile(true)}
          className="icon mobile"
        >
          <Menu />
        </button>
        <Logo />
        <button
          className="search flex items-center gap-3"
          title="搜索手册"
          onClick={() => setModal('search')}
        >
          <Search size={17} />
          <span>搜索手册…</span>
          <kbd className="ml-auto">
            {isMac ? <Command size={12} /> : 'Ctrl'} K
          </kbd>
        </button>
        <div className="actions flex items-center">
          <button
            className="icon"
            title={light ? '切换深色模式' : '切换浅色模式'}
            onClick={() => setLight(!light)}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <a
            title={'查看英文原版第 ' + activeSection.page + ' 页'}
            href={original + '#page=' + activeSection.page}
            className="flex items-center gap-2"
            target="_blank"
            rel="noreferrer"
          >
            <FileText size={16} />
            <span>原版 PDF</span>
            <ArrowUpRight size={14} />
          </a>
        </div>
      </header>
      {mobile && (
        <button
          className="overlay"
          aria-label="收起目录"
          onClick={() => setMobile(false)}
        />
      )}
      <Sidebar
        {...{ current, active }}
        bookmarks={saved}
        showBookmarks={() => {
          setMobile(false)
          setModal('saved')
        }}
        close={() => setMobile(false)}
        toggle={() => collapse(true)}
      />
      <main>
        <div className="reader mx-auto">
          <div id="breadcrumb" className="crumb flex items-center">
            {collapsed && (
              <button
                className="icon desktop mr-2"
                title="展开目录"
                onClick={() => collapse(false)}
              >
                <PanelLeftOpen />
              </button>
            )}
            <BookOpen size={16} />
            <a href="#1.0">用户手册</a>
            <ChevronRight size={14} />
            <span>{chapter.title}</span>
            <div className="flex ml-auto items-center">
              <button
                className={
                  'icon ' + (saved.includes(chapter.id) ? 'saved' : '')
                }
                onClick={() => mark(chapter.id)}
                title={saved.includes(chapter.id) ? '移除章节书签' : '收藏章节'}
              >
                <Bookmark
                  fill={saved.includes(chapter.id) ? 'currentColor' : 'none'}
                />
              </button>
              <i />
              {prev ? (
                <a
                  className="icon"
                  href={'#' + prev.id}
                  title={'上一章 · ' + prev.title}
                >
                  <ChevronLeft />
                </a>
              ) : (
                <ChevronLeft className="disabled" />
              )}
              {next ? (
                <a
                  className="icon"
                  href={'#' + next.id}
                  title={'下一章 · ' + next.title}
                >
                  <ChevronRight />
                </a>
              ) : (
                <ChevronRight className="disabled" />
              )}
            </div>
          </div>
          <div className="hero">
            <Wave chapter={current} />
            <div className="relative">
              <div className="eyebrow flex items-center gap-3">
                CHAPTER {number(current)}
              </div>
              <h1>{chapter.title}</h1>
              <div className="english">{chapter.en}</div>
            </div>
          </div>
          <article key={current}>
            {[chapter, ...chapter.children].map((s) => (
              <Section
                key={s.id}
                section={s}
                preview={preview}
                saved={saved.includes(s.id)}
                mark={mark}
              />
            ))}
          </article>
          <footer className="flex justify-between">
            {prev && (
              <a href={'#' + prev.id}>
                <ArrowLeft />
                {prev.title}
              </a>
            )}
            {next && (
              <a className="ml-auto" href={'#' + next.id}>
                {next.title}
                <ArrowRight />
              </a>
            )}
          </footer>
        </div>
      </main>
      {modal?.id ? (
        <Viewer image={modal} close={close} />
      ) : (
        modal && (
          <Finder
            saved={modal === 'saved' ? saved : null}
            mark={mark}
            close={close}
          />
        )
      )}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
