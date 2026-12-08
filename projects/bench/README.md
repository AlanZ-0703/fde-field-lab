[← Field Lab 项目目录](../../README.md) · [界面代码](Panel.tsx) · [后端逻辑](service.py) · [自动化测试](test_service.py)

# 模型回归评测

客服团队要比较两个回答版本。即使总分上升，关键条款引用错了，也会让客户按错误规则办理退货。

![模型回归评测运行界面](../../docs/screens/bench.png)

## 现场演示

1. 默认 5 个模拟样本中，答案和引用同时正确的比例由 60% 升到 80%。定制品一题从正确变成引文错误，发布结论为暂缓。
2. 把引用编号从 S-02 改成 R-12，再评估。5 项全部通过。把预算降到 775 ms，候选版 P95 为 780 ms，系统再次暂缓。

## 实现与假设

按题配对比较答案和来源，拒答样本的金标来源必须为空。P95 取排序后第 ceil(0.95 × n) 项。候选版本须逐题通过且满足延时预算。

样本是人工构造的离线回答。可在 JSON 编辑器换成已脱敏的模型输出。匹配规则忽略空白和英文大小写，适合封闭式问题。

## 单独运行

先按[仓库首页](../../README.md)安装依赖并构建前端。在仓库根目录执行以下命令，浏览器将直接打开本项目。

```bash
python server.py --only bench --open
```

请求体可参考[默认样例](demo.json)和[对照样例](edge.json)。保持服务运行，在另一个终端从仓库根目录执行以下命令即可预览接口并运行本项目测试。Windows PowerShell 可将 `curl` 写为 `curl.exe`。

```bash
curl -s -X POST http://127.0.0.1:8080/api/bench/preview -H "Content-Type: application/json" --data-binary "@projects/bench/demo.json"
python -m unittest projects.bench.test_service -v
```
