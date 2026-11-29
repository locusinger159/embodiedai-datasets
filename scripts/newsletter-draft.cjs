#!/usr/bin/env node
/**
 * newsletter-draft.cjs — 从 git log + changelog + 博客自动生成周报草稿（markdown）
 *
 * Usage:
 *   node scripts/newsletter-draft.cjs                      # 最近 7 天
 *   node scripts/newsletter-draft.cjs --since=2026-11-01
 *   node scripts/newsletter-draft.cjs --out=my-draft.md
 *
 * 草稿默认写入 docs/newsletter-drafts/draft-<today>.md。
 * ⚠️ 草稿不会自动发布：所有条目须经人工审核（一手来源 + 链接）后才能发出。
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const R = path.join(__dirname, '..');

const args = process.argv.slice(2);
const sinceArg = args.find(a => a.startsWith('--since='));
const outArg = args.find(a => a.startsWith('--out='));
const today = new Date().toISOString().slice(0, 10);
const SINCE = sinceArg ? sinceArg.slice(8) : new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
const OUT = outArg ? path.resolve(R, outArg.slice(6)) : path.join(R, 'docs/newsletter-drafts', `draft-${today}.md`);

const read = f => JSON.parse(fs.readFileSync(path.join(R, 'docs/data', f), 'utf8'));
const ds = read('datasets.json');
const st = read('standards.json');
const tl = read('tools.json');
const blog = read('blog.json');

// changelog 日期粒度为 YYYY-MM 或 YYYY-MM-DD；与 SINCE 的月份比较
const sinceMonth = SINCE.slice(0, 7);
function recentChanges(list, kind) {
  const out = [];
  for (const d of list) {
    for (const c of (d.changelog || [])) {
      if (c.date && c.date.slice(0, 7) >= sinceMonth) {
        out.push({ date: c.date, name: d.name, id: d.id, text: c.text, kind });
      }
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}
const dsChanges = recentChanges(ds, 'datasets');
const stChanges = recentChanges(st, 'standards');
const tlChanges = recentChanges(tl, 'tools');
const newPosts = blog.filter(p => p.date >= SINCE).sort((a, b) => b.date.localeCompare(a.date));

let gitLog = '';
try {
  gitLog = execSync(`git log --since=${SINCE} --pretty=format:'%h|%ad|%s' --date=short`, { cwd: R, encoding: 'utf8' }).trim();
} catch (e) {
  gitLog = '';
}
const gitLines = gitLog ? gitLog.split('\n').map(l => {
  const [h, d, ...s] = l.split('|');
  return `- \`${h}\` ${d} — ${s.join('|')}`;
}).join('\n') : '（本期无提交记录）';

const fmtChanges = list => list.length
  ? list.map(c => `- **${c.name}**（${c.date}）：${c.text} → [/datasets/${c.id}/](https://superdata-robotai.com/datasets/${c.id}/)`).join('\n')
  : '（本期无）';

const draft = `# Superdata 周报草稿 ${today}

> 覆盖区间：${SINCE} 至今。本草稿由 scripts/newsletter-draft.cjs 自动生成，
> **发布前必须人工审核**：核对每条变更的一手来源与链接，补充行业动态后再发送。

## 本期概览

- 数据集变更 ${dsChanges.length} 条 · 标准变更 ${stChanges.length} 条 · 工具变更 ${tlChanges.length} 条 · 新博客 ${newPosts.length} 篇
- 索引现状：${ds.length} 数据集 / ${st.length} 标准 / ${tl.length} 工具

## 数据集新收录与更新

${fmtChanges(dsChanges)}

## 标准更新

${stChanges.length ? stChanges.map(c => `- **${c.name}**（${c.date}）：${c.text}`).join('\n') : '（本期无）'}

## 工具更新

${tlChanges.length ? tlChanges.map(c => `- **${c.name}**（${c.date}）：${c.text}`).join('\n') : '（本期无）'}

## 深度文章

${newPosts.length ? newPosts.map(p => `- [${p.title}](https://superdata-robotai.com/blog/${p.id}/)（${p.date}）\n  ${p.summary}`).join('\n') : '（本期无）'}

## 仓库动态（git）

${gitLines}

## 行业动态（人工补充）

- [ ] 待补充：本周行业事件（每条须附一手来源链接，搜索摘要只作线索）

## 发布前检查清单

- [ ] 所有新条目/更新有一手来源（官网/论文/HF 仓库）
- [ ] \`node scripts/validate.cjs\` 通过
- [ ] \`python3 scripts/scan-fiction-risk.py\` 无新增高风险
- [ ] 外链抽查可访问
- [ ] 纯公益口径：无付费/广告/咨询内容
`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, draft);
console.log(`[newsletter-draft] ${SINCE} → ${today}`);
console.log(`  datasets:${dsChanges.length} standards:${stChanges.length} tools:${tlChanges.length} posts:${newPosts.length}`);
console.log(`  draft written: ${path.relative(R, OUT)}`);
