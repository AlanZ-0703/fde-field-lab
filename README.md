# Field Lab · FDE 全栈项目集

10 个可以直接操作的企业应用原型，覆盖数据接入、AI 应用验证、现场调度和上线运维。每个项目都有 React 界面、Python 后端、两组业务样例和独立测试。全套项目共享一个本地入口。

**React · TypeScript · Flask · SQLite · Playwright**　｜　[项目目录](#projects)　[本地启动](#start)　[测试与复现](#tests)

## 三个可复现的现场问题

- **模型总分提高了，为什么还要暂缓发布？** 5 条样例中，候选版从 3 条正确提高到 4 条，但把定制品的条款引用错了。修正引用后再调低延时预算，分别验证两项上线条件。[模型回归评测](projects/bench)
- **客户的用电上限能否满足全天生产？** 调节容量、功率和取电上限，查看 24 小时充放电方案。把上限从 15 kW 降到 11 kW 后，首次不可行的时段是 17 时。[园区储能排程](projects/peak)
- **同一订单被回调三次，会记几笔？** 发送同一事件，核对签名、时间窗口、去重结果和 SQLite 事务。并发测试可复现多个请求同时到达的情形。[订单回调收件箱](projects/relay)

![Field Lab 作品集首页，含十个独立项目](docs/screens/gallery.png)

<a id="projects"></a>
## 项目目录

点击项目名查看实际界面、演示步骤、算法取舍和对应的运行命令。

| 项目 | 可演示的工程能力 | 复现材料 |
| --- | --- | --- |
| [ERP 入库校验](projects/bridge) | CSV 列映射、逐行隔离、有效明细导出 | [样例](projects/bridge/demo.json) · [测试](projects/bridge/test_service.py) |
| [订单回调收件箱](projects/relay) | HMAC、并发重放、同号冲突与事务回滚 | [样例](projects/relay/demo.json) · [测试](projects/relay/test_service.py) |
| [权限知识检索](projects/atlas) | 按角色过滤、BM25 排序、证据不足时转人工 | [样例](projects/atlas/demo.json) · [测试](projects/atlas/test_service.py) |
| [模型回归评测](projects/bench) | 成对回归、引用核对、拒答与 P95 门槛 | [样例](projects/bench/demo.json) · [测试](projects/bench/test_service.py) |
| [现场服务派单](projects/dispatch) | 技能与时段约束、最优分配、未派单原因 | [样例](projects/dispatch/demo.json) · [测试](projects/dispatch/test_service.py) |
| [园区储能排程](projects/peak) | 24 小时储能优化、能量守恒、不可行时段定位 | [样例](projects/peak/demo.json) · [测试](projects/peak/test_service.py) |
| [灰度发布判定](projects/canary) | 分区 SLO、样本量检查、扩量与回滚判定 | [样例](projects/canary/demo.json) · [测试](projects/canary/test_service.py) |
| [链路瓶颈分析](projects/trace) | 依赖图、瀑布图、单点优化收益模拟 | [样例](projects/trace/demo.json) · [测试](projects/trace/test_service.py) |
| [Agent 工具权限审查](projects/guard) | 租户边界、工具白名单、敏感字段脱敏与审批 | [样例](projects/guard/demo.json) · [测试](projects/guard/test_service.py) |
| [订单与渠道对账](projects/settle) | 拆分付款、退款去重、整数分对账与异常导出 | [样例](projects/settle/demo.json) · [测试](projects/settle/test_service.py) |

<a id="start"></a>
## 本地启动

在 Python 3.13 和 Node.js 24 环境验证。推荐使用 Python 虚拟环境。首次安装需要访问依赖源，运行演示无需模型密钥。

```bash
git clone https://github.com/AlanZ-0703/fde-field-lab.git
cd fde-field-lab
python -m pip install -r requirements.txt
npm ci --ignore-scripts
npm run build
python server.py --open
```

打开 [本地首页](http://127.0.0.1:8080/)。Windows 用户安装依赖后可双击 [start.cmd](start.cmd)，它会选择空闲端口，在浏览器打开项目集。关闭服务可在终端按 `Ctrl+C`。

只演示一个项目时指定项目目录名。例如下列命令只加载储能排程的后端接口，首页直接显示它的操作面板。

```bash
python server.py --only peak --port 8081 --open
```

开发时在两个终端分别执行 `python server.py` 和 `npm run dev`。Vite 将 API 请求代理至本机 8080 端口。改动源码后用 `npm run build` 更新静态资源。

## 一次请求如何运行

选择样例会先生成预览。修改参数后手动运行，再导出 JSON 或查看历史摘要。入库校验、储能排程和订单对账另提供 CSV 下载。

| HTTP 接口 | 行为 |
| --- | --- |
| `GET /api/projects` | 查看当前实例启用的项目 |
| `POST /api/{项目名}/preview` | 运行样例并回滚事务，可验证订单重放 |
| `POST /api/{项目名}/run` | 返回一次运行的标识、摘要和业务明细，提交本地事务 |
| `GET /api/{项目名}/history` | 查看该项目最近十条摘要 |

请求体为 JSON，最大 256 KB。项目参数校验失败时返回 HTTP 422 和 `error` 字段。示例可直接从每个目录的 `demo.json` 与 `edge.json` 读取。

- [前端入口](web/main.tsx)负责项目导航、请求、样例预览和运行记录。各项目的 `Panel.tsx` 实现交互和结果图表。
- [HTTP 服务](server.py)按项目名调用相应的 `service.py`，用 [contracts.py](contracts.py) 校验输入。默认数据库在 `instance/lab.sqlite3`，可用 `FIELD_DB` 指定其他路径。
- 每个项目最多保留 100 条运行摘要。回调演示另存事件号和摘要，便于跨请求去重。使用新的数据库文件可从空状态开始。

<a id="tests"></a>
## 测试与复现

```bash
python -m unittest discover -s tests -v
npm run build
npx playwright install chromium
npm run test:ui
```

本地验证覆盖 36 项后端测试和 13 项浏览器测试，包括并发投递同一事件、无可行解的排程、错误引文、异常表头、CSV 往返和 390 像素宽屏幕布局。浏览器测试启动独立的临时数据库与本地端口。已有 Edge 的 Windows 环境可在 PowerShell 中指定 `$env:PW_CHANNEL = 'msedge'` 后运行 `npm run test:ui`，省去 Chromium 下载。

## 数据与使用范围

本作品集由 Codex 辅助开发。所有业务数据、身份、调用、模型回答和运行指标均采用模拟样例。知识检索从样例条款抽取原文，模型评测读取离线回答，工具审查和发布判定只输出处理建议。演示在本地单用户环境运行。

每个项目的说明都列出可验证的结果和适用边界。测试中的费用、准确率和延迟均由对应样例计算得到。
