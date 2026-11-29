#!/usr/bin/env node
/**
 * audit.cjs — 内容陈旧度与完整度巡检（只读 JSON，不依赖 sqlite，CI 任意 Node ≥18 可跑）
 *
 * Usage:
 *   node scripts/audit.cjs                 # 打印 markdown 报告
 *   node scripts/audit.cjs --out=report.md # 同时写入文件
 *   node scripts/audit.cjs --stale-months=12
 *
 * 报告维度：
 *   1. 覆盖分布（robotType / task / 开放程度）
 *   2. 字段缺口（usage.load / links / bibtex / tags / notes）
 *   3. 陈旧度（changelog 最后更新距今超过 N 个月；老条目且无 changelog）
 * 退出码恒为 0（报告型工具，不阻塞 CI）。
 */
const fs = require('fs');
const path = require('path');
const R = path.join(__dirname, '..');

const args = process.argv.slice(2);
const outArg = args.find(a => a.startsWith('--out='));
const OUT = outArg ? outArg.slice(6) : null;
const staleArg = args.find(a => a.startsWith('--stale-months='));
const STALE_MONTHS = staleArg ? parseInt(staleArg.slice(15), 10) : 12;

const read = f => JSON.parse(fs.readFileSync(path.join(R, 'docs/data', f), 'utf8'));
const ds = read('datasets.json');
const st = read('standards.json');
const tl = read('tools.json');
const blog = read('blog.json');

const now = new Date();
function monthsSince(dateStr) {
  if (!dateStr) return Infinity;
  const parts = String(dateStr).split('-').map(Number);
  const y = parts[0], m = parts[1] || 1;
  if (!y) return Infinity;
  return (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m);
}
function lastUpdate(entry) {
  const cl = entry.changelog || [];
  if (!cl.length) return null;
  return cl.map(c => c.date).filter(Boolean).sort().pop();
}
function countBy(list, keyFn) {
  const m = {};
  for (const x of list) for (const k of keyFn(x)) m[k] = (m[k] || 0) + 1;
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
}
function fmtCounts(pairs) {
  return pairs.map(([k, n]) => `${k} ${n}`).join(' · ');
}
function listLines(items, cap = 40) {
  const shown = items.slice(0, cap).map(x => `- ${x}`);
  if (items.length > cap) shown.push(`- …等共 ${items.length} 条`);
  return shown.join('\n') || '（无）';
}

// ── 1. 覆盖分布 ──
const robotCounts = countBy(ds, d => d.robotType || []);
const taskCounts = countBy(ds, d => d.task || []);
const typeCounts = countBy(ds, d => [d.type || 'unknown']);

// ── 2. 字段缺口 ──
const noUsage = ds.filter(d => !d.usage || !d.usage.load);
const noLinks = ds.filter(d => {
  const l = d.links || {};
  return !l.paper && !l.github && !l.huggingface && !l.site && !l.official;
});
const noBib = ds.filter(d => !d.citation || !d.citation.bibtex);
const noTags = ds.filter(d => !(d.tags || []).length);
const shortNotes = ds.filter(d => !d.notes || String(d.notes).length < 20);

// ── 3. 陈旧度 ──
const stale = ds.filter(d => monthsSince(lastUpdate(d)) > STALE_MONTHS);
const oldNoCl = ds.filter(d => d.year && d.year <= now.getFullYear() - 2 && !(d.changelog || []).length);
const staleBlog = blog.filter(p => monthsSince(p.date) > 6);

const report = `# 内容巡检报告 ${now.toISOString().slice(0, 10)}

> 由 scripts/audit.cjs 自动生成（只读 JSON）。陈旧阈值：changelog 最后更新距今 > ${STALE_MONTHS} 个月。

## 1. 覆盖分布

- 数据集 ${ds.length} · 标准 ${st.length} · 工具 ${tl.length} · 博客 ${blog.length}
- 机器人类型：${fmtCounts(robotCounts)}
- 任务：${fmtCounts(taskCounts)}
- 开放程度：${fmtCounts(typeCounts)}

## 2. 字段缺口（数据集）

| 缺口 | 数量 |
|---|---|
| 无 usage.load 训练配方 | ${noUsage.length} |
| 无任何外链 | ${noLinks.length} |
| 无 BibTeX 引用 | ${noBib.length} |
| tags 为空 | ${noTags.length} |
| notes 缺失或过短（<20字） | ${shortNotes.length} |

### 无任何外链（优先处理）
${listLines(noLinks.map(d => `${d.name}（${d.id}）`))}

## 3. 陈旧度

- changelog 最后更新距今 > ${STALE_MONTHS} 个月（含无 changelog）：**${stale.length} / ${ds.length}**
- 发布年份 ≤ ${now.getFullYear() - 2} 且无 changelog：**${oldNoCl.length}**
- 博客超过 6 个月未更新：${staleBlog.length} 篇

### 老条目且无更新记录（抽查候选）
${listLines(oldNoCl.map(d => `${d.name}（${d.id}，${d.year}）`))}

## 建议动作

1. 优先补齐「无任何外链」条目的一手来源；无法核实的按防虚构纪律下架。
2. 对老条目抽查官方仓库是否仍在维护，有变化则更新 changelog。
3. 覆盖缺口（如四足/决策推理类）结合月度行业检索补充新条目。
4. 运行 \`node scripts/validate.cjs --links\` 做链接健康检查（本报告不含网络检查）。
`;

process.stdout.write(report);
if (OUT) {
  fs.writeFileSync(path.resolve(R, OUT), report);
  console.error(`\n[audit] report written to ${OUT}`);
}
