import { project, type Form, Stats, Table, Pill, Export, yuan } from '../../web/kit'
import { useState } from 'react'
import demo from './demo.json'
import edge from './edge.json'

type Stock = { sku: string; site: string; qty: number; priceCents: number; totalCents: number }
type Result = {
  summary: string
  valid: Stock[]
  totalCents: number
  records: { line: number; item: Stock | null; issue: string | null }[]
}
function Inputs({ data, set }: Form<typeof demo>) {
  const [error, setError] = useState('')
  const readFile = async (file: File | undefined) => {
    if (!file) return
    setError('')
    if (file.size > 220000) {
      setError('请选用 220 KB 以内的 CSV 文件。')
      return
    }
    try {
      const csv = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
      set({ csv })
    } catch {
      setError('请将文件另存为 UTF-8 格式后重试。')
    }
  }
  return (
    <>
      <label>
        导入本地明细
        <input
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => {
            void readFile(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </label>
      {error && <small role="alert">{error}</small>}
      <label>
        采购表 · CSV
        <textarea
          rows={8}
          spellCheck={false}
          value={data.csv}
          onChange={(e) => set({ csv: e.target.value })}
        />
      </label>
      <div className="cols">
        {Object.entries({ sku: '物料号', site: '仓库', price: '单价', qty: '数量' }).map(
          ([key, label]) => (
            <label key={key}>
              {label}来源列
              <input
                value={data.mapping[key as keyof typeof data.mapping]}
                onChange={(e) => set({ mapping: { ...data.mapping, [key]: e.target.value } })}
              />
            </label>
          ),
        )}
      </div>
    </>
  )
}
function View({ r }: { r: Result }) {
  return (
    <>
      <Stats
        items={[
          ['有效行数', r.valid.length],
          ['隔离行数', r.records.length - r.valid.length],
          ['有效货值', yuan(r.totalCents)],
        ]}
      />
      <Table
        headers={['原行号', '仓库', 'SKU', '数量', '处理结果']}
        rows={r.records.map(({ line, item, issue }) => [
          line,
          item?.site || '—',
          item?.sku || '—',
          item?.qty || '—',
          <Pill mood={issue ? 'warn' : 'good'}>{issue || '可入库'}</Pill>,
        ])}
      />
      <div className="row">
        <small>导出有效明细，金额以分计</small>
        <Export name="inventory" rows={r.valid} />
      </div>
    </>
  )
}

export default project(demo, edge, Inputs, View)
