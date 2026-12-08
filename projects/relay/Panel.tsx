import { project, type Form, Stats, Table, Pill, Slider } from '../../web/kit'
import demo from './demo.json'
import edge from './edge.json'

type Result = {
  summary: string
  events: { id: string; order: string; age: number; action: string; state: keyof typeof status }[]
  accepted: number
  duplicates: number
}
const status = {
  accepted: '已入账',
  duplicate: '重复送达',
  expired: '已超时',
  invalid: '签名无效',
  conflict: '同号不同内容',
}
function Inputs({ data, set }: Form<typeof demo>) {
  const change = (age: number) =>
    set({ events: data.events.map((e, i) => (i ? e : { ...e, age })) })
  return (
    <>
      <Slider
        label="首条事件的延迟"
        min={0}
        max={600}
        value={data.events[0].age}
        onChange={change}
        unit="秒"
      />
      <div className="packet">
        {data.events.map((e, i) => (
          <div className="row" key={i}>
            <code>{e.id}</code>
            <span>{e.action}</span>
            <small>{e.age}s</small>
          </div>
        ))}
      </div>
      <button
        className="outline"
        type="button"
        onClick={() => {
          const prefix = Date.now().toString(36)
          set({
            events: data.events.map((e) => ({ ...e, id: prefix + '-' + e.id.split('-').at(-1) })),
          })
        }}
      >
        换一批事件编号
      </button>
      <small>签名窗口为 300 秒。正式运行会记住事件编号，再次运行即可测试重试。</small>
    </>
  )
}
function View({ r }: { r: Result }) {
  return (
    <>
      <Stats
        items={[
          ['新入账', r.accepted],
          ['去重', r.duplicates],
          ['已拦截', r.events.length - r.accepted - r.duplicates],
        ]}
      />
      <Table
        headers={['事件编号', '订单', '动作', '延迟', '接收记录']}
        rows={r.events.map((e) => [
          e.id,
          e.order,
          e.action,
          e.age + 's',
          <Pill mood={e.state === 'accepted' ? 'good' : e.state === 'duplicate' ? 'warn' : 'bad'}>
            {status[e.state]}
          </Pill>,
        ])}
      />
      <p className="hint">
        签名校验 → 时间窗口 → 事件去重 → 本地收件表。演示不向外部系统发送请求。
      </p>
    </>
  )
}

export default project(demo, edge, Inputs, View)
