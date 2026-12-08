import { project, type Form, Select, Slider, Stats, Pill, Table } from '../../web/kit'
import demo from './demo.json'
import edge from './edge.json'

const verdict = { allow: '放行', deny: '拒绝', review: '待复核' }
type Result = {
  summary: string
  counts: { allow: number; deny: number; review: number }
  log: { id: string; tool: string; action: keyof typeof verdict; reason: string; preview: string }[]
}
function Inputs({ data, set }: Form<typeof demo>) {
  return (
    <>
      <Select
        label="模拟身份"
        value={data.role}
        options={[
          ['manager', '主管'],
          ['agent', '一线客服'],
        ]}
        onChange={(role) => set({ role })}
      />
      <Select
        label="服务租户"
        value={data.tenant}
        options={[
          ['south', '南区业务组'],
          ['north', '北区业务组'],
        ]}
        onChange={(tenant) => set({ tenant })}
      />
      <Slider
        label="可提议退款上限"
        min={0}
        max={500}
        step={10}
        unit="元"
        value={Number(data.limit)}
        onChange={(limit) => set({ limit: String(limit) })}
      />
      <small>租户、角色、工具名和金额逐项校验。通过策略的退款提议仍需人工复核。</small>
    </>
  )
}
function View({ r }: { r: Result }) {
  return (
    <>
      <Stats
        items={[
          ['允许查询', r.counts.allow],
          ['待复核', r.counts.review],
          ['已拒绝', r.counts.deny],
        ]}
      />
      <Table
        headers={['调用', '工具', '处置', '原因']}
        rows={r.log.map((x) => [
          x.id,
          <code>{x.tool}</code>,
          <Pill mood={x.action === 'allow' ? 'good' : x.action === 'deny' ? 'bad' : 'warn'}>
            {verdict[x.action]}
          </Pill>,
          x.reason,
        ])}
      />
      {r.log
        .filter((x) => x.preview !== '—')
        .map((x) => (
          <div className="hint" key={x.id}>
            脱敏预览 · {x.preview}
          </div>
        ))}
      <small>只演示邮箱与手机号的模式识别，示例用于本地测试。</small>
    </>
  )
}

export default project(demo, edge, Inputs, View)
