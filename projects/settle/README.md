[← Field Lab 项目目录](../../README.md) · [界面代码](Panel.tsx) · [后端逻辑](service.py) · [自动化测试](test_service.py)

# 订单与渠道对账

支付渠道会把一张订单拆分为多次付款和退款。财务人员需要逐单定位差额，避免多收与少收相互抵消。

![订单与渠道对账运行界面](../../docs/screens/settle.png)

## 现场演示

1. 运行默认样例。重复的 P-14 只计算一次。未到账、短款和孤立流水各一条，绝对差额合计 509.90 元。点“只看差异”并导出 CSV。
2. 切换「全部平账」。A-771 分两次付清，B-219 付款后退款 10 元，两笔都平账。修改重复流水的金额会产生冲突提示。

## 实现与假设

以十进制文本解析金额并转换为整数分。完全重复的流水折叠，同一流水号内容不一致时终止。对订单号取并集，检查净实收与应收的差异。

仅模拟单币种、同一账期。导出列的金额单位为分。跨日结算、手续费和汇率要按渠道规则另行处理。

## 单独运行

先按[仓库首页](../../README.md)安装依赖并构建前端。在仓库根目录执行以下命令，浏览器将直接打开本项目。

```bash
python server.py --only settle --open
```

请求体可参考[默认样例](demo.json)和[对照样例](edge.json)。保持服务运行，在另一个终端从仓库根目录执行以下命令即可预览接口并运行本项目测试。Windows PowerShell 可将 `curl` 写为 `curl.exe`。

```bash
curl -s -X POST http://127.0.0.1:8080/api/settle/preview -H "Content-Type: application/json" --data-binary "@projects/settle/demo.json"
python -m unittest projects.settle.test_service -v
```
