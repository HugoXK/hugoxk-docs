# 运维

雅努斯是本地研究工具。把它跑在一台机器上，守住数据库；如果 HTTP 面要离开 loopback，就加门禁。

## 本地运行

```bash
uv run janus serve --port 8801
```

控制台与 API 由同一个进程提供。浏览器访问同源，页面发送严格的 `default-src 'self'` 策略。

## 认证与边缘

设置 `JANUS_API_TOKEN` 后，API 要求 bearer token。同源部署时，控制台不让浏览器持有它：代理在出站时注入 `Authorization`，页面不保存任何秘密。

- 如果要暴露到 loopback 之外，在代理层终止 TLS，后端继续监听 `127.0.0.1`。
- 不要把 token 放进 URL、静态文件或客户端包里。
- 没有代理的本地实例可以只问一次 token 并留在标签页；“在此设备记住”是显式选择。
- 目前 token 是单运营者凭证，不是多用户身份，也不带租户。

## 数据与备份

`v0.1` 的存储是 SQLite。停服时按文件备份，或使用 SQLite 的在线备份机制。数据库就是产品：快照、论点、预测与复盘都在里面。

- 数据库不要进 git。
- 导出的快照要版本化；它们是记录的可移植形式。
- 恢复后的数据库应当仍能回答同样的 `as_of` 查询。如果不能，恢复就是错的。

## 日志与脱敏

`core/janus/logging.py` 提供统一的结构化事件路径，支持 `--log-format text|json`。CLI 把两者都接到 `configure_logging()`；摄入过程会发出 `ingestion.start`、`ingestion.dead_letter` 与 `ingestion.complete`，并带 run id。

脱敏是值级别的，不是键名级别的。`redact()` 会扫描任意深度的每个字符串，因此带 `?api_key=…` 的提供方错误、`Authorization: Bearer …` 头、PEM 私钥、token 形状的字符串，或 `https://user:pass@host`，无论键名是否敏感都会被遮住。

## 安全姿态

威胁模型假设运营者在本地，而数据源可能敌意：

- API 以读为主，控制台只读；
- 不接券商，不执行交易；
- 记录里没有真金白银的决策；
- MCP 面是本地且有作用域的；
- UI 可键盘操作，在 375 px 下可用，并尊重 `prefers-reduced-motion`。

诚实的边界：`v0.1` 没有应用层多租户身份。一个 token 就是一个主体。多租户是设计项（JAN-145），不是配置开关。

## 部署清单

1. 固定版本与数据库路径。
2. 暴露任何东西之前先设置 `JANUS_API_TOKEN`。
3. 后端留在 loopback；TLS 与认证放在代理。
4. 按计划备份 SQLite 文件，并且至少真正恢复过一次。
5. 关注摄入死信；一个沉默的数据源就是数据 bug。
6. 轮换 token 需要带新值重启；目前没有按用户撤销。

## 接下来

- [时点记忆](memory.md)：备份必须保住什么。
- [预测与校准](forecasting.md)：这份记录是用来干什么的。
