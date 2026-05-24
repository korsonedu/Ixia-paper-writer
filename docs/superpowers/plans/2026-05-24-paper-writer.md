# Paper Writer Skill 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 创建一个中文学术论文写作辅助 Claude Code skill，包含6个模块（苏格拉底对话、深度检索、智能审稿、去AI味、风格学习、格式检查）。

**Architecture:** 主 SKILL.md 定义流程控制和6模块概要，5个 reference 文件存放各模块的详细规则和内容。reference 文件按需加载，保持主文件精简。

**Tech Stack:** Claude Code Skill（Markdown + YAML frontmatter），WebSearch API（模块2），Agent 工具（模块3多Agent审稿）

---

## 文件结构

```
/Users/eular/Desktop/IxiaWriting/paper-writer/
  SKILL.md                       # 主流程 + 6模块概要 + 调用规则
  references/
    socratic-questions.md        # 模块1：人文学科研究问题的问题库与追问策略
    anti-ai-patterns.md          # 模块4：中文AI味表达模式库 + 替换策略
    review-dimensions.md         # 模块3：三个审稿Agent的维度清单和提示词
    style-analysis-guide.md      # 模块5：风格特征提取方法论
    format-specs.md              # 模块6：各引用格式的检查规则
```

---

### Task 1: 创建目录结构

**Files:**
- Create: `paper-writer/` 目录
- Create: `paper-writer/references/` 目录

- [ ] **Step 1: 创建目录**

```bash
mkdir -p /Users/eular/Desktop/IxiaWriting/paper-writer/references
```

- [ ] **Step 2: 验证目录存在**

```bash
ls -la /Users/eular/Desktop/IxiaWriting/paper-writer/references/
```

Expected: 空目录，无报错

---

### Task 2: 创建 references/socratic-questions.md（模块1）

**Files:**
- Create: `paper-writer/references/socratic-questions.md`

**Spec reference:** 模块1 — 苏格拉底对话，问题维度表、追问策略、终止条件、研究问题卡片模板

- [ ] **Step 1: 写入文件**

写入 `paper-writer/references/socratic-questions.md`，内容需包含：

1. **文件头**：说明这是模块1的参考文件，供 SKILL.md 按需加载
2. **追问策略总则**：
   - 对话式追问，不是独立问题列表
   - 每个问题基于用户上一个回答深入
   - 面向高校教师/研究员，不问基础问题
3. **六个问题维度**（完整展开，每个维度3-5个具体问题）：
   - 研究缺口：现有文献哪里不够？哪个论证环节薄弱？
   - 核心张力：你的观点和主流观点的冲突？如果X学者听到你的论点会怎么反驳？
   - 理论锚点：你站在哪个理论传统上？分析框架借鉴了谁？
   - 文本/材料：核心证据是什么？打算用哪些作品/史料？
   - 边界条件：结论在什么范围内成立？对哪些时期/类型适用？
   - 贡献定位：填补了什么空白？审稿人最可能从哪个角度质疑？
4. **终止条件**：研究问题可一句话表述 + 用户确认
5. **跳过条件**：用户已有清晰研究问题时直接跳过
6. **输出模板**：研究问题卡片（研究问题、核心论点、理论框架、主要材料、预期贡献、潜在反驳点）

- [ ] **Step 2: 验证文件**

```bash
wc -l /Users/eular/Desktop/IxiaWriting/paper-writer/references/socratic-questions.md
```

Expected: 80-150行

- [ ] **Step 3: 检查内容完整性**

确认包含：6个维度、每个维度至少3个具体问题、终止条件、跳过条件、输出模板

---

### Task 3: 创建 references/anti-ai-patterns.md（模块4）

**Files:**
- Create: `paper-writer/references/anti-ai-patterns.md`

**Spec reference:** 模块4 — 去AI味（三层审查），表达层词表、论证层模式、风格对标方法

- [ ] **Step 1: 写入文件**

写入 `paper-writer/references/anti-ai-patterns.md`，内容需包含：

