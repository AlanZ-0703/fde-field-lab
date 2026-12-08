import { project, type Form, Select, Pill, Warning } from '../../web/kit'
import demo from './demo.json'
import edge from './edge.json'

type Result = {
  summary: string
  authorized: number
  answer: string | null
  citation: string | null
  sources: { id: string; title: string; text: string; score: number; matched: string[] }[]
}
function Inputs({ data, set }: Form<typeof demo>) {
  return (
    <>
      <Select
        label="模拟访问身份"
        value={data.role}
        options={[
          ['public', '顾客 · 公开条款'],
          ['staff', '客服 · 含内部条款'],
        ]}
        onChange={(role) => set({ role })}
      />
      <label>
        客户问题
        <textarea rows={3} value={data.query} onChange={(e) => set({ query: e.target.value })} />
      </label>
      <div className="chips">
        {['定制商品退货', '如何申请电子发票', '内部赔付额度上限'].map((query) => (
          <button className="outline" key={query} onClick={() => set({ query })}>
            {query}
          </button>
        ))}
      </div>
      <small>检索库包含 {data.docs.length} 篇模拟条款，按当前角色过滤后再算相关性。</small>
    </>
  )
}
function View({ r }: { r: Result }) {
  return (
    <>
      {r.answer ? (
        <blockquote>
          <Pill>原文摘录 · {r.citation}</Pill>
          <p>{r.answer}</p>
        </blockquote>
      ) : (
        <Warning>没有足够条款支持回答，请转人工确认。</Warning>
      )}
      <h3>
        证据明细 <small>可查阅 {r.authorized} 篇</small>
      </h3>
      {r.sources.map((d) => (
        <article className="evidence" key={d.id}>
          <div className="row">
            <b>
              {d.id}　{d.title}
            </b>
            <code>{d.score}</code>
          </div>
          <p>{d.text}</p>
          <small>匹配词　{d.matched.join(' / ')}</small>
        </article>
      ))}
    </>
  )
}

export default project(demo, edge, Inputs, View)
