/**
 * score.cjs — 数据集质量评分（Phase 1.1）
 * 5 维自动计算（满分 90）+ 社区维度预留（10，待采集），总分归一化到 100。
 * 每个维度得分来源透明可解释。Usage: node scripts/score.cjs
 */
const fs = require('fs');
const path = require('path');
const R = path.resolve(__dirname, '../docs/data/');

// 规模：从 scale 文本提取数量级（轨迹/小时/分钟）
function scaleScore(scale) {
  const s = String(scale || '');
  if (!s || /暂无|未知|未明确/.test(s)) return { pts: 0, basis: '规模未知' };
  const num = (re) => { const m = s.match(re); return m ? parseFloat(m[1].replace(/,/g, '')) : 0; };
  const wan = num(/([\d.]+)\s*[万W]/);            // 万
  const traj = num(/([\d,]+)\s*(?:条|段|个)?\s*(?:轨迹|episodes|trajectories)/i) || wan * 10000;
  const hours = num(/([\d,]+)\s*(?:小时|hours|h\b)/i) || num(/([\d.]+)\s*[万W]\s*分钟/) * 10000 / 60;
  const frames = num(/([\d.]+)\s*[亿]/) * 1e8 || num(/([\d,]+)\s*(?:帧|frames)/i);
  const magnitude = Math.max(traj, hours * 100, frames / 1000); // 归一为"轨迹当量"
  if (magnitude >= 100000) return { pts: 25, basis: '≥10万轨迹当量' };
  if (magnitude >= 10000) return { pts: 20, basis: '≥1万轨迹当量' };
  if (magnitude >= 1000) return { pts: 15, basis: '≥1千轨迹当量' };
  if (magnitude >= 100) return { pts: 10, basis: '≥100轨迹当量' };
  if (magnitude > 0) return { pts: 5, basis: '小规模' };
  return { pts: 3, basis: '有规模描述（量级未明）' };
}
function diversityScore(d) {
  const dc = d.dataContent || {};
  const tasks = dc.tasks || (d.task || []).length;
  const scenes = dc.scenes || 0;
  const n = Math.max(typeof tasks === 'number' ? tasks : (d.task || []).length, scenes);
  if (n >= 100) return { pts: 20, basis: '≥100 任务/场景' };
  if (n >= 10) return { pts: 16, basis: '≥10 任务/场景' };
  if (n >= 5) return { pts: 12, basis: '≥5 任务/场景' };
  if (n >= 2) return { pts: 8, basis: '2-4 任务/场景' };
  return { pts: 4, basis: '单一任务' };
}
function annotationScore(d) {
  const a = (d.quality || {}).annotation || '未公开';
  const map = { '人工标注': 20, '部分人工标注': 16, '自动标注': 12, '未公开': 4 };
  return { pts: map[a] != null ? map[a] : 4, basis: a };
}
function documentationScore(d) {
  let pts = 0; const has = [];
  if (d.links && d.links.paper) { pts += 3; has.push('论文'); }
  if (d.links && d.links.site) { pts += 3; has.push('官网'); }
  if (d.usage) { pts += 3; has.push('加载代码'); }
  if (d.citation && d.citation.bibtex) { pts += 3; has.push('BibTeX'); }
  if (d.description && d.description.length > 50) { pts += 3; has.push('详细描述'); }
  return { pts, basis: has.join('/') || '文档缺失' };
}
function opennessScore(d) {
  const map = { open: 10, partial: 6, apply: 4, closed: 2 };
  return { pts: map[d.type] != null ? map[d.type] : 2, basis: d.type };
}

function score(d) {
  const scale = scaleScore(d.scale);
  const diversity = diversityScore(d);
  const annotation = annotationScore(d);
  const documentation = documentationScore(d);
  const openness = opennessScore(d);
  const raw = scale.pts + diversity.pts + annotation.pts + documentation.pts + openness.pts; // /90
  const total = Math.round(raw / 90 * 100);
  return {
    qualityScore: total,
    qualityScoreBreakdown: {
      scale: scale.pts, diversity: diversity.pts, annotation: annotation.pts,
      documentation: documentation.pts, openness: openness.pts, community: 0
    },
    qualityScoreBasis: {
      scale: scale.basis, diversity: diversity.basis, annotation: annotation.basis,
      documentation: documentation.basis, openness: openness.basis, community: '待采集'
    }
  };
}

for (const f of ['datasets.json', 'datasets.en.json']) {
  const arr = JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
  for (const d of arr) Object.assign(d, score(d));
  fs.writeFileSync(path.join(R, f), JSON.stringify(arr, null, 2) + '\n');
}
const zh = JSON.parse(fs.readFileSync(path.join(R, 'datasets.json'), 'utf8'));
const sorted = [...zh].sort((a, b) => b.qualityScore - a.qualityScore);
console.log('已评分', zh.length, '个数据集');
console.log('Top5:', sorted.slice(0, 5).map(d => `${d.name}=${d.qualityScore}`).join(', '));
console.log('Bottom5:', sorted.slice(-5).map(d => `${d.name}=${d.qualityScore}`).join(', '));
const avg = Math.round(zh.reduce((s, d) => s + d.qualityScore, 0) / zh.length);
console.log('平均分:', avg);