1. **文件头**：说明这是模块4的参考文件
2. **第一层：表达层**
   - 套话词表（至少15个）："值得注意的是""不难发现""综上所述""在当今...的时代""具有重要意义""不可忽视""深远影响""首先...其次...最后""一方面...另一方面""可以说""某种程度上""在一定程度上""不是...而是..."
   - 每个词条附：替换建议（2-3个替代方案）
   - 替换策略：根据用户风格画像选择替代表达
3. **第二层：论证层**
   - 过度工整：论点支撑数过于一致、段落长度过于一致
   - 缺乏张力：没有承认不确定性
   - 虚假平衡："既有优点也有缺点"式无立场
   - 论证跳跃：前提到结论缺关键步骤
   - 每个模式附：识别方法 + 修改建议
4. **第三层：风格对标**
   - 与模块5风格画像的对接方式
   - 对比维度：用词、句式、论证方式
   - 输出：逐段AI味程度标注（高/中/低/无）

- [ ] **Step 2: 验证文件**

```bash
wc -l /Users/eular/Desktop/IxiaWriting/paper-writer/references/anti-ai-patterns.md
```

Expected: 100-180行

- [ ] **Step 3: 检查内容完整性**

确认包含：三层审查规则、至少15个AI味词条及替换建议、4种论证模式的识别和修改方法

---

### Task 4: 创建 references/review-dimensions.md（模块3）

**Files:**
- Create: `paper-writer/references/review-dimensions.md`

**Spec reference:** 模块3 — 智能审稿，三个Agent维度、交叉讨论规则、输出格式

- [ ] **Step 1: 写入文件**

写入 `paper-writer/references/review-dimensions.md`，内容需包含：

1. **文件头**：说明这是模块3的参考文件
2. **执行方式说明**：用 Agent 工具并行派发3个子Agent
3. **Agent A — 方法论审稿人**
   - 完整的审查清单（至少5项）：理论框架自洽性、方法-问题匹配、推理链完整性、概念精确性、分析方法适当性
   - 每项附：检查方法、常见问题示例
   - 提示词模板：包含角色定义、审查要求、输出格式
4. **Agent B — 文献审稿人**
   - 完整的审查清单（至少5项）：核心文献覆盖、反驳观点、引用准确性、综述质量、文献对话深度
   - 每项附：检查方法、常见问题示例
   - 提示词模板
5. **Agent C — 写作审稿人**
   - 完整的审查清单（至少5项）：逻辑连贯性、段落衔接、论点一致性、结论适当性、论证透明度
   - 每项附：检查方法、常见问题示例
   - 提示词模板
6. **交叉讨论规则**：
   - 意见一致→合并为强化建议
   - 意见冲突→标注为"需要作者判断的张力"
   - 按优先级排序：致命问题 > 重要建议 > 润色建议
7. **输出格式模板**：致命问题、重要建议、润色建议、审稿人分歧

- [ ] **Step 2: 验证文件**

```bash
wc -l /Users/eular/Desktop/IxiaWriting/paper-writer/references/review-dimensions.md
```

Expected: 120-200行

- [ ] **Step 3: 检查内容完整性**

确认包含：3个Agent各有完整审查清单和提示词模板、交叉讨论规则、输出格式模板

---

### Task 5: 创建 references/style-analysis-guide.md（模块5）

**Files:**
- Create: `paper-writer/references/style-analysis-guide.md`

**Spec reference:** 模块5 — 风格学习，6个分析维度、风格画像卡结构、使用方式

- [ ] **Step 1: 写入文件**

写入 `paper-writer/references/style-analysis-guide.md`，内容需包含：

1. **文件头**：说明这是模块5的参考文件
2. **输入要求**：用户提供3-5篇已发表论文（PDF或文本）
3. **6个分析维度的提取方法**：
   - 词汇偏好：如何提取高频词TOP20、偏好连接词、标志性表达
   - 句式特征：如何计算平均句长、长短句比例（<15字/15-40字/>40字分布）
   - 论证模式：如何识别引入论点方式、处理反驳方式、过渡手法
   - 引用习惯：如何计算每千字引用密度、引用位置、直接vs间接引用比例
   - 标点偏好：如何统计逗号/句号频率、分号/冒号偏好
   - 段落结构：如何计算平均段落长度、识别段落展开模式（总分/递进/对比）
