const fs = require('fs');
const path = require('path');

// Optional resource base for static assets (CSS/fonts/images). Empty for the
// default site build; set RESOURCE_BASE when publishing assets under a
// versioned mount (e.g. /_assets/<version>). Page navigation is unaffected.
const RESOURCE_BASE = process.env.RESOURCE_BASE || '';
function withResourceBase(html) {
  if (!RESOURCE_BASE) return html;
  return html
    .replace('href="/机器人.png"', `href="${RESOURCE_BASE}/机器人.png"`)
    .replace(/src="\/学生bot\.png"/g, `src="${RESOURCE_BASE}/学生bot.png"`);
}

// Read partials
const head = withResourceBase(fs.readFileSync('src/partials/head.html', 'utf8'));
const navbar = withResourceBase(fs.readFileSync('src/partials/navbar.html', 'utf8'));
const footer = withResourceBase(fs.readFileSync('src/partials/footer.html', 'utf8'));
// Load search widget (optional — if file exists, it will be included via HEAD)
let searchWidget = '';
const searchWidgetPath = 'src/partials/search-widget.html';
if (fs.existsSync(searchWidgetPath)) {
  searchWidget = fs.readFileSync(searchWidgetPath, 'utf8');
}
// Optional analytics snippet (docs/analytics.html) — injected into <head> when present.
// Recommended: Umami Cloud free tier or Baidu Tongji (privacy-friendly, free).
let analyticsSnippet = '';
if (fs.existsSync('docs/analytics.html')) {
  analyticsSnippet = fs.readFileSync('docs/analytics.html', 'utf8').trim();
}
// Optional newsletter form embed (docs/newsletter-form.html) — replaces the
// default mailto/RSS subscribe box on /newsletter/ when present.
let newsletterForm = '';
if (fs.existsSync('docs/newsletter-form.html')) {
  newsletterForm = fs.readFileSync('docs/newsletter-form.html', 'utf8').trim();
}

