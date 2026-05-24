#!/usr/bin/env node

/**
 * AI味扫描器
 * 用法: node scan-ai-taste.mjs < input.txt
 *       node scan-ai-taste.mjs input.txt
 *       node scan-ai-taste.mjs input.txt --dict custom-patterns.json
 *
 * 输出: JSON格式的扫描报告
 */

import { readFileSync } from 'fs';

// ============================================================
// 内置AI味词表（来自 anti-ai-patterns.md）
// ============================================================

const BUILT_IN_PATTERNS = [
  // 套话
  { pattern: '值得注意的是', category: '套话', suggestion: '直接删掉，进入正题' },
  { pattern: '不难发现', category: '套话', suggestion: '直接陈述发现' },
  { pattern: '综上所述', category: '套话', suggestion: '用具体回扣句' },
  { pattern: '在当今', category: '套话', suggestion: '直接切入具体问题' },
  { pattern: '让我们来看看', category: '套话', suggestion: '直接开始分析' },
  { pattern: '接下来让我们', category: '套话', suggestion: '用口语化转场' },
  { pattern: '具有重要意义', category: '空洞修饰', suggestion: '说清楚重要在哪' },
  { pattern: '不可忽视', category: '空洞修饰', suggestion: '直接陈述事实' },
  { pattern: '深远影响', category: '空洞修饰', suggestion: '说清楚具体影响' },
  { pattern: '值得深入探讨', category: '套话', suggestion: '直接探讨' },
  { pattern: '引起了广泛关注', category: '套话', suggestion: '说清楚谁在关注' },
  { pattern: '不容忽视', category: '空洞修饰', suggestion: '直接删掉' },
  { pattern: '发挥着关键作用', category: '空洞修饰', suggestion: '说清楚什么作用' },
  { pattern: '深远而持久', category: '空洞修饰', suggestion: '删掉修饰' },
  { pattern: '广泛而深入', category: '空洞修饰', suggestion: '删掉修饰' },
  { pattern: '具有独特的价值', category: '空洞修饰', suggestion: '说清楚独特在哪' },

  // 万能连接词
  { pattern: '首先.*其次.*最后', category: '万能连接词', suggestion: '用自然转场词', regex: true },
  { pattern: '一方面.*另一方面', category: '万能连接词', suggestion: '用具体转折关系', regex: true },
  { pattern: '不仅.*而且', category: '万能连接词', suggestion: '直接用"也""同样"', regex: true },
  { pattern: '与此同时', category: '万能连接词', suggestion: '用"另一个角度是"' },
  { pattern: '除此之外', category: '万能连接词', suggestion: '用"还有""另一个维度"' },

  // 被动回避
  { pattern: '可以说', category: '被动回避', suggestion: '直接说' },
  { pattern: '某种程度上', category: '被动回避', suggestion: '说清楚是哪种程度' },
  { pattern: '在一定程度上', category: '被动回避', suggestion: '说清楚程度' },
  { pattern: '从某种角度来看', category: '被动回避', suggestion: '说清楚是哪个角度' },
  { pattern: '不妨说', category: '被动回避', suggestion: '直接说' },

  // 高频AI词
  { pattern: '说白了', category: '高频AI词', suggestion: '用"坦率讲""其实就是"' },
  { pattern: '意味着什么', category: '高频AI词', suggestion: '用"那结果会怎样"' },
  { pattern: '这意味着', category: '高频AI词', suggestion: '用"所以""结果是"' },
  { pattern: '本质上', category: '高频AI词', suggestion: '用"说到底""其实"' },
  { pattern: '换句话说', category: '高频AI词', suggestion: '用"你想想看""也就是说"' },
  { pattern: '不可否认', category: '高频AI词', suggestion: '直接删掉，换成正面陈述' },
  { pattern: '值得强调的是', category: '高频AI词', suggestion: '直接强调' },
  { pattern: '需要指出的是', category: '高频AI词', suggestion: '直接指出' },

  // 对比句式
  { pattern: '不是.*而是', category: '对比句式', suggestion: '拆成两个独立判断', regex: true },
  { pattern: '与其说.*不如说', category: '对比句式', suggestion: '用"更准确的说法是"', regex: true },

  // 补充
  { pattern: '值得注意', category: '套话', suggestion: '直接说' },
  { pattern: '毋庸置疑', category: '套话', suggestion: '直接陈述' },
  { pattern: '由此可见', category: '高频AI词', suggestion: '补全推理步骤' },
  { pattern: '不难得出', category: '高频AI词', suggestion: '补全推理步骤' },
  { pattern: '显而易见', category: '高频AI词', suggestion: '如果真显而易见就不需要说' },
  { pattern: '众所周知', category: '套话', suggestion: '删掉或说清楚谁知道' },
];

