[← Field Lab 项目目录](../../README.md) · [界面代码](Panel.tsx) · [后端逻辑](service.py) · [自动化测试](test_service.py)

# ERP 入库校验

采购中心收到一批列名各异的仓库导出表。同一 SKU 在不同仓库可以出现，在同一仓库重复入账却会虚增库存。

![ERP 入库校验运行界面](../../docs/screens/bridge.png)

## 现场演示

1. 导入 [warehouse.csv](warehouse.csv) 并点「验收并分流」。6 行中有 4 行可用，合计 1,394.70 元。第 4 行重复，第 5 行数量为负。导出的 CSV 只含有效明细。
2. 切换「异构表头」。两个仓库都登记了 X-20，合计 51.60 元。最后一行价格超过两位小数，系统把它隔离。

## 实现与假设

用 CSV 解析器按列名映射，支持 BOM、带引号字段与列顺序变化。先校验仓库、物料、数量和单价，再用仓库和大写 SKU 构成去重键，避免错误行占用有效键。

接口每次处理一张表，最多 500 条明细。金额解析后以分存储，下载文件沿用分。跨批次去重需要额外的业务批次号。

## 单独运行

先按[仓库首页](../../README.md)安装依赖并构建前端。在仓库根目录执行以下命令，浏览器将直接打开本项目。

```bash
python server.py --only bridge --open
```

请求体可参考[默认样例](demo.json)和[对照样例](edge.json)。保持服务运行，在另一个终端从仓库根目录执行以下命令即可预览接口并运行本项目测试。Windows PowerShell 可将 `curl` 写为 `curl.exe`。

```bash
curl -s -X POST http://127.0.0.1:8080/api/bridge/preview -H "Content-Type: application/json" --data-binary "@projects/bridge/demo.json"
python -m unittest projects.bridge.test_service -v
```