// ── Shared stylesheet ─────────────────────────────────────
// Extract inline <style> blocks (head + search widget) into one cacheable
// file (dist/assets/site.css) instead of duplicating ~34KB in every page.
let sharedCss = '';
let headHtml = head;
const headStyle = headHtml.match(/<style>([\s\S]*?)<\/style>/);
if (headStyle) {
  sharedCss += headStyle[1].trim().replace(/url\('\/fonts\//g, `url('${RESOURCE_BASE}/fonts/`);
  headHtml = headHtml.replace(headStyle[0], `<link rel="stylesheet" href="${RESOURCE_BASE}/assets/site.css">`);
}
if (searchWidget) {
  const widgetStyle = searchWidget.match(/<style>([\s\S]*?)<\/style>/);
  if (widgetStyle) {
    sharedCss += '\n\n' + widgetStyle[1].trim();
    searchWidget = searchWidget.replace(widgetStyle[0], '');
  }
}

// ── SEO helpers ───────────────────────────────────────────
const SITE_URL = 'https://superdata-robotai.com';
function jsonLd(obj) {
  return '<script type="application/ld+json">' + JSON.stringify(obj).replace(/</g, '\\u003c') + '</script>';
}
function plainText(s, max) {
  return String(s || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim().substring(0, max);
}
const LICENSE_URLS = {
  'Apache-2.0': 'https://www.apache.org/licenses/LICENSE-2.0',
  'MIT': 'https://opensource.org/license/mit',
  'CC-BY-4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC-BY-NC-4.0': 'https://creativecommons.org/licenses/by-nc/4.0/',
  'CC-BY-NC-SA-4.0': 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  'CC-BY-NC-ND-4.0': 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
  'CC-BY-SA-4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'BSD-3-Clause': 'https://opensource.org/license/bsd-3-clause',
  'BSD-2-Clause': 'https://opensource.org/license/bsd-2-clause'
};

// Read data
const datasets = JSON.parse(fs.readFileSync('docs/data/datasets.json', 'utf8'));
const standards = JSON.parse(fs.readFileSync('docs/data/standards.json', 'utf8'));

// Compute stats (for final log)
const totalDatasets = datasets.length;
const allOrgs = new Set(datasets.flatMap(d => (d.institution || '').split(' / ').map(s => s.trim()).filter(Boolean)).filter(Boolean));
const allRobotTypes = new Set(datasets.flatMap(d => d.robotType || []));
const totalStandards = standards.length;
const partnerNames = [...allOrgs].slice(0, 12);

// i18n UI strings
const UI = {
  zh: {
    siteTitle: 'Superdata RobotAI — 具身智能数据集导航',
    siteDesc: '全球具身智能、机器人、人形机器人数据集情报站',
    home: '首页', datasets: '数据集', standards: '数据标准', tools: '工具/平台', blog: '技术博客',
    typeLabels: { open: '开源', partial: '部分开源', apply: '可申请', closed: '闭源' },
    robotLabels: { humanoid: '人形机器人', arm: '机械臂', mobile: '移动机器人', quadruped: '四足机器人', multi: '多机型', '触觉传感': '触觉传感', '仿真': '仿真', '灵巧手': '灵巧手', '通用': '通用' },
    taskLabels: { '操作': '操作', '抓取': '抓取', '导航': '导航', '装配': '装配', '家居': '家居', '交互': '交互', '运动控制': '运动控制', '可供性分割': '可供性分割', '3D运动预测': '3D运动预测', '接触点预测': '接触点预测', '人机交互': '人机交互', '物体交互': '物体交互', '3D场景理解': '3D场景理解', '语义分割': '语义分割', '语言推理': '语言推理', '康养护理': '康养护理', '人类操作': '人类操作', '动作捕捉': '动作捕捉' },
    standardTypeLabels: { format: '数据格式', benchmark: '评测基准', industry: '行业标准', closed: '商业闭源' },
    opennessLabels: { open: '完全开源', partial: '部分开源', standard: '行业标准', closed: '闭源' },
    sceneLabels: { real: '真机', sim: '仿真', general: '通用' },
    vlaLabels: {
      pi0: 'π0 (Physical Intelligence)',
      pi05: 'π0.5 (Physical Intelligence)',
      openvla: 'OpenVLA (Stanford/Berkeley)',
      gr00t: 'GR00T 1.7 (NVIDIA)',
      octo: 'Octo (UC Berkeley)',
      'rt-2': 'RT-2/RT-1-X (Google DeepMind)',
      'rdt-1b': 'RDT-1B (Tsinghua)',
      act: 'ACT/ALOHA (Stanford/TRI)',
      lingbot: 'LingBot-VLA (Robbyant)',
      'wall-oss': 'WALL-OSS (X Square Robot)',
      'qwen-robot': 'Qwen-Robot Manip (Alibaba)',
    },
    vlaShortLabels: { pi0: 'π0', pi05: 'π0.5', openvla: 'OpenVLA', gr00t: 'GR00T 1.7', octo: 'Octo', 'rt-2': 'RT-2', 'rdt-1b': 'RDT-1B', act: 'ACT', lingbot: 'LingBot-VLA', 'wall-oss': 'WALL-OSS', 'qwen-robot': 'Qwen-Robot' },
  },
  en: {
    siteTitle: 'Superdata RobotAI — Robotics Dataset Navigator',
    siteDesc: 'A global intelligence hub for embodied AI, humanoid robots, and robotics datasets',
    home: 'Home', datasets: 'Datasets', standards: 'Standards', tools: 'Tools & Platforms', submit: 'Submit', blog: 'Blog',
    typeLabels: { open: 'Open', partial: 'Partial', apply: 'Apply', closed: 'Closed' },
    robotLabels: { humanoid: 'Humanoid', arm: 'Arm', mobile: 'Mobile', quadruped: 'Quadruped', multi: 'Multi-Type', '人形机器人': 'Humanoid', '机械臂': 'Arm', '移动机器人': 'Mobile', '四足机器人': 'Quadruped', '多机型': 'Multi-Type', '触觉传感': 'Tactile', '仿真': 'Simulation', '灵巧手': 'Dexterous Hand', '通用': 'General' },
    taskLabels: { '操作': 'Manipulation', '抓取': 'Grasping', '导航': 'Navigation', '装配': 'Assembly', '家居': 'Household', '交互': 'Interaction', '运动控制': 'Locomotion', '可供性分割': 'Affordance Seg.', '3D运动预测': '3D Motion', '接触点预测': 'Contact Pred.', '人机交互': 'HOI', '物体交互': 'Object Interact.', '3D场景理解': '3D Understanding', '语义分割': 'Segmentation', '语言推理': 'Lang. Reasoning', '康养护理': 'Healthcare', '人类操作': 'Human Activity', '动作捕捉': 'Motion Capture' },
    standardTypeLabels: { format: 'Data Format', benchmark: 'Benchmark', industry: 'Industry Standard', closed: 'Proprietary' },
    opennessLabels: { open: 'Fully Open', partial: 'Partially Open', standard: 'Industry Standard', closed: 'Proprietary' },
    sceneLabels: { real: 'Real', sim: 'Simulation', general: 'General' },
    vlaLabels: {
      pi0: 'π0 (Physical Intelligence)',
      pi05: 'π0.5 (Physical Intelligence)',
      openvla: 'OpenVLA (Stanford/Berkeley)',
      gr00t: 'GR00T 1.7 (NVIDIA)',
      octo: 'Octo (UC Berkeley)',
      'rt-2': 'RT-2/RT-1-X (Google DeepMind)',
      'rdt-1b': 'RDT-1B (Tsinghua)',
      act: 'ACT/ALOHA (Stanford/TRI)',
      lingbot: 'LingBot-VLA (Robbyant)',
      'wall-oss': 'WALL-OSS (X Square Robot)',
      'qwen-robot': 'Qwen-Robot Manip (Alibaba)',
    },
    vlaShortLabels: { pi0: 'π0', pi05: 'π0.5', openvla: 'OpenVLA', gr00t: 'GR00T 1.7', octo: 'Octo', 'rt-2': 'RT-2', 'rdt-1b': 'RDT-1B', act: 'ACT', lingbot: 'LingBot-VLA', 'wall-oss': 'WALL-OSS', 'qwen-robot': 'Qwen-Robot' },
  }
};

function buildAll(lang) {
  const ui = UI[lang];
  const isEn = lang === 'en';

  // English display helpers — the data is bilingual in structure but some
  // institution/robot/quality values are still Chinese strings.
  const modalityEn = { '视觉': 'Vision', '本体状态': 'Proprioception', '动作': 'Action', '深度': 'Depth', '语言': 'Language', '触觉': 'Tactile', '力觉': 'Force', '点云': 'Point cloud', '音频': 'Audio', 'RGB': 'RGB', 'IMU': 'IMU', 'LiDAR': 'LiDAR' };
  const qualityEn = {
    collection: { '遥操作采集': 'Teleoperation', '人工遥操作采集': 'Human teleoperation', '多源聚合': 'Multi-source', '仿真生成': 'Simulation', '未公开': 'Not disclosed', '人工采集（真实场景）': 'Human capture (real)', 'UMI 便携采集': 'UMI portable capture', '人类视频 (Ego)': 'Human video (ego)', '人类视频（Ego）': 'Human video (ego)', '动作捕捉': 'Motion capture', '真机遥操作': 'Real-robot teleoperation', '仿真合成': 'Simulation' },
    annotation: { '人工标注': 'Manual', '部分人工标注': 'Partial manual', '自动标注': 'Automatic', '未公开': 'Not disclosed' },
    realWorld: { '100%真机': '100% real', '仿真': 'Simulation', '未公开': 'Not disclosed' }
  };
  function displayInstitution(s) {
    if (!isEn) return s || '';
    const parts = String(s || '').split(' / ').map(part => {
      const m = part.match(/\(([^)]+)\)/);
      return (m ? m[1] : part).trim();
    }).filter(Boolean);
    return parts.join(' / ') || String(s || '');
  }
  function displayModality(m) { return isEn ? (modalityEn[m] || m) : m; }
  function displayQuality(kind, v) { return isEn ? ((qualityEn[kind] || {})[v] || v) : v; }
  function localizeDataset(d) {
    if (!isEn) return d;
    return {
      ...d,
      institution: displayInstitution(d.institution),
      robotType: (d.robotType || []).map(r => ui.robotLabels[r] || r),
      task: (d.task || []).map(t => ui.taskLabels[t] || t),
      modality: (d.modality || []).map(displayModality),
      quality: d.quality ? {
        ...d.quality,
        collection: displayQuality('collection', d.quality.collection),
        annotation: displayQuality('annotation', d.quality.annotation),
        realWorld: displayQuality('realWorld', d.quality.realWorld)
      } : d.quality
    };
  }

  // Pick correct data files and partials
  const dataDatasets = isEn
    ? JSON.parse(fs.readFileSync('docs/data/datasets.en.json', 'utf8'))
    : datasets;
  const dataStandards = isEn
    ? JSON.parse(fs.readFileSync('docs/data/standards.en.json', 'utf8'))
    : standards;
  const dataTools = isEn
    ? JSON.parse(fs.readFileSync('docs/data/tools.en.json', 'utf8'))
    : JSON.parse(fs.readFileSync('docs/data/tools.json', 'utf8'));
  const navPartial = isEn
    ? withResourceBase(fs.readFileSync('src/partials/navbar-en.html', 'utf8'))
    : navbar;
  const footerPartial = isEn
    ? withResourceBase(fs.readFileSync('src/partials/footer-en.html', 'utf8'))
    : footer;
  const templateDir = 'src/pages/';  // same for both until en pages exist
  const outDir = isEn ? 'dist/en' : 'dist';

  // Compute stats for this language
  const totalDatasets = dataDatasets.length;
  const allOrgs = new Set(dataDatasets.flatMap(d => (d.institution || '').split(' / ').map(s => s.trim()).filter(Boolean)).filter(Boolean));
  const allRobotTypes = new Set(dataDatasets.flatMap(d => d.robotType || []));
  const totalStandards = dataStandards.length;
  const partnerNames = [...allOrgs].slice(0, 12);

  function getActiveNav(page) {
    return navPartial
      .replace('{{NAV_HOME}}', page === 'home' ? 'active' : '')
      .replace('{{NAV_DATASETS}}', page === 'datasets' ? 'active' : '')
      .replace('{{NAV_STANDARDS}}', page === 'standards' ? 'active' : '')
      .replace('{{NAV_BENCHMARKS}}', page === 'benchmarks' ? 'active' : '')
      .replace('{{NAV_TOOLS}}', page === 'tools' ? 'active' : '')
      .replace('{{NAV_SUBMIT}}', page === 'submit' ? 'active' : '')
      .replace('{{NAV_BLOG}}', page === 'blog' ? 'active' : '')
      .replace('{{NAV_NEWSLETTER}}', page === 'newsletter' ? 'active' : '')
      .replace('{{NAV_RECOMMEND}}', page === 'recommend' ? 'active' : '');
  }

  function buildPage(templateFile, replacements) {
    let html = fs.readFileSync(templateFile, 'utf8');
    const headWithMeta = headHtml.replace('{{META}}', (replacements.meta || '') + (analyticsSnippet ? '\n' + analyticsSnippet : ''));
    html = html.replace('{{HEAD}}', headWithMeta);
    html = html.replace('{{NAVBAR}}', replacements.nav || navPartial);
    html = html.replace('{{FOOTER}}', footerPartial);
    for (const [key, val] of Object.entries(replacements)) {
      if (key === 'meta' || key === 'nav') continue;
      html = html.replace(new RegExp('\\{\\{' + key + '\\}\\}', 'g'), val);
    }
    if (isEn) {
      // Templates use zh-rooted internal links; move content links under /en/.
      // Navbar/footer already use /en/ links, so they are left untouched.
      html = html.replace('<html lang="zh-CN">', '<html lang="en">');
      html = html.replace(/(href=|location\.href=)(["'])\/(datasets|standards|tools|benchmarks|blog|submit|recommend|formats|standard-proposal|newsletter)\//g, '$1$2/en/$3/');
    }
    // Inject search widget before </body> if available
    if (searchWidget) {
      html = html.replace('</body>', searchWidget + '\n</body>');
    }
    return html;
  }

  function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  function formatDescription(s) {
    if (!s || !String(s).trim()) return '<p>暂无详细描述</p>';
    let html = esc(String(s));
    // Auto-link URLs (before other transforms, since escaped content has no existing tags)
    html = html.replace(/(https?:\/\/[^\s<>"']+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
    // Bold: **text**
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Double newline → paragraph break
    html = html.replace(/\n\n/g, '</p><p>');
    // Single newline → <br>
    html = html.replace(/\n/g, '<br>');
    // Wrap in <p>
    return '<p>' + html + '</p>';
  }

  function splitOutsideParens(text, sep) {
    // Split by separator only when outside parentheses (including Chinese parens).
    // Recognizes patterns: " / ", "）/ ", " /（", etc.
    var parts = [];
    var depth = 0;
    var current = '';
    var i = 0;
    while (i < text.length) {
      var ch = text[i];
      if (ch === '(' || ch === '[' || ch === '（' || ch === '【') depth++;
      else if (ch === ')' || ch === ']' || ch === '）' || ch === '】') depth--;
      // Try to split when we see sep outside parens
      if (depth === 0 && ch === sep) {
        var prevCh = i > 0 ? text[i - 1] : '';
        var nextCh = i < text.length - 1 ? text[i + 1] : '';
        var prevSep = prevCh === ' ' || prevCh === ')' || prevCh === ']' || prevCh === '）' || prevCh === '】';
        var nextSep = nextCh === ' ' || nextCh === '(' || nextCh === '[' || nextCh === '（' || nextCh === '【';
        if (prevSep && nextSep) {
          // Trim trailing space
          var part = current;
          if (part.length > 0 && part[part.length - 1] === ' ') part = part.slice(0, -1);
          if (part.trim()) parts.push(part.trim());
          current = '';
          i++;
          if (i < text.length && text[i] === ' ') i++; // skip trailing space
          continue;
        }
      }
      current += ch;
      i++;
    }
    if (current.trim()) parts.push(current.trim());
    return parts.length > 0 ? parts : [text];
  }

  function buildSchemaTree(schema) {
    if (!schema) return '';
    // 1. Split by → for nesting hierarchy
    const levels = schema.split('→').map(function(p) { return p.trim(); });
    // 2. Split each level by / (siblings at same depth)
    const nodes = []; // [{text, depth, isRoot}]
    for (let i = 0; i < levels.length; i++) {
      const siblings = splitOutsideParens(levels[i], '/');
      for (let j = 0; j < siblings.length; j++) {
        nodes.push({ text: siblings[j], depth: i, isRoot: i === 0 && j === 0 });
      }
    }
    // 3. Render tree: increase depth for →, siblings at same margin
    let html = '';
    for (let k = 0; k < nodes.length; k++) {
      const node = nodes[k];
      html += '<div class="tree-node" style="margin-left:' + (node.depth * 24) + 'px">';
      if (node.depth > 0) html += '<span class="tree-line"></span>';
      html += '<span class="tree-label' + (node.isRoot ? ' root' : '') + '">' + esc(node.text) + '</span>';
      html += '</div>';
    }
    return html;
  }

  function buildQualityScore(d) {
    const b = d.qualityScoreBreakdown;
    if (!b || d.qualityScore == null) return '';
    const dims = [
      ['scale', isEn ? 'Scale' : '数据规模', 25],
      ['diversity', isEn ? 'Diversity' : '多样性', 20],
      ['annotation', isEn ? 'Annotation' : '标注质量', 20],
      ['documentation', isEn ? 'Documentation' : '文档完整度', 15],
      ['openness', isEn ? 'Openness' : '开放性', 10],
      ['community', isEn ? 'Community' : '社区活跃度', 10]
    ];
    const basis = d.qualityScoreBasis || {};
    const rows = dims.map(([k, label, max]) => {
      const pts = b[k] || 0;
      const pct = Math.round(pts / max * 100);
      const pending = k === 'community';
      const title = basis[k] ? ` title="${esc(basis[k])}"` : '';
      return `<div class="qs-row"${title}><span class="qs-label">${label}</span><div class="qs-track"><div class="qs-fill${pending ? ' pending' : ''}" style="width:${pct}%"></div></div><span class="qs-val">${pending ? (isEn ? 'pending' : '待采集') : pts + '/' + max}</span></div>`;
    }).join('');
    return `<div class="section-block quality-score-block"><h2>${isEn ? 'Quality Score' : '数据质量评分'}</h2><div class="quality-score-card"><div class="qs-total"><span class="qs-num">${d.qualityScore}</span><span class="qs-max">/100</span></div><div class="qs-bars">${rows}</div><p class="qs-note">${isEn ? 'Auto-computed from public metadata; community activity pending. Hover each dimension for its basis.' : '基于公开元数据自动计算，社区活跃度待采集；悬停各维度可查看得分依据。'}</p></div></div>`;
  }

  function buildDetailPage(ds) {
    const typeLabel = ui.typeLabels;
    const typeClass = { open:'type-open', partial:'type-partial', apply:'type-partial', closed:'type-closed' };
    const df = ds.dataFormatDetail || {};
    const dc = ds.dataContent || {};
    const cit = ds.citation || {};

    // Schema
    const schemaHTML = buildSchemaTree(df.schema || (typeof ds.dataFormat === 'string' ? ds.dataFormat : (ds.modality||[]).join(' → ')));

    // Sensors
    let sensorsHTML = '';
    const sensors = dc.sensors || ds.modality || [];
    if (sensors.length) {
      sensorsHTML = sensors.map(s => `<div class="content-stat"><span class="content-stat-value" style="font-weight:400">${esc(s)}</span></div>`).join('');
    } else {
      sensorsHTML = '<div class="empty-hint">{{EMPTY_SENSORS}}</div>';
    }

    // Annotations
    let annotationsHTML = '';
    const anns = dc.annotations || [];
    if (anns.length) {
      annotationsHTML = '<div style="margin-top:16px"><div class="content-card"><h3>{{SECTION_ANNOTATIONS}}</h3><div class="data-tags">' + anns.map(a => `<span class="data-tag">${esc(a)}</span>`).join('') + '</div></div></div>';
    }

    // Quality badges
    const q = ds.quality || {};
    const qb = [];
    const collMap = {'遥操作采集':'good','人工遥操作采集':'good','多源聚合':'info','仿真生成':'info','未公开':'warn'};
    const annoMap = {'人工标注':'good','部分人工标注':'good','自动标注':'info','未公开':'warn'};
    const realMap = {'100%真机':'good','仿真':'info','未公开':'warn'};
    if (q.collection) qb.push({label:displayQuality('collection', q.collection), cls: collMap[q.collection] || 'info'});
    if (q.annotation) qb.push({label:displayQuality('annotation', q.annotation), cls: annoMap[q.annotation] || 'info'});
    if (q.realWorld) qb.push({label:displayQuality('realWorld', q.realWorld), cls: realMap[q.realWorld] || 'info'});
    if (q.hasSplit !== undefined) qb.push({label: q.hasSplit ? (isEn ? 'Split available' : '有数据划分') : (isEn ? 'No split' : '无数据划分'), cls: q.hasSplit ? 'good' : 'warn'});
    const qualityHTML = qb.length ? '<div class="quality-badges">' + qb.map(b => `<span class="quality-badge ${b.cls}">${b.label}</span>`).join('') + '</div>' : '';

    // VLA compatibility badges
    const vlaSL = ui.vlaShortLabels;
    const vlaFL = ui.vlaLabels;
    const vlaCompat = ds.vlaCompatible || [];
    let vlaBadgesHTML = '';
    if (vlaCompat.length) {
      vlaBadgesHTML = '<div class="section-block" style="margin-bottom:24px"><h2>' + (isEn ? 'VLA framework compatibility' : 'VLA 框架兼容性') + '</h2><div class="quality-badges">' +
        vlaCompat.map(v => `<span class="quality-badge info" title="${esc(vlaFL[v] || v)}" style="cursor:help">${esc(vlaSL[v] || v)}</span>`).join('') +
        '</div></div>';
    }

    // Benchmark results
    const benchmarks = ds.benchmarks || [];
    let benchmarksHTML = '';
    if (benchmarks.length) {
      const bySuite = {};
      benchmarks.forEach(b => {
        const key = b.benchmarkId + '|' + b.suite;
        if (!bySuite[key]) bySuite[key] = { id: b.benchmarkId, suite: b.suite, results: [] };
        bySuite[key].results.push(b);
      });
      benchmarksHTML = '<div class="section-block"><h2>' + (isEn ? 'Benchmark results' : 'Benchmark 评测表现') + '</h2>';
      benchmarksHTML += '<p class="section-note">' + (isEn ? 'Scores achieved by models trained on this dataset, evaluated on standard benchmarks.' : '使用该数据集训练的模型在标准 benchmark 上的得分。') + '</p>';
      for (const key in bySuite) {
        const g = bySuite[key];
        g.results.sort((a,b) => (b.higherIsBetter !== false ? 1 : -1) * (b.score - a.score));
        benchmarksHTML += '<div class="benchmark-group"><h3 class="benchmark-group-title">' + esc(g.suite) + '</h3>';
        benchmarksHTML += '<div class="benchmark-table">';
        g.results.forEach((r) => {
          const pct = Math.min(100, Math.max(0, r.score));
          const scoreText = (typeof r.score === 'number' ? r.score.toFixed(1) : r.score) + (r.unit || '%');
          benchmarksHTML += '<div class="benchmark-row">';
          benchmarksHTML += '<div class="benchmark-model">' + esc(r.model) + (r.modelSize ? ' <span class="benchmark-model-size">' + esc(r.modelSize) + '</span>' : '') + '</div>';
          benchmarksHTML += '<div class="benchmark-bar"><div class="benchmark-fill" style="width:' + pct + '%"></div></div>';
          benchmarksHTML += '<div class="benchmark-score">' + scoreText + '</div>';
          if (r.paper) benchmarksHTML += '<a href="' + esc(r.paper) + '" target="_blank" rel="noopener" class="benchmark-link" title="' + esc(r.paperTitle || '') + '">' + (isEn ? 'Paper' : '论文') + '</a>';
          if (r.conditions) benchmarksHTML += '<div class="benchmark-note">' + esc(r.conditions) + '</div>';
          benchmarksHTML += '</div>';
        });
        benchmarksHTML += '</div></div>';
      }
      benchmarksHTML += '<p class="section-note"><a href="/benchmarks/' + benchmarks[0].benchmarkId + '/">' + (isEn ? 'View full leaderboard →' : '查看完整排行榜 →') + '</a></p>';
      benchmarksHTML += '</div>';
    }

    // Changelog
    const cl = ds.changelog || [];
    let changelogHTML = '';
    if (cl.length) {
      changelogHTML = '<div class="changelog section-block"><h2>{{SECTION_CHANGELOG}}</h2><div class="changelog-list">' + cl.map(c => `<div class="changelog-item"><div class="changelog-date">${esc(c.date)}</div><div class="changelog-text">${esc(c.text)}</div></div>`).join('') + '</div></div>';
    }

    // Links
    const dSite = ds.links?.site || ds.links?.official;
    const dGithub = ds.links?.github || ds.github;
    const dHF = ds.links?.huggingface || ds.huggingface;
    let linksHTML = '<div class="section-block"><h2>{{SECTION_LINKS}}</h2><div class="links-section">';
    if (dSite) linksHTML += `<a href="${esc(dSite)}" target="_blank" class="link-card" rel="noopener">${isEn ? 'Official site' : '官方网站'}</a>`;
    if (ds.links?.paper) linksHTML += `<a href="${esc(ds.links.paper)}" target="_blank" class="link-card" rel="noopener">${isEn ? 'Paper' : '论文'}</a>`;
    if (dGithub && dGithub !== dSite) linksHTML += `<a href="${esc(dGithub)}" target="_blank" class="link-card" rel="noopener"> GitHub</a>`;
    if (dHF && dHF !== dSite) linksHTML += `<a href="${esc(dHF)}" target="_blank" class="link-card" rel="noopener"> HuggingFace</a>`;
    linksHTML += '</div></div>';
    if (!dSite && !ds.links?.paper && !dGithub && !dHF) linksHTML = '';

    // Citation
    let citationHTML = '';
    if (cit.bibtex) {
      citationHTML = '<div class="section-block"><h2>{{SECTION_CITATION}}</h2><div class="citation-box"><pre>' + esc(cit.bibtex) + '</pre></div></div>';
    }

    // Related datasets — weighted by multi-dimensional similarity
    const related = dataDatasets
      .filter(d => d.id !== ds.id)
      .map(d => {
        const sharedRT = (d.robotType || []).filter(r => (ds.robotType || []).includes(r)).length;
        const sharedTask = (d.task || []).filter(t => (ds.task || []).includes(t)).length;
        const sharedStd = (d.standards || []).filter(s => (ds.standards || []).includes(s)).length;
        const sharedTags = (d.tags || []).filter(t => (ds.tags || []).includes(t)).length;
        const sameInst = d.institution === ds.institution ? 1 : 0;
        return { ...d, _score: sharedRT * 3 + sharedTask * 2 + sharedStd * 5 + sharedTags * 1 + sameInst * 3 };
      })
      .filter(d => d._score >= 3)  // minimum similarity threshold
      .sort((a, b) => b._score - a._score)
      .slice(0, 6);
    let relatedHTML = '';
    if (related.length) {
      relatedHTML = related.map(r => {
        const rt = (r.robotType || []).slice(0, 2).map(t => `<span class="data-tag">${esc(t)}</span>`).join('');
        return `<a href="/datasets/${esc(r.id)}/" class="related-card"><div class="related-name">${esc(r.name)}</div><div class="related-org">${esc(displayInstitution(r.institution))}</div><div class="related-meta">${rt}</div></a>`;
      }).join('');
    } else {
      relatedHTML = '<div class="empty-hint">{{EMPTY_RELATED}}</div>';
    }

    const robotTypesHTML = (ds.robotType || []).map(t => `<span class="data-tag">${esc(ui.robotLabels[t] || t)}</span>`).join(' ') || '-';
    const taskTypesHTML = (ds.task || []).map(t => `<span class="data-tag">${esc(ui.taskLabels[t] || t)}</span>`).join(' ') || '-';
    const modalitiesHTML = (ds.modality || []).length ? (ds.modality || []).map(displayModality).join(isEn ? ' / ' : '、') : '-';

    // Related standards (by explicit standards field)
    const standardIds = ds.standards || [];
    const relatedStandards = standardIds
      .map(sid => dataStandards.find(s => s.id === sid))
      .filter(Boolean);
    let relatedStandardsSectionHTML = '';
    if (relatedStandards.length) {
      const tL2 = ui.standardTypeLabels;
      const tC2 = {format:'type-format',benchmark:'type-benchmark',industry:'type-industry'};
      relatedStandardsSectionHTML = '<div class="section-block"><h2>' + (isEn ? 'Data Standards' : '采用的数据标准') + '</h2><div class="related-grid">' +
        relatedStandards.map(s => {
          return `<a href="/standards/${esc(s.id)}/" class="related-card"><div class="related-name">${esc(s.name)}</div><div class="related-org">${esc(displayInstitution(s.org))}</div><div class="related-meta"><span class="std-type-badge ${tC2[s.type]||''}">${tL2[s.type]||s.type}</span></div></a>`;
        }).join('') + '</div></div>';
    }

    // Samples previews
    let samplesHTML = '';
    const samples = ds.samples || [];
    if (samples.length) {
      samplesHTML = '<div class="section-block"><h2>' + (isEn ? 'Samples' : '样例预览') + '</h2><div class="related-grid">';
      samples.forEach(function(s){
        const thumb = s.thumb || s.url || '';
        const url = s.url || s.thumb || '';
        const cap = s.caption ? esc(s.caption) : '';
        samplesHTML += `<a href="${esc(url)}" target="_blank" rel="noopener" class="related-card"><div style="height:140px;background:var(--light-bg);border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden"><img src="${esc(thumb)}" style="max-width:100%;max-height:140px;object-fit:cover"></div><div style="margin-top:8px;font-size:13px;color:var(--text-secondary)">${cap}</div></a>`;
      });
      samplesHTML += '</div></div>';
    }

    const dsUrl = `${SITE_URL}${isEn ? '/en' : ''}/datasets/${ds.id}/`;
    const dsLd = {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: ds.name,
      description: plainText(ds.notes || ds.description, 300),
      url: dsUrl,
      ...(LICENSE_URLS[ds.license] ? { license: LICENSE_URLS[ds.license] } : {}),
      ...(ds.institution ? { creator: { '@type': 'Organization', name: displayInstitution(ds.institution) } } : {}),
      ...(ds.year ? { datePublished: String(ds.year) } : {}),
      ...((ds.tags || []).length || (ds.task || []).length ? { keywords: [...(ds.tags || []), ...(ds.task || [])].join(', ') } : {}),
      ...(ds.links && ds.links.site ? { sameAs: ds.links.site } : {})
    };

    return buildPage('src/pages/dataset-detail.html', {
      meta: `<title>${esc(ds.name)} | Superdata RobotAI</title><meta name="description" content="${esc((ds.notes || ds.description || '').substring(0, 160))}">` + jsonLd(dsLd),
      nav: getActiveNav('datasets'),
      QUALITY_SCORE: buildQualityScore(ds),
      NAME: esc(ds.name),
      TYPE_LABEL: typeLabel[ds.type] || ds.type,
      TYPE_CLASS: typeClass[ds.type] || '',
      INSTITUTION: esc(displayInstitution(ds.institution || (isEn ? 'Unknown institution' : '未知机构'))),
      DESCRIPTION: formatDescription(ds.description || ds.notes || '暂无详细描述'),
      SCALE: esc(ds.scale || '暂无'),
      LICENSE: esc(ds.license || '未知'),
      ROBOT_TYPES: robotTypesHTML,
      TASK_TYPES: taskTypesHTML,
      MODALITIES: modalitiesHTML,
      YEAR: String(ds.year || '—'),
      FORMAT_STORAGE: esc(df.storage || (typeof ds.dataFormat === 'string' ? ds.dataFormat.split(/[—,，]/)[0].trim() : '未知')),
      FORMAT_SIZE: esc(df.size || ds.scale || '未知'),
      FORMAT_COMPRESSION: esc(df.compression || '未知'),
      FORMAT_LAYOUT: esc(df.layout || ''),
      FORMAT_INDEX: esc(df.index || ''),
      FORMAT_FORMAT: esc(df.format || (typeof ds.dataFormat === 'string' ? ds.dataFormat : '')),
      SCHEMA_TREE: schemaHTML
        ? '<div class="schema-tree" style="margin-top:16px">' + schemaHTML + '</div>'
        : '',

      // Usage section
      USAGE_SECTION: (function(){
        const usage = ds.usage;
        if (!usage || !usage.load) return '';
        let h = '<div class="section-block usage-block"><h2>' + (isEn ? 'Usage' : '快速上手') + '</h2>';
        h += '<div class="content-card"><h3>' + (isEn ? 'Load Data' : '加载数据') + '</h3>';
        h += '<pre><code>' + esc(usage.load) + '</code></pre>';
        if (usage.deps && usage.deps.length) {
          h += '<div style="margin-top:16px"><h3>' + (isEn ? 'Dependencies' : '依赖库') + '</h3><div class="data-tags">';
          usage.deps.forEach(function(dep){ h += '<span class="data-tag">' + esc(dep) + '</span>'; });
          h += '</div></div>';
        }
        if (usage.preprocess) {
          h += '<div style="margin-top:16px"><h3>' + (isEn ? 'Preprocessing Notes' : '预处理说明') + '</h3>';
          h += '<div style="font-size:14px;color:var(--text-secondary);line-height:1.8">' + esc(usage.preprocess) + '</div>';
          h += '</div>';
        }
        h += '</div></div>';
        return h;
      })(),
      SENSORS: sensorsHTML,
      CONTENT_SCENES: esc(dc.scenes || '未知'),
      CONTENT_OBJECTS: esc(dc.objects || '未知'),
      CONTENT_TASKS: esc(dc.tasks || '未知'),
      CONTENT_EPISODES: esc(dc.episodes || ds.scale || '未知'),
      ANNOTATIONS: annotationsHTML,
      SAMPLES: samplesHTML,
      LINKS: linksHTML,
      CITATION: citationHTML,
      RELATED: relatedHTML,
      RELATED_STANDARDS_SECTION: relatedStandardsSectionHTML,
      QUALITY_BADGES: qualityHTML,
      VLA_BADGES: vlaBadgesHTML,
      BENCHMARKS: benchmarksHTML,
      CHANGELOG: changelogHTML,
      BACK_TO_DATASETS: isEn ? '← Back to Datasets' : '← 返回数据集',
      SECTION_DATA_FORMAT: isEn ? 'Data Format' : '数据格式',
      SECTION_DATA_CONTENT: isEn ? 'Data Content' : '数据内容',
      SECTION_SENSORS: isEn ? 'Sensor Specifications' : '传感器规格',
      SECTION_DATA_STATS: isEn ? 'Data Statistics' : '数据统计',
      SECTION_ANNOTATIONS: isEn ? 'Annotations' : '标注信息',
      SECTION_LINKS: isEn ? 'Links' : '相关链接',
      SECTION_CITATION: isEn ? 'Citation' : '引用信息',
      SECTION_RELATED: isEn ? 'Related Datasets' : '相关数据集',
      SECTION_DISCUSSION: isEn ? 'Discussion' : '讨论',
      SECTION_CHANGELOG: isEn ? 'Changelog' : '更新历史',
      EMPTY_SENSORS: isEn ? 'No sensor specifications available' : '暂无传感器规格信息',
      EMPTY_RELATED: isEn ? 'No related datasets' : '暂无相关数据集',
      LABEL_INSTITUTION: isEn ? 'Institution' : '机构',
      LABEL_SCALE: isEn ? 'Scale' : '规模',
      LABEL_LICENSE: isEn ? 'License' : '许可证',
      LABEL_ROBOT_TYPE: isEn ? 'Robot Type' : '机器人类型',
      LABEL_TASK_TYPE: isEn ? 'Task Type' : '任务类型',
      LABEL_YEAR: isEn ? 'Year' : '发布年份',
      LABEL_MODALITY: isEn ? 'Modality' : '数据模态',
      LABEL_FORMAT_STORAGE: isEn ? 'Storage format' : '存储格式',
      LABEL_FORMAT_SIZE: isEn ? 'Data size' : '数据规模',
      LABEL_FORMAT_COMPRESSION: isEn ? 'Compression' : '压缩方式',
      LABEL_FORMAT_LAYOUT: isEn ? 'File layout' : '文件布局',
      LABEL_FORMAT_INDEX: isEn ? 'Indexing' : '索引方式',
      LABEL_FORMAT_VERSION: isEn ? 'Format version' : '格式版本',
      LABEL_CONTENT_SCENES: isEn ? 'Scenes' : '场景数',
      LABEL_CONTENT_OBJECTS: isEn ? 'Objects' : '物体数',
      LABEL_CONTENT_TASKS: isEn ? 'Tasks' : '任务数',
      LABEL_CONTENT_EPISODES: isEn ? 'Episodes / clips' : '轨迹/片段数'
    });
  }

  function buildStandardDetail(ss) {
    const tL = ui.standardTypeLabels;
    const tC = {format:'type-format',benchmark:'type-benchmark',industry:'type-industry',closed:'type-closed-std'};
    const oL = ui.opennessLabels;
    const oC = {open:'type-open',partial:'type-partial',standard:'type-partial',closed:'type-closed'};
    const oD = {open:'●',partial:'◐',standard:'◆',closed:'○'};
    const scL = ui.sceneLabels;

    // Find related datasets by explicit standards field
    const relatedDS = (ss.datasetIds || [])
      .map(did => dataDatasets.find(d => d.id === did))
      .filter(Boolean)
      .slice(0, 8);

    // Links
    let linksHTML = '';
    if (ss.links?.site || ss.links?.github) {
      linksHTML = '<div class="section-block"><h2>相关链接</h2><div class="links-section">';
      if (ss.links?.site) linksHTML += `<a href="${esc(ss.links.site)}" target="_blank" class="link-card" rel="noopener"> 官方网站</a>`;
      if (ss.links?.github) linksHTML += `<a href="${esc(ss.links.github)}" target="_blank" class="link-card" rel="noopener"> GitHub</a>`;
      linksHTML += '</div></div>';
    }

    const relatedDSHTML = relatedDS.length
      ? relatedDS.map(d => `<a href="/datasets/${esc(d.id)}/" class="related-card"><div class="related-name">${esc(d.name)}</div><div class="related-org">${esc(displayInstitution(d.institution))}</div><div class="related-meta">${(d.robotType || []).slice(0, 2).map(t => `<span class="data-tag">${esc(t)}</span>`).join('')}</div></a>`).join('')
      : '<div class="empty-hint">暂无关联数据集</div>';

    const scenesHTML = (ss.scene || []).map(s => `<span class="data-tag">${scL[s] || s}</span>`).join(' ') || '-';
    const modalitiesHTML = (ss.modalities || []).length ? (ss.modalities || []).map(displayModality).join(isEn ? ' / ' : '、') : '-';

    // Requirements rendering
    const reqs = ss.requirements || [];
    let requirementsHTML = '';
    if (reqs.length) {
      const levelLabels = { must: isEn ? 'MUST' : '必须', should: isEn ? 'SHOULD' : '建议', may: isEn ? 'MAY' : '可选' };
      const levelIcons = { must: '', should: '', may: '' };
      var catMap = {};
      for (var ri = 0; ri < reqs.length; ri++) {
        var r = reqs[ri];
        var cat = r.category || (isEn ? 'General' : '通用');
        if (!catMap[cat]) catMap[cat] = [];
        catMap[cat].push(r);
      }
      requirementsHTML = '<div class="section-block"><h2>' + (isEn ? 'Normative Requirements' : '规范性要求') + '</h2><div class="requirements-list">';
      for (var catName in catMap) {
        var items = catMap[catName];
        requirementsHTML += '<div class="req-category"><div class="req-category-name">' + esc(catName) + '</div>';
        for (var ri2 = 0; ri2 < items.length; ri2++) {
          var r2 = items[ri2];
          requirementsHTML += '<div class="req-item req-' + esc(r2.level) + '">';
          requirementsHTML += '<span class="req-badge req-badge-' + esc(r2.level) + '">' + (levelLabels[r2.level] || r2.level) + '</span>';
          requirementsHTML += '<div class="req-body"><div class="req-text">' + esc(r2.text) + '</div>';
          if (r2.detail) requirementsHTML += '<div class="req-detail">' + esc(r2.detail) + '</div>';
          requirementsHTML += '</div></div>';
        }
        requirementsHTML += '</div>';
      }
      requirementsHTML += '</div></div>';
    }

    return buildPage('src/pages/standard-detail.html', {
      meta: `<title>${esc(ss.name)} | Superdata RobotAI</title><meta name="description" content="${esc((ss.description || ss.desc || '').substring(0, 160))}">`,
      nav: getActiveNav('standards'),
      NAME: esc(ss.name),
      FULLNAME: esc(ss.fullName || ''),
      TYPE_LABEL: tL[ss.type] || ss.type,
      TYPE_CLASS: tC[ss.type] || '',
      ORGANIZATION: esc(displayInstitution(ss.institution || ss.org)),
      BACK_TO_STANDARDS: isEn ? '← Back to Standards' : '← 返回数据标准',
      LABEL_ORG: isEn ? 'Organization' : '发布组织',
      LABEL_STD_TYPE: isEn ? 'Standard type' : '标准类型',
      LABEL_OPENNESS: isEn ? 'Access' : '开放程度',
      LABEL_LICENSE: isEn ? 'License' : '许可证',
      LABEL_SCENE: isEn ? 'Scene' : '适用场景',
      LABEL_MODALITIES: isEn ? 'Modalities' : '数据模态',
      SECTION_RELATED_DATASETS: isEn ? 'Related Datasets' : '关联数据集',
      SECTION_DISCUSSION: isEn ? 'Discussion' : '讨论',
      DESCRIPTION: formatDescription(ss.description || ss.desc),
      LICENSE: esc(ss.license || '未知'),
      OPENNESS_CLASS: oC[ss.openness] || '',
      OPENNESS_DOT: oD[ss.openness] || '',
      OPENNESS_LABEL: oL[ss.openness] || ss.openness,
      SCENES: scenesHTML,
      MODALITIES: modalitiesHTML,
      LINKS: linksHTML,
      REQUIREMENTS: requirementsHTML,
      RELATED_DATASETS: relatedDSHTML
    });
  }

  // ── Homepage ─────────────────────────────────────────────
  // Read blog posts for homepage cards
  const blogFile = 'docs/data/blog.json';
  let blogPosts = [];
  if (fs.existsSync(blogFile)) {
    blogPosts = JSON.parse(fs.readFileSync(blogFile, 'utf8'));
    blogPosts.sort((a, b) => b.date.localeCompare(a.date));
  }
  // Generate blog cards for homepage (3 most recent)
  let blogCardsHTML = '';
  if (blogPosts.length > 0) {
    blogCardsHTML = blogPosts.slice(0, 3).map(p => {
      const title = isEn ? (p.titleEn || p.title) : p.title;
      const summary = isEn ? (p.summaryEn || p.summary) : p.summary;
      const tags = isEn ? (p.tagsEn || p.tags) : p.tags;
      const blogPath = '/' + (isEn ? 'en/' : '') + 'blog/' + p.id + '/';
      return '<article class="blog-home-card">'
        + '<a href="' + blogPath + '" class="blog-home-card-link">'
        + '<time class="blog-home-card-date">' + esc(p.date) + '</time>'
        + '<h3 class="blog-home-card-title">' + esc(title) + '</h3>'
        + '<p class="blog-home-card-summary">' + esc(summary) + '</p>'
        + '<div class="blog-home-card-tags">' + (tags || []).slice(0, 3).map(t => '<span class="blog-home-card-tag">' + esc(t) + '</span>').join('') + '</div>'
        + '</a></article>';
    }).join('');
  }

  // Hero catalog preview — real entries, not a decorative illustration
  const catalogPicks = ['open-x-embodiment', 'droid', 'libero', 'agibot-world'];
  const catalogRows = catalogPicks
    .map(id => dataDatasets.find(d => d.id === id))
    .filter(Boolean)
    .map(d => {
      const typeLabel = d.type === 'open' ? (isEn ? 'Open' : '开源')
        : d.type === 'partial' ? (isEn ? 'Partial' : '部分开源')
        : (isEn ? 'Closed' : '闭源');
      return `<div class="catalog-row">`
        + `<div class="catalog-name">${esc(d.name)}</div>`
        + `<div class="catalog-meta">${esc(displayInstitution(d.institution))} · ${esc((d.robotType || []).slice(0, 2).map(r => ui.robotLabels[r] || r).join(' / '))}</div>`
        + `<div class="catalog-year">${d.year || ''}</div>`
        + `<div class="catalog-type">${typeLabel}</div>`
        + `</div>`;
    }).join('');
  const catalogPreview = `<div class="catalog-preview">`
    + `<div class="catalog-preview-header"><span class="catalog-preview-title">Dataset index</span><span>${dataDatasets.length} ${isEn ? 'entries' : '条记录'}</span></div>`
    + catalogRows
    + `</div>`;

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(`${outDir}/index.html`, buildPage(`${templateDir}${isEn ? 'index-en.html' : 'index.html'}`, {
    meta: `<title>${ui.siteTitle}</title><meta name="description" content="${ui.siteDesc}"><meta name="keywords" content="具身智能,机器人数据集,人形机器人,机械臂,开源数据集,机器人学习"><meta property="og:title" content="${ui.siteTitle}"><meta property="og:description" content="${ui.siteDesc}"><meta property="og:type" content="website">` + jsonLd({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Superdata RobotAI',
      alternateName: isEn ? 'Robotics Dataset Navigator' : '具身智能数据集导航',
      url: SITE_URL + (isEn ? '/en/' : '/'),
      description: ui.siteDesc,
      inLanguage: isEn ? 'en' : 'zh-CN'
    }),
    nav: getActiveNav('home'),
    STAT_TOTAL: String(totalDatasets), STAT_ORGS: String(allOrgs.size), STAT_TYPES: String(allRobotTypes.size), STAT_STANDARDS: String(totalStandards),
    PARTNERS_MARQUEE: partnerNames.map(n => `<span class="partner-item">${n}</span>`).join('\n'),
    CATALOG_PREVIEW: catalogPreview,
    BLOG_CARDS: blogCardsHTML
  }));

  // ── Datasets list page ───────────────────────────────────
  const i18nJS = `window.I18N = ${JSON.stringify({
  typeLabels: ui.typeLabels,
  robotLabels: ui.robotLabels,
  taskLabels: ui.taskLabels,
  vlaShortLabels: ui.vlaShortLabels,
  vlaLabels: ui.vlaLabels,
  searchPlaceholder: isEn ? 'Search dataset name, institution, task type...' : '搜索数据集名称、机构、任务类型...',
  searchButton: isEn ? 'Search' : '搜索',
  tableSelectAll: isEn ? 'Select all' : '全选',
  tableName: isEn ? 'Dataset' : '数据集名称',
  tableOrg: isEn ? 'Institution' : '机构',
  tableYear: isEn ? 'Year' : '发布时间',
  tableRobot: isEn ? 'Robot' : '机器人类型',
  tableTask: isEn ? 'Task' : '任务类型',
  tableOpenness: isEn ? 'Access' : '开放程度',
  tableQuality: isEn ? 'Quality' : '质量分',
  qualityShort: isEn ? 'Score' : '质量分',
  qualityTitle: isEn ? 'Data quality score (0-100)' : '数据质量评分（0-100）',
  sortHint: isEn ? 'Click to sort' : '点击排序',
  tableVla: isEn ? 'VLA' : 'VLA 兼容',
  tableLinks: isEn ? 'Links' : '相关链接',
  datasetsUnit: isEn ? 'datasets' : '个数据集',
  compareLimit: isEn ? 'Up to 4 datasets can be compared' : '最多对比 4 个数据集',
  cmpName: isEn ? 'Name' : '名称',
  cmpOrg: isEn ? 'Institution' : '机构',
  cmpScale: isEn ? 'Scale' : '规模',
  cmpRobot: isEn ? 'Robot type' : '机器人类型',
  cmpTask: isEn ? 'Task type' : '任务类型',
  cmpModality: isEn ? 'Modality' : '模态',
  cmpType: isEn ? 'Access' : '类型',
  cmpFormat: isEn ? 'Data format' : '数据格式',
  cmpSize: isEn ? 'Data size' : '数据大小',
  cmpCompression: isEn ? 'Compression' : '压缩方式',
  cmpSchema: isEn ? 'Schema' : 'Schema',
  cmpCollection: isEn ? 'Collection' : '采集方式',
  cmpAnnotation: isEn ? 'Annotation' : '标注方式',
  cmpRealWorld: isEn ? 'Real-world share' : '真机占比',
  cmpSplit: isEn ? 'Split' : '数据划分',
  cmpLicense: isEn ? 'License' : '许可证',
  robotType: isEn ? 'Robot Type' : '机器人类型',
  taskType: isEn ? 'Task Type' : '任务类型',
  openness: isEn ? 'Access Level' : '开放程度',
  sortYear: isEn ? 'Time ↓' : '时间排序 ↓',
  sortName: isEn ? 'Name' : '名称排序',
  sortOrg: isEn ? 'Institution' : '机构排序',
  sortQuality: isEn ? 'Quality ↓' : '质量分 ↓',
  clearFilters: isEn ? 'Clear' : '清除筛选',
  compareTextPrefix: isEn ? 'Selected ' : '已选择 ',
  compareTextSuffix: isEn ? ' datasets' : ' 个数据集',
  compareBtn: isEn ? 'Compare' : '开始对比',
  compareClear: isEn ? 'Clear' : '清除',
  compareTitle: isEn ? 'Dataset Comparison' : '数据集对比',
  highlightDiff: isEn ? 'Highlight Differences' : '高亮不同',
  formatStorage: isEn ? 'Storage Format' : '存储格式',
  formatSize: isEn ? 'Data Size' : '数据大小',
  formatCompression: isEn ? 'Compression' : '压缩方式',
  formatSchema: isEn ? 'Schema' : 'Schema',
  qualityCollection: isEn ? 'Collection Method' : '采集方式',
  qualityAnnotation: isEn ? 'Annotation' : '标注方式',
  qualityRealWorld: isEn ? 'Real-World Ratio' : '真机占比',
  qualityHasSplit: isEn ? 'Data Split' : '数据划分',
  hasSplitYes: isEn ? 'Yes' : '有',
  hasSplitNo: isEn ? 'No' : '无',
  noResults: isEn ? 'No matching datasets found.' : '没有匹配的数据集。',
  tagFilter: isEn ? 'Trending Tags' : '热门标签',
  collectionType: isEn ? 'Collection' : '采集方式',
  labelRecent: isEn ? 'Recently Added' : '最新收录',
  recentChip: isEn ? 'Added in last 90 days' : '近 90 天新增',
  recentEmpty: isEn ? 'None yet' : '暂无',
  newBadge: 'NEW',
  siteLabel: isEn ? 'Site' : '官网',
  paperLabel: isEn ? 'Paper' : '论文',
  viewDetail: isEn ? 'View →' : '查看 →',
  detailLabel: isEn ? 'Details' : '详情',
  expandTags: isEn ? 'more' : '展开',
  collapseTags: isEn ? 'Collapse' : '收起',
  resultCount: isEn ? 'Found' : '找到',
  // Recommend page
  recTitle: isEn ? 'Reverse Recommendation' : '反向推荐',
  recSubtitle: isEn ? 'Describe your scenario — we recommend the best datasets' : '描述你的场景，我们推荐最合适的数据集',
  recPresetsLabel: isEn ? 'Quick Presets' : '快捷场景',
  recPresetPickPlace: isEn ? ' Pick & Place Arm' : ' 桌面抓取（机械臂）',
  recPresetNav: isEn ? ' Mobile Navigation' : ' 移动导航',
  recPresetLoco: isEn ? ' Humanoid Locomotion' : ' 人形运动控制',
  recPresetBimanip: isEn ? ' Bimanual (ALOHA)' : ' 双臂操作 (ALOHA)',
  recPresetOpenvla: isEn ? ' OpenVLA Compatible' : ' OpenVLA 兼容',
  recPresetHealthcare: isEn ? ' Healthcare/Caregiving' : ' 康养护理',
  recStepTask: isEn ? 'What task do you want to do?' : '你要做什么任务？',
  recStepRobot: isEn ? 'What robot are you using?' : '你用什么机器人？',
  recStepModality: isEn ? 'What data modalities do you need?' : '你需要什么数据模态？',
  recStepScene: isEn ? 'Real robot or simulation?' : '真机还是仿真？',
  recStepVla: isEn ? 'Which VLA framework? (optional)' : '用哪个 VLA 框架？（可选）',
  recStepAccess: isEn ? 'Data access requirements?' : '数据获取限制？',
  recBtnRecommend: isEn ? ' Recommend →' : ' 给我推荐 →',
  recBtnReset: isEn ? 'Reset' : '重置',
  recResultsTitle: isEn ? 'Recommendation Results' : '推荐结果',
  recFound: isEn ? 'Found' : '找到',
  recTop: isEn ? 'Top' : '推荐',
  recDatasets: isEn ? 'datasets' : '个数据集',
  recScoreUnit: isEn ? 'pts' : '分',
  recAny: isEn ? 'Any' : '不限',
  recSceneAny: isEn ? 'Any' : '不限',
  recSceneReal: isEn ? 'Real Robot Preferred' : '真机优先',
  recSceneSim: isEn ? 'Simulation Preferred' : '仿真优先',
  recAccessAny: isEn ? 'Any' : '不限',
  recAccessOpen: isEn ? 'Fully Open Source' : '完全开源',
  recAccessOpenApply: isEn ? 'Open + Apply OK' : '开源 + 可申请',
  recEmptyTitle: isEn ? 'Select your requirements above' : '请在上方选择你的需求',
  recEmptyHint: isEn ? 'Or click a quick preset to get started' : '或点击快捷场景快速开始',
  recNoResultsTitle: isEn ? 'No exact matches found' : '没有精确匹配',
  recNoResultsHint: isEn ? 'Try relaxing some filters or choosing "Any"' : '试试放宽筛选条件或选择"不限"',
  recReasonTask: isEn ? 'Task: ' : '任务匹配：',
  recReasonRobot: isEn ? 'Robot: ' : '机器人匹配：',
  recReasonMod: isEn ? 'Modality: ' : '模态匹配：',
  recReasonVla: isEn ? 'VLA Native: ' : 'VLA 原生支持：',
  recReasonAccess: isEn ? 'Access match' : '获取方式匹配',
  recReasonReal: isEn ? '100% Real Robot' : '100% 真机数据',
  recReasonSim: isEn ? 'Simulation Data' : '仿真数据',
  recViewDetail: isEn ? 'View Details' : '查看详情',
})};`;
  fs.mkdirSync(`${outDir}/datasets`, { recursive: true });
  fs.writeFileSync(`${outDir}/datasets/index.html`, buildPage(`${templateDir}datasets.html`, {
    meta: `<title>${ui.datasets} | Superdata RobotAI</title><meta name="description" content="${isEn ? 'Browse all embodied AI and robotics datasets' : '浏览全部具身智能、机器人数据集'}">`,
    nav: getActiveNav('datasets'),
    PAGE_TITLE: ui.datasets,
    PAGE_SUBTITLE: isEn ? 'Browse embodied AI, robotics, and humanoid datasets' : '浏览全球具身智能、机器人、人形机器人数据集',
    REC_BANNER: isEn ? 'Not sure which dataset fits? Try reverse recommendation' : '不知道哪个数据集适合你？试试反向推荐',
    SUBMIT_BANNER: isEn ? 'Have a dataset to add? Submit it without Git' : '有数据集想收录？提交数据集，无需懂 Git',
    I18N_JS: i18nJS,
    DATASETS_JSON: JSON.stringify(dataDatasets.map(localizeDataset))
  }));

  // ── Reverse Recommendation page ─────────────────────────
  const recI18N = `window.I18N = ${JSON.stringify({
    typeLabels: ui.typeLabels,
    robotLabels: ui.robotLabels,
    taskLabels: ui.taskLabels,
    vlaShortLabels: ui.vlaShortLabels,
    vlaLabels: ui.vlaLabels,
  })};`;
  fs.mkdirSync(`${outDir}/recommend`, { recursive: true });
  fs.writeFileSync(`${outDir}/recommend/index.html`, buildPage(`${templateDir}recommend.html`, {
    meta: `<title>${isEn ? 'Reverse Recommendation' : '反向推荐'} | Superdata RobotAI</title><meta name="description" content="${isEn ? 'Find the best dataset for your robot and task' : '根据你的机器人和任务，推荐最合适的数据集'}">`,
    nav: getActiveNav('datasets'),
    I18N_JS: recI18N,
    DATASETS_JSON: JSON.stringify(dataDatasets.map(localizeDataset)),
    REC_TITLE: isEn ? ' Reverse Recommendation' : ' 反向推荐',
    REC_SUBTITLE: isEn ? 'Describe your scenario — we recommend the best datasets' : '描述你的场景，我们推荐最合适的数据集',
    REC_PRESETS_LABEL: isEn ? 'Quick Presets' : '快捷场景',
    REC_PRESET_PICK_PLACE: isEn ? ' Pick & Place Arm' : ' 桌面抓取（机械臂）',
    REC_PRESET_NAV: isEn ? ' Mobile Navigation' : ' 移动导航',
    REC_PRESET_LOCO: isEn ? ' Humanoid Locomotion' : ' 人形运动控制',
    REC_PRESET_BIMANIP: isEn ? ' Bimanual (ALOHA)' : ' 双臂操作 (ALOHA)',
    REC_PRESET_OPENVLA: isEn ? ' OpenVLA Compatible' : ' OpenVLA 兼容',
    REC_PRESET_HEALTHCARE: isEn ? ' Healthcare/Caregiving' : ' 康养护理',
    REC_STEP_TASK: isEn ? 'What task do you want to do?' : '你要做什么任务？',
    REC_STEP_ROBOT: isEn ? 'What robot are you using?' : '你用什么机器人？',
    REC_STEP_MODALITY: isEn ? 'What data modalities do you need?' : '你需要什么数据模态？',
    REC_STEP_SCENE: isEn ? 'Real robot or simulation?' : '真机还是仿真？',
    REC_STEP_VLA: isEn ? 'Which VLA framework? (optional)' : '用哪个 VLA 框架？（可选）',
    REC_STEP_ACCESS: isEn ? 'Data access requirements?' : '数据获取限制？',
    REC_BTN_RECOMMEND: isEn ? ' Recommend →' : ' 给我推荐 →',
    REC_BTN_RESET: isEn ? 'Reset' : '重置',
    REC_RESULTS_TITLE: isEn ? 'Recommendation Results' : '推荐结果',
    REC_FOUND: isEn ? 'Found' : '找到',
    REC_TOP: isEn ? 'Top' : '推荐',
    REC_DATASETS: isEn ? 'datasets' : '个数据集',
    REC_SCORE_UNIT: isEn ? 'pts' : '分',
    REC_ANY: isEn ? 'Any' : '不限',
    REC_SCENE_ANY: isEn ? 'Any' : '不限',
    REC_SCENE_REAL: isEn ? 'Real Robot Preferred' : '真机优先',
    REC_SCENE_SIM: isEn ? 'Simulation Preferred' : '仿真优先',
    REC_ACCESS_ANY: isEn ? 'Any' : '不限',
    REC_ACCESS_OPEN: isEn ? 'Fully Open Source' : '完全开源',
    REC_ACCESS_OPEN_APPLY: isEn ? 'Open + Apply OK' : '开源 + 可申请',
    REC_EMPTY_TITLE: isEn ? 'Select your requirements above' : '请在上方选择你的需求',
    REC_EMPTY_HINT: isEn ? 'Or click a quick preset to get started' : '或点击快捷场景快速开始',
    REC_NO_RESULTS_TITLE: isEn ? 'No exact matches found' : '没有精确匹配',
    REC_NO_RESULTS_HINT: isEn ? 'Try relaxing some filters or choosing "Any"' : '试试放宽筛选条件或选择"不限"',
    REC_REASON_TASK: isEn ? 'Task: ' : '任务匹配：',
    REC_REASON_ROBOT: isEn ? 'Robot: ' : '机器人匹配：',
    REC_REASON_MOD: isEn ? 'Modality: ' : '模态匹配：',
    REC_REASON_VLA: isEn ? 'VLA Native: ' : 'VLA 原生支持：',
    REC_REASON_ACCESS: isEn ? 'Access match' : '获取方式匹配',
    REC_REASON_REAL: isEn ? '100% Real Robot' : '100% 真机数据',
    REC_REASON_SIM: isEn ? 'Simulation Data' : '仿真数据',
    REC_VIEW_DETAIL: isEn ? 'View Details' : '查看详情',
  }));

  // ── Dataset detail pages ─────────────────────────────────
  for (const ds of dataDatasets) {
    const dir = `${outDir}/datasets/${ds.id}`;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${dir}/index.html`, buildDetailPage(ds));
  }

  // ── Standards list page ───────────────────────────────────
  fs.mkdirSync(`${outDir}/standards`, { recursive: true });
  fs.writeFileSync(`${outDir}/standards/index.html`, buildPage(`${templateDir}standards.html`, {
    meta: `<title>${ui.standards} | Superdata RobotAI</title><meta name="description" content="${isEn ? 'Industry data standards and benchmarks for embodied AI' : '具身智能行业数据标准与评测基准'}">`,
    nav: getActiveNav('standards'),
    PAGE_TITLE: ui.standards,
    PAGE_SUBTITLE: isEn ? 'Data formats, benchmarks, and industry standards for embodied AI' : '收录具身智能行业发布的数据格式标准、评测基准与行业标准',
    SEARCH_PLACEHOLDER: isEn ? 'Search standard name, organization, keyword...' : '搜索标准名称、发布组织、关键词...',
    SEARCH_BUTTON: isEn ? 'Search' : '搜索',
    SORT_YEAR: isEn ? 'Time ↓' : '时间 ↓',
    SORT_NAME: isEn ? 'Name' : '名称',
    CLEAR: isEn ? 'Clear' : '清除',
    FILTER_TYPE: isEn ? 'Standard type' : '标准类型',
    FILTER_OPEN: isEn ? 'Access' : '开放程度',
    FILTER_SCENE: isEn ? 'Scene' : '适用场景',
    SELECT_ALL: isEn ? 'Select all' : '全选',
    RESULT_FOUND: isEn ? 'Found' : '找到',
    RESULT_UNIT: isEn ? 'standards' : '个标准',
    COMPARE_PREFIX: isEn ? 'Selected' : '已选择',
    COMPARE_SUFFIX: isEn ? 'standards' : '个标准',
    COMPARE_BTN: isEn ? 'Compare' : '开始对比',
    COMPARE_CLEAR: isEn ? 'Clear' : '清除',
    COMPARE_TITLE: isEn ? 'Compare standards' : '标准对比',
    STANDARDS_JSON: JSON.stringify(dataStandards)
  }));

  // ── Standard detail pages ────────────────────────────────
  for (const ss of dataStandards) {
    const dir = `${outDir}/standards/${ss.id}`;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${dir}/index.html`, buildStandardDetail(ss));
  }

  // ── Benchmark index page ────────────────────────────────────
  const benchmarkStds = dataStandards.filter(s => s.benchmarkMeta);
  if (benchmarkStds.length) {
    fs.mkdirSync(`${outDir}/benchmarks`, { recursive: true });
    let bmCardsHTML = '';
    let bmTotalDS = 0;
    benchmarkStds.forEach(s => {
      let dsCount = 0;
      dataDatasets.forEach(d => {
        if ((d.benchmarks || []).some(b => b.benchmarkId === s.id)) dsCount++;
      });
      bmTotalDS += dsCount;
      const desc = (s.desc || '').replace(/\*\*/g, '').replace(/\n+/g, ' ').trim();
      bmCardsHTML += `<a href="/benchmarks/${esc(s.id)}/" class="bm-card">
        <div class="bm-card-top">
          <div class="bm-card-icon"></div>
          <div class="bm-card-header">
            <div class="bm-card-name">${esc(s.name)}</div>
            <div class="bm-card-meta">${esc(displayInstitution(s.institution || s.org || ''))}</div>
          </div>
        </div>
        <div class="bm-card-desc">${esc(desc.length > 120 ? desc.slice(0, 120) + '...' : desc)}</div>
        <div class="bm-card-footer">
          <span class="bm-card-badge">${isEn ? 'Benchmark' : '评测基准'}</span>
          <span class="bm-card-count">${dsCount} ${isEn ? 'training datasets' : '个训练数据集'}</span>
        </div>
      </a>`;
    });
    fs.writeFileSync(`${outDir}/benchmarks/index.html`, buildPage(`${templateDir}benchmarks-list.html`, {
      meta: `<title>${isEn ? 'Benchmark Leaderboards' : 'Benchmark 排行榜'} | Superdata RobotAI</title><meta name="description" content="${isEn ? 'Embodied AI benchmark leaderboards: compare training datasets by model performance' : '具身智能 Benchmark 排行榜：按模型性能对比训练数据集'}">`,
      nav: getActiveNav('benchmarks'),
      BM_TITLE: isEn ? ' Benchmark Leaderboards' : ' Benchmark 排行榜',
      BM_SUBTITLE: isEn ? 'Compare training datasets by model performance on standard benchmarks. Higher score = better training data.' : '按标准 benchmark 上的模型性能对比训练数据集。分数越高 = 训练数据越有效。',
      BM_RESULT_COUNT: (isEn ? 'Total ' : '共 ') + benchmarkStds.length + (isEn ? ' benchmarks, ' : ' 个评测基准，') + bmTotalDS + (isEn ? ' training datasets compared' : ' 个训练数据集参与对比'),
      BM_CARDS: bmCardsHTML,
    }));
  }

  // ── Benchmark leaderboard pages ────────────────────────────
  for (const ss of dataStandards) {
    if (!ss.benchmarkMeta) continue;
    const bm = ss.benchmarkMeta;
    // Collect all datasets with benchmarks for this standard
    const entries = [];
    dataDatasets.forEach(d => {
      (d.benchmarks || []).forEach(b => {
        if (b.benchmarkId === ss.id) entries.push({ dataset: d, benchmark: b });
      });
    });
    // Group by training dataset (or model, if benchmark is MLLM eval)
    const rankBy = ss.benchmarkMeta.rankBy || 'dataset';
    const byKey = {};
    entries.forEach(e => {
      const key = rankBy === 'model' ? e.benchmark.model : e.dataset.id;
      if (!byKey[key]) byKey[key] = {
        key: key,
        dataset: e.dataset,
        bestScore: e.benchmark.score,
        bestModel: e.benchmark.model,
        bestSize: e.benchmark.modelSize,
        bestSuite: e.benchmark.suite,
        allResults: [],
        totalScore: 0,
        count: 0,
      };
      byKey[key].allResults.push(e.benchmark);
      byKey[key].totalScore += e.benchmark.score;
      byKey[key].count += 1;
      if ((bm.higherIsBetter !== false && e.benchmark.score > byKey[key].bestScore) ||
          (bm.higherIsBetter === false && e.benchmark.score < byKey[key].bestScore)) {
        byKey[key].bestScore = e.benchmark.score;
        byKey[key].bestModel = e.benchmark.model;
        byKey[key].bestSize = e.benchmark.modelSize;
        byKey[key].bestSuite = e.benchmark.suite;
      }
    });
    // For model ranking: use 'Overall' suite score if present, else average non-Overall suites
    if (rankBy === 'model') {
      Object.values(byKey).forEach(v => {
        const overall = v.allResults.find(r => r.suite === 'Overall');
        const suiteResults = v.allResults.filter(r => r.suite !== 'Overall');
        if (overall) {
          // Use the explicit 'Overall' entry as the primary ranking score
          v.bestScore = overall.score;
        } else if (suiteResults.length > 0) {
          // Average across non-Overall suites (all on same scale)
          const avg = suiteResults.reduce((s, r) => s + r.score, 0) / suiteResults.length;
          v.bestScore = Math.round(avg * 10) / 10;
        }
        // Default: keep the best single score from initial pass
      });
    }
    const ranked = Object.values(byKey).sort((a, b) =>
      (bm.higherIsBetter !== false ? 1 : -1) * (b.bestScore - a.bestScore)
    );

    // Build table rows
    let rowsHTML = '';
    if (ranked.length === 0) {
      rowsHTML = '<tr><td colspan="4" style="padding:40px;text-align:center;color:var(--text-light)">' + (isEn ? ' No benchmark data yet. ' : ' 暂无评测数据。') + '<a href="https://github.com/locusinger159/embodiedai-datasets/issues/new" style="color:var(--primary)">' + (isEn ? 'Submit results →' : '欢迎提交评测结果 →') + '</a></td></tr>';
    }
    ranked.forEach((entry, i) => {
      const pct = Math.min(100, Math.max(0, entry.bestScore));
      const scoreText = (typeof entry.bestScore === 'number' ? entry.bestScore.toFixed(1) : entry.bestScore) + (bm.unit != null && bm.unit !== undefined ? bm.unit : '%');
      const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
      rowsHTML += '<tr class="leaderboard-row">';
      rowsHTML += '<td class="leaderboard-rank ' + rankClass + '">' + (i + 1) + '</td>';
      rowsHTML += '<td>' + (rankBy === 'model'
        ? '<span class="leaderboard-ds-name">' + esc(entry.key) + '</span><div class="leaderboard-ds-org">' + entry.count + (isEn ? ' suites avg' : ' 个环境平均') + '</div>'
        : '<a href="/datasets/' + esc(entry.dataset.id) + '/" class="leaderboard-ds-name">' + esc(entry.dataset.name) + '</a><div class="leaderboard-ds-org">' + esc(entry.dataset.institution || '') + '</div>') + '</td>';
      rowsHTML += '<td><span class="leaderboard-model">' + esc(entry.bestModel) + '</span> <span class="leaderboard-model-size">(' + esc(entry.bestSize) + ')</span></td>';
      rowsHTML += '<td style="text-align:right"><div style="display:flex;align-items:center;gap:8px;justify-content:flex-end"><div class="leaderboard-score-bar"><div class="leaderboard-score-fill" style="width:' + pct + '%"></div></div><span class="leaderboard-score-val">' + scoreText + '</span></div></td>';
      rowsHTML += '</tr>';
      // Expandable sub-rows for all model results on this dataset
      if (entry.allResults.length > 1) {
        rowsHTML += '<tr><td colspan="4"><details class="leaderboard-all-results"><summary>' + (isEn ? 'Show all ' : '展开全部 ') + entry.allResults.length + (isEn ? ' results' : ' 条结果') + '</summary>';
        entry.allResults.sort((a,b) => (bm.higherIsBetter !== false ? 1 : -1) * (b.score - a.score));
        entry.allResults.forEach(r => {
          const sp = Math.min(100, Math.max(0, r.score));
          var subLabel = (rankBy === 'model') ? esc(r.suite) : (esc(r.model) + ' (' + esc(r.modelSize) + ')');
          const subScore = (typeof r.score === 'number' ? r.score.toFixed(1) : r.score) + (bm.unit != null && bm.unit !== undefined ? bm.unit : '%');
          rowsHTML += '<div class="leaderboard-sub-row"><span class="leaderboard-sub-model">' + subLabel + '</span><div class="leaderboard-sub-bar"><div class="leaderboard-sub-fill" style="width:' + sp + '%"></div></div><span class="leaderboard-sub-score">' + subScore + '</span>' + (r.paper ? '<a href="' + esc(r.paper) + '" target="_blank" rel="noopener" class="link-btn">' + (isEn ? 'Paper' : '论文') + '</a>' : '') + '</div>';
        });
        rowsHTML += '</details></td></tr>';
      }
    });

    const dir = `${outDir}/benchmarks/${ss.id}`;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${dir}/index.html`, buildPage(`${templateDir}benchmark.html`, {
      meta: `<title>${esc(ss.name)} ${isEn ? 'Leaderboard' : '排行榜'} | Superdata RobotAI</title><meta name="description" content="${esc(ss.name)} benchmark leaderboard: ${ranked.length} training datasets ranked by best model score">`,
      nav: getActiveNav('benchmarks'),
      BENCHMARK_NAME: esc(ss.name),
      BENCHMARK_HEADING: isEn ? (esc(ss.name) + ' leaderboard') : (esc(ss.name) + ' 排行榜'),
      BM_METRIC_LABEL: isEn ? 'Metric: ' : '指标：',
      BM_UNIT_LABEL: isEn ? 'Unit: ' : '单位：',
      BM_COL_SCORE: isEn ? 'Score' : '得分',
      BM_FOOTER: isEn ? 'Scores come from published papers. Open a dataset for details and the full benchmark data. To submit a new result, open a GitHub issue or email us.' : '分数来源为已发表论文。点击数据集查看详情和完整 benchmark 数据。如需提交新的评测结果，请通过 GitHub Issue 或邮件联系。',
      BENCHMARK_BACK: isEn ? '← Back to leaderboards' : '← 返回排行榜',
      BENCHMARK_DESC: rankBy === 'model'
        ? (isEn ? ('Model ranking on ' + esc(ss.name) + '. Higher score = better embodied AI capability.') : ('模型在 ' + esc(ss.name) + ' 上的排名。分数越高 = 具身智能能力越强。'))
        : (isEn ? ('Ranking of training datasets by best model performance on ' + esc(ss.name) + '. Higher score = better training data for this benchmark.') : ('训练数据集在 ' + esc(ss.name) + ' 上的最佳模型性能排名。分数越高 = 该训练集在这个 benchmark 上越有效。')),
      BENCHMARK_METRIC: bm.metricEn || bm.metric || '成功率',
      BENCHMARK_UNIT: bm.unit || '%',
      BENCHMARK_ORG: esc(displayInstitution(ss.institution || ss.org || '')),
      BM_COL_TRAINING: rankBy === 'model' ? (isEn ? 'Model' : '模型') : (isEn ? 'Training Dataset' : '训练数据集'),
      BM_COL_MODEL: rankBy === 'model' ? (isEn ? 'Best Suite Score' : '最佳套件得分') : (isEn ? 'Best Model' : '最佳模型'),
      LEADERBOARD_ROWS: rowsHTML,
    }));
  }

  // ── Tools & Platforms list page ───────────────────────────
  const toolsI18N = {
    typeLabels: ui.typeLabels,
    robotLabels: ui.robotLabels,
    taskLabels: ui.taskLabels,
    searchPlaceholder: isEn ? 'Search tool name, institution...' : '搜索工具/平台名称、机构...',
    toolType: isEn ? 'Tool Type' : '工具类型',
    toolTypeLabels: { '仿真器': isEn ? 'Simulator' : '仿真器', '物理引擎': isEn ? 'Physics Engine' : '物理引擎', '训练框架': isEn ? 'RL/IL Framework' : '训练框架', '可视化': isEn ? 'Visualization' : '可视化', '触觉模拟': isEn ? 'Tactile Sim' : '触觉模拟' },
    openness: isEn ? 'Access Level' : '开放程度',
    clearFilters: isEn ? 'Clear' : '清除',
    resultCount: isEn ? 'Found' : '找到',
  };
  fs.mkdirSync(`${outDir}/tools`, { recursive: true });
  fs.writeFileSync(`${outDir}/tools/index.html`, buildPage(`${templateDir}tools.html`, {
    meta: `<title>${ui.tools} | Superdata RobotAI</title><meta name="description" content="${isEn ? 'Robotics simulation platforms, toolkits, and infrastructure' : '机器人仿真平台、工具链与基础设施'}">`,
    nav: getActiveNav('tools'),
    TOOLS_PAGE_TITLE: isEn ? 'Tools & Platforms' : '工具/平台',
    TOOLS_PAGE_SUBTITLE: isEn ? 'Robotics simulation environments, data toolkits, and infrastructure' : '机器人仿真环境、数据处理工具链与基础设施',
    TOOLS_JSON: JSON.stringify(isEn ? dataTools.map(t => ({...t, institution: displayInstitution(t.institution)})) : dataTools),
    I18N_JS: `window.I18N = ${JSON.stringify(toolsI18N)};`
  }));

  // ── Tool detail pages ─────────────────────────────────────
  for (const tool of dataTools) {
    const dir = `${outDir}/tools/${tool.id}`;
    fs.mkdirSync(dir, { recursive: true });
    const typeLabel = ui.typeLabels;
    const typeClass = { open:'type-open', partial:'type-partial', apply:'type-partial', closed:'type-closed' };
    const cit = tool.citation || {};
    const links = tool.links || {};
    const toolTypeLabel = (isEn ? { '仿真器': 'Simulator', '物理引擎': 'Physics Engine', '训练框架': 'RL/IL Framework', '可视化': 'Visualization', '触觉模拟': 'Tactile Sim' } : { '仿真器': '仿真器', '物理引擎': '物理引擎', '训练框架': '训练框架', '可视化': '可视化', '触觉模拟': '触觉模拟' })[tool.toolType] || tool.toolType || '-';

    const toolSite = links.site || links.official;
    const toolGithub = links.github || tool.github;
    const toolHF = links.huggingface || tool.huggingface;
    let linksHTML = '<div class="section-block"><h2>' + (isEn ? 'Links' : '相关链接') + '</h2><div class="links-section">';
    if (toolSite) linksHTML += `<a href="${esc(toolSite)}" target="_blank" class="link-card" rel="noopener"> ${isEn ? 'Official Site' : '官方网站'}</a>`;
    if (links.paper) linksHTML += `<a href="${esc(links.paper)}" target="_blank" class="link-card" rel="noopener"> Paper</a>`;
    if (toolGithub && toolGithub !== toolSite) linksHTML += `<a href="${esc(toolGithub)}" target="_blank" class="link-card" rel="noopener"> GitHub</a>`;
    if (toolHF) { const hf = toolHF.startsWith('http') ? toolHF : `https://huggingface.co/${toolHF}`; if (hf !== toolSite) linksHTML += `<a href="${esc(hf)}" target="_blank" class="link-card" rel="noopener"> Hugging Face</a>`; }
    linksHTML += '</div></div>';

    let citationHTML = '';
    if (cit.bibtex) citationHTML = `<div class="section-block"><h2>${isEn ? 'Citation (BibTeX)' : '引用格式 (BibTeX)'}</h2><div class="citation-box"><pre>${esc(cit.bibtex)}</pre></div></div>`;
    else if (cit.year) citationHTML = `<div class="section-block"><h2>${isEn ? 'Citation' : '引用'}</h2><div class="citation-box"><pre>${esc(cit.authors || tool.institution || '')}, ${cit.year}${cit.venue ? ', ' + cit.venue : ''}</pre></div></div>`;

    // Tutorial section
    const tut = tool.tutorial || {};
    let tutorialHTML = '';
    if (tut.quickstart || (tut.links && tut.links.length)) {
      tutorialHTML = '<div class="section-block"><h2>' + (isEn ? 'Tutorial' : '教程') + '</h2>';
      if (tut.quickstart) {
        tutorialHTML += '<div class="content-card"><h3>' + (isEn ? 'Quick Start' : '快速开始') + '</h3>';
        tutorialHTML += '<pre><code>' + esc(tut.quickstart) + '</code></pre></div>';
      }
      if (tut.deps && tut.deps.length) {
        tutorialHTML += '<div style="margin-top:12px;margin-bottom:12px"><span style="font-size:13px;color:var(--text-secondary);font-weight:600">' + (isEn ? 'Dependencies: ' : '依赖：') + '</span>';
        tut.deps.forEach(function(d) { tutorialHTML += '<span class="data-tag" style="margin-left:4px">' + esc(d) + '</span>'; });
        tutorialHTML += '</div>';
      }
      if (tut.links && tut.links.length) {
        tutorialHTML += '<div class="links-section" style="margin-top:16px">';
        tut.links.forEach(function(l) {
          tutorialHTML += '<a href="' + esc(l.url) + '" target="_blank" class="link-card" rel="noopener"> ' + esc(l.name) + '</a>';
        });
        tutorialHTML += '</div>';
      }
      tutorialHTML += '</div>';
    }

    fs.writeFileSync(`${dir}/index.html`, buildPage(`${templateDir}tool-detail.html`, {
      meta: `<title>${esc(tool.name)} | Superdata RobotAI</title><meta name="description" content="${esc((tool.notes || '').substring(0, 160))}">`,
      nav: getActiveNav('tools'),
      NAME: esc(tool.name),
      TYPE_LABEL: typeLabel[tool.type] || tool.type,
      TYPE_CLASS: typeClass[tool.type] || '',
      INSTITUTION: esc(displayInstitution(tool.institution || '')),
      DESCRIPTION: formatDescription(tool.description || tool.notes || ''),
      LICENSE: esc(tool.license || '未知'),
      TOOL_TYPE: toolTypeLabel,
      LINKS: linksHTML,
      TUTORIAL: tutorialHTML,
      CITATION: citationHTML,
      BACK_TO_TOOLS: isEn ? '← Back to Tools' : '← 返回工具/平台',
      LABEL_INSTITUTION: isEn ? 'Institution' : '机构',
      LABEL_LICENSE: isEn ? 'License' : '协议',
      LABEL_TOOL_TYPE: isEn ? 'Tool Type' : '工具类型',
    }));
  }

  // ── Submit page ──────────────────────────────────────────
  fs.mkdirSync(`${outDir}/submit`, { recursive: true });
  fs.writeFileSync(`${outDir}/submit/index.html`, buildPage(`${templateDir}submit.html`, {
    meta: `<title>${ui.submit} | Superdata RobotAI</title><meta name="description" content="${isEn ? 'Submit a new embodied AI dataset' : '提交新的具身智能数据集'}">`,
    nav: getActiveNav('submit')
  }));

  // ── Blog ────────────────────────────────────────────────
  if (blogPosts.length > 0) {
    const blogDir = outDir + '/blog';
    fs.mkdirSync(blogDir, { recursive: true });

    // Blog cards for list page
    const blogListCards = blogPosts.map(p => {
      const title = isEn ? (p.titleEn || p.title) : p.title;
      const summary = isEn ? (p.summaryEn || p.summary) : p.summary;
      const tags = isEn ? (p.tagsEn || p.tags) : p.tags;
      return '<article class="blog-card"><a href="/' + (isEn ? 'en/' : '') + 'blog/' + esc(p.id) + '/" class="blog-card-link"><h2 class="blog-card-title">' + esc(title) + '</h2><time class="blog-card-date">' + esc(p.date) + '</time><p class="blog-card-summary">' + esc(summary) + '</p><div class="blog-card-tags">' + (tags || []).map(t => '<span class="blog-tag">' + esc(t) + '</span>').join('') + '</div></a></article>';
    }).join('');

    // Blog list page
    fs.writeFileSync(blogDir + '/index.html', buildPage('src/pages/blog.html', {
      meta: '<title>' + ui.blog + ' | Superdata RobotAI</title><meta name="description" content="' + (isEn ? 'Technical blog on embodied AI datasets and data standards' : '具身智能数据集技术博客') + '">',
      nav: getActiveNav('blog'),
      BLOG_CARDS: blogListCards,
      BLOG_PAGE_TITLE: isEn ? 'Technical Blog' : '技术博客',
      BLOG_PAGE_SUBTITLE: isEn ? 'Deep dives into embodied AI datasets, data standards, and industry trends' : '深入分析具身智能数据集、数据标准与行业趋势',
      BLOG_NEWSLETTER: isEn ? 'Newsletter' : '订阅周报',
    }));

    // Blog detail pages
    for (const post of blogPosts) {
      const detailDir = blogDir + '/' + post.id;
      fs.mkdirSync(detailDir, { recursive: true });
      const title = isEn ? (post.titleEn || post.title) : post.title;
      const content = isEn ? (post.contentHtmlEn || post.contentHtml) : post.contentHtml;
      const tags = isEn ? (post.tagsEn || post.tags) : post.tags;

      const postLd = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: title,
        description: plainText(isEn ? (post.summaryEn || post.summary) : post.summary, 300),
        datePublished: post.date,
        url: SITE_URL + (isEn ? '/en' : '') + '/blog/' + post.id + '/',
        inLanguage: isEn ? 'en' : 'zh-CN',
        author: { '@type': 'Organization', name: post.author || 'Superdata RobotAI' }
      };
      fs.writeFileSync(detailDir + '/index.html', buildPage('src/pages/blog-detail.html', {
        meta: '<title>' + esc(title) + ' | Superdata RobotAI</title><meta name="description" content="' + esc((isEn ? (post.summaryEn || post.summary) : post.summary).substring(0, 160)) + '">' + jsonLd(postLd),
        nav: getActiveNav('blog'),
        BLOG_TITLE: esc(title),
        BLOG_DATE: esc(post.date),
        BLOG_AUTHOR: esc(post.author || 'Superdata RobotAI'),
        BLOG_AUTHOR_LABEL: isEn ? 'By' : '作者',
        BLOG_TAGS: (tags || []).map(t => '<span class="blog-tag">' + esc(t) + '</span>').join(''),
        BLOG_CONTENT: content,
        BACK_TO_BLOG: isEn ? '← Back to Blog' : '← 返回博客',
      }));
    }

    // RSS feed (only for Chinese build, placed at dist root)
    if (!isEn) {
      const rssItems = blogPosts.map(p => '<item><title>' + esc(p.title) + '</title><link>https://superdata-robotai.com/blog/' + esc(p.id) + '/</link><description>' + esc(p.summary) + '</description><pubDate>' + new Date(p.date).toUTCString() + '</pubDate><guid>https://superdata-robotai.com/blog/' + esc(p.id) + '/</guid></item>').join('\n');
      const rss = '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n  <title>Superdata RobotAI Blog</title>\n  <link>https://superdata-robotai.com/blog/</link>\n  <description>具身智能数据集技术博客</description>\n  <language>zh-CN</language>\n' + rssItems + '\n</channel>\n</rss>';
      fs.writeFileSync('dist/rss.xml', rss);
    }
  }

  // ── Newsletter ──────────────────────────────────────────
  {
    const nlDir = outDir + '/newsletter';
    fs.mkdirSync(nlDir, { recursive: true });
    const prefix = isEn ? '/en' : '';
    const blogArchive = blogPosts.map(p => {
      const title = isEn ? (p.titleEn || p.title) : p.title;
      return '<article class="blog-card"><a href="' + prefix + '/blog/' + esc(p.id) + '/" class="blog-card-link"><h2 class="blog-card-title">' + esc(title) + '</h2><time class="blog-card-date">' + esc(p.date) + '</time></a></article>';
    }).join('');
    const updates = [];
    for (const d of dataDatasets) {
      for (const c of (d.changelog || [])) updates.push({ date: c.date, text: c.text, id: d.id, name: d.name });
    }
    updates.sort((a, b) => b.date.localeCompare(a.date));
    const updatesHtml = updates.slice(0, 30).map(u =>
      '<div class="changelog-item"><div class="changelog-date">' + esc(u.date) + '</div><div class="changelog-text"><a href="' + prefix + '/datasets/' + esc(u.id) + '/">' + esc(u.name) + '</a> · ' + esc(u.text) + '</div></div>'
    ).join('');
    const mailto = 'mailto:embodisets@163.com?subject=' + encodeURIComponent(isEn ? 'Subscribe to Superdata Weekly' : '订阅 Superdata 周报') + '&body=' + encodeURIComponent(isEn ? 'Hi, I would like to subscribe to the Superdata RobotAI weekly newsletter.' : '你好，我希望订阅 Superdata RobotAI 周报。');
    const subscribeHtml = newsletterForm || (
      '<div class="newsletter-subscribe">' +
      '<a class="btn btn-primary" href="' + mailto + '">' + (isEn ? 'Subscribe by email' : '邮件订阅') + '</a>' +
      '<a class="btn btn-ghost" href="/rss.xml">RSS</a>' +
      '<a class="btn btn-ghost" href="https://github.com/locusinger159/embodiedai-datasets" target="_blank" rel="noopener">GitHub Watch</a>' +
      '</div>' +
      '<p class="newsletter-hint">' + (isEn
        ? 'Email "subscribe" to embodisets@163.com to join; reply "unsubscribe" to leave. A non-profit project: no ads, no paid content.'
        : '发送「订阅」至 embodisets@163.com 即可加入；回复「退订」随时离开。纯公益项目：无广告、无付费内容。') + '</p>'
    );
    fs.writeFileSync(nlDir + '/index.html', buildPage('src/pages/newsletter.html', {
      meta: '<title>' + (isEn ? 'Newsletter' : '订阅周报') + ' | Superdata RobotAI</title><meta name="description" content="' + (isEn ? 'Weekly digest of new embodied AI datasets, catalog updates and deep-dive articles. Non-profit, no ads.' : '每周一封：新收录具身智能数据集、条目更新与深度文章。纯公益，无广告。') + '">',
      nav: getActiveNav('newsletter'),
      NEWSLETTER_TITLE: isEn ? 'Newsletter' : '订阅周报',
      NEWSLETTER_SUBTITLE: isEn ? 'One email a week: new datasets, catalog updates, and deep-dive articles. Non-profit, no ads, unsubscribe anytime.' : '每周一封，只发干货：新收录数据集、条目更新与行业深度文章。纯公益，无广告，随时可退。',
      SUBSCRIBE_HTML: subscribeHtml,
      ARCHIVE_BLOG_TITLE: isEn ? 'Deep-dive archive' : '深度文章存档',
      ARCHIVE_BLOG: blogArchive,
      ARCHIVE_UPDATES_TITLE: isEn ? 'Catalog update feed' : '数据更新动态',
      ARCHIVE_UPDATES: updatesHtml,
      NEWSLETTER_NOTE: isEn ? 'The archive is generated automatically from the blog and dataset changelogs. Weekly drafts are produced by scripts/newsletter-draft.cjs and published after human review.' : '存档由博客与数据集 changelog 自动生成；周报草稿由 scripts/newsletter-draft.cjs 生成，经人工审核后发布。',
    }));
  }

  // ── Format panorama ──────────────────────────────────────
  function buildFormatData(dss) {
    const storageCounts = {};
    const sensorCounts = {};
    let standardCount = 0;
    const schemaDepths = {};

    function normStorage(v) {
      const x = String(v || '').toLowerCase();
      if (/rlds|tfds/.test(x)) return 'RLDS / TFDS';
      if (/lerobot|parquet/.test(x)) return isEn ? 'LeRobot / Parquet' : 'LeRobot / Parquet';
      if (/hdf5/.test(x)) return 'HDF5';
      if (/ros ?bag/.test(x)) return 'ROS bag';
      if (/视频|mp4|mkv|video/.test(x)) return isEn ? 'Video + JSON' : '视频 + JSON';
      if (/csv|json|png/.test(x)) return isEn ? 'Files (CSV/JSON/PNG)' : '文件 (CSV/JSON/PNG)';
      if (/usd|glb|ply|obj/.test(x)) return isEn ? '3D assets' : '3D 资产';
      if (/详见|unknown|未知|未公开|n\/a/.test(x)) return isEn ? 'Not specified' : '未注明';
      if (/自定义|custom/.test(x)) return isEn ? 'Custom' : '自定义';
      return isEn ? 'Other' : '其他';
    }
    function normSensor(v) {
      const x = String(v || '').toLowerCase();
      if (/rgb|视觉|vision/.test(x)) return isEn ? 'RGB / Vision' : 'RGB / 视觉';
      if (/深度|depth/.test(x)) return isEn ? 'Depth' : '深度';
      if (/本体状态|关节状态|关节编码器|proprio|sim state/.test(x)) return isEn ? 'Proprioception' : '本体状态';
      if (/动作|action/.test(x)) return isEn ? 'Action' : '动作';
      if (/语言|language/.test(x)) return isEn ? 'Language' : '语言';
      if (/触觉|tactile/.test(x)) return isEn ? 'Tactile' : '触觉';
      if (/力觉|力控|force/.test(x)) return isEn ? 'Force' : '力觉';
      if (/imu/.test(x)) return 'IMU';
      if (/lidar/.test(x)) return 'LiDAR';
      if (/点云|point cloud/.test(x)) return isEn ? 'Point cloud' : '点云';
      return isEn ? 'Other' : '其他';
    }

    dss.forEach(d => {
      const df = d.dataFormatDetail || {};
      const dc = d.dataContent || {};
      const rawFormat = typeof d.dataFormat === 'string' ? d.dataFormat : '';
      const storage = normStorage(df.storage || (rawFormat ? rawFormat.split(/[—,，]/)[0].trim() : 'Unknown'));
      storageCounts[storage] = (storageCounts[storage] || 0) + 1;
      const schema = df.schema || rawFormat;
      const depth = schema ? schema.split('→').length : 0;
      const depthLabel = depth === 0 ? (isEn ? 'Not specified' : '未注明')
        : depth >= 4 ? (isEn ? '4+ layers' : '4+ 层')
        : (isEn ? depth + ' layer' + (depth > 1 ? 's' : '') : depth + ' 层');
      schemaDepths[depthLabel] = (schemaDepths[depthLabel] || 0) + 1;
      if (['RLDS / TFDS', 'HDF5', 'LeRobot / Parquet'].includes(storage)) standardCount++;
      (dc.sensors || d.modality || []).forEach(s => {
        const key = normSensor(s);
        sensorCounts[key] = (sensorCounts[key] || 0) + 1;
      });
    });

    return {
      totalDatasets: dss.length,
      storageCounts,
      sensorCounts,
      standardFormatRatio: Math.round(standardCount / dss.length * 100),
      schemaDepths
    };
  }

  const formatsDir = outDir + '/formats';
  fs.mkdirSync(formatsDir, { recursive: true });
  fs.writeFileSync(formatsDir + '/index.html', buildPage('src/pages/formats.html', {
    meta: '<title>' + (isEn ? 'Data Format Panorama' : '数据格式全景图') + ' | Superdata RobotAI</title>',
    nav: getActiveNav('datasets'),
    FORMATS_JSON: JSON.stringify(buildFormatData(dataDatasets)),
    FORMATS_PAGE_TITLE: isEn ? 'Data Format Panorama' : '数据格式全景图',
    FORMATS_PAGE_SUBTITLE: isEn ? 'Global view of dataset format distribution, schema structures, and sensor coverage' : '全局视角查看数据集格式分布、Schema 结构与传感器覆盖',
    FORMATS_STORAGE_TITLE: isEn ? 'Storage Format Distribution' : '存储格式分布',
    FORMATS_SCHEMA_TITLE: isEn ? 'Schema Depth Distribution' : 'Schema 层级分布',
    FORMATS_SENSOR_TITLE: isEn ? 'Top Sensor Types' : '传感器类型 Top 15',
    STAT_TOTAL_DATASETS: isEn ? 'Total Datasets' : '数据集总数',
    STAT_STORAGE_FORMATS: isEn ? 'Storage Formats' : '存储格式种类',
    STAT_SENSOR_TYPES: isEn ? 'Sensor Types' : '传感器类型数',
    STAT_STANDARD_RATIO: isEn ? 'Standard Format %' : '标准格式占比',
    FORMATS_OTHER: isEn ? 'Other' : '其他',
    FORMATS_DATASETS_UNIT: isEn ? 'datasets' : '个数据集',
  }));

  // ── Standard Proposal ────────────────────────────────────
  const proposalContent = isEn ? `
    <div class="disclaimer-box">
      <p><strong> This is a community draft — not an authoritative standard.</strong> Based on analysis of ` + dataDatasets.length + ` embodied AI datasets, we propose a unified data format. Feedback is welcome.</p>
    </div>
    <h2>1. Proposed Schema Structure</h2>
    <p>The recommended data hierarchy follows a nested episode-step structure, consistent with 90%+ of current datasets:</p>
    <div class="schema-box"><div class="schema-code">episode
  └── step (timestamp, scene_id)
       ├── observation
       │    ├── image (RGB, depth, etc.)
       │    ├── state (joint positions, velocities)
       │    └── language (instruction text)
       ├── action
       │    ├── pose (end-effector pose)
       │    ├── gripper (open/close)
       │    └── joints (target joint positions)
       └── info
            ├── reward
            ├── discount
            └── success (task completion flag)</div></div>
    <h2>2. Recommended Storage Format</h2>
    <p>We recommend <strong>RLDS (Reinforcement Learning Datasets)</strong> based on TFDS as the primary storage format, with HDF5 as a lightweight alternative for smaller datasets.</p>
    <table class="comparison-table">
      <thead><tr><th>Format</th><th>Pros</th><th>Cons</th><th>Recommendation</th></tr></thead>
      <tbody>
        <tr><td>RLDS / TFDS</td><td>Streaming, sharding, rich ecosystem</td><td>Heavy dependency, steep learning curve</td><td>Primary standard</td></tr>
        <tr><td>HDF5</td><td>Lightweight, widely supported</td><td>No built-in streaming</td><td>Lightweight alternative</td></tr>
        <tr><td>Custom JSONL</td><td>Human-readable</td><td>No schema enforcement, slow I/O</td><td>Not recommended</td></tr>
      </tbody>
    </table>
    <h2>3. Required Metadata Fields</h2>
    <ul>
      <li><strong>camera_intrinsics</strong> — Camera intrinsic matrix (fx, fy, cx, cy)</li>
      <li><strong>camera_extrinsics</strong> — Camera pose in world frame</li>
      <li><strong>joint_names</strong> — Ordered list of joint names</li>
      <li><strong>language_instruction</strong> — Natural language task description</li>
      <li><strong>episode_id</strong> — Unique episode identifier</li>
      <li><strong>robot_type</strong> — Robot morphology identifier</li>
      <li><strong>scene_description</strong> — Textual scene context</li>
    </ul>
    <h2>4. Relationship to Existing Standards</h2>
    <p>This proposal draws from and is compatible with:</p>
    <ul>
      <li><strong>RLDS</strong> — Adopts the episode-step hierarchy</li>
      <li><strong>LeRobot Format</strong> — Compatible metadata schema</li>
      <li><strong>Open X-Embodiment</strong> — Extension of the OXE format</li>
      <li><strong>ROS 2 Bag</strong> — Mapping to ROS ecosystem</li>
    </ul>
  ` : `
    <div class="disclaimer-box">
      <p><strong> 这是一份社区草案，并非权威标准。</strong>基于对 ` + dataDatasets.length + ` 个具身智能数据集的分析，我们提出一个统一数据格式建议。欢迎提供反馈。</p>
    </div>
    <h2>1. 推荐 Schema 结构</h2>
    <p>推荐采用嵌套的 episode-step 层级结构，与 90%+ 现有数据集的设计模式一致：</p>
    <div class="schema-box"><div class="schema-code">episode
  └── step (timestamp, scene_id)
       ├── observation
       │    ├── image (RGB, 深度图等)
       │    ├── state (关节位置、速度)
       │    └── language (任务指令文本)
       ├── action
       │    ├── pose (末端执行器位姿)
       │    ├── gripper (开合状态)
       │    └── joints (目标关节位置)
       └── info
            ├── reward
            ├── discount
            └── success (任务完成标志)</div></div>
    <h2>2. 推荐存储格式</h2>
    <p>建议以 <strong>RLDS (Reinforcement Learning Datasets)</strong> 基于 TFDS 为主要存储格式，HDF5 为轻量替代方案。</p>
    <table class="comparison-table">
      <thead><tr><th>格式</th><th>优点</th><th>缺点</th><th>建议</th></tr></thead>
      <tbody>
        <tr><td>RLDS / TFDS</td><td>流式读取、分片、生态成熟</td><td>依赖较重、学习曲线陡</td><td>主要标准</td></tr>
        <tr><td>HDF5</td><td>轻量、广泛支持</td><td>无内置流式支持</td><td>轻量替代</td></tr>
        <tr><td>自定义 JSONL</td><td>人类可读</td><td>无 schema 约束、I/O 慢</td><td>不推荐</td></tr>
      </tbody>
    </table>
    <h2>3. 必需元数据字段</h2>
    <ul>
      <li><strong>camera_intrinsics</strong> — 相机内参矩阵 (fx, fy, cx, cy)</li>
      <li><strong>camera_extrinsics</strong> — 相机在世界坐标系中的位姿</li>
      <li><strong>joint_names</strong> — 关节名称有序列表</li>
      <li><strong>language_instruction</strong> — 自然语言任务描述</li>
      <li><strong>episode_id</strong> — 唯一 episode 标识符</li>
      <li><strong>robot_type</strong> — 机器人形态标识符</li>
      <li><strong>scene_description</strong> — 场景文本描述</li>
    </ul>
    <h2>4. 与现有标准的关系</h2>
    <p>此草案兼容并汲取以下标准的设计思路：</p>
    <ul>
      <li><strong>RLDS</strong> — 采用 episode-step 层级结构</li>
      <li><strong>LeRobot Format</strong> — 兼容的元数据 schema</li>
      <li><strong>Open X-Embodiment</strong> — OXE 数据格式的扩展</li>
      <li><strong>ROS 2 Bag</strong> — 可映射到 ROS 生态</li>
    </ul>
  `;

  const proposalDir = outDir + '/standard-proposal';
  fs.mkdirSync(proposalDir, { recursive: true });
  fs.writeFileSync(proposalDir + '/index.html', buildPage('src/pages/standard-proposal.html', {
    meta: '<title>' + (isEn ? 'Data Standard Proposal' : '数据标准草案') + ' | Superdata RobotAI</title><meta name="description" content="' + (isEn ? 'A community draft for unified embodied AI data format' : '具身智能统一数据格式社区草案') + '">',
    nav: getActiveNav('standards'),
    PROPOSAL_TITLE: isEn ? 'Embodied AI Data Standard Proposal' : '具身智能数据标准草案',
    PROPOSAL_SUBTITLE: isEn ? 'A community draft for unified embodied AI data format — based on analysis of ' + dataDatasets.length + ' datasets' : '基于 ' + dataDatasets.length + ' 个数据集的分析 — 统一数据格式社区草案',
    PROPOSAL_CONTENT: proposalContent,
  }));

  console.log(`${isEn ? 'English' : 'Chinese'} build: ${totalDatasets} datasets, ${totalStandards} standards, ${allOrgs.size} orgs`);
}

