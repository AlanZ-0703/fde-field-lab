import { project, type Form, Stats, Slider, Export, Warning } from '../../web/kit'
import demo from './demo.json'
import edge from './edge.json'

type Slot = { hour: number; load: number; grid: number; delta: number; soc: number; tariff: number }
type Result = {
  summary: string
  feasible: boolean
  base: number
  cost: number
  savings: number
  schedule: Slot[]
  peak: number
}
function Inputs({ data, set }: Form<typeof demo>) {
  return (
    <>
      <Slider
        label="电网取电上限"
        value={data.limit}
        min={8}
        max={24}
        onChange={(limit) => set({ limit })}
        unit="kW"
      />
      <Slider
        label="储能容量"
        value={data.capacity}
        min={data.initial}
        max={32}
        onChange={(capacity) => set({ capacity })}
        unit="kWh"
      />
      <Slider
        label="电池侧功率"
        value={data.power}
        min={1}
        max={10}
        onChange={(power) => set({ power })}
        unit="kW"
      />
      <small>
        按小时排程，初始和日末电量均为 {data.initial} kWh。充电效率
        90%，放电按理想模型计算，不允许反送电。
      </small>
    </>
  )
}
function View({ r }: { r: Result }) {
  if (!r.feasible)
    return <Warning>当前参数无可行解。请提高取电上限或放宽电池功率限制，再运行一次。</Warning>
  const cap = Math.ceil(Math.max(...r.schedule.map((t) => Math.max(t.grid, t.load)), 1) / 3) * 3
  const line = (key: 'grid' | 'load') =>
    r.schedule.map((t, i) => 20 + i * 24 + ',' + (185 - (t[key] / cap) * 153)).join(' ')
  return (
    <>
      <Stats
        items={[
          ['无储能电费', '¥' + r.base],
          ['排程后', '¥' + r.cost],
          ['最大取电', r.peak + ' kW'],
        ]}
      />
      <div className="legend">
        <span>● 调度后取电</span>
        <small>┄ 原始负荷 · kW</small>
      </div>
      <svg viewBox="0 0 600 218" className="chart" role="img" aria-label="原始负荷与优化后取电曲线">
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <text x="14" y={189 - i * 51} textAnchor="end" fontSize="11" fill="#66716b">
              {(i * cap) / 3}
            </text>
            <path d={'M20 ' + (185 - i * 51) + 'H580'} stroke="#dae1df" />
          </g>
        ))}
        <polyline
          points={line('load')}
          stroke="#848f88"
          strokeDasharray="5 4"
          fill="none"
          strokeWidth="2.2"
        />
        <polyline
          points={line('grid')}
          fill="none"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="3.2"
        />
        {r.schedule.map((t, i) => (
          <circle
            key={i}
            cx={20 + i * 24}
            cy={185 - (t.grid / cap) * 153}
            r="3"
            fill="currentColor"
          >
            <title>
              {i} 时 · {t.grid} kW · 余电 {t.soc} kWh
            </title>
          </circle>
        ))}
        {[0, 4, 8, 12, 16, 20, 23].map((i) => (
          <text x={20 + i * 24} y="207" key={i} textAnchor="middle" fontSize="12" fill="#66716b">
            {i}:00
          </text>
        ))}
      </svg>
      <div className="row">
        <small>逐小时充放电计划</small>
        <Export name="schedule" rows={r.schedule} />
      </div>
    </>
  )
}

export default project(demo, edge, Inputs, View)
