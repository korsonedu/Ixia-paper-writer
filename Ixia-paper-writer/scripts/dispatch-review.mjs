#!/usr/bin/env node

/**
 * 审稿Agent调度器
 * 用法: node dispatch-review.mjs paper.txt
 *       node dispatch-review.mjs paper.txt --output prompts.json
 *
 * 输入: 论文文件路径
 * 输出: 三个审稿Agent的prompt（JSON格式），供Claude的Agent工具使用
 */

import { readFileSync } from 'fs';

// ============================================================
// 审稿Agent提示词模板（来自 review-dimensions.md）
// ============================================================

const AGENT_PROMPTS = {
  methodology: {
    name: '方法论审稿人',
    role: '你是方法论审稿人，专注于理论框架的自洽性、分析方法的适当性、以及从材料到结论的推理链完整性。',
    checklist: [
      '理论框架是否自洽（核心概念含义是否一致、理论前提有无矛盾）',
      '分析方法是否匹配研究问题',
      '从材料到结论的推理链是否有跳跃',
      '概念使用是否精确（有无偷换含义）',
      '反例是否得到妥善处理',
      '结论是否超出了方法能支撑的范围',
    ],
    instructions: `请审查以下论文的方法论部分，重点关注：
1. 理论框架是否自洽（核心概念含义是否一致、理论前提有无矛盾）
2. 分析方法是否匹配研究问题
3. 从材料到结论的推理链是否有跳跃
4. 概念使用是否精确（有无偷换含义）
5. 反例是否得到妥善处理
6. 结论是否超出了方法能支撑的范围

对每个问题，指出具体位置（引用原文关键句）并给出修改建议。
按严重程度分类：致命问题 / 重要建议 / 润色建议。
请用中文输出。`,
  },

  literature: {
    name: '文献审稿人',
    role: '你是文献审稿人，专注于学术对话的质量、文献引用的准确性、以及综述的深度。',
    checklist: [
      '是否充分对话了该领域核心文献（经典+前沿）',
      '有没有遗漏重要的反驳观点',
      '引用是否准确（有无曲解原作者意思）',
      '文献综述是"罗列"还是"对话"',
      '作者是否与文献进行了实质性对话',
      '经典文献与前沿文献的平衡',
    ],
    instructions: `请审查以下论文的文献引用和综述部分，重点关注：
1. 是否充分对话了该领域核心文献（经典+前沿）
2. 有没有遗漏重要的反驳观点
3. 引用是否准确（有无曲解原作者意思）
4. 文献综述是"罗列"还是"对话"（围绕问题组织，指出共识与分歧）
5. 作者是否与文献进行了实质性对话（不只是引用，而是讨论、回应、发展）
6. 经典文献与前沿文献的平衡

对每个问题，指出具体位置（引用原文关键句）并给出修改建议。
按严重程度分类：致命问题 / 重要建议 / 润色建议。
请用中文输出。`,
  },

  writing: {
    name: '写作审稿人',
    role: '你是写作审稿人，专注于论证逻辑、段落衔接、表达质量和学术规范。',
    checklist: [
      '论证逻辑是否连贯（全文是否形成清晰的逻辑线）',
      '段落之间的衔接是否自然',
      '核心论点是否在全文中一致贯穿',
      '结论是否超出了论证能支撑的范围',
      '论证过程是否透明（读者能否理解推理步骤）',
      '学术表达是否精确（有无含糊或歧义）',
    ],
    instructions: `请审查以下论文的写作质量，重点关注：
1. 论证逻辑是否连贯（全文是否形成清晰的逻辑线）
2. 段落之间的衔接是否自然
3. 核心论点是否在全文中一致贯穿
4. 结论是否超出了论证能支撑的范围
5. 论证过程是否透明（读者能否理解推理步骤）
6. 学术表达是否精确（有无含糊或歧义）

对每个问题，指出具体位置（引用原文关键句）并给出修改建议。
按严重程度分类：致命问题 / 重要建议 / 润色建议。
请用中文输出。`,
  },
};

// ============================================================
// 核心函数
// ============================================================

/**
 * 为单个Agent生成完整prompt
 */
function buildPrompt(agentKey, paperText) {
  const agent = AGENT_PROMPTS[agentKey];
  return `${agent.role}

## 审查清单
${agent.checklist.map((item, i) => `${i + 1}. ${item}`).join('\n')}

## 审查指令
${agent.instructions}

## 论文全文

${paperText}`;
}

/**
 * 生成三个Agent的prompt
 */
function generatePrompts(paperText) {
  return {
    methodology: {
      agent_name: AGENT_PROMPTS.methodology.name,
      prompt: buildPrompt('methodology', paperText),
    },
    literature: {
      agent_name: AGENT_PROMPTS.literature.name,
      prompt: buildPrompt('literature', paperText),
    },
    writing: {
      agent_name: AGENT_PROMPTS.writing.name,
      prompt: buildPrompt('writing', paperText),
    },
    _meta: {
      usage: '将以下三个prompt分别传入Claude的Agent工具并行派发，完成后按交叉讨论规则汇总',
      cross_discussion_rules: [
        '意见一致 → 合并为强化建议',
        '意见冲突 → 标注为"需要作者判断的张力"',
        '优先级排序：致命问题 > 重要建议 > 润色建议',
      ],
      output_format: '## 审稿报告\n### 致命问题（必须修改）\n### 重要建议（强烈建议修改）\n### 润色建议（可选修改）\n### 审稿人之间的分歧（需要作者判断）',
    },
  };
}

// ============================================================
// CLI 入口
// ============================================================

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args[0].startsWith('--')) {
    console.error('用法: node dispatch-review.mjs <论文文件>');
    process.exit(1);
  }

  const paperPath = args[0];
  let paperText;
  try {
    paperText = readFileSync(paperPath, 'utf-8');
  } catch (e) {
    console.error(`错误: 无法读取文件 ${paperPath}: ${e.message}`);
    process.exit(1);
  }

  if (!paperText.trim()) {
    console.error('错误: 论文文件为空');
    process.exit(1);
  }

  const result = generatePrompts(paperText);
  console.log(JSON.stringify(result, null, 2));
}

main();