// ============================================================
// 核心函数
// ============================================================

/**
 * 按段落分割文本
 */
function splitParagraphs(text) {
  return text
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(p => p.length > 0);
}

/**
 * 扫描单个段落，返回命中列表
 */
function scanParagraph(text, patterns) {
  const hits = [];
  for (const { pattern, category, suggestion, regex } of patterns) {
    let re;
    if (regex) {
      re = new RegExp(pattern, 'g');
    } else {
      re = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    }
    const matches = text.match(re);
    if (matches) {
      hits.push({
        pattern,
        category,
        count: matches.length,
        suggestion,
      });
    }
  }
  return hits;
}

/**
 * 根据命中数量判定AI味等级
 */
function judgeLevel(hitCount) {
  if (hitCount === 0) return '无';
  if (hitCount <= 1) return '低';
  if (hitCount <= 3) return '中';
  return '高';
}

/**
 * 主扫描函数
 */
function scan(text, customPatterns = []) {
  const allPatterns = [...BUILT_IN_PATTERNS, ...customPatterns];
  const paragraphs = splitParagraphs(text);

  const results = paragraphs.map((para, i) => {
    const hits = scanParagraph(para, allPatterns);
    const totalHits = hits.reduce((sum, h) => sum + h.count, 0);
    return {
      index: i + 1,
      text_preview: para.slice(0, 80) + (para.length > 80 ? '...' : ''),
      hits: hits.map(h => ({ pattern: h.pattern, category: h.category, count: h.count, suggestion: h.suggestion })),
      total_hits: totalHits,
      level: judgeLevel(totalHits),
    };
  });

  const summary = {
    total_paragraphs: results.length,
    high: results.filter(r => r.level === '高').length,
    medium: results.filter(r => r.level === '中').length,
    low: results.filter(r => r.level === '低').length,
    clean: results.filter(r => r.level === '无').length,
  };

  return { summary, paragraphs: results };
}

// ============================================================
// CLI 入口
// ============================================================

async function main() {
  const args = process.argv.slice(2);
  let text = '';
  let customPatterns = [];

  // 读取文本
  if (args.length > 0 && !args[0].startsWith('--')) {
    text = readFileSync(args[0], 'utf-8');
  } else {
    // 从stdin读取
    const chunks = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }
    text = Buffer.concat(chunks).toString('utf-8');
  }

  if (!text.trim()) {
    console.error('错误: 未提供输入文本');
    process.exit(1);
  }

  // 加载自定义词表
  const dictIdx = args.indexOf('--dict');
  if (dictIdx !== -1 && args[dictIdx + 1]) {
    try {
      customPatterns = JSON.parse(readFileSync(args[dictIdx + 1], 'utf-8'));
    } catch (e) {
      console.error(`错误: 无法加载自定义词表 ${args[dictIdx + 1]}: ${e.message}`);
      process.exit(1);
    }
  }

  const result = scan(text, customPatterns);
  console.log(JSON.stringify(result, null, 2));
}

main();
