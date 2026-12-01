# 记忆

Lares 把记忆当作系统问题，而不是提示词问题。一个会忘记的陪伴不是模型失败，而是数据模型缺失。

## 遗物

一条记忆是一个**遗物**：带出处的小型、带类型的记录。

| 字段 | 含义 |
| --- | --- |
| `kind` | `fact`、`event`、`preference`、`promise`、`relationship` |
| `text` | 用自然语言写的记忆。 |
| `importance` | 0..1，用于检索与衰减。 |
| `confidence` | 0..1，抽取置信度。 |
| `branch_id` | 它所属的时间线。 |
| `source_turn` / `source_id` | 产生它的回合与消息。 |
| `status` | `active`、`superseded`、`tombstoned`。 |
| `parent_id` | 分叉谱系。 |

每条模型可见的记忆都有出处。模型无法归因的事实不会进入提示词。

## 检索

```text
score = 0.60 * relevance
      + 0.25 * importance
      + 0.15 * recency
```

- **relevance** 是轻量词干化 token 上的 Jaccard；中文用字符二元组。
- **importance** 是存储的权重。
- **recency** 是 `0.5 ** (age / half_life)`，默认半衰期 7 天。

有嵌入时，relevance 变成混合：一半关键词，一半余弦。向量存在 `memory_embeddings`，从不出现在 API 负载里。缺少向量、提供方报错、维度不匹配都会退回关键词分数，所以检索是降级而不是失败。

`retrieve` 还执行 `max_chars`，并触碰被选中的遗物，让 recency 反映使用。

## 写入流水线

1. 一个回合结束。
2. 抽取器提出遗物，带 kind、text、importance、confidence 与来源。
3. 去重器检查矛盾与近似重复。
4. 写入器带上 `branch_id` 与 `source_turn` 追加。
5. 如果与活跃遗物矛盾，旧遗物被**取代**，而不是删除。
6. 相关时更新关系与正典。

抽取是异步的。聊天路径只读。

参考内核实现了这层对账：

- 完全或近似重复（Jaccard ≥ 0.8，同 kind）会跳过，并刷新已有遗物的权重；
- 偏好翻转会用 `supersede_reason: contradiction` 取代旧遗物；
- 其余情况追加为新的活跃遗物。

## 分支

对话可以分叉。每条遗物只属于一个分支，分支通过 `parent_id` 携带谱系。

回滚不删除。它会给回滚点之后的每条记忆打墓碑，因此用户没有选择的未来不会泄漏到下一条分支。旧行仍然可审计。

## 衰减与维护

重要性随时间与使用衰减。`lares maintain` 应用衰减、合并重复、回填嵌入并清理保留期。衰减后的遗物仍可读，只是不再挤占检索。

## 修正

用户修正会取代旧遗物。旧遗物带原因保留。这就是“可以信任的记忆”和“必须重读的聊天记录”的区别。

## 接下来

- [人格与主动性](persona.md)：记忆如何变成声音。
- [运维](operations.md)：保留期、DSAR 与租户。