4. **风格画像卡模板**：
   - 词汇表：高频词TOP20、偏好连接词、标志性表达
   - 句式统计：平均句长、长短句比例
   - 段落统计：平均段落长度、展开模式
   - 引用模式：每千字引用密度、偏好位置、直接vs间接比例
   - 论证风格：引入论点方式、处理反驳习惯、过渡手法
   - 定性描述：2-3句话概括写作"感觉"
5. **使用方式**：与模块4去AI味的对接方法

- [ ] **Step 2: 验证文件**

```bash
wc -l /Users/eular/Desktop/IxiaWriting/paper-writer/references/style-analysis-guide.md
```

Expected: 100-160行

- [ ] **Step 3: 检查内容完整性**

确认包含：6个维度各有具体提取方法、风格画像卡模板完整、与模块4的对接说明

---

### Task 6: 创建 references/format-specs.md（模块6）

**Files:**
- Create: `paper-writer/references/format-specs.md`

**Spec reference:** 模块6 — 格式与规范性检查，可配置引用格式、检查项目、输出格式

- [ ] **Step 1: 写入文件**

写入 `paper-writer/references/format-specs.md`，内容需包含：

1. **文件头**：说明这是模块6的参考文件
2. **引用格式规范**（每种格式包含完整的格式规则和示例）：
   - Chicago（人文版）：脚注格式、尾注格式、参考文献列表格式、完整示例
   - MLA：括号引用格式、引用作品页格式、完整示例
   - GB/T 7714：中文国标格式、完整示例
3. **检查清单**（6项）：
   - 引用格式一致性：全文引用方式是否统一
   - 参考文献列表：每条引用是否有对应参考文献，反之亦然
   - 引用完整性：作者、标题、年份、页码等必要字段
   - 引用位置：引用是否放在合理位置（论点之后）
   - 脚注/尾注规范：Chicago格式下格式是否正确
   - 结构规范：摘要、关键词、正文、参考文献等部分是否齐全
4. **每项检查的具体规则**：什么算通过、什么算不通过、常见错误示例
5. **输出格式模板**：按严重程度分类（必须修正 / 建议修正 / 可忽略）
6. **防幻觉红线**：只检查格式规范性，不验证文献是否存在

- [ ] **Step 2: 验证文件**

```bash
wc -l /Users/eular/Desktop/IxiaWriting/paper-writer/references/format-specs.md
```

Expected: 120-200行

- [ ] **Step 3: 检查内容完整性**

确认包含：3种引用格式的完整规则和示例、6项检查清单、输出格式模板

---

### Task 7: 创建主文件 SKILL.md

**Files:**
- Create: `paper-writer/SKILL.md`

**Spec reference:** 全部6个模块的概要 + 入口行为 + 推荐流程 + 自由切换 + 模块间上下文传递

- [ ] **Step 1: 写入 SKILL.md frontmatter**

```yaml
---
name: paper-writer
description: |
  中文学术论文写作辅助skill。当用户需要写论文、修改论文、审稿、去AI味、检查格式时使用。触发词包括但不限于：写论文、论文写作、审稿、去AI味、文献检索、格式检查、学术写作、研究问题。适用于人文学科的高校教师和研究员。不要用于非学术写作（公众号、博客、商业文案）。
---
```

- [ ] **Step 2: 写入核心原则部分**

包含：
- 人类主导：研究问题、研究方法、数据解释、核心论证必须由人类定义
- 防幻觉第一：任何文献信息都标注"待验证"，绝不编造
- AI角色边界：AI擅长（文献发现、审稿反馈、表达检查、格式检查）vs 人类必须做（研究方向、核心论证、数据解释）

- [ ] **Step 3: 写入入口与流程控制**

包含：
- 入口行为：询问用户当前阶段，引导进入对应模块
- 推荐流程：模块1→2→写作→3→4→5→6
- 自由切换：用户随时可跳到任意模块
- 跳过逻辑：已有研究问题跳过模块1、已有草稿直接跳模块3
- 上下文传递规则：模块1→2、模块3→4、模块5→4

- [ ] **Step 4: 写入6个模块的概要**

每个模块包含：
- 一句话目标
- 输入要求
- 输出格式
- 关键规则（防幻觉红线、终止条件等）
- reference 文件引用（`详见 references/xxx.md`）

