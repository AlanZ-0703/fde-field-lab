import { project, type Form, Slider, Select, Stats } from '../../web/kit'
import demo from './demo.json'
import edge from './edge.json'

type Plan = {
  time: number
  path: string[]
  bars: { id: string; start: number; end: number; duration: number }[]
}
type Result = { summary: string; before: Plan; after: Plan; saved: number }
function Inputs({ data, set }: Form<typeof demo>) {
  return (
    <>
      <Select
        label="待优化的服务"
        value={data.target}
        options={data.nodes.map((x) => [x.id, x.id])}
        onChange={(target) => set({ target })}
      />
      <Slider
        label="耗时降低比例"
        min={0}
        max={100}
        value={data.cut}
        unit="%"
        onChange={(cut) => set({ cut })}
      />
      <small>模拟并行依赖。节点只在所有上游完成后启动，右侧标出优化后的一条最长路径。</small>
    </>
  )
}
function View({ r }: { r: Result }) {
  const longest = r.before.time || 1
  return (
    <>
      <Stats
        items={[
          ['原耗时', r.before.time + ' ms'],
          ['优化后', r.after.time + ' ms'],
          ['实际节约', r.saved + ' ms'],
        ]}
      />
      <div className="legend">
        <span>● 优化后关键路径</span>
        <small>■ 其余调用</small>
      </div>
      {r.after.bars.map((b) => (
        <div className="waterfall" key={b.id}>
          <small>{b.id}</small>
          <div>
            <i
              className={r.after.path.includes(b.id) ? 'critical' : ''}
              style={{
                left: (100 * b.start) / longest + '%',
                width: (100 * b.duration) / longest + '%',
              }}
            />
          </div>
          <code>{+b.duration.toFixed(1)} ms</code>
        </div>
      ))}
      <div className="hint">
        原路径　{r.before.path.join(' → ')}
        <br />
        新路径　{r.after.path.join(' → ')}
      </div>
    </>
  )
}

export default project(demo, edge, Inputs, View)
