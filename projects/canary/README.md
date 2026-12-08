[← Field Lab 项目目录](../../README.md) · [界面代码](Panel.tsx) · [后端逻辑](service.py) · [自动化测试](test_service.py)

# 灰度发布判定

新版本只向部分流量开放。用全国平均值判断发布，容易遗漏某个区域的高错误率和长尾延迟。

![灰度发布判定运行界面](../../docs/screens/canary.png)

## 现场演示

1. 点击「评估发布」。上海区有 400 个新版本样本，其中 29 个报错，P95 从 310 ms 变为 670 ms，系统建议回滚。
2. 切换「样本不足」把最小样本调到 500。上海区样本不够，建议继续观察。可在 JSON 中换成扩容后的真实格式样例再评估。

## 实现与假设

先判断新旧两组是否都满足最小请求量。达到样本数后，比较候选错误率和相对 P95 增幅。汇总取回滚、观察、扩量三者中最保守的结论。

仅使用离线聚合指标生成操作建议。阈值由用户给定，P95 由监测系统提供，真实发布仍需变更审批。

## 单独运行

先按[仓库首页](../../README.md)安装依赖并构建前端。在仓库根目录执行以下命令，浏览器将直接打开本项目。

```bash
python server.py --only canary --open
```

请求体可参考[默认样例](demo.json)和[对照样例](edge.json)。保持服务运行，在另一个终端从仓库根目录执行以下命令即可预览接口并运行本项目测试。Windows PowerShell 可将 `curl` 写为 `curl.exe`。

```bash
curl -s -X POST http://127.0.0.1:8080/api/canary/preview -H "Content-Type: application/json" --data-binary "@projects/canary/demo.json"
python -m unittest projects.canary.test_service -v
```
