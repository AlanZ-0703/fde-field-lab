[← Field Lab 项目目录](../../README.md) · [界面代码](Panel.tsx) · [后端逻辑](service.py) · [自动化测试](test_service.py)

# 权限知识检索

顾客与内部客服查阅同一套售后条款，需要避免把内部赔付规则带入面向顾客的答复。

![权限知识检索运行界面](../../docs/screens/atlas.png)

## 现场演示

1. 以顾客身份查询“退货运费由谁承担”。查看 R-07 的原文，再核对结果列表中的命中词和检索分。
2. 选「内部资料」查询内部赔付额度。顾客视角会提示证据不足。切换为客服后重新检索，可以看到 L-03 和三十元上限。

## 实现与假设

先过滤文档，再计算可见语料的文档频率。中文使用相邻双字切分，英文和数字按词切分。BM25 排序后展示最多三条证据，首条命中至少 30% 查询词时直接引用原文。

身份与条款来自可编辑样例，便于观察过滤顺序。生产环境应从后端会话解析身份，并在存储层限制文档访问。抽取式回答只使用原文。

## 单独运行

先按[仓库首页](../../README.md)安装依赖并构建前端。在仓库根目录执行以下命令，浏览器将直接打开本项目。

```bash
python server.py --only atlas --open
```

请求体可参考[默认样例](demo.json)和[对照样例](edge.json)。保持服务运行，在另一个终端从仓库根目录执行以下命令即可预览接口并运行本项目测试。Windows PowerShell 可将 `curl` 写为 `curl.exe`。

```bash
curl -s -X POST http://127.0.0.1:8080/api/atlas/preview -H "Content-Type: application/json" --data-binary "@projects/atlas/demo.json"
python -m unittest projects.atlas.test_service -v
```