模块概要内容：
1. **苏格拉底对话**：8-15轮追问磨出研究问题，输出研究问题卡片 → `references/socratic-questions.md`
2. **深度检索**：双通道（Web搜索+用户文献库），防幻觉红线，输出文献地图
3. **智能审稿**：3个Agent并行审稿（方法论/文献/写作），交叉讨论汇总，输出审稿报告 → `references/review-dimensions.md`
4. **去AI味**：三层审查（表达/论证/风格），逐段标注AI味程度 → `references/anti-ai-patterns.md`
5. **风格学习**：分析3-5篇样本论文，输出风格画像卡 → `references/style-analysis-guide.md`
6. **格式检查**：可配置引用格式，6项检查，输出格式报告 → `references/format-specs.md`

- [ ] **Step 5: 写入模块3的Agent派发指令**

包含：
- 如何用 Agent 工具并行派发3个子Agent
- 每个Agent的prompt模板引用（详见 `references/review-dimensions.md`）
- 结果汇总逻辑

- [ ] **Step 6: 验证 SKILL.md**

```bash
wc -l /Users/eular/Desktop/IxiaWriting/paper-writer/SKILL.md
```

Expected: 150-250行

- [ ] **Step 7: 检查 frontmatter**

确认：
- `name` 字段存在且使用连字符
- `description` 字段以"中文学术论文写作辅助"开头
- 包含触发词：写论文、审稿、去AI味、文献检索、格式检查
- 不超过500字符

- [ ] **Step 8: 检查内容完整性**

确认包含：核心原则、入口行为、推荐流程、自由切换规则、6个模块概要、reference文件引用、Agent派发指令

---

### Task 8: 全局验证与自检

**Files:**
- Verify: `paper-writer/SKILL.md`
- Verify: `paper-writer/references/*.md`（全部5个文件）

- [ ] **Step 1: 验证文件结构完整**

```bash
find /Users/eular/Desktop/IxiaWriting/paper-writer -type f -name "*.md" | sort
```

Expected output:
```
paper-writer/SKILL.md
paper-writer/references/anti-ai-patterns.md
paper-writer/references/format-specs.md
paper-writer/references/review-dimensions.md
paper-writer/references/socratic-questions.md
paper-writer/references/style-analysis-guide.md
```

- [ ] **Step 2: 验证 SKILL.md 引用的文件都存在**

检查 SKILL.md 中所有 `references/xxx.md` 引用，确认对应文件存在

- [ ] **Step 3: 验证 spec 覆盖率**

逐项对照 `docs/superpowers/specs/2026-05-24-paper-writer-design.md`：
- [ ] 设计约束表 → SKILL.md 核心原则
- [ ] 模块1（苏格拉底对话）→ socratic-questions.md + SKILL.md 概要
- [ ] 模块2（深度检索）→ SKILL.md 概要（无独立reference文件，规则简单可内联）
- [ ] 模块3（智能审稿）→ review-dimensions.md + SKILL.md 概要
- [ ] 模块4（去AI味）→ anti-ai-patterns.md + SKILL.md 概要
- [ ] 模块5（风格学习）→ style-analysis-guide.md + SKILL.md 概要
- [ ] 模块6（格式检查）→ format-specs.md + SKILL.md 概要
- [ ] 入口行为、推荐流程、自由切换 → SKILL.md 流程控制
- [ ] 模块间上下文传递 → SKILL.md 流程控制
- [ ] 防幻觉红线 → SKILL.md + 各模块

- [ ] **Step 4: 验证无占位符**

grep 检查所有文件中无 "TBD"、"TODO"、"待补充"、"implement later"

```bash
grep -r "TBD\|TODO\|待补充\|implement later" /Users/eular/Desktop/IxiaWriting/paper-writer/
```

Expected: 无匹配

- [ ] **Step 5: 验证术语一致性**

检查所有文件中同一概念使用相同术语：
- "风格画像卡" 不混用 "风格档案""风格描述"
- "研究问题卡片" 不混用 "问题摘要""研究摘要"
- "防幻觉" 不混用 "反幻觉""避免幻觉"