// ── Clean dist ───────────────────────────────────────────
fs.rmSync('dist', { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
fs.mkdirSync('dist', { recursive: true });

// Shared stylesheet (extracted from head + search widget partials)
fs.mkdirSync('dist/assets', { recursive: true });
fs.writeFileSync('dist/assets/site.css', sharedCss + '\n');

// Build Chinese
buildAll('zh');

// Build English
buildAll('en');

// ── Copy static assets ───────────────────────────────────
function copyRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f);
    if (fs.statSync(s).isDirectory()) copyRecursive(s, path.join(dest, f));
    else fs.copyFileSync(s, path.join(dest, f));
  }
}
const publicDir = 'docs/public';
if (fs.existsSync(publicDir)) {
  for (const f of fs.readdirSync(publicDir)) {
    const s = path.join(publicDir, f);
    if (fs.statSync(s).isDirectory()) {
      // Site-level asset dirs (e.g. fonts/) are referenced by absolute path — no en/ duplicate
      copyRecursive(s, path.join('dist', f));
    } else {
      fs.copyFileSync(s, path.join('dist', f));
      // Also copy to en/ (skip CNAME and .nojekyll which are site-level)
      if (f !== 'CNAME' && f !== '.nojekyll') {
        fs.mkdirSync('dist/en', { recursive: true });
        fs.copyFileSync(s, path.join('dist/en', f));
      }
    }
  }
}
fs.writeFileSync('dist/.nojekyll', '');

