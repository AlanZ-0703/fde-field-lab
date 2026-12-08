import { project, type Form, Stats, Table, Pill, Slider } from '../../web/kit'
import demo from './demo.json'
import edge from './edge.json'

type Result = {
  summary: string
  matched: number
  points: number
  distance: number
  assignments: {
    ticket: string
    skill: string
    priority: number
    worker: string | null
    distance: number | null
    reason: string | null
  }[]
}
function Inputs({ data, set }: Form<typeof demo>) {
  return (
    <>
      <Slider
        label="单程服务半径"
        value={data.radius}
        min={1}
        max={18}
        unit="km"
        onChange={(radius) => set({ radius })}
      />
      <h3>可派工程师</h3>
      {data.staff.map((p) => (
        <div className="row compact" key={p.id}>
          <b>{p.id}</b>
          <small>{p.skills.join(' · ')}</small>
        </div>
      ))}
      <small>每人同一班次最多接一单。模拟坐标使用街区距离，每格 1 km。</small>
    </>
  )
}
function View({ r }: { r: Result }) {
  return (
    <>
      <Stats
        items={[
          ['已指派', r.matched + '/' + r.assignments.length],
          ['优先级总分', r.points],
          ['总路程', r.distance + ' km'],
        ]}
      />
      <Table
        headers={['地点', '技能', '优先级', '派单结果', '路程']}
        rows={r.assignments.map((a) => [
          a.ticket,
          a.skill,
          '●'.repeat(a.priority),
          <Pill mood={a.worker ? 'good' : 'warn'}>{a.worker || a.reason}</Pill>,
          a.distance == null ? '—' : a.distance + ' km',
        ])}
      />
      <p className="hint">先最大化优先级总分，同分时优先多派工单，最后选总路程更短的方案。</p>
    </>
  )
}

export default project(demo, edge, Inputs, View)
