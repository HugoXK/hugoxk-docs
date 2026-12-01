# 快速开始

## 环境要求

- Node 22.9 或更高。存储使用 `node:sqlite`，版本不是可选项。
- pnpm 11 或更高。
- Python 3.10+ 仅用于校验 schema。

## 安装并校验 schema

```bash
git clone https://github.com/HugoXK/latent.git
cd latent
pnpm install

python3 - <<'PY'
import glob, json
for path in glob.glob("data/schemas/*.schema.json"):
    with open(path, encoding="utf-8") as fh:
        json.load(fh)
    print("ok", path)
PY
```

## 跑通离线垂直切片

默认重建器是确定性模板，因此整条流水线不需要模型提供方就能测试。

```bash
export LATENT_DB_PATH=/tmp/latent-demo.sqlite

pnpm latent capture "用土壤菌群做重金属现场检测，但读出还不清楚"
pnpm latent develop <fragment-id>
pnpm latent ask <idea-id>
pnpm latent answer <idea-id> lab.bsl 1
pnpm latent constraints <idea-id>
pnpm latent confirm <idea-id> --all
pnpm latent decide <idea-id> --all pass --reason "design partner pilot"
pnpm latent brief <idea-id>
```

如果仍有约束、门或假定在阻塞，`brief` 会拒绝编译。这个拒绝就是功能本身：诚实的“还不行”胜过流畅的猜测。

## 查看记忆图

```bash
pnpm latent memory search "biosensor"
pnpm latent memory connect <fragment-id> <idea-id>
pnpm latent memory export
```

`memory export` 写出开放的 JSON 图。只要还有引用指向某个对象，删除就会被阻止；图是记录，不是缓存。

## 打开联系人印样

```bash
pnpm dev
# http://127.0.0.1:4310/
```

`/ui` 是规范路径，`/` 是别名。控制台不需要构建，由 API 进程直接提供。每个碎片都是胶片条上的一帧；选中一帧会打开单张想法工作台，而不是卡片网格。它不在服务端存任何东西，也不持有 token。

## 使用模型

`ModelReconstructor` 实现同一个端口，使用 OpenAI 兼容的 chat-completions API。

```bash
export LATENT_RECONSTRUCTOR=model
export LATENT_MODEL_BASE_URL=https://api.openai.com/v1
export LATENT_MODEL_API_KEY=...
export LATENT_MODEL_NAME=...

# 私有碎片默认拒绝外发，除非显式选择。
export LATENT_MODEL_SEND_PRIVATE=true
pnpm latent develop <fragment-id>
```

适配器执行严格契约：恰好三个版本、非空假定与主张、主张只能是 `inferred`/`unknown`、`confidence_basis: "C"`。`verified` 主张会被拒绝并修复一次；第二次失败就停止任务。不会悄悄退回模板。模型不是来源。

## 按这个顺序读规格

1. `docs/vision.md`：问题与论点。
2. `docs/architecture.md`：组件、状态机、端口。
3. `docs/prior-art.md`：已有工作，以及这里为什么不同。
4. `docs/vertical-igem.md`：第一条端到端垂直。
5. `docs/roadmap.md`：下一步交付什么、如何评判。

## 接下来

- [重建](reconstruction.md)：“显影”到底产出什么。
- [证据与门](evidence.md)：一条主张如何变成决策。
