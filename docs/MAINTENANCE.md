# 维护手册（MAINTENANCE）

Superdata RobotAI 是纯公益的具身智能数据集导航站。本手册定义可持续的维护节奏与操作 SOP，目标是**不再出现连续数周停更**。

## 核心纪律：防虚构三层防御

1. **收录前**：每个新条目必须有可验证的一手来源（官网 / 论文 / HuggingFace / GitHub）。搜索结果只作线索，不作证据。无法核实的候选一律放弃。
2. **提交前**：`node scripts/validate.cjs`（字段/词表/跨语言一致性）+ `python3 scripts/scan-fiction-risk.py`（元数据完整度风险分）必须通过；高风险条目逐一人工复核。
3. **发布前**：新条目外链逐一访问验证；给用户/维护者一份「条目 + 一手来源」验证表审核后再发布。

历史上已 5 次删除无法核实的条目——宁缺毋滥是本站品牌。

## 数据编辑 SOP（JSON 为唯一编辑入口）

```
1. 调研与一手来源验证（记录来源 URL + 访问日期）
2. 编辑 docs/data/datasets.json（新条目含完整字段：institution/scale/license SPDX/
   links/quality/citation/usage/vlaCompatible；usage.deps 必须数组）
3. 同步 docs/data/datasets.en.json（翻译 name/institution/description/notes/scale；
   robotType/task/modality/quality 保留中文，build 时映射）
4. node scripts/migrate.cjs --force     # JSON → SQLite 回灌 + changelog 同步
5. node scripts/score.cjs               # 重算五维质量评分（zh+en）
6. node scripts/validate.cjs            # 0 错 0 警
7. python3 scripts/scan-fiction-risk.py # 无新增高风险
8. node scripts/embed.cjs               # 嵌入索引再生（需 DASHSCOPE_API_KEY；
                                        # 不跑则 AI 搜索搜不到新条目）
9. node build.cjs                       # 构建 dist/（zh + en）
10. 本地抽查 → git commit + push main   # GitHub Pages 自动发布
11. Trae 站点 redeploy（见发布手册/部署脚本）
```

字段坑备忘：

- `usage.deps` 必须是数组；`standards.scene` 必须是数组。
- HF collection URL 放 `links.site`；`links.huggingface` 必须是 `/datasets/` 前缀的仓库地址。
- 机构未知时用「详见论文」诚实占位，不要编造。
- 上游仓库删除/改名：核实后更新链接或标记 `type: "closed"`，并在 changelog 记录。

## 节奏

### 每周（约 30 分钟）

1. `node scripts/newsletter-draft.cjs` 生成周报草稿（git log + changelog + 博客）。
2. 人工审核草稿：核对来源、补充行业动态（每条附一手来源）。
3. 发布周报（邮件列表 / 公众号，渠道待定）；存档自动同步到 `/newsletter/`。

### 每月（约 2 小时）

1. CI 自动巡检：`.github/workflows/audit.yml` 每月 1 日跑 validate + audit，结果开/更新 GitHub Issue「月度内容巡检」。
2. 处理 Issue：优先补「无任何外链」条目；抽查老条目官方仓库是否仍在维护。
3. `node scripts/validate.cjs --links` 全量链接健康检查（HF 超时多为网络限制，需换网络复核，不要误判死链）。
4. 行业检索补新：关注四足 / 人形全身 / 决策推理 / 人类视频四类覆盖缺口；竞品（OpenBot.ai / RoboAtlas）动态对照。
5. 竞品与行业重大变化写入博客（深度文章须带可验证来源）。

### 每季度

1. 回顾定位：内容权威 + 轻工具，纯公益（不加付费/广告/咨询）。
2. 检查战略假设是否失效（如「无直接竞品」曾在 2026 下半年被推翻）。

## 可选配置

### 统计埋点

创建 `docs/analytics.html`，粘贴统计片段（推荐 Umami Cloud 免费层或百度统计，隐私友好、免费）。构建时自动注入所有页面 `<head>`；文件不存在则不加载任何统计。

### 订阅表单

默认 `/newsletter/` 使用 mailto + RSS + GitHub Watch 引导。接入邮件服务（Buttondown / Mailchimp 免费层）后，创建 `docs/newsletter-form.html` 粘贴表单片段，构建时自动替换默认订阅框。

## 关键脚本一览

| 脚本 | 作用 |
|---|---|
| `scripts/migrate.cjs` | JSON → SQLite 回灌（`--force` 重建） |
| `scripts/export.cjs` | SQLite → JSON 导出（往返校验） |
| `scripts/score.cjs` | 五维质量评分（规模/多样性/标注/文档/开放性，社区维度待采集） |
| `scripts/validate.cjs` | 字段/词表/跨语言校验；`--links` 加链接健康检查 |
| `scripts/scan-fiction-risk.py` | 元数据完整度风险评分 |
| `scripts/embed.cjs` | AI 搜索嵌入索引（需 DASHSCOPE_API_KEY） |
| `scripts/audit.cjs` | 陈旧度/完整度巡检报告（只读 JSON，CI 安全） |
| `scripts/newsletter-draft.cjs` | 周报草稿生成（人工审核后发布） |
| `build.cjs` | 静态构建（zh + en，sitemap/canonical/JSON-LD） |
