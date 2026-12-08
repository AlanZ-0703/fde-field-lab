import { project, type Form, Stats, Table, Pill, Export, yuan } from '../../web/kit'
import demo from './demo.json'
import edge from './edge.json'

import { useState } from 'react'
type Line = {
  order: string
  due: number | null
  paid: number
  delta: number
  count: number
  state: string
}
type Result = {
  summary: string
  items: Line[]
  unmatched: Line[]
  absolute: number
  repeats: string[]
}
function Inputs({ data, set }: Form<typeof demo>) {
  return (
    <>
      <h3>订单应收金额</h3>
      {data.orders.map((o, i) => (
        <label key={o.id} className="cash">
          {o.id}
          <input
            aria-label={o.id}
            value={o.due}
            onChange={(e) =>
              set({
                orders: data.orders.map((v, j) => (i === j ? { ...v, due: e.target.value } : v)),
              })
            }
          />
        </label>
      ))}
      <small>
        导入 {data.payments.length} 条支付与退款流水。可在 JSON 编辑器修改金额，或添加新的退款事件。
      </small>
    </>
  )
}
function View({ r }: { r: Result }) {
  const [only, setOnly] = useState(false)
  return (
    <>
      <Stats
        items={[
          ['平账订单', r.items.length - r.unmatched.length],
          ['异常条目', r.unmatched.length],
          ['绝对差额', yuan(r.absolute)],
        ]}
      />
      <div className="row">
        <label className="check">
          <input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} />
          只看差异
        </label>
        <Export name="exceptions" rows={r.unmatched} />
      </div>
      <Table
        headers={['订单', '应收', '实收', '差额', '状态']}
        rows={(only ? r.unmatched : r.items).map((v) => [
          v.order,
          v.due == null ? '—' : yuan(v.due),
          yuan(v.paid),
          yuan(v.delta),
          <Pill mood={v.state === '平账' ? 'good' : 'warn'}>{v.state}</Pill>,
        ])}
      />
      <small>完全重复的流水编号　{r.repeats.join('，') || '无'}</small>
    </>
  )
}

export default project(demo, edge, Inputs, View)
