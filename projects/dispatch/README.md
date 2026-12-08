[← Field Lab 项目目录](../../README.md) · [界面代码](Panel.tsx) · [后端逻辑](service.py) · [自动化测试](test_service.py)

# 现场服务派单

同一个服务时段内，每位工程师只能到一个客户现场。简单地选最近的人，可能会提前用掉另一张高优先级工单唯一可用的人选。

![现场服务派单运行界面](../../docs/screens/dispatch.png)

## 现场演示

1. 服务半径设为 8 km。4 张工单全部指派，总路程 14 km。逐项核对技能和每人的班次占用。
2. 选「人手不足」。同时缩小半径并加入视觉工单，5 张工单中只能指派 3 张。查看缺少合适技能与班次资源不足两种解释。

## 实现与假设

先按距离和技能构建候选集合，再以工单序号和人员占用位图为状态做动态规划。先最大化优先级总分，再最大化服务单数，最后最小化路程。

最多 12 位工程师和 24 张工单。采用网格曼哈顿距离，每格 1 km。多站路径、交通和跨班次安排需要不同的调度模型。

## 单独运行

先按[仓库首页](../../README.md)安装依赖并构建前端。在仓库根目录执行以下命令，浏览器将直接打开本项目。

```bash
python server.py --only dispatch --open
```

请求体可参考[默认样例](demo.json)和[对照样例](edge.json)。保持服务运行，在另一个终端从仓库根目录执行以下命令即可预览接口并运行本项目测试。Windows PowerShell 可将 `curl` 写为 `curl.exe`。

```bash
curl -s -X POST http://127.0.0.1:8080/api/dispatch/preview -H "Content-Type: application/json" --data-binary "@projects/dispatch/demo.json"
python -m unittest projects.dispatch.test_service -v
```
