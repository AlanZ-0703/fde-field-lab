[← Field Lab 项目目录](../../README.md) · [界面代码](Panel.tsx) · [后端逻辑](service.py) · [自动化测试](test_service.py)

# 订单回调收件箱

支付渠道可能在超时后重复推送。接收方要识别重复消息，同时发现同一编号下的内容冲突。

![订单回调收件箱运行界面](../../docs/screens/relay.png)

## 现场演示

1. 在全新的本地库点击「接收事件」。4 条消息中有 2 条入账、1 条重复和 1 条签名错误。再次运行时新增入账为 0。点击「换一批事件编号」可以重做。
2. 切换「过期与冲突」。延迟 400 秒的消息会过期，同一事件 ID 在内容变化后返回 conflict。

## 实现与假设

本地发送器使用随机会话密钥和 HMAC-SHA256 对时间戳与消息签名。接收器先查签名和 300 秒窗口，再通过 SQLite 唯一键和消息摘要识别重放。一个批次在同一事务中执行，格式错误触发回滚。

签名生成和验证都在本地进程中进行。演示库保留事件号与摘要，接入真实供应商需要使用对方的签名规范和轮换机制。

## 单独运行

先按[仓库首页](../../README.md)安装依赖并构建前端。在仓库根目录执行以下命令，浏览器将直接打开本项目。

```bash
python server.py --only relay --open
```

请求体可参考[默认样例](demo.json)和[对照样例](edge.json)。保持服务运行，在另一个终端从仓库根目录执行以下命令即可预览接口并运行本项目测试。Windows PowerShell 可将 `curl` 写为 `curl.exe`。

```bash
curl -s -X POST http://127.0.0.1:8080/api/relay/preview -H "Content-Type: application/json" --data-binary "@projects/relay/demo.json"
python -m unittest projects.relay.test_service -v
```
