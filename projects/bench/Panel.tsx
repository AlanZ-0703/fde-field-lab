import { project, type Form, Stats, Table, Pill, Slider, Warning } from '../../web/kit'
import demo from './demo.json'
import edge from './edge.json'

type Grade = { ok: boolean; reason: string; answer: string; ms: number }
type Metric = { hits: number; rate: number; p95: number }
type Result = {
  summary: string
  metrics: { A: Metric; B: Metric }
  cases: { id: string; A: Grade; B: Grade }[]
  regressions: string[]
  decision: string
}
type Sample = { answer: string; source: string | null; ms: number }
type Input = {
  budget: number
  cases: { id: string; expected: string; source: string | null; A: Sample; B: Sample }[]
}
function Inputs({ data, set }: Form<Input>) {
  return (
    <>
      <Slider
        label="P95 时延上限"
        value={data.budget}
        min={300}
        max={2000}
        step={25}
        unit="ms"
        onChange={(budget) => set({ budget })}
      />
      <label>
        候选版 · 定制品引用编号
        <input
          value={data.cases[4].B.source ?? ''}
          onChange={(e) =>
            set({
              cases: data.cases.map((c, i) =>
                i !== 4 ? c : { ...c, B: { ...c.B, source: e.target.value } },
              ),
            })
          }
        />
      </label>
      <small>
        样例使用两组模拟回答。候选版的答案和出处须全部正确，P95 也要达标。定制品应引用 R-12。
      </small>
    </>
  )
}
function View({ r }: { r: Result }) {
  const { A, B } = r.metrics
  const grade = (g: Grade) => <Pill mood={g.ok ? 'good' : 'bad'}>{g.reason}</Pill>
  return (
    <>
      <Stats
        items={[
          ['基线 A', A.rate + '%'],
          ['候选 B', B.rate + '%'],
          ['B 版 P95', B.p95 + ' ms'],
        ]}
      />
      {r.regressions.length > 0 && (
        <Warning>新版本在「{r.regressions.join('、')}」上发生回退。</Warning>
      )}
      <Table
        headers={['样本', '基线 A', '候选 B', 'B 版回答', '延迟']}
        rows={r.cases.map((x) => [x.id, grade(x.A), grade(x.B), x.B.answer, x.B.ms + ' ms'])}
      />
      <small>评分依据为去空格后的答案全等和引用编号，不代表通用语义质量。</small>
    </>
  )
}

export default project<Input, Result>(demo, edge, Inputs, View)
