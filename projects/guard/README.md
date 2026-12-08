[← Field Lab 项目目录](../../README.md) · [界面代码](Panel.tsx) · [后端逻辑](service.py) · [自动化测试](test_service.py)

# Agent 工具权限审查

模型提出查订单、退款与批量导出的计划。业务方需要逐条判断调用范围，并给人工复核保留足够信息。

![Agent 工具权限审查运行界面](../../docs/screens/guard.png)

## 现场演示

1. 使用南区主管身份运行默认样例。1 条只读查询放行、1 条退款提议待复核、2 条越权或未注册调用被拒绝。查看邮箱脱敏后的预览。
2. 切换成普通客服，退款提议会被拒绝。将身份改回主管并调低额度，可以单独观察金额上限的作用。

## 实现与假设

依次核验租户、工具白名单、参数集合、订单号、角色及金额。只读调用可生成脱敏摘要，写入意图仅产生复核标记，拒绝项隐藏原始参数。

调用和用户身份由模拟输入提供，所有处置都是策略推演。正则仅覆盖常见邮箱和中国大陆手机号。接入真实系统需要服务端身份、审计与独立执行器。

## 单独运行

先按[仓库首页](../../README.md)安装依赖并构建前端。在仓库根目录执行以下命令，浏览器将直接打开本项目。

```bash
python server.py --only guard --open
```

请求体可参考[默认样例](demo.json)和[对照样例](edge.json)。保持服务运行，在另一个终端从仓库根目录执行以下命令即可预览接口并运行本项目测试。Windows PowerShell 可将 `curl` 写为 `curl.exe`。

```bash
curl -s -X POST http://127.0.0.1:8080/api/guard/preview -H "Content-Type: application/json" --data-binary "@projects/guard/demo.json"
python -m unittest projects.guard.test_service -v
```
