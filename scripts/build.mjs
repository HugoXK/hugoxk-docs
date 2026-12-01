import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.OUT_DIR || join(ROOT, 'site');
const CONTENT = join(ROOT, 'content');
const DOCS_REPO = process.env.DOCS_REPO || 'https://github.com/HugoXK/hugoxk-docs';
// Canonical hosts are GitHub Pages custom domains. GitHub terminates TLS for
// each custom domain, so the two-label `docs.<product>` form works without
// Cloudflare Total TLS. Use `DOCS_HOST='docs-{product}.hugoxk.online'` only
// when rebuilding the temporary tunnel fallback.
const DOCS_HOST_TEMPLATE = process.env.DOCS_HOST || 'docs.{product}.hugoxk.online';
const docsHost = (product) => DOCS_HOST_TEMPLATE.replace('{product}', product);

const GROUPS = {
  overview: { en: 'Overview', zh: '概览' },
  start: { en: 'Getting started', zh: '快速开始' },
  concepts: { en: 'Concepts', zh: '概念' },
  operations: { en: 'Operations', zh: '运维' },
};

const PAGES = {
  janus: [
    { slug: 'overview', group: 'overview' },
    { slug: 'getting-started', group: 'start' },
    { slug: 'memory', group: 'concepts' },
    { slug: 'forecasting', group: 'concepts' },
    { slug: 'operations', group: 'operations' },
  ],
  latent: [
    { slug: 'overview', group: 'overview' },
    { slug: 'getting-started', group: 'start' },
    { slug: 'reconstruction', group: 'concepts' },
    { slug: 'evidence', group: 'concepts' },
    { slug: 'operations', group: 'operations' },
  ],
  lares: [
    { slug: 'overview', group: 'overview' },
    { slug: 'getting-started', group: 'start' },
    { slug: 'memory', group: 'concepts' },
    { slug: 'persona', group: 'concepts' },
    { slug: 'operations', group: 'operations' },
  ],
  daythread: [
    { slug: 'overview', group: 'overview' },
    { slug: 'getting-started', group: 'start' },
    { slug: 'memory', group: 'concepts' },
    { slug: 'safety', group: 'concepts' },
    { slug: 'operations', group: 'operations' },
  ],
};

