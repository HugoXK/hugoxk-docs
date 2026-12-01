# 快速开始

## 环境要求

- Python 3.9 或更高。
- 核心只用标准库，因此不需要构建工具链就能运行与审计。

## 运行演示

```bash
cd daythread
python3 -m daythread demo
python3 -m daythread ask "what should I focus on?"
python3 -m daythread tick --job morning
python3 -m daythread notifications
python3 -m daythread bench
make test
```

演示在一个一次性 home 里运行。`bench` 覆盖记忆插入/搜索、主动性、运行时计划与安全检查。

## 安装命令

```bash
python3 -m pip install -e .
dt demo
```

数据在 `$DAYTHREAD_HOME/daythread.db`，默认 `~/.daythread`。笔记、草稿、沙箱文件、备份、API token 与通知发件箱都在同一个 home 下。

## 打开仪表盘

```bash
dt ui --port 8765
```

仪表盘是一个 loopback 页面，展示简报、审批、运行与记忆搜索。`dt ui` 会打印 URL 并打开浏览器，除非设置 `--no-browser`。

## 本地 API

```bash
dt serve --print-token
dt serve --port 8765
```

```bash
curl -H "Authorization: Bearer $TOKEN" http://127.0.0.1:8765/v1/today
curl -H "Authorization: Bearer $TOKEN" "http://127.0.0.1:8765/v1/facts?limit=20&offset=0"
curl -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"text":"hello"}' http://127.0.0.1:8765/v1/ask
curl http://127.0.0.1:8765/v1/openapi.json
```

API 只绑定 `127.0.0.1`，从 `0600` 文件读取 bearer token，按 token 限流，并返回 request id。没有 CORS。

## 第一个计划

```bash
# 多步计划：先起草，再对外发送。必须审批。
dt plan "send maya@example.com | Deck | Latest" --execute
dt approve <run-id>
```

```bash
# 检查并验证审计链。
dt ledger <run-id> --verify
```

```bash
# 模型网关：默认本地；远程提供方需要显式配置。
dt ask "summarise today" --no-cache
```

## 命令地图

```text
dt init | migrate | doctor | demo
dt fact add|list|show|edit|rm|search|extract|history|conflicts|import
dt task list|create|done|update
dt brief [--evening]
dt plan "<intent>" [--execute] [--file plan.json] [--idempotency-key K]
dt act <tool> --arg k=v [--idempotency-key K]
dt runs | show | approve | reject | undo | resume | cancel | ledger
dt policy show|set
dt ask "<text>" [--task NAME] [--no-cache] [--stream]
dt mcp add|list|remove|tools|call|serve
dt connector list|auth|revoke|connect|disconnect|sync|state|call|items
dt skill list|show|install|run|uninstall
dt secret set <name> | list | rm
dt backup | restore <file> [--verify] [--replace] [--trust]
dt serve [--host 127.0.0.1] [--port 8765] [--print-token] [--rotate-token]
dt ui [--port 8765] [--no-browser]
```

`make help` 列出全部目标。

## 接下来

- [记忆与计划](memory.md)：仪表盘背后的日常闭环。
- [安全](safety.md)：`--execute` 到底在等什么。
