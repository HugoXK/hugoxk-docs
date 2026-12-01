# 快速开始

## 环境要求

- Python 3.11 或更高版本。
- 默认工作流使用 [uv](https://docs.astral.sh/uv/)。文末也给出纯 `pip` 的退路。

演示不需要 API key，也不会发起网络请求。

## 安装并运行演示

```bash
git clone https://github.com/HugoXK/janus.git
cd janus
uv sync --extra dev
uv run janus demo
```

或者用 `make`：

```bash
make install
make demo
```

演示在一个玩具样本上跑完整闭环：

```text
as_of:                 2026-01-15T00:00:00+00:00
observations visible:  20 (future row excluded)
current RSI(14):       85.5
prediction:            P(up over 1M) = 0.65
prediction settled:    True
brier score:           0.1175
expected calib. error: 0.3333
```

这些数字只证明机制，不证明能力。演示刻意排除了一条“未来”的观察：as-of 截断是第一个应该验证的东西。

## 打开控制台

```bash
uv run janus serve --port 8801
# http://127.0.0.1:8801/
```

控制台不需要构建：纯 HTML、CSS 与 JavaScript，无 CDN、无打包器。它是只读的，只调用文档中列出的 `/api/*` 路由。

页面顶端显示 `as of` 时刻。左页是当时相信的东西，右页是账本对下一步的预期。切换标的会在同一时刻重读两页，所以日期是问题的一部分，而不是页面装饰。

## 命令行速览

```bash
janus brief AAPL --json
janus snapshot AAPL --as-of 2026-01-02T00:00:00+00:00 --out snap.json
janus consensus import snapshot.json
janus consensus show ACME --as-of 2026-02-02T00:00:00+00:00 --metric eps --json
```

`consensus` 读取支持 `--mode published|observed`，默认是 `published`。

## 运行测试

```bash
uv run pytest
```

## 纯 pip 的退路

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install -e ".[dev]"
janus demo
```

## 数据从哪里来

适配器契约刻意做得很小。已提供或计划中的来源包括 Tiingo、yfinance、SEC EDGAR、FRED/ALFRED、GDELT 与 RSS。默认使用免费数据。缺少来源是记录的一个事实，而不是插值的理由。

## 接下来

- [时点记忆](memory.md)：三个时间戳与 as-of 截断。
- [预测与校准](forecasting.md)：写什么、打什么分。