const PRODUCTS = {
  janus: {
    name: 'Janus',
    zhName: '雅努斯',
    mark: 'J',
    app: 'https://janus.hugoxk.online',
    repo: 'https://github.com/HugoXK/janus',
    concept: 'memory',
    en: {
      eyebrow: 'POINT-IN-TIME MARKET MEMORY',
      h1: ['Look back.', 'Reason forward.'],
      ctas: ['Start with the demo', 'Read the architecture'],
      proofLabel: 'JANUS AT A GLANCE',
      proof: [
        ['01', 'Three timestamps on every row'],
        ['02', 'Every forecast settles against an outcome'],
        ['03', 'Local-first, free data by default'],
      ],
      howLabel: 'HOW IT WORKS',
      howTitle: ['From a belief', 'to a calibrated probability.'],
      howLead:
        'Janus keeps the evidence, remembers the reasoning, and tells you when you were wrong. The ledger is the product; the prose is an output.',
      steps: [
        ['01', 'Observe', 'Adapters write point-in-time observations.'],
        ['02', 'Analyze', 'Indicators, breadth, regime and sector features.'],
        ['03', 'Forecast', 'An immutable probability, written before the outcome.'],
        ['04', 'Decide', 'A paper decision, recorded with its reasoning.'],
        ['05', 'Review', 'Settle the forecast and attribute the result.'],
        ['06', 'Calibrate', 'Brier, log loss and reliability curves.'],
      ],
      startLabel: 'START HERE',
      startTitle: ['Pick a path', 'into the ledger.'],
      ctaLabel: 'READY WHEN YOU ARE',
      ctaTitle: 'Record one belief.',
      ctaText: 'Run the offline demo, then write your first forecast.',
      cards: {
        'getting-started': 'Run the offline demo and open the console.',
        memory: 'Why every row carries three timestamps.',
        forecasting: 'Probabilities, scenarios, and the calibration loop.',
        operations: 'Serve, gate, and back up a local instance.',
      },
    },
    zh: {
      eyebrow: '时点市场记忆',
      h1: ['回望过去，', '推理未来。'],
      ctas: ['从演示开始', '阅读架构'],
      proofLabel: '雅努斯一览',
      proof: [
        ['01', '每一行都有三个时间戳'],
        ['02', '每个预测都对结果结算'],
        ['03', '本地优先，默认免费数据'],
      ],
      howLabel: '它怎么工作',
      howTitle: ['从一个信念，', '到一个校准过的概率。'],
      howLead:
        '雅努斯保留证据、记住推理，并在你判断错误时告诉你。账本才是产品，文字只是输出。',
      steps: [
        ['01', '观察', '适配器写入时点观察。'],
        ['02', '分析', '指标、广度、状态与行业特征。'],
        ['03', '预测', '在结果出现之前写下不可变的概率。'],
        ['04', '决策', '记录一次纸面决策及其理由。'],
        ['05', '复盘', '结算预测，归因结果。'],
        ['06', '校准', 'Brier、对数损失与可靠性曲线。'],
      ],
      startLabel: '从这里开始',
      startTitle: ['选一条路径，', '进入账本。'],
      ctaLabel: '准备好了就开始',
      ctaTitle: '记录第一个信念。',
      ctaText: '先跑离线演示，再写下第一个预测。',
      cards: {
        'getting-started': '跑离线演示并打开控制台。',
        memory: '为什么每一行都有三个时间戳。',
        forecasting: '概率、情景与校准闭环。',
        operations: '服务、门禁与本地备份。',
      },
    },
  },
  latent: {
    name: 'Latent',
    zhName: '潜影',
    mark: 'L',
    app: 'https://latent.hugoxk.online',
    repo: 'https://github.com/HugoXK/latent',
    concept: 'reconstruction',
    en: {
      eyebrow: 'IDEA DEVELOPMENT, NOT GENERATION',
      h1: ['Don’t generate.', 'Develop.'],
      ctas: ['Develop a fragment', 'Read the architecture'],
      proofLabel: 'LATENT AT A GLANCE',
      proof: [
        ['01', 'Three reconstructions, not one answer'],
        ['02', 'Every claim sourced, inferred or unknown'],
        ['03', 'A human approves every gate'],
      ],
      howLabel: 'HOW IT WORKS',
      howTitle: ['From a fragment', 'to a brief you can defend.'],
      howLead:
        'A latent image is already on the film. The developer does not invent it; it makes it visible. Latent does the same for an idea, and shows the grain honestly.',
      steps: [
        ['01', 'Capture', 'Cheaper than forgetting: text, voice, links, sketches.'],
        ['02', 'Develop', 'Three explicit reconstructions, not one confident answer.'],
        ['03', 'Incubate', 'The system resurfaces; you do not have to remember.'],
        ['04', 'Verify', 'Every gate names what would prove it wrong.'],
        ['05', 'Compile', 'One brief with units, risks and unknowns.'],
        ['06', 'Learn', 'Predicted confidence meets the real outcome.'],
      ],
      startLabel: 'START HERE',
      startTitle: ['Pick a path', 'into the darkroom.'],
      ctaLabel: 'READY WHEN YOU ARE',
      ctaTitle: 'Develop one idea.',
      ctaText: 'Capture a fragment and see what it becomes.',
      cards: {
        'getting-started': 'Run the offline vertical slice.',
        reconstruction: 'Hypotheses, assumptions and the next question.',
        evidence: 'Claims, gates and the compiler.',
        operations: 'Store, model providers and the trust boundary.',
      },
    },
    zh: {
      eyebrow: '想法的显影，而不是生成',
      h1: ['不替你造，', '只帮你显。'],
      ctas: ['显影一个碎片', '阅读架构'],
      proofLabel: '潜影一览',
      proof: [
        ['01', '三个重建版本，而不是一个答案'],
        ['02', '每条主张都有出处、推断或未知'],
        ['03', '每一道门都由人批准'],
      ],
      howLabel: '它怎么工作',
      howTitle: ['从一个碎片，', '到一份站得住的简报。'],
      howLead:
        '潜影已经在底片上，显影液不会发明它，只让它可见。Latent 对想法做同样的事，并诚实地展示颗粒。',
      steps: [
        ['01', '捕捉', '比忘记更便宜：文字、语音、链接、草图。'],
        ['02', '显影', '三个明确的重建版本，而不是一个自信的答案。'],
        ['03', '孵化', '系统主动重新浮现，你不必一直记着。'],
        ['04', '验证', '每道门都写明什么能证明它是错的。'],
        ['05', '编译', '一份带单位、风险与未知的简报。'],
        ['06', '学习', '预测的置信度与真实结果对账。'],
      ],
      startLabel: '从这里开始',
      startTitle: ['选一条路径，', '进入暗房。'],
      ctaLabel: '准备好了就开始',
      ctaTitle: '显影一个想法。',
      ctaText: '捕捉一个碎片，看看它会变成什么。',
      cards: {
        'getting-started': '跑通离线垂直切片。',
        reconstruction: '假设、重建与下一个问题。',
        evidence: '主张、门禁与编译器。',
        operations: '存储、模型提供方与信任边界。',
      },
    },
  },
  lares: {
    name: 'Lares',
    zhName: '家灵',
    mark: 'L',
    app: 'https://lares.hugoxk.online',
    repo: 'https://github.com/HugoXK/lares',
    concept: 'memory',
    en: {
      eyebrow: 'COMPANIONS THAT REMEMBER',
      h1: ['She remembers.', 'She stays herself.'],
      ctas: ['Meet one Lar', 'Read the architecture'],
      proofLabel: 'LARES AT A GLANCE',
      proof: [
        ['01', 'Causal memory with provenance'],
        ['02', 'A persistent runtime and a hearth'],
        ['03', 'A persona that survives model swaps'],
      ],
      howLabel: 'HOW IT WORKS',
      howTitle: ['From a message', 'to a self that persists.'],
      howLead:
        'Most companions are sessions. Lares is built around presence: a memory with a causal shape, a life between conversations, and a voice that does not drift.',
      steps: [
        ['01', 'Message', 'A proactive message or a user message arrives.'],
        ['02', 'Retrieve', 'Branch-aware, budgeted memory retrieval.'],
        ['03', 'Assemble', 'The compiled persona and the current state.'],
        ['04', 'Reply', 'The first token never waits on extraction.'],
        ['05', 'Extract', 'Async memory extraction and relationship update.'],
        ['06', 'Decide', 'The next proactive decision, with quiet hours.'],
      ],
      startLabel: 'START HERE',
      startTitle: ['Pick a path', 'into the lararium.'],
      ctaLabel: 'READY WHEN YOU ARE',
      ctaTitle: 'Meet one Lar.',
      ctaText: 'Run the deterministic demo, then start the service.',
      cards: {
        'getting-started': 'Run the demo and open the lararium.',
        memory: 'Relics, branches, decay and rollback.',
        persona: 'Canon, proactivity and the hearth.',
        operations: 'Tenancy, auth, billing and deployment.',
      },
    },
    zh: {
      eyebrow: '会记住的家灵',
      h1: ['她记得。', '她还是她。'],
      ctas: ['认识一位家灵', '阅读架构'],
      proofLabel: '家灵一览',
      proof: [
        ['01', '带出处的因果记忆'],
        ['02', '持续运行的运行时与炉火'],
        ['03', '换模型也不会漂移的人格'],
      ],
      howLabel: '它怎么工作',
      howTitle: ['从一条消息，', '到一个持续存在的自我。'],
      howLead:
        '大多数陪伴产品是一次次会话。Lares 围绕“在场”构建：有因果形状的记忆、会话之间的生活，以及不会漂移的声音。',
      steps: [
        ['01', '消息', '主动消息或用户消息到达。'],
        ['02', '检索', '按分支、带预算地检索记忆。'],
        ['03', '组装', '编译后的人格与当前状态。'],
        ['04', '回复', '首 token 从不等待记忆抽取。'],
        ['05', '抽取', '异步抽取记忆并更新关系。'],
        ['06', '决策', '下一次主动消息，尊重安静时段。'],
      ],
      startLabel: '从这里开始',
      startTitle: ['选一条路径，', '进入家灵龛。'],
      ctaLabel: '准备好了就开始',
      ctaTitle: '认识一位家灵。',
      ctaText: '先跑确定性演示，再启动服务。',
      cards: {
        'getting-started': '跑演示并打开家灵龛。',
        memory: '遗物、分支、衰减与回滚。',
        persona: '正典、主动性与炉火。',
        operations: '租户、认证、计费与部署。',
      },
    },
  },
  daythread: {
    name: 'Daythread',
    zhName: '朝夕',
    mark: 'D',
    app: 'https://daythread.hugoxk.online',
    repo: 'https://github.com/HugoXK/daythread',
    concept: 'memory',
    en: {
      eyebrow: 'YOUR DAY, DAWN TO DUSK',
      h1: ['Your day.', 'Auditable, yours.'],
      ctas: ['Run the demo', 'Read the architecture'],
      proofLabel: 'DAYTHREAD AT A GLANCE',
      proof: [
        ['01', 'Local-first, with no telemetry'],
        ['02', 'Every external action approved'],
        ['03', 'A hash-chained run ledger'],
      ],
      howLabel: 'HOW IT WORKS',
      howTitle: ['From a morning brief', 'to an evening you can verify.'],
      howLead:
        'Daythread is a local-first personal agent: living memory, multi-step plans, an approval gate, and a tamper-evident ledger. It runs on your machine and explains what it did.',
      steps: [
        ['01', 'Morning', 'A brief built from facts, plans and the day ahead.'],
        ['02', 'Plan', 'A validated DAG with explicit capabilities.'],
        ['03', 'Approve', 'External and irreversible actions wait for a person.'],
        ['04', 'Run', 'Idempotent steps with retries and checkpoints.'],
        ['05', 'Check', 'Every step lands in the hash-chained ledger.'],
        ['06', 'Dusk', 'Review, undo, and close the day.'],
      ],
      startLabel: 'START HERE',
      startTitle: ['Pick a path', 'into the day.'],
      ctaLabel: 'READY WHEN YOU ARE',
      ctaTitle: 'Start today.',
      ctaText: 'Run the demo, then open the local dashboard.',
      cards: {
        'getting-started': 'Run the demo and open the dashboard.',
        memory: 'Facts, provenance and the living memory.',
        safety: 'Policy, approvals, sandboxing and the ledger.',
        operations: 'Connectors, models, backups and DSAR.',
      },
    },
    zh: {
      eyebrow: '从晨到暮的一天',
      h1: ['你的一天。', '可审计，属于你。'],
      ctas: ['跑演示', '阅读架构'],
      proofLabel: '朝夕一览',
      proof: [
        ['01', '本地优先，无遥测'],
        ['02', '每个外部动作都需批准'],
        ['03', '哈希链运行账本'],
      ],
      howLabel: '它怎么工作',
      howTitle: ['从一份晨间简报，', '到一个可以核对的傍晚。'],
      howLead:
        '朝夕是一个本地优先的个人智能体：活记忆、多步计划、审批门与防篡改账本。它跑在你的机器上，并能解释自己做过什么。',
      steps: [
        ['01', '清晨', '由事实、计划与今天构成的简报。'],
        ['02', '计划', '带显式能力的已验证 DAG。'],
        ['03', '批准', '外部与不可逆动作等待人来确认。'],
        ['04', '执行', '幂等步骤，带重试与检查点。'],
        ['05', '核对', '每一步都进入哈希链账本。'],
        ['06', '傍晚', '复盘、撤销，结束这一天。'],
      ],
      startLabel: '从这里开始',
      startTitle: ['选一条路径，', '进入今天。'],
      ctaLabel: '准备好了就开始',
      ctaTitle: '从今天开始。',
      ctaText: '先跑演示，再打开本地仪表盘。',
      cards: {
        'getting-started': '跑演示并打开仪表盘。',
        memory: '事实、出处与活记忆。',
        safety: '策略、审批、沙箱与账本。',
        operations: '连接器、模型、备份与 DSAR。',
      },
    },
  },
};

