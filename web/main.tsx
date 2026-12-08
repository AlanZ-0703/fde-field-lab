import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Braces,
  Check,
  ChevronDown,
  CircleDot,
  Code2,
  Download,
  History,
  Layers,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import { entries } from './catalog'
import { Diagram, Stack } from './Diagram'
import { type Project, type ResultData, saveText, Warning } from './kit'
import './style.css'

const origin = 'https://github.com/AlanZ-0703/fde-field-lab'
const colors = (p: Project) => ({ '--tone': p.color, '--tint': p.tint }) as CSSProperties
const number = (p: Project) => String(entries.indexOf(p) + 1).padStart(2, '0')
type Run = { id: string | null; result: ResultData }
type HistoryRow = { id: string; time: string; summary: string }
async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch('/api/' + url, init)
  if (!response.headers.get('content-type')?.includes('json'))
    throw Error('无法连接后端，请确认本地 Python 服务正在运行。')
  const value = await response.json()
  if (!response.ok) throw Error(value.error || '请求失败')
  return value
}

function Header() {
  return (
    <header>
      <div className="wrap row">
        <a className="brand" href="#">
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
            <rect width="32" height="32" rx="8" fill="#202d28" />
            <path fill="white" d="M7 7H25V11H12V15H21V19H12V26H7Z" />
            <path d="M17 22H25V26H17Z" fill="#ff7044" />
          </svg>
          Field Lab
        </a>
        <div className="row top-actions">
          <span className="mono">FULL-STACK / FDE</span>
          <a href={origin} target="_blank" rel="noreferrer">
            <Code2 size={17} /> GitHub <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </header>
  )
}

