# Superdata RobotAI — 具身智能数据集导航

> 全球具身智能、机器人、人形机器人数据集情报站

🌐 **线上地址**: [superdata-robotai.com](https://superdata-robotai.com)

## 项目简介

专注收录全球具身智能、人形机器人、机械臂、移动机器人数据集情报。只做信息汇总与申请导航，助力算法研发。

- 📊 收录 **167** 个数据集
- 📐 收录 **41** 个数据标准与评测基准
- 🏆 **10 个 Benchmark 排行榜**（LIBERO / CALVIN / Meta-World / VLABench / RoboTwin / EmbodiedBench / LIBERO-Plus / RoboChallenge / BEHAVIOR-1K / GM-100），335 条模型排行数据
- 🧠 **AI 论文知识库** — 152 篇学术论文全文嵌入，AI 助手可回答方法论级问题
- 🔧 收录 **19** 个工具与平台
- 🤖 覆盖 **6** 大机器人类型：人形机器人、机械臂、移动机器人、四足机器人、触觉传感、灵巧手
- 🎯 覆盖 **13** 种任务类型：操作、家居、装配、交互、抓取、动作捕捉、运动控制、导航、物体交互、人机交互、康养护理、人类操作、语言推理
- 🏷️ 热门标签：世界模型、RLDS、遥操作、VLA、大规模、可供性 等
- 🏛️ 数据来自 **140** 个全球顶级研究机构

## 功能特性

- **AI 语义搜索** — 全站右下角 🔍 浮动搜索，自然语言输入，百炼 text-embedding-v4（2048 维）+ 关键词加权混合检索
- **反向推荐** — 🎯 6 步配置向导（任务→机器人→模态→场景→VLA→获取），加权打分推荐 Top 8，6 个快捷预设，结果附训练配方（usage.load + 依赖 + 格式）
- **VLA 框架兼容性** — 标注 11 大 VLA 框架（π0、π0.5、OpenVLA、GR00T 1.7、LingBot-VLA、WALL-OSS、Qwen-Robot、Octo、RT-2、RDT-1B、ACT），数据集详情页和列表页直观展示
- **五维质量评分** — 规模/多样性/标注质量/文档完整度/开放性自动评分（社区维度待采集），详情页评分卡附得分依据，列表页支持质量分排序
- **Benchmark 排行榜** — 🏆 10 个标准 benchmark 独立排行榜，335 条模型排行数据可溯源，支持模型排名和训练集排名双模式
- **论文知识库** — 🧠 152 篇学术论文全文嵌入 AI 助手，回答方法论、实验设计、技术细节等深度问题
- **数据集详情页** — 每个数据集独立页面，含信息卡片、VLA 兼容性、Benchmark 评测、Schema 图、传感器规格、BibTeX 引用、相关推荐
- **数据集对比** — 多选横向对比（最多 4 个），高亮差异字段
- **侧边栏筛选** — 280px 左侧筛选面板（机器人类型/任务/开放程度/热门标签），右侧列表展示，桌面端含 VLA 兼容列
- **数据标准页** — 41 个行业标准/评测基准，每条含 RFC 2119 规范性要求（MUST/SHOULD/MAY），表格/卡片双视图
- **工具/平台** — 19 个仿真平台、物理引擎、训练框架、可视化工具，侧边栏按工具类型筛选
- **技术博客** — 11 篇深度文章：2026 下半年行业变局 / VLA 生命周期综述解读 / 数据采集工业化 / AstraBrain-WBC 小脑 GPT 模型 / Qwen-Robot 矩阵解析 / 7 天 VLA 实战 / AI 搜索实践 / GR-1 测评 / UniACT 解析 / 具身智能落地三支柱方法论，RSS 订阅
- **订阅周报** — `/newsletter/` 订阅入口（邮件 + RSS + GitHub Watch）与自动存档（博客 + 数据更新动态）；`scripts/newsletter-draft.cjs` 生成周报草稿，人工审核后发布
- **英文站** — 全站英文版（`/en/`），中/EN 一键切换
- **评论区** — 基于 giscus + GitHub Discussions
- **可持续维护** — `docs/MAINTENANCE.md` SOP + `scripts/audit.cjs` 陈旧度巡检 + 月度 CI 自动巡检 Issue；可选统计埋点（`docs/analytics.html` 注入）

## 项目结构

```
embodiedai-datasets/
├── src/
│   ├── partials/
│   │   ├── head.html              #   全局 CSS、字体
│   │   ├── navbar.html / navbar-en.html
│   │   ├── footer.html / footer-en.html
│   │   └── search-widget.html     #   AI 搜索浮动组件
│   └── pages/
│       ├── index.html             #   首页
│       ├── datasets.html          #   数据集列表（侧边栏筛选）
│       ├── dataset-detail.html    #   数据集详情
│       ├── standards.html         #   数据标准列表
│       ├── standard-detail.html   #   标准详情
│       ├── tools.html             #   工具/平台列表
│       ├── tool-detail.html       #   工具/平台详情
│       ├── submit.html            #   提交页
│       ├── blog.html / blog-detail.html
│       ├── formats.html           #   格式全景图
│       ├── newsletter.html        #   订阅周报
│       └── standard-proposal.html #   标准草案
├── docs/data/                          # JSON 数据（编辑入口，migrate 同步至 SQLite）
│   ├── datasets.json / datasets.en.json       # 157 个数据集
│   ├── standards.json / standards.en.json     # 41 个标准
│   ├── tools.json / tools.en.json             # 19 个工具
│   └── blog.json                              # 博客文章
├── docs/MAINTENANCE.md                 # 维护 SOP（编辑流程/节奏/防虚构纪律）
├── data/
│   └── embodiedai.db                    # SQLite 数据库（由 JSON 回灌同步）
├── scripts/
│   ├── embed.cjs                 #   嵌入生成脚本（百炼 text-embedding-v4）
│   ├── embed-papers.cjs          #   论文嵌入生成
│   ├── extract-papers.py         #   论文 PDF 全文提取
│   ├── validate.cjs              #   数据校验（JSON schema / 必填字段 / 跨语言一致性 / URL）
│   ├── scan-fiction-risk.py      #   AI 虚构数据风险扫描
│   ├── normalize.cjs             #   数据规范性清洗
│   ├── migrate.cjs               #   JSON → SQLite 迁移
│   ├── export.cjs                #   SQLite → JSON 导出
│   ├── score.cjs                 #   五维质量评分
│   ├── audit.cjs                 #   陈旧度/完整度巡检报告
│   ├── newsletter-draft.cjs      #   周报草稿生成
│   └── schema.sql                #   数据库 DDL
├── .github/workflows/
│   ├── deploy.yml                #   GitHub Pages 部署
│   └── audit.yml                 #   月度内容巡检（自动开 Issue）
├── fc/
│   ├── index.js                  #   阿里云 FC 搜索后端
│   ├── package.json
│   └── embeddings.json           #   预计算嵌入索引
├── build.cjs                     #   构建脚本（零依赖）
└── dist/                         #   构建输出
```

## 数据格式

### 数据集 (datasets.json)

```json
{
  "id": "dataset-id",
  "name": "数据集名称",
  "institution": "机构",
  "scale": "数据规模",
  "robotType": ["人形机器人"],
  "task": ["操作"],
  "modality": ["RGB", "深度", "动作"],
  "tags": ["世界模型", "遥操作", "RLDS"],
  "type": "open",
  "links": { "official": "...", "paper": "..." },
  "description": "详细描述",
  "license": "CC BY-NC-SA 4.0",
  "year": 2025,
  "vlaCompatible": ["pi0", "openvla"],
  "quality": {
    "collection": "遥操作采集",
    "annotation": "人工标注",
    "realWorld": "真机实测",
    "hasSplit": true
  },
  "citation": { "year": 2025, "venue": "arXiv" },
  "github": "...",
  "huggingface": "..."
}
```

| 字段 | 说明 |
|------|------|
| `type` | `open` / `partial` / `apply` / `closed` |
| `tags` | 自由标签，用于热门标签筛选和 AI 搜索 |
| `quality.collection` | 采集方式：遥操作采集 / 仿真生成 / 多源聚合 |
| `quality.annotation` | 标注质量：人工标注 / 自动标注 |
| `quality.realWorld` | 真机占比：真机实测 / 仿真 |

## 技术栈

- **构建**: Node.js 原生脚本，零 npm 依赖
- **前端**: 纯 HTML + CSS + 原生 JavaScript，无框架
- **搜索**: 百炼 text-embedding-v4 (2048-dim) + 阿里云函数计算 FC
- **评论**: giscus（基于 GitHub Discussions）
- **字体**: Google Fonts — Noto Sans SC + Inter
- **托管**: GitHub Pages

## 提交数据集

- 📧 邮箱：embodisets@163.com
- 🐙 GitHub Issues：[提交 Issue](https://github.com/locusinger159/embodiedai-datasets/issues/new)
- 🔀 Pull Request：直接编辑 `docs/data/datasets.json`

## 版本记录

### v2.24 (2026-12-13)

- 📊 **数据集 162→167** — 新增 5 条 10-12 月发布的数据集，均经 arXiv + HuggingFace API 双向核实：ArmnetBench v0.1（Armnet，3,718 条真机 episode 含 73% 失败），UMI-Live（Yale/CMU/UPenn/Harvard，3,255 条双臂 episode），HumanoidDojo（2,800 条人形全身示教，12-07 提交），ZEGO（Zetta Tech，511 万条第一视角片段 / 39,400 小时），SiGNgapore（NUS，456 场景指示牌导航）
- 🆕 **列表「最新收录」** — 侧栏新增筛选，按条目 `addedAt` 统计近 90 天入库（当前 9 条）；列表与卡片视图对新增条目显示 NEW 徽标
- 🔀 **同年内按入库时间倒序** — 默认「时间 ↓」排序在同一年内以 `addedAt` 作次级排序，新数据集不再沉到列表末尾
- 🧹 **清除筛选补全** — 修复「清除」按钮未重置采集方式与最新收录的问题
- ✍️ **新博客** [2026 年末具身数据集盘点](docs/data/blog.json) — 失败轨迹、人形全身、第一视角规模化三条路线 + 选型四问

### v2.23 (2026-12-07)

- 📊 **数据集 157→162** — 缺口扩张新增 4 条（一手来源验证）：THÖR-MAGNI（Örebro，人机共存动作捕捉，CC BY 4.0 / Zenodo）、RoboSpatial（OSU × NVIDIA，空间推理，CVPR 2025 Oral）、BOP-Ask（NYU × NVIDIA，物体交互推理，CVPR 2026）、QUARD（西湖大学，四足多任务 VLA，ECCV 2024）；四足 4→5、语言推理 1→4、人机交互 2→3
- 🧾 **usage.load 补全 9 条** — behavior-1k / Ego-Exo4D / EPIC-KITCHENS-100 / YouCook2 / AMASS / LAFAN1 / Something-Something V2 / RoboMimic / RoboTurk，均按官方文档或仓库核实
- 🔍 **月度体检** — 抽查 14 条老条目官网存活：全部在线（RLBench / CALVIN / LIBERO / GraspNet / RH20T / ALOHA 等 GitHub 仓库经 API 核实未归档）；无失效链接需处理

### v2.22 (2026-12-04)

- ✂️ **去冗余** — 首页删除 H1 上方「Dataset index · N entries」小字、目录预览底部「Standards · Benchmarks · Tools」行、两个 section 眉标；博客区标题「动手实践与深度解析」→「技术博客」（英文 Technical blog）
- 📐 **留白与对齐** — 列表页 hero 上内距 88→52px（移动端 36px）；详情页容器 1360→1080px，正文解除全局 `p{max-width:70ch}` 限制铺满（根因：段落限宽 630px 导致右侧空白）；订阅页弃用博客双栏容器、存档卡片改独立网格，消除错位与多余 80px 间距
- ⭐ **质量分进列表** — 数据集表格新增「质量分」列（Quality），卡片视图新增分数徽标
- ↕️ **表头点击排序** — 名称/机构/发布时间/质量分表头可点，切换升降序并显示箭头（aria-sort），与下拉排序联动
- 🛡 Hero 数字动画兜底（rAF 被节流时强制写终值）

### v2.21 (2026-12-04)

- 🎨 **UI 装潢（UICraft 评审驱动，P1–P3 全清）** — 详情页吸顶锚点 TOC（mono 编号）；列表机构列限宽省略+悬停全名；热门标签渐进披露（top 8 + 展开/收起）；克制 scroll reveal + hero 统计 count-up（尊重 reduced-motion、无 JS 全可见）；表格行新增显式「详情/Details」操作项；分页 15→20/页
- 🔤 **中文排版升级** — 自托管 Noto Sans SC 子集（400/500/600，按站内用字子集化共 ~656KB，缺字回退系统 CJK）；再生脚本 `scripts/subset-noto.py`；--ink-muted 对比度 4.51→~4.8
- 📱 **移动端补语言切换**（<900px 原先无法切换中/EN）；blog-card 冲突死规则清理
- 🐛 修复：标签展开按钮函数名错误；standards 页 i18n 变量误用致列表瘫痪（施工期发现并修复，jsdom 运行时复测三列表页全绿）

### v2.20 (2026-11-29)

- 📊 **数据集 148→157** — 新增 9 条（全部一手来源验证）：EgoSuite-Open100K（光轮 × HF，100k 小时 Ego）、HiFi-UMI-2K（Simple AI，2k 小时 UMI）、EgoInfinity（Rice，web 视频→4D 数据引擎）、RoboCap LiDAR-100（BitRobot × 速腾，CoRL 2026）、RoboCap-10k（10k 小时 11 国）、Quad Imaginarium（四足）、MobileVLA-CoT（北大，四足决策推理）、UniBot-V1 Challenge（宇树 160h）、UnifoLM-R1-Dex1（宇树 R1 双臂）
- 📐 **标准 38→41** — 新增 RoboUniverse-10K（Einsia，10807 个 Real2Sim 环境）、RoboDojo（仿真-真机统一评测）、LocoMuJoCo（全身控制模仿学习基准，2026 升级版）
- 🔧 **工具 18→19** — 新增 Unilab（清华 AIR，分钟级人形 RL 训练）；LeRobot 强化「事实格式标准」地位；Isaac GR00T 平台更新至 1.7
- 🔄 **既有条目更新** — AGIBOT WORLD 第四期具身推理（10-22，首批 150h，九类逻辑推理场景）、RoboMIND 全球下载破 5000 万（10-29）、UnifoLM-WBT 2026-11-24 新版（LeRobot v3 + 三种末端）、GR00T N1 数据集条目更新至 GR00T 1.7 生态
- 🤖 **VLA 阵容 7→11** — 新增 π0.5 / LingBot-VLA / WALL-OSS / Qwen-Robot；GR00T N1 标签更新为 GR00T 1.7（Apache-2.0 可商用）；筛选 chips / 详情 badge / 反向推荐同步
- 🧮 **五维质量评分（旗舰功能）** — `scripts/score.cjs` 自动计算规模/多样性/标注/文档/开放性（社区维度透明标注待采集），详情页评分卡 + 列表质量分排序，每个维度附得分依据
- 🍳 **训练配方** — 反向推荐结果卡新增折叠区：usage.load 代码 + 依赖 + 格式提示
- 📝 **博客复活（8→11 篇）** — 《2026 下半年具身智能变局：机器人进入「打工期」》《VLA 的下一站：从生命周期综述看「可控性与统一」》《数据采集工业化：人类视频如何变成机器人燃料》，全部外链逐一核实（信通院报告 PDF / 新华网 / arXiv / 官方博客）
- 🧹 **存量内容体检** — 8 个高风险条目经 HF meta/官方页一手核实后补全修正（红夹爪任务实为相机安装、积木堆叠仓库更名 Dex3、Z1 本体类型修正、G1/Z1 末端与相机配置、UnifoLM-R1-Dex1 五仓库规模、Kine2Go 引用）；G1 双臂抓取仓库 404 失效标记 closed 并移除死链
- 🔧 **管线修复** — SQLite 回灌同步（db 136→157 与 JSON 一致）；明确 JSON 为编辑入口 → migrate → validate → build 流程；build dist 清理修复 macOS ENOTEMPTY 竞态
- 📬 **运营基础设施** — `/newsletter/` 订阅页（邮件 + RSS + GitHub Watch，存档自动生成）；`scripts/newsletter-draft.cjs` 周报草稿；`scripts/audit.cjs` 陈旧度巡检；`.github/workflows/audit.yml` 月度 CI 巡检 Issue；`docs/MAINTENANCE.md` 维护 SOP；可选统计埋点（`docs/analytics.html` 存在即注入 head）
- 🧭 **定位更新** — 战略重心「内容权威 + 轻工具」，保持纯公益；差异化守住「中文深度 + 决策证据 + 可信溯源」（对照 OpenBot.ai / RoboAtlas）

### v2.19 (2026-11-22)

- 🎨 **全站视觉重构（unslop / 研究目录方向）** — 瓷白底 + 墨色文字 + 深海军蓝强调色；IBM Plex Sans / IBM Plex Mono + Noto Sans SC；4px 网格、发丝线、小索引标签签名；移除光晕、渐变文字、粒子、emoji 图标与循环动画
- 🏠 **首页重做** — 发光机器人 Hero 改为真实数据集目录预览（4 条真实条目）；6 个能力卡改为线图标与具体文案
- 📄 **全站模板重做** — 数据集 / 标准 / 工具列表与详情、排行榜、格式全景、博客、提交、反向推荐、标准草案、AI / 搜索抽屉、页脚
- 📱 **移动端修复** — 汉堡菜单、筛选单列、详情 / 推荐 / 提交不再横向溢出；浮动工具栏移动端改为图标按钮
- 🌐 **英文站补全** — 新增 `index-en.html`；内部链接自动加 `/en/` 前缀；列表 / 详情 / 工具栏 UI 标签英文化（内容翻译仍待补）
- 📊 **格式全景修复** — 改用 `dataFormatDetail` 并归一化存储 / 传感器类别：148 数据集、10 类存储、11 类传感器、43% 标准格式
- 🧭 **最终配色** — Porcelain / Ink Navy：页面 `#F6F7F8`、卡片 `#FFFFFF`、墨色 `#121417`、强调色 `#1E3A8A`
- 🧱 **顶栏 / 页脚** — 移除滚动变深脚本；导航始终瓷白，页脚改为浅灰瓷白；深墨只保留给代码块与 Schema
- 🧹 **细节清理** — 排行榜卡片 raw `**`、开放状态双点、空 href、对比栏 layout 动画、搜索面板移动端换行
- 🚀 **已部署** — 2026-11-22 上线：https://superdata-robotai.com/

### v2.18 (2026-11-22)

- 🔗 **链接治理** — 清理全部死链/停靠域名/Google Sites 登录墙：RoboMIND 官网、ETRI-Activity3D、100DOH、Gibson、BDDL、RoboTwin、HomeRobot、RLBench、HYDRA、AUTOLab UR5、FANUC、Cable Routing、MIME、ACRONYM 等；21 个仅有 HF/GitHub 仓库的数据集补齐 `links.site`
- 🧾 **引用纠错** — 修正 11 处 bibtex/论文错配：BridgeData V2 的 paper 曾指向 3D Diffusion Policy；FANUC 条目引用 HyperNeRF、MIME 引用另一篇同名论文、RoboTurk/RH20T/FurnitureBench/ManiWAV/RoboVQA 等 arXiv ID 均指向无关论文；AUTOLab/FANUC 改为真实的 2023 数据集引用
- 🐛 **详情页链接渲染修复** — v2.15 字段改名后 `build.cjs` 仍读 `links.official`，导致所有数据集「官方网站」按钮 href 为 undefined；`links.github`/`links.huggingface` 也未被渲染；同步修复工具页链接与排行榜空 href
- ✅ **验证增强** — `validate.cjs --links` 支持 `HTTPS_PROXY`（走 curl），本地可完整跑通；CI 新增 `href=""` / `href="undefined"` 检查；全站 391 个外链 0 死链、0 超时、0 警告
- 📊 **README 对账** — Benchmark 排行榜 12→10（以实际生成页面为准，补上 BEHAVIOR-1K / GM-100，移除无页面的 RLBench / SimplerEnv / FurnitureBench / LIBERO-PRO）

### v2.17 (2026-10-13)

- 📊 **数据集 136→148** — 收录 12 个 2026 新发布数据集：Daimon-Infinity（戴盟 × DeepMind 触觉 VTLA）、PrimeBot XR-2 双臂 1500h、HiPHI（诺亦腾 600h 人体运动）、R2RI（机器人-机器人交互）、HapTile（触觉 VTLA）、Spa-Bench、MachEmbodied-Dex1.0（理想汽车）、EmbodiedCLBench（北大）、Humanoid-OmniOcc、EmbodiedSWE、DuoBench、UBTECH 挑战赛数据集
- 🔗 **数据集 ↔ 标准交叉引用回补** — 80 个数据集补齐 `standards[]`（此前 0/136），25 个标准重建 `datasetIds[]` 并重算 `datasetCount`；依据为 OXE 官方成员清单 + dataFormat 布局证据 + 描述显式提及，宁缺毋滥不做模糊匹配
- 🧹 **重复标准合并** — Meta-World 标准去重（删除 stub 版，保留完整版），39→38
- 🔧 **全站数字对账** — README 机器人类型 8→6、任务 18→12、机构 77→116、论文 137→152 等全部校正

### v2.16 (2026-07-07)

- 📊 **数据集 121→136** — 从 5 篇综述论文中验证收录 14 个新数据集（TFDS 小型操作 7 个 + 轨迹 3 个 + 抓取 4 个）+ Kine2Go（Unitree Go2 四足运动学数据集）
- 📐 **数据标准 33→39** — 新增 HomeRobot / ManipulaTHOR / BiGym / HumanoidBench / HumanoidGen / GM-100
- 🏷️ **侧边栏大整理** — 标签 130+→36，新增「采集方式」筛选器（遥操作/仿真/Ego/动捕/UMI/多源），机器人类型去掉仿真/通用，任务类型去掉纯感知
- 📡 **quality.collection 规范化** — 34 种自由文本变体 → 6 个标准值
- 📝 **5 篇综述论文入库** — 具身 AI 综合综述(2407.06886)、ARIO 标准(2408.10899)、机器人操作综述(2510.10903)、数据评估(2511.09119)、RoboMIND 2.0(2512.24653)

### v2.15 (2026-06-25)

- 🗄️ **SQLite 数据库管理** — JSON→SQLite 迁移，`data/embodiedai.db` 为唯一数据源，6 张表 + changelog 变更追溯，Node.js 内置 `node:sqlite` 零依赖
- 🏆 **Benchmark 排行榜扩充** — 6→12 个：新增 VLABench / RoboTwin 2.0 / Meta-World / LIBERO-Plus / LIBERO-PRO / RoboChallenge，335 条模型排行数据，支持 `rankBy: model` 模式
- 🏷️ **数据规范性治理** — 定义 `docs/SCHEMA.md` 标准字段规范，许可证统一为 SPDX 标识符（22→13 种），`org→institution` / `desc→description` / `official→site` 字段名跨实体对齐，`dataFormat` 类型统一为 string
- 📐 **数据标准扩充** — 23→28 个：新增 ManiSkill3 / BDDL / PDDL / LIBERO-Plus / LIBERO-PRO / VLABench / RoboTwin / RoboChallenge，移除 DROID（非标准），合并 OpenUSD+USD
- 🎛️ **导航栏优化** — 「全部数据集」→「数据集」，提交入口移入数据集页面

### v2.14 (2026-06-24)

- 🎨 **UI 全面视觉升级** — Hero 区域 Mesh 渐变光球 + 点阵纹理替代旧粒子动画，首页 feature 卡片带序号角标 + 彩色顶条 + stagger 逐帧渐入
- 🏃 **合作机构跑马灯** — 底部机构列表改为无限滚动，hover 暂停，两侧渐变遮罩
- ⬆️ **返回顶部按钮** — 左下角固定按钮，滚动 >500px 出现，IntersectionObserver 驱动渐入动画
- 🧭 **Navbar 增强** — 毛玻璃 saturate 强化 + 滚动背景加深脚本集中化（从 10 个页面收敛到 footer 单处）
- 📄 **详情页微交互** — 信息卡片 + 相关数据集卡片 hover 渐变顶条，changelog 时间轴渐变色 + 首节点脉冲动画
- ♿ **无障碍支持** — `prefers-reduced-motion` 媒体查询，尊重系统动画偏好
- 🧹 **代码清理** — 删除 10 个页面中的重复内联 navbar 脚本、旧粒子动画 CSS 残留、未使用 CSS 变量、废弃 partners-grid 样式

### v2.13 (2026-06-22)

- 🧠 **论文知识库** — 152 篇数据集论文全文嵌入，AI 助手升级为 Expert Agent。支持方法论级问答（「π0 用什么架构？」「ALOHA 动作空间多大？」），知识壁垒：fork 站拿不到论文库
- 🏆 **Benchmark 体系优化** — 5→6 个（新增 EmbodiedBench / MLLM 大脑层评测），35→61 条记录。清理 6 条不可溯源数据，全部 100% 论文可溯源
- 🗑️ **数据质量治理** — 修复 35 个错误 arxiv 论文链接，删除 2 个 AI 虚构数据集（T-Diffusion Data / DAMO-SOLO），累计删除 5 个虚构条目
- 🐛 **AI 助手多轮对话修复** — 解决 context overflow 导致 HTTP 500 的问题
- 📝 **AstraBrain-WBC 博客** — 人形机器人「小脑」GPT 模型深度解析

### v2.12 (2026-06-21)

- 🏆 **Benchmark 排行榜** — 独立 `/benchmarks/` 页面，导航栏新入口「排行榜 / Leaderboards」。首期收录 5 个 benchmark（LIBERO / CALVIN / SimplerEnv / RLBench / FurnitureBench），12 条精确数据来自 OpenVLA Table 12
- 📐 **数据标准 20→22** — 新增 SimplerEnv 和 FurnitureBench 评测标准
- 🔒 **LICENSE** — 数据 CC BY-NC-SA 4.0（署名-非商业-相同方式共享），代码 AGPL-3.0（Copyleft），页脚加版权声明
- 📝 **首页核心优势重写** — 6 卡片升级：VLA 兼容性 / 反向推荐 / AI 助手 / 96 数据集 / 多维筛选 / 22 数据标准

### v2.11 (2026-06-19)

- 📊 **+29 数据集** — 63→92：从社区 Awesome List 和行业表格中查漏补缺
  - **Tier 1（10 个）**: Language Table、Furniture Bench、VIMA、QT-Opt、Stanford HYDRA、TidyBot、Columbia PushT、DobbE、ALFRED、BEHAVIOR-1K — VLA 训练/评测高频引用
  - **Tier 2（12 个）**: CMU Play Fusion、NYU Franka Play、Berkeley Autolab UR5、Berkeley Fanuc Manipulation、Berkeley Cable Routing、CMU Stretch、RoboTurk、RoboMimic、MIME (CMU)、ManiWAV、RoboTwin 2.0、RoboVQA — 多数为 OXE 成员
  - **Tier 3（7 个）**: Something-Something V2、YouCook2、100DOH、EPIC-KITCHENS-100、Assembly101、Motion-X、Ego-Exo4D — 人类操作数据，新增「人类操作」任务类型（16→17）
- 🧠 **VLA 框架兼容性** — 新增 `vlaCompatible` 字段，标注 7 大 VLA 框架（π0, OpenVLA, GR00T N1, Octo, RT-2, RDT-1B, ACT），数据集详情页 badge + 列表页标签
- 🎯 **反向推荐系统** — `/recommend/` 页面，6 步配置向导 + 6 个快捷预设 + 6 维加权打分，数据集列表页横幅入口
- 📐 **数据标准补全** — 新增 Motion-BIDS 标准，BEHAVIOR-1K 关联 behavior-1k 标准（19→20）
- 🐛 **修复** — robotType 中英文混用问题统一（arm→机械臂, mobile→移动机器人），筛选器无重复项

### v2.10 (2026-06-17)

- 🏥 **康养护理数据集** — 新增 6 个数据集（57→63）：OpenRoboCare（Cornell 专业护理演示）、ETRI-Activity3D-LivingLab（韩国 55 种老年日常动作）、KFall（KAIST 跌倒前检测 IMU）、EC-AR（郑州大学 养老动作识别）、MedMassage-12K（中科院 穴位按摩 VLM）、CeTI-Age-Kinematics（TU Dresden 老年运动学），新增「康养护理」任务类型
- 🗑️ **删除 RoboNat** — AI 虚构数据集（论文 arxiv 2409.00001 指向脑瘫检测 XAI 论文），与 FMTC/OCRL 同为第三例虚构
- 📅 **年份字段补全** — 全部 63 个数据集添加显式 `year` 字段（2017-2026），修复数据集列表年份排序 bug
- 🔍 **防虚构体系** — 新增 `validate.cjs`（6 大校验项：JSON schema / 必填字段 / 跨语言一致性 / 年份覆盖 / 受控词汇 / URL 格式）和 `scan-fiction-risk.py`（多维度 AI 虚构风险扫描），三层防御写入项目约定
- 📝 **Qwen-Robot 博客** — 阿里首个具身大模型矩阵深度解析（Manip + Nav + World），含与 GR00T 横向对比
- 🐛 **修复** — HuggingFace `/datasets/` 前缀缺失、OpenLET 下载链接夹带中文、数据集列表排序下拉框映射错误

### v2.9 (2026-06-08)

- 💬 **AI 助手 Phase 2** — DeepSeek V4 Flash 驱动，检索结果注入 system prompt 生成结构化推荐。双按钮入口（💬AI 助手 + 🔍搜索），右侧抽屉面板，多轮对话 + 引用来源
- 💻 **全部数据集快速上手** — 59 个数据集补充 `usage` 字段（加载代码/依赖库/预处理说明），`dataFormat` 扩展 layout/index/format
- 📝 **GR-1 数据生态深度测评** — 三数据集横向对比（ActionNet/NVIDIA 仿真/GR00T N1），实战选型指南
- 🔧 **工具教程模块** — 18 个工具各含快速开始命令、依赖包列表、外部教程链接
- 🎨 **工具详情页与数据集页对齐** — 统一 CSS 布局、section-block 结构、3 列 info-grid
- 🐛 **修复** — 工具 links 缺少 section-block 包装、DOM div 闭合 bug、相关推荐算法优化（≥3 阈值 + 5 维加权）、数据集页间距统一
- 🗑️ **删除 OCRL** — 验证为 AI 虚构条目（论文链接指向量子计算论文）

### v2.8 (2026-06-05)

- 📊 **+16 数据集** — 43→59：AFUN 论文 11 个评测基准（HANDAL/3DOI/HOVA-500K/ReasonAFF/InstructPart/SceneFun3D/RoboMIND2/HOI4D/VITRA）+ BC-Z + ALOHA + InternScenes + Kairos-HomeWorld + GR00T N1 + MotionMillions + DexGraspVLA + SynGrasp-1B
- 🔧 **+7 工具** — 11→18：PyBullet、MuJoCo、Webots、Isaac Lab、Gazebo Sim、Rerun、RViz
- 🎯 **新任务分类** — 可供性分割、3D 运动预测、接触点预测、人机交互、物体交互、3D 场景理解、语义分割、语言推理
- 🏷️ **工具页改版** — robotType+task 替换为 toolType（仿真器/物理引擎/训练框架/可视化/触觉模拟），新增筛选侧边栏
- 📋 **数据标准规范性要求** — 19 个标准各含 RFC 2119 三级要求（MUST/SHOULD/MAY），引用自官方规范
- 🌳 **Schema 树重构** — 兄弟节点 `/` 渲染、observation↔action 嵌套修正、16 个数据集 schema 真实化
- 🔗 **全站链接校验** — 197 个 URL 逐一验证，修复 16 个失效，删除 FMTC（AI 虚构条目）
- 🚮 **删除 FMTC** — 验证为 Claude 4.7 生成的虚构数据集（链接不存在/论文不相关）
- 📝 **博客** — 新手 7 天 VLA 项目实战（MuJoCo + π0-3.5B + BC-Z）
- 🐛 **Bug 修复** — 工具详情页空白块、搜索框缺图标、HuggingFace `/datasets/` 前缀

### v2.7 (2026-06-03)

- 🤖 **AI 语义搜索上线** — 百炼 text-embedding-v4 (2048 维) + 阿里云 FC + 关键词加权混合检索
- 🔧 **工具/平台板块** — 11 个仿真平台、数据处理框架、可视化工具独立版块
- 🏷️ **标签系统** — 新增 `tags` 字段，热门标签筛选，清理 54→19 个核心标签
- 🎨 **侧边栏筛选布局** — 数据集 + 标准页面统一左侧筛选面板
- 🏗️ **GR-1 拆分** — Fourier ActionNet（真机）+ NVIDIA GR-1 仿真 两个独立条目
- 🔄 **AgiBot World → AGIBOT WORLD 2026** — 全面重写（G2 平台、两阶段发布）
- 🆕 **UnifoLM-WBT** — 宇树 G1 全身遥操作数据集（340h, 189 万轨迹）
- 📝 **描述格式化** — 全部 43 数据集 + 19 标准 + 11 工具重构（段落/加粗/链接）
- 🎯 **品牌更名** — EmbodiedAI Datasets → Superdata RobotAI
- 📰 **技术博客** — AI 语义搜索技术实践文章
- 🐛 **Bug 修复** — SoftManip 删除、TacTip/RealSource 链接更新、TactileToolbox→PyTouch

### v2.6 (2026-06-02)

- 🧹 数据集清理：删除 14 个闭源占位条目
- 🗃️ 新增 6 个数据集：DROID、MimicGen、RoboCasa、ARNOLD、RoboNet、Ego4D
- 📅 数据集列表新增「发布时间」字段

### v2.5 (2026-06-02)

- 🗃️ 新增 OXE-AugE、Galaxea GOD 数据集
- 🔧 精简语言切换控件

### v2.4 (2026-06-01)

- 🌐 英文站上线（`/en/`）
- 📝 技术博客板块 + RSS
- 📊 数据格式全景图

### v2.3 (2026-05-29)

- 🗨️ giscus 评论区、数据集对比、数据质量标签

### v2.2 (2026-05-29)

- 📄 数据集详情页、数据标准页面

### v2.1 (2026-05-29)

- 🎨 统一深色主题、新增「数据标准」导航

### v2.0 (2026-05-28)

- 🏗️ 从 VitePress 迁移到纯静态 HTML

### v1.x (2026-05-26)

- 🚀 基于 VitePress 的初始版本

## 许可证

- **数据**（datasets.json / standards.json / tools.json / blog.json）：[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) — 署名-非商业-相同方式共享
- **代码**（build.cjs / scripts / src）：[AGPL-3.0](https://www.gnu.org/licenses/agpl-3.0.html) — 任何使用（含商业）必须开源衍生作品
- **数据集本身**：版权归原机构/作者所有，本项目不托管任何数据集下载

简要说明：你可以免费使用本站数据和代码进行非商业研究，但必须注明来源。商业使用须获得授权。

## 联系方式

- 📧 邮箱：embodisets@163.com
- 🐙 GitHub：[locusinger159/embodiedai-datasets](https://github.com/locusinger159/embodiedai-datasets)
