import { type ComponentType, type ReactNode } from 'react'
import { Download, AlertTriangle } from 'lucide-react'

export type Form<T> = { data: T; set: (v: Partial<T>) => void }
export type ResultData = { summary: string }
export type Project = {
  slug: string
  title: string
  en: string
  category: string
  sub: string
  brief: string
  alt: string
  go: string
  tags: string
  color: string
  tint: string
  demo: unknown
  edge: unknown
  controls: (data: unknown, set: (d: unknown) => void) => ReactNode
  render: (result: ResultData) => ReactNode
}

// The server validates every edit. Raw JSON edits never flow back into typed controls.
export function project<T extends object, R extends ResultData>(
  demo: T,
  edge: unknown,
  Inputs: ComponentType<Form<T>>,
  View: ComponentType<{ r: R }>,
) {
  return {
    demo,
    edge,
    controls: (data: unknown, set: (v: unknown) => void) => (
      <Inputs data={data as T} set={(v) => set({ ...(data as T), ...v })} />
    ),
    render: (r: ResultData) => <View r={r as R} />,
  }
}
export function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[][]
  onChange: (v: string) => void
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max,
  unit = '',
  step = 1,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  min?: number
  max: number
  unit?: string
  step?: number
}) {
  return (
    <label>
      <span className="row">
        {label}
        <b>
          {value} {unit}
        </b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  )
}
export function Stats({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="stats">
      {items.map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  )
}
export function Table({ headers, rows }: { headers: string[]; rows: ReactNode[][] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {headers.map((k) => (
              <th key={k}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export function Pill({
  children,
  mood = 'good',
}: {
  children: ReactNode
  mood?: 'good' | 'warn' | 'bad'
}) {
  return <span className={'pill ' + mood}>{children}</span>
}
export function Warning({ children }: { children: ReactNode }) {
  return (
    <div className="notice">
      <AlertTriangle size={18} />
      <div>{children}</div>
    </div>
  )
}
export function saveText(name: string, text: string, mime = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type: mime }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export function Export({ name, rows }: { name: string; rows: object[] }) {
  const encode = (v: unknown) => {
    const text = String(v ?? '')
    const escaped = typeof v === 'string' && /^\s*[=+@-]/.test(text) ? "'" + text : text
    return '"' + escaped.replaceAll('"', '""') + '"'
  }
  const download = () =>
    saveText(
      name + '.csv',
      '\uFEFF' +
        [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))]
          .map((values) => values.map(encode).join(','))
          .join('\r\n'),
      'text/csv;charset=utf-8',
    )
  return (
    <button className="outline" disabled={!rows.length} onClick={download}>
      <Download size={14} />
      导出 CSV · {rows.length} 行
    </button>
  )
}
export const yuan = (c: number) => '¥' + (c / 100).toFixed(2)