function Gallery({ list }: { list: Project[] }) {
  const [active, filter] = useState('全部')
  const [query, search] = useState('')
  const shown = list.filter(
    (p) =>
      (active === '全部' || p.category === active) &&
      [p.slug, p.title, p.en, p.sub, p.tags]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  return (
    <main className="wrap">
      <section className="hero">
        <div>
          <div className="kicker">
            <i /> FIELD ENGINEERING　/　VOL. 01
          </div>
          <h1>
            FDE 全栈项目集<span>.</span>
          </h1>
          <p>用 10 个可运行的业务场景，演示数据接入、AI 评测、行业应用与上线运维。</p>
          <div className="tech">
            React <em>/</em> TypeScript <em>/</em> Python <em>/</em> SQLite
          </div>
        </div>
        <Stack />
      </section>
      <div className="toolbar">
        <div className="filters">
          {['全部', ...new Set(list.map((x) => x.category))].map((k) => (
            <button aria-pressed={active === k} key={k} onClick={() => filter(k)}>
              {k}
              {k === '全部' && <sup>{list.length}</sup>}
            </button>
          ))}
        </div>
        <div className="search">
          <Search size={16} />
          <input
            aria-label="搜索项目"
            placeholder="搜项目或技术关键词"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </div>
      </div>
      <div className="cards">
        {shown.map((p) => (
          <a key={p.slug} className="card" href={'#/' + p.slug} style={colors(p)}>
            <div className="row">
              <span className="label">
                {number(p)}　/　{p.en}
              </span>
              <ArrowUpRight className="arr" size={19} />
            </div>
            <div className="card-body">
              <div>
                <h2>{p.title}</h2>
                <p>{p.sub}</p>
              </div>
              <Diagram i={entries.indexOf(p)} />
            </div>
            <div className="row bottom">
              <span>{p.category}</span>
              <code>{p.tags}</code>
            </div>
          </a>
        ))}
      </div>
      {!shown.length && (
        <div className="empty">
          没有匹配的项目。
          <button
            className="outline"
            onClick={() => {
              search('')
              filter('全部')
            }}
          >
            清除筛选
          </button>
        </div>
      )}
      <footer className="row">
        <span>本地运行 · 全部采用模拟业务数据</span>
        <a href={origin + '/tree/main/projects'}>
          查看项目目录 <ArrowUpRight size={14} />
        </a>
      </footer>
    </main>
  )
}

function Lab({ p, list }: { p: Project; list: Project[] }) {
  const [edge, changeCase] = useState(false)
  const [value, edit] = useState(p.demo)
  const [raw, setRaw] = useState<string | null>(null)
  const [output, setOutput] = useState<Run>()
  const [fail, setFail] = useState('')
  const [busy, setBusy] = useState(false)
  const [log, setLog] = useState<HistoryRow[]>([])
  const [stale, mark] = useState(false)
  const seq = useRef(0)
  const next = list[(list.indexOf(p) + 1) % list.length]
  const run = async (source: unknown, preview = false) => {
    const version = ++seq.current
    setBusy(true)
    setFail('')
    try {
      const r = await api<Run>(p.slug + (preview ? '/preview' : '/run'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(source),
      })
      if (version !== seq.current) return
      setOutput(r)
      mark(false)
      try {
        const rows = await api<HistoryRow[]>(p.slug + '/history')
        if (version === seq.current) setLog(rows)
      } catch {
        /* local history is optional */
      }
    } catch (e) {
      if (version === seq.current) {
        setFail((e as Error).message)
        setOutput(undefined)
      }
    } finally {
      if (version === seq.current) setBusy(false)
    }
  }
  useEffect(() => {
    document.title = p.title + ' · Field Lab'
    void run(p.demo, true)
    return () => {
      seq.current++
      document.title = 'Field Lab · FDE 全栈项目集'
    }
  }, [p])
  const reset = (alt: boolean) => {
    const item = alt ? p.edge : p.demo
    changeCase(alt)
    setRaw(null)
    edit(item)
    setOutput(undefined)
    mark(false)
    void run(item, true)
  }
  const submit = () => {
    try {
      void run(raw === null ? value : JSON.parse(raw))
    } catch {
      setFail('JSON 格式错误，请检查引号、逗号和括号。')
      setOutput(undefined)
    }
  }
  const update = (v: unknown) => {
    edit(v)
    mark(true)
    setFail('')
  }
  return (
    <main className="wrap app" style={colors(p)}>
      <div className="row nav">
        {list.length > 1 ? (
          <a href="#">
            <ArrowLeft size={15} />
            全部项目
          </a>
        ) : (
          <span>独立运行</span>
        )}
        <a href={origin + '/tree/main/projects/' + p.slug} target="_blank" rel="noreferrer">
          源码与说明 <ArrowUpRight size={15} />
        </a>
      </div>
      <section className="intro">
        <div className="symbol">
          <Diagram i={entries.indexOf(p)} />
        </div>
        <div>
          <div className="label">
            {number(p)} / {p.en}　·　{p.category}
          </div>
          <h1>{p.title}</h1>
          <p>{p.brief}</p>
        </div>
      </section>
      <div className="work">
        <aside className="box">
          <div className="row heading">
            <h3>
              <SlidersHorizontal size={16} />
              场景输入
            </h3>
            <button
              aria-label="重置当前场景"
              className="subtle"
              onClick={() => reset(edge)}
              disabled={busy}
            >
              <RotateCcw size={14} />
              重置
            </button>
          </div>
          <fieldset disabled={busy}>
            <div className="toggle">
              <button aria-pressed={!edge} onClick={() => reset(false)}>
                默认样例
              </button>
              <button aria-pressed={edge} onClick={() => reset(true)}>
                {p.alt}
              </button>
            </div>
            <div className="controls">
              {raw === null ? (
                p.controls(value, update)
              ) : (
                <label>
                  请求体 · JSON
                  <textarea
                    className="json"
                    spellCheck={false}
                    value={raw}
                    onChange={(e) => {
                      setRaw(e.target.value)
                      mark(true)
                      setFail('')
                    }}
                  />
                </label>
              )}
            </div>
            <button
              className="subtle code"
              onClick={() => {
                setRaw(raw === null ? JSON.stringify(value, null, 2) : null)
                setFail('')
                if (raw !== null) mark(true)
              }}
            >
              <Braces size={15} />
              {raw === null ? '编辑完整 JSON' : '放弃 JSON 修改，返回表单'}
            </button>
            <button className="primary" disabled={busy} onClick={submit}>
              <Play size={15} fill="currentColor" />
              {busy ? '计算中…' : p.go}
            </button>
          </fieldset>
          <div className="endpoint">
            <b>POST</b> /api/{p.slug}/run
          </div>
        </aside>
        <section className="results">
          <div className="box output" aria-live="polite" data-testid="output">
            <div className="row heading">
              <h3>
                <Layers size={17} />
                运行结果
              </h3>
              {output && !stale && (
                <button
                  className="subtle"
                  onClick={() => saveText(p.slug + '-result.json', JSON.stringify(output, null, 2))}
                >
                  <Download size={15} />
                  导出结果
                </button>
              )}
            </div>
            {fail && <Warning>{fail}</Warning>}
            {stale && !fail && <div className="dirty">输入已修改，请重新运行以查看最新结果。</div>}
            {!output && !fail && busy && <div className="waiting">正在读取样例…</div>}
            {output && (
              <div className={stale ? 'stale' : ''} inert={stale}>
                <div className="summary">
                  {output.id ? <Check size={16} /> : <CircleDot size={15} />}
                  <b>{output.id ? '已运行' : '样例预览'}</b>
                  <span>{output.result.summary}</span>
                </div>
                {p.render(output.result)}
              </div>
            )}
          </div>
          <details className="box history">
            <summary>
              <History size={16} />
              本地运行记录 · {log.length}
              <ChevronDown size={16} />
            </summary>
            {!log.length && <p>预览不会写入历史。正式运行后，这里会显示最近十次结果摘要。</p>}
            {log.map((row) => (
              <p className="row" key={row.id}>
                <code>{new Date(row.time).toLocaleTimeString('zh-CN')}</code>
                {row.summary}
              </p>
            ))}
          </details>
        </section>
      </div>
      <footer className="row">
        <span>模拟数据 · 仅在本地计算</span>
        {list.length > 1 && (
          <a href={'#/' + next.slug}>
            下一个　{next.title} <ArrowRight size={15} />
          </a>
        )}
      </footer>
    </main>
  )
}

function App() {
  const [route, setRoute] = useState(location.hash.slice(2))
  const [allowed, setAllowed] = useState<string[]>([])
  const [error, setError] = useState('')
  useEffect(() => {
    const changed = () => {
      setRoute(location.hash.slice(2))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', changed)
    api<{ projects: string[] }>('projects')
      .then((d) => setAllowed(d.projects))
      .catch((e) => setError(e.message))
    return () => window.removeEventListener('hashchange', changed)
  }, [])
  const list = entries.filter((e) => allowed.includes(e.slug))
  const p = list.length === 1 ? list[0] : list.find((x) => x.slug === route)
  return (
    <>
      <Header />
      {error ? (
        <div className="wrap empty">
          <Warning>{error}</Warning>
        </div>
      ) : !list.length ? (
        <div className="wrap empty">加载项目中…</div>
      ) : p ? (
        <Lab p={p} list={list} key={p.slug} />
      ) : (
        <Gallery list={list} />
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
