[← Field Lab 项目目录](../../README.md) · [界面代码](Panel.tsx) · [后端逻辑](service.py) · [自动化测试](test_service.py)

# 园区储能排程

工厂按时段购买电力，傍晚负荷又接近接入上限。要求排出整天的用电计划，同时在日末恢复电池的初始电量。

![园区储能排程运行界面](../../docs/screens/peak.png)

## 现场演示

1. 使用 12 kWh 容量、4 kW 电池侧功率和 15 kW 取电上限。模拟日电费从无储能基准 188.65 元降至 174.16 元。导出 24 行计划，复核每小时的电量与取电功率。
2. 把上限调为 11 kW。17 时开始找不到可行状态。逐步放宽上限，观察何时恢复可行。

## 实现与假设

用小时和剩余电量定义动态规划状态。正电量变化除以充电效率得到购电增量，负电量变化按理想放电处理。过滤超限及反送电方案，再按总电费保留每个状态的最优路径。

时间步长 1 小时，电量步长 1 kWh，充电效率 90%。无储能基准仅用于费用比较，可能超过接入上限。忽略衰减、需量电费和预测误差，金额仅对应样例。

## 单独运行

先按[仓库首页](../../README.md)安装依赖并构建前端。在仓库根目录执行以下命令，浏览器将直接打开本项目。

```bash
python server.py --only peak --open
```

请求体可参考[默认样例](demo.json)和[对照样例](edge.json)。保持服务运行，在另一个终端从仓库根目录执行以下命令即可预览接口并运行本项目测试。Windows PowerShell 可将 `curl` 写为 `curl.exe`。

```bash
curl -s -X POST http://127.0.0.1:8080/api/peak/preview -H "Content-Type: application/json" --data-binary "@projects/peak/demo.json"
python -m unittest projects.peak.test_service -v
```
