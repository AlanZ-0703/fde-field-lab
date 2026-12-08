import { project, type Form, Slider, Table, Pill, Stats } from '../../web/kit'
import demo from './demo.json'
import edge from './edge.json'

type Result = {
  summary: string
  decision: string
  checks: {
    id: string
    action: string
    count: number
    notes: string[]
    error: number | null
    delta: number
    old: number
    new: number
  }[]
}
function Inputs({ data, set }: Form<typeof demo>) {
  return (
    <>
      <Slider
        label="每组最小样本"
        min={50}
        max={1000}
        step={50}
        value={data.minimum}
        onChange={(minimum) => set({ minimum })}
      />
      <Slider
        label="错误率上限"
        min={0}
        max={10}
        step={0.5}
        unit="%"
        value={data.errorBudget}
        onChange={(errorBudget) => set({ errorBudget })}
      />
      <Slider
        label="P95 增幅上限"
        min={0}
        max={150}
        step={5}
        unit="%"
        value={data.slowBudget}
        onChange={(slowBudget) => set({ slowBudget })}
      />
      <small>仅对离线观测数据提出建议。任一区域超限优先回滚，样本不足的区域暂缓扩量。</small>
    </>
  )
}
function View({ r }: { r: Result }) {
  return (
    <>
      <Stats
        items={[
          ['发布建议', r.decision],
          ['新版本请求', r.checks.reduce((n, c) => n + c.count, 0)],
          ['异常区域', r.checks.filter((c) => c.action === 'rollback').length],
        ]}
      />
      {r.checks.map((c) => (
        <div className="cohort" key={c.id}>
          <div className="row">
            <b>{c.id}</b>
            <small>
              {c.old} → {c.new} ms
            </small>
          </div>
          <div className="meter">
            <i
              style={{
                width: Math.min(100, (100 * c.new) / Math.max(...r.checks.map((i) => i.new))) + '%',
                background: c.action === 'rollback' ? '#cc5038' : '',
              }}
            />
          </div>
        </div>
      ))}
      <Table
        headers={['区域', '样本量', '错误率', 'P95 增长', '判断依据']}
        rows={r.checks.map((c) => [
          c.id,
          c.count,
          c.error == null ? '—' : c.error + '%',
          c.delta + '%',
          <Pill mood={c.action === 'expand' ? 'good' : c.action === 'hold' ? 'warn' : 'bad'}>
            {c.notes.join(' / ') || '达标'}
          </Pill>,
        ])}
      />
    </>
  )
}

export default project(demo, edge, Inputs, View)
