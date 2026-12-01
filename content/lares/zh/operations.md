# 运维

Lares 是实验室里最接近生产形态的项目：租户隔离的数据、RBAC、OIDC、DSAR、计量计费，以及 Postgres 路径。参考核心仍然零依赖、loopback 优先。

## 配置

所有设置都是带安全默认值的环境变量。

| 变量 | 默认 | 含义 |
| --- | --- | --- |
| `LARES_HOST` | `127.0.0.1` | 绑定地址。非 loopback 需要认证或显式开关。 |
| `LARES_PORT` | `8787` | 绑定端口。 |
| `LARES_DATABASE_URL` | `sqlite:///lares.db` | `memory`、路径、`sqlite://…` 或 `postgresql://…`。 |
| `LARES_LOG_JSON` | `true` | 结构化 JSON 日志。 |
| `LARES_ALLOWED_ORIGINS` | 空 | CORS 来源。 |
| `LARES_RATE_LIMIT_PER_MINUTE` | `120` | 每 key 速率。 |
| `LARES_RATE_LIMIT_BURST` | `40` | 令牌桶突发。 |
| `LARES_MAX_BODY_BYTES` | `1000000` | 请求体上限。 |
| `LARES_IDEMPOTENCY_TTL` | `86400` | 幂等键寿命。 |
| `LARES_RETENTION_DAYS` | `90` | 事件与已完成任务的保留期。 |

## 认证、租户与边缘

Lares 支持三种模式：

- **静态 token。** `LARES_TOKEN` 是单一 admin 主体。本地控制台可以，多用户托管不行。
- **签名会话。** `LARES_AUTH_SECRET` 启用 HMAC 签名会话。
- **OIDC。** `LARES_OIDC_ISSUER` 加 `LARES_OIDC_AUDIENCE` 启用 JWT 认证；`LARES_OIDC_JWKS_URL` 或 `LARES_OIDC_DISCOVERY_URL` 提供密钥。

租户与角色来自 claim：

```text
LARES_OIDC_TENANT_CLAIM=tenant_id
LARES_OIDC_ROLES_CLAIM=roles
```

跨租户读取返回 404，而不是过滤后的列表。这是有意的：一个租户不应该知道另一个租户的对象存在。

边缘模式：在代理层终止 TLS 并完成认证，然后把短期签名会话传给 Lares。不要给每个访客注入共享的静态 admin token；那会把所有用户压成同一个主体，直接废掉租户模型。

## 安全与隐私

- 入职时做年龄门；只存验证结果，不存出生日期。
- 记忆对用户可见、可编辑。
- DSAR 已实现：`GET /v1/dsar/:userId/export` 与 `POST /v1/dsar/:userId/erase`（owner 或 admin）。擦除会跨所有表硬删，包括嵌入；`dsar.erased` 审计事件保留。
- 事件与已完成任务的保留期可配置；遗物会衰减但不会自动删除。
- 参考核心无遥测。
- 传输中 TLS；生产环境静态加密。

在控制实现并审计之前，不要声称 SOC 2、COPPA 或 GDPR 合规。参考核心是基线，不是认证。

## 计费与用量

用量账本按租户、角色与天记录模型花费。

```bash
lares usage report --tenant <tenant>
lares usage export --customers <file>
lares audit usage
```

`audit usage` 报告每租户花费、未计费尝试与估算敞口。`LARES_STRIPE_WEBHOOK_SECRET` 校验 Stripe webhook 签名；`LARES_WEBHOOK_TOLERANCE` 设置时间戳容差。

## 部署清单

1. Python 3.11+、可写数据库、非 root 用户。
2. 除非配置了认证，否则绑定保持在 loopback。
3. 设置 `LARES_AUTH_SECRET` 或 OIDC；永远不要把静态 admin token 暴露给浏览器。
4. 服务前先迁移 schema（`lares db migrate`）。
5. 按计划运行 `lares maintain`，并诚实设置 `LARES_RETENTION_DAYS`。
6. 备份数据库并测试恢复。
7. 邀请第二个租户之前，验证跨租户 404 与 DSAR 导出/擦除。
8. 任何公开上线前，先放模型预算与 kill switch。

## 接下来

- [记忆](memory.md)：恢复必须保住什么。
- [人格与主动性](persona.md)：安全门保护什么。
