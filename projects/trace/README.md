[← Field Lab 项目目录](../../README.md) · [界面代码](Panel.tsx) · [后端逻辑](service.py) · [自动化测试](test_service.py)

# 链路瓶颈分析

业务方希望缩短下单等待时间。并行调用中，服务本身节约的时间和客户实际感受到的收益可能相差很大。

![链路瓶颈分析运行界面](../../docs/screens/trace.png)

## 现场演示

1. 把“计算优惠”耗时降低 60%。该节点缩短 132 ms，链路只从 415 ms 降到 350 ms。查看关键路径如何切到库存与运费分支。
2. 改为优化“查库存”。即便耗时降低 80%，请求仍需 415 ms。编辑 JSON 引入循环依赖，接口会给出校验错误。

## 实现与假设

根据依赖图计算每个节点的最早开始和完成时间。沿最晚完成的前驱重建关键路径。优化后重新计算整张图，展示瀑布图与前后路径。

每次最多 80 个节点。模型假设依赖完成即可启动，同一时刻可并发执行。排队、网络和锁等待需要额外采样。

## 单独运行

先按[仓库首页](../../README.md)安装依赖并构建前端。在仓库根目录执行以下命令，浏览器将直接打开本项目。

```bash
python server.py --only trace --open
```

请求体可参考[默认样例](demo.json)和[对照样例](edge.json)。保持服务运行，在另一个终端从仓库根目录执行以下命令即可预览接口并运行本项目测试。Windows PowerShell 可将 `curl` 写为 `curl.exe`。

```bash
curl -s -X POST http://127.0.0.1:8080/api/trace/preview -H "Content-Type: application/json" --data-binary "@projects/trace/demo.json"
python -m unittest projects.trace.test_service -v
```