const ORDER = ['janus', 'latent', 'lares', 'daythread'];

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const read = (p) => readFileSync(p, 'utf8');
const titleOf = (md, fallback) => (md.match(/^#\s+(.+)$/m)?.[1] || fallback).replace(/[*_`]/g, '').trim();
const file = (product, lang, slug) => join(CONTENT, product, lang, `${slug}.md`);
const has = (product, lang, slug) => existsSync(file(product, lang, slug));

function route(lang, slug) {
  if (lang === 'zh') return slug === 'overview' ? '/zh/' : `/zh/docs/${slug}/`;
  return slug === 'overview' ? '/' : `/docs/${slug}/`;
}

function rewrite(md, lang, product) {
  const slugs = PAGES[product].map((p) => p.slug);
  let s = md;
  s = s.replace(/\]\((?:\.\/)?([a-z0-9-]+)\.md(#[^)]*)?\)/g, (m, slug, hash = '') =>
    slugs.includes(slug) ? `](${route(lang, slug)}${hash})` : m,
  );
  s = s.replace(/(href|src)="(?:\.\/)?([a-z0-9-]+)\.md(#[^"]*)?"/g, (m, attr, slug, hash = '') =>
    slugs.includes(slug) ? `${attr}="${route(lang, slug)}${hash}"` : m,
  );
  return s;
}

function nav(product, lang, current) {
  const cfg = PRODUCTS[product];
  const pages = PAGES[product];
  const seen = [];
  for (const p of pages) if (!seen.includes(p.group)) seen.push(p.group);
  return seen
    .map((group) => {
      const items = pages
        .filter((p) => p.group === group)
        .map((p) => {
          const href = route(lang, p.slug);
          const title =
            p.slug === 'overview' ? (lang === 'zh' ? cfg.zhName : cfg.name) : titleOf(read(file(product, lang, p.slug)), p.slug);
          return `<a class="${href === current ? 'on' : ''}" href="${href}">${esc(title)}</a>`;
        })
        .join('');
      return `<h2>${esc(GROUPS[group][lang])}</h2>${items}`;
    })
    .join('');
}

function orbitNotes(lang, steps) {
  const notes = steps.slice(0, 3).map(([, title], i) => `<div class="orbit-note note-${['one', 'two', 'three'][i]}">${esc(title)} <b>0${i + 1}</b></div>`);
  return notes.join('');
}

function hero(product, lang, lead) {
  const cfg = PRODUCTS[product];
  const t = cfg[lang];
  const other = lang === 'zh' ? 'en' : 'zh';
  const cta1 = lang === 'zh' ? t.ctas[0] : t.ctas[0];
  const cta2 = lang === 'zh' ? t.ctas[1] : t.ctas[1];
  const concept = PAGES[product][2].slug;
  return `<section class="home-hero">
  <div class="home-hero-copy">
    <div class="home-eyebrow"><span class="home-dot"></span>${esc(t.eyebrow)}</div>
    <h1>${esc(t.h1[0])}<br><em>${esc(t.h1[1])}</em></h1>
    <p>${marked.parseInline(lead)}</p>
    <div class="home-ctas">
      <a class="btn primary" href="${route(lang, 'getting-started')}">${esc(cta1)} <span>↗</span></a>
      <a class="btn ghost" href="${route(lang, concept)}">${esc(cta2)} <span>↓</span></a>
    </div>
    <div class="home-command"><span>→</span><code>${esc(cfg.app.replace('https://', ''))}</code><a href="${cfg.app}" target="_blank" rel="noopener">${lang === 'zh' ? '打开' : 'Open'} ↗</a></div>
  </div>
  <div class="home-orbit" aria-hidden="true"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="orbit orbit-three"></div><div class="orbit-center">${esc(cfg.mark)}</div>${orbitNotes(lang, t.steps)}</div>
</section>`;
}

function proof(product, lang) {
  const t = PRODUCTS[product][lang];
  return `<section class="home-proof"><span>${esc(t.proofLabel)}</span>${t.proof
    .map(([n, text]) => `<div><b>${n}</b>${esc(text)}</div>`)
    .join('')}</section>`;
}

function how(product, lang) {
  const t = PRODUCTS[product][lang];
  return `<section class="home-section"><div class="section-label">${esc(t.howLabel)} <span>01 / 03</span></div><h2>${esc(
    t.howTitle[0],
  )}<br><em>${esc(t.howTitle[1])}</em></h2><p>${esc(t.howLead)}</p><div class="home-process">${t.steps
    .map(([n, title, text]) => `<div><span>${n}</span><strong>${esc(title)}</strong><small>${esc(text)}</small></div>`)
    .join('')}</div></section>`;
}

function start(product, lang) {
  const cfg = PRODUCTS[product];
  const t = cfg[lang];
  const cards = PAGES[product]
    .filter((p) => p.slug !== 'overview')
    .map((p) => {
      const title = titleOf(read(file(product, lang, p.slug)), p.slug);
      return `<a class="home-card" href="${route(lang, p.slug)}"><b>${esc(title)}</b><span>${esc(
        t.cards[p.slug] || '',
      )}</span><em>${lang === 'zh' ? '阅读' : 'Read'} ↗</em></a>`;
    })
    .join('');
  return `<section class="home-section"><div class="section-label">${esc(t.startLabel)} <span>02 / 03</span></div><h2>${esc(
    t.startTitle[0],
  )}<br><em>${esc(t.startTitle[1])}</em></h2><div class="home-cards">${cards}</div></section>`;
}

function family(product, lang) {
  const others = ORDER.filter((p) => p !== product);
  const label = lang === 'zh' ? '同一屋檐' : 'THE HOUSE';
  const title = lang === 'zh' ? '还有三个房间。' : 'Three more rooms.';
  const lead =
    lang === 'zh'
      ? '四个项目共享一套身份、时间与引用，但各自保留不同的交互模型。文档也是同一套模板，只是底色不同。'
      : 'The four projects share an identity, a timeline and a reference scheme, but keep their own interaction models. The docs share one template; only the palette changes.';
  const cards = others
    .map((p) => {
      const cfg = PRODUCTS[p];
      const name = lang === 'zh' ? cfg.zhName : cfg.name;
      const tagline = lang === 'zh' ? cfg.zh.eyebrow : cfg.en.eyebrow;
      return `<a class="home-card" href="https://${docsHost(p)}/"><b>${esc(cfg.name)}</b><span>${esc(
        tagline,
      )}</span><em>${lang === 'zh' ? '文档' : 'Docs'} ↗</em></a>`;
    })
    .join('');
  return `<section class="home-section"><div class="section-label">${label} <span>03 / 03</span></div><h2>${title}</h2><p>${esc(
    lead,
  )}</p><div class="home-cards">${cards}</div></section>`;
}

function cta(product, lang) {
  const t = PRODUCTS[product][lang];
  return `<section class="home-cta"><div><span class="section-label">${esc(t.ctaLabel)}</span><h2>${esc(
    t.ctaTitle,
  )}</h2><p>${esc(t.ctaText)}</p></div><a class="btn primary" href="${route(
    lang,
    'getting-started',
  )}">${lang === 'zh' ? '打开快速开始' : 'Open the quickstart'} <span>↗</span></a></section>`;
}

function page(product, lang, slug, title, body, home = false) {
  const cfg = PRODUCTS[product];
  const t = cfg[lang];
  const isZh = lang === 'zh';
  const current = route(lang, slug);
  const other = isZh ? route('en', slug) : route('zh', slug);
  const brand = route(lang, 'overview');
  const navTitle = isZh ? `${cfg.name} 文档` : `${cfg.name} documentation`;
  return `<!doctype html>
<html lang="${isZh ? 'zh-CN' : 'en'}" data-product="${product}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} — ${esc(cfg.name)} Docs</title>
<meta name="description" content="${esc(title)} — ${esc(cfg.name)} documentation">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="${darkColor(product)}" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="${lightColor(product)}" media="(prefers-color-scheme: light)">
<link rel="canonical" href="https://${docsHost(product)}${current}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(cfg.name)} Docs">
<meta property="og:title" content="${esc(title)} — ${esc(cfg.name)} Docs">
<meta property="og:description" content="${esc(cfg.name)} documentation">
<meta property="og:url" content="https://${docsHost(product)}${current}">
<link rel="icon" href="/assets/images/logo.svg" type="image/svg+xml">
<script>try{var t=localStorage.getItem('hugoxk-docs-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="stylesheet" href="/assets/docs.css">
<script defer src="/assets/docs.js"></script>
</head>
<body class="${home ? 'docs-home' : ''}">
<a class="skip-link" href="#main">${isZh ? '跳到主要内容' : 'Skip to main content'}</a>
<header class="site-header">
  <a class="brand" href="${brand}"><span class="brand-mark">${esc(cfg.mark)}</span><span>${esc(cfg.name)} <small>Docs</small></span></a>
  <div class="header-actions">
    <nav class="nav" aria-label="${isZh ? '文档导航' : 'Docs navigation'}">
      <a href="${brand}">${isZh ? '文档首页' : 'Docs home'}</a>
      <a href="${other}" hreflang="${isZh ? 'en' : 'zh-CN'}">${isZh ? 'English' : '中文'}</a>
      <a href="${cfg.app}" class="nav-app" target="_blank" rel="noopener">${isZh ? '打开' : 'Open'} ${esc(cfg.name)} ↗</a>
      <a href="${cfg.repo}" class="nav-repo" target="_blank" rel="noopener">GitHub ↗</a>
    </nav>
    <button class="theme-toggle" type="button" data-docs-theme aria-label="${isZh ? '切换主题' : 'Switch theme'}" title="${isZh ? '切换主题' : 'Switch theme'}">
      <svg class="icon-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 15.2A8.4 8.4 0 0 1 8.8 4a8.4 8.4 0 1 0 11.2 11.2Z"/></svg>
      <svg class="icon-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
    </button>
  </div>
</header>
<div class="docs-shell">
  <aside class="docs-nav" aria-label="${esc(navTitle)}"><h2>${esc(cfg.name)}</h2>${nav(product, lang, current)}<div class="app"><a href="${cfg.app}" target="_blank" rel="noopener">${isZh ? '打开' : 'Open'} ${esc(cfg.name)} ↗</a><a href="${cfg.repo}" target="_blank" rel="noopener">${isZh ? '源仓库' : 'Source'} ↗</a><a href="${cfg.repo}/releases" target="_blank" rel="noopener">${isZh ? '发布' : 'Releases'} ↗</a></div></aside>
  <main class="docs-main" id="main">${body}</main>
</div>
<footer class="docs-footer"><span>© 2026 ${esc(cfg.name)} · ${isZh ? '文档' : 'docs'}</span><div><a href="${brand}">${isZh ? '首页' : 'Home'}</a><a href="${cfg.app}" target="_blank" rel="noopener">${isZh ? '应用' : 'App'}</a><a href="${cfg.repo}" target="_blank" rel="noopener">GitHub</a><a href="https://hugoxk.online/">hugoxk.online</a></div></footer>
</body>
</html>`;
}

function darkColor(product) {
  return { janus: '#0b0f14', latent: '#0a0908', lares: '#14100c', daythread: '#0e1017' }[product];
}
function lightColor(product) {
  return { janus: '#f6f3ec', latent: '#f4f0e8', lares: '#f3ede2', daythread: '#f7f2ea' }[product];
}

function favicon(product) {
  const accent = { janus: '#c8963e', latent: '#b9553f', lares: '#c97b4a', daythread: '#e39a63' }[product];
  const ink = { janus: '#0b0f14', latent: '#0a0908', lares: '#14100c', daythread: '#0e1017' }[product];
  const mark = PRODUCTS[product].mark;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${accent}"/><text x="32" y="45" font-family="Georgia,serif" font-size="38" font-weight="700" text-anchor="middle" fill="${ink}">${mark}</text></svg>`;
}

function buildProduct(product) {
  const cfg = PRODUCTS[product];
  const dir = join(OUT, product);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, 'assets', 'images'), { recursive: true });

  const urls = [];
  for (const p of PAGES[product]) {
    for (const lang of ['en', 'zh']) {
      if (!has(product, lang, p.slug)) throw new Error(`missing ${product}/${lang}/${p.slug}.md`);
      const md = rewrite(read(file(product, lang, p.slug)), lang, product);
      const isHome = p.slug === 'overview';
      const title = isHome ? cfg.name : titleOf(md, p.slug);
      const cut = isHome ? md.indexOf('\n## ') : -1;
      const intro = cut === -1 ? md : md.slice(0, cut);
      const rest = cut === -1 ? '' : md.slice(cut + 1);
      const edit = `<p class="mut" style="margin-bottom:18px"><a href="${DOCS_REPO}/blob/main/content/${product}/${lang}/${p.slug}.md">${
        lang === 'zh' ? '在 GitHub 上编辑本文档' : 'Edit this page on GitHub'
      } ↗</a></p>`;
      let body;
      if (isHome) {
        const lead = intro.replace(/^#\s+[^\n]*\n+/, '').trim();
        body = `<div class="home">${hero(product, lang, lead)}${proof(product, lang)}${how(product, lang)}${start(
          product,
          lang,
        )}<section class="home-markdown">${edit}${marked.parse(rest)}</section>${family(product, lang)}${cta(
          product,
          lang,
        )}</div>`;
      } else {
        body = edit + marked.parse(intro);
      }
      const outDir = isHome ? (lang === 'zh' ? join(dir, 'zh') : dir) : join(dir, lang === 'zh' ? 'zh/docs' : 'docs', p.slug);
      mkdirSync(outDir, { recursive: true });
      writeFileSync(join(outDir, 'index.html'), page(product, lang, p.slug, title, body, isHome));
      urls.push(`https://${docsHost(product)}${route(lang, p.slug)}`);
    }
  }

  writeFileSync(join(dir, 'assets', 'images', 'logo.svg'), favicon(product));
  writeFileSync(join(dir, '404.html'), notFound(product));
  writeFileSync(
    join(dir, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: https://${docsHost(product)}/sitemap.xml\n`,
  );
  writeFileSync(
    join(dir, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
  );
  console.log(`built ${product}: ${PAGES[product].length * 2} pages -> ${dir}`);
}

function notFound(product) {
  const cfg = PRODUCTS[product];
  return `<!doctype html>
<html lang="en" data-product="${product}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Not found — ${esc(
    cfg.name,
  )} Docs</title><link rel="stylesheet" href="/assets/docs.css"></head>
<body><main class="docs-main" style="max-width:640px;margin:12vh auto;padding:0 24px"><h1>404</h1><p>This page does not exist. <a href="/">Return to the ${esc(
    cfg.name,
  )} docs home</a>.</p></main></body></html>`;
}

const only = process.argv.indexOf('--product');
const targets = only !== -1 ? [process.argv[only + 1]] : ORDER;
mkdirSync(OUT, { recursive: true });
for (const product of targets) {
  if (!PRODUCTS[product]) throw new Error(`unknown product: ${product}`);
  buildProduct(product);
  cpSync(join(ROOT, 'assets', 'docs.css'), join(OUT, product, 'assets', 'docs.css'));
  cpSync(join(ROOT, 'assets', 'docs.js'), join(OUT, product, 'assets', 'docs.js'));
}
