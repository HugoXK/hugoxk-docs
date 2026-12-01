# 运维

朝夕是为一个人在一台机器上使用而设计的。它需要的一切都在 `DAYTHREAD_HOME` 下；除非你配置提供方，否则什么都不会离开这台机器。

## Home 目录

```text
$DAYTHREAD_HOME/            默认 ~/.daythread
  daythread.db              事实、运行、账本、用量
  sandbox/                  工具临时空间
  backups/                  带校验和的备份包
  api.token                 bearer token，权限 0600
  notifications/            发件箱
  notes/ drafts/            产物
```

要备份整个 home，而不只是数据库。token 与发件箱也是运行状态的一部分。

## 配置

```bash
dt config show
dt config set <key> <value>
```

设置包括 `api.rate_limit_per_minute`、`net.allow_private`、`net.allow_hosts`、`net.max_bytes`、`model.egress` 与保留策略。`dt doctor` 先检查明显的坏损，免得你直接去调微妙的问题。

## 模型

默认提供方是本地且确定性的。远程提供方是显式配置，不是默认：

```bash
dt ask "summarise today" --no-cache
dt model list
dt model usage
```

网关支持 OpenAI 兼容 HTTP 与 SSE、带边界退避的回退链、加密响应缓存、每日 token 预算与用量账本。`model.egress=local_only` 拒绝非本地提供方；流式是显式选择。

## 连接器

连接器基于 manifest。测试有 mock 提供方；真实提供方使用 OAuth2 + PKCE 与 loopback 回调。

```bash
dt connector list
dt connector auth google
dt connector sync google --kind calendar
dt connector state google
dt connector revoke google
```

Google 与 Microsoft 365 覆盖日历与邮件；飞书/Lark 覆盖日历与任务。读取同步使用重试/退避、分页与增量游标（`syncToken`、`deltaLink`）。写动作走审批门。

Token 加密存储，到期刷新。`dt connector revoke` 删除授权与本地 token。

## MCP

```bash
dt mcp add <name> --command <cmd>
dt mcp tools <name>
dt mcp call <name> <tool> --arg k=v
dt mcp serve
```

服务器不经 shell 运行，工具调用默认 `external`，子进程环境有作用域限制。`dt mcp serve` 暴露简报、记忆、任务、日历、审批、连接器，以及需审批的计划提案。敏感资源被阻止；服务端默认只读。

## 调度器与 daemon

```bash
dt tick --job morning
dt tick --job evening
dt tick --job maintenance
dt daemon --interval 60
dt notifications
```

Tick 是幂等的。通知发件箱尊重安静时段，延迟而不是丢弃。

## 备份与恢复

```bash
dt backup --out ./backups
dt restore ./backups/<file> --verify
dt restore ./backups/<file> --replace --trust
```

备份带校验和、HMAC 签名、可选口令加密、版本化，并脱敏已知秘密。在真正需要之前先测试恢复。

## 同步与中继

```bash
dt sync export --passphrase-env DAYTHREAD_PASSPHRASE
dt sync verify
dt sync push --if-match <etag> --on-conflict fail
dt relay serve --dir ./relay --port 8788
```

同步包用 AES-GCM 认证。秘密按设计被排除。自托管中继只看到密文。

## 保留与证据

```bash
dt maintenance stats
dt maintenance prune --older-than 90 --keep-runs 200 --vacuum
dt metrics
dt audit
dt compliance evidence --out compliance.json
```

清理会删除旧事件、步骤、审计行、用量、消息与连接器条目；未完成的运行永远保留。

## 服务与容器

```bash
dt serve --port 8765 --print-token
dt serve --rotate-token
docker build -t daythread .
```

API 默认绑定 `127.0.0.1`，支持通过 `--certfile`/`--keyfile` 启用 TLS，并在 `/v1/openapi.json` 提供 OpenAPI 文档。

## 部署清单

1. Python 3.9+、可写的 `DAYTHREAD_HOME`、`0600` 权限的 token。
2. API 与仪表盘留在 loopback；不要暴露到局域网或互联网。
3. 除非确实需要远程提供方，否则设置 `model.egress=local_only`。
4. 只注册你审计过的 MCP 服务器。
5. 备份 home，并验证一次恢复。
6. 按与保留策略匹配的计划运行 `dt maintenance prune`。
7. 把实例当作单用户。没有托管多租户隔离。

## 接下来

- [记忆与计划](memory.md)：备份里到底有什么。
- [安全](safety.md)：为什么 token 与策略不是可选项。