// ── SEO pass: canonical / hreflang / Open Graph + sitemap / robots ──
const sitemapUrls = [];
const lastmod = new Date().toISOString().slice(0, 10);
function seoWalk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) { seoWalk(p); continue; }
    if (f !== 'index.html') continue;
    let rel = '/' + path.relative('dist', path.dirname(p)).split(path.sep).join('/');
    if (rel === '/.') rel = '/';
    if (!rel.endsWith('/')) rel += '/';
    const isEnPage = rel === '/en/' || rel.startsWith('/en/');
    const zhPath = isEnPage ? (rel.replace(/^\/en/, '') || '/') : rel;
    const enPath = zhPath === '/' ? '/en/' : '/en' + zhPath;

    let html = fs.readFileSync(p, 'utf8');
    if (!html.includes('rel="canonical"')) {
      const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [, ''])[1];
      const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1];
      let tags = `<link rel="canonical" href="${SITE_URL}${rel}">`
        + `\n<link rel="alternate" hreflang="zh-CN" href="${SITE_URL}${zhPath}">`
        + `\n<link rel="alternate" hreflang="en" href="${SITE_URL}${enPath}">`
        + `\n<link rel="alternate" hreflang="x-default" href="${SITE_URL}${zhPath}">`
        + `\n<meta property="og:url" content="${SITE_URL}${rel}">`
        + `\n<meta property="og:site_name" content="Superdata RobotAI">`
        + `\n<meta property="og:image" content="${encodeURI(SITE_URL + '/学生bot.png')}">`
        + `\n<meta name="twitter:card" content="summary">`;
      if (!html.includes('property="og:title"')) {
        tags += `\n<meta property="og:title" content="${title}">`
          + `\n<meta property="og:description" content="${desc}">`
          + `\n<meta property="og:type" content="website">`
          + `\n<meta name="twitter:title" content="${title}">`
          + `\n<meta name="twitter:description" content="${desc}">`;
      }
      html = html.replace('<head>', '<head>\n' + tags + '\n');
      fs.writeFileSync(p, html);
    }
    sitemapUrls.push(SITE_URL + rel);
  }
}
seoWalk('dist');

const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + sitemapUrls.map(u => `<url><loc>${u}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')
  + '\n</urlset>\n';
fs.writeFileSync('dist/sitemap.xml', sitemap);
fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

console.log('Build complete: ' + datasets.length + ' datasets, ' + standards.length + ' standards, ' + allOrgs.size + ' orgs');
console.log('  dist/       - Chinese');
console.log('  dist/en/    - English');
console.log('  dist/datasets/{id}/index.html x' + datasets.length);
console.log('  dist/assets/site.css (' + (sharedCss.length / 1024).toFixed(1) + ' KB, shared)');
console.log('  dist/sitemap.xml (' + sitemapUrls.length + ' URLs), robots.txt');
console.log('\nPreview: npx serve dist');
