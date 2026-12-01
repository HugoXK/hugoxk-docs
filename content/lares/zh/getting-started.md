# 快速开始

## 环境要求

- Python 3.11 或更高。
- 没有第三方运行时依赖。参考核心只用标准库。

## 运行演示

```bash
git clone https://github.com/HugoXK/lares.git
cd lares
python3 -m lares demo
```

`demo` 跑完整的参考流程：编译角色卡、检索记忆、组装有依据的草稿、批评它、选择主动候选，并推进 Lar 的状态。全部确定性、全离线。

```bash
python3 -m lares ask "Do you remember Miso?"
python3 -m lares bench
make test
```

## 启动服务

```bash
python3 -m pip install -e .
lares serve --port 8787
# http://127.0.0.1:8787/
```

不安装也可以：

```bash
LARES_DATABASE_URL=memory python3 -m lares serve --port 8787
curl -s http://127.0.0.1:8787/health
```

默认绑定 loopback。非 loopback 主机需要认证，或显式使用 `--allow-unauthenticated-public`。

## 打开家灵龛

控制台由服务本身提供：

```bash
python3 -m lares serve --port 8787
# http://127.0.0.1:8787/
```

角色坐在一个房间里四周的壁龛中。打开一个壁龛，它就变成那个角色的房间：对话、带分支与出处的记忆、关系状态，以及一条可以钉住、修正或回滚记忆的遗物带。

设置 `LARES_TOKEN` 时，同源部署可以在代理层注入 bearer token，浏览器永远看不到它。否则页面会问一次，并把 token 留在标签页。

## Docker 与 Postgres

```bash
docker compose up --build
# http://localhost:8787/health
```

镜像以非 root 用户运行，数据存在 `/data`，并对 `/health` 做健康检查。

```bash
python3 -m pip install -e ".[postgres]"
export LARES_DATABASE_URL=postgresql://lares:lares@127.0.0.1:5432/lares
python3 -m lares db migrate
python3 -m lares serve --port 8787
```

## 接入模型

默认使用确定性网关。把 Lares 指向任何 OpenAI 兼容的 chat-completions 端点，就能生成真实文本：

```bash
LARES_MODEL_BASE_URL=https://api.deepseek.com/v1 \
LARES_MODEL_API_KEY=... \
LARES_MODEL_NAME=deepseek-chat \
python3 -m lares serve --port 8787
```

重试、第二提供方与嵌入分别配置。嵌入默认是确定性本地投影；设置 `LARES_EMBEDDING_*` 会把记忆文本发给该提供方，因此要把它当作子处理者。

## 命令地图

| 命令 | 作用 |
| --- | --- |
| `lares demo` | 端到端参考流程，不需要模型。 |
| `lares ask "<query>"` | 展示查询会拿到的遗物与草稿。 |
| `lares bench` | 跑 CompanionBench v0 + v1；回归时非零退出。 |
| `lares serve` | 启动 HTTP API。 |
| `lares schedule --once` | 跑一次主动调度。 |
| `lares worker --interval 5` | 处理持久化任务。 |
| `lares maintain` | 衰减、合并、回填嵌入、清理。 |
| `lares db check` / `db migrate` | 查看 schema 版本与迁移。 |
| `lares usage report --tenant ...` | 聚合账本花费。 |

## 接下来

- [记忆](memory.md)：为什么回滚不会泄漏未来。
- [人格与主动性](persona.md)：什么让声音稳定。